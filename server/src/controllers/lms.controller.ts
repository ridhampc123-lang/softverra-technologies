import { Response } from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../types/index.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { User } from "../models/user.model.js";
import { Student } from "../models/student.model.js";
import { StudentCourse } from "../models/student-course.model.js";
import { CourseModule } from "../models/course-module.model.js";
import { CourseLesson } from "../models/course-lesson.model.js";
import { StudentBatch } from "../models/student-batch.model.js";
import { BatchMentor } from "../models/batch-mentor.model.js";
import { MentorProfile, MENTOR_RIGHTS } from "../models/mentor-profile.model.js";
import { StudentEnrollment } from "../models/student-enrollment.model.js";
import { ClassSession } from "../models/class-session.model.js";
import { AttendanceSession } from "../models/attendance-session.model.js";
import { AttendanceRecord } from "../models/attendance-record.model.js";
import { LearningResource } from "../models/learning-resource.model.js";
import { StudentProgress } from "../models/student-progress.model.js";
import { StudentNotification } from "../models/student-notification.model.js";
import { StudentAuditLog } from "../models/student-audit-log.model.js";
import { StudentFeePlan } from "../models/student-fee-plan.model.js";
import { TaskAssignment } from "../models/task-assignment.model.js";

function isAdminOrSuperAdmin(req: AuthenticatedRequest): boolean {
  const role = req.user?.role;
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

function generateCode(prefix: string): string {
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${rand}`;
}

async function logLmsAudit(
  req: AuthenticatedRequest,
  action: string,
  entityType: string,
  entityId?: string,
  details?: Record<string, any>,
  studentId?: mongoose.Types.ObjectId
) {
  await StudentAuditLog.create({
    actorUserId: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
    actorName: req.user?.name || "System",
    actorRole: req.user?.role || "SYSTEM",
    studentId,
    action,
    entityType,
    entityId,
    details,
    ipAddress: req.ip || "127.0.0.1",
  }).catch(() => {});
}

async function getMentorAssignedBatchIds(userId: string): Promise<mongoose.Types.ObjectId[]> {
  const [directBatches, mappedBatches] = await Promise.all([
    StudentBatch.find({ mentorId: userId }).select("_id").lean(),
    BatchMentor.find({ mentorId: userId, isActive: true }).select("batchId").lean(),
  ]);
  const set = new Set<string>();
  directBatches.forEach((b) => set.add(b._id.toString()));
  mappedBatches.forEach((b) => set.add(b.batchId.toString()));
  return Array.from(set).map((id) => new mongoose.Types.ObjectId(id));
}

async function assertBatchAccess(req: AuthenticatedRequest, batchId: string) {
  const batch = await StudentBatch.findById(batchId);
  if (!batch) throw new ApiError(404, "Batch not found");
  if (isAdminOrSuperAdmin(req)) return batch;

  const isPrimary = batch.mentorId?.toString() === req.user!.userId;
  const isMapped = await BatchMentor.exists({
    batchId: batch._id,
    mentorId: req.user!.userId,
    isActive: true,
  });
  if (!isPrimary && !isMapped) {
    throw new ApiError(403, "Access denied. You are not assigned to this batch.");
  }
  return batch;
}

async function recalculateCourseTotals(courseId: mongoose.Types.ObjectId | string) {
  const [totalModules, totalLessons] = await Promise.all([
    CourseModule.countDocuments({ courseId }),
    CourseLesson.countDocuments({ courseId }),
  ]);
  await StudentCourse.updateOne({ _id: courseId }, { $set: { totalModules, totalLessons } });
  return { totalModules, totalLessons };
}

async function notifyBatchParticipants(
  batchId: mongoose.Types.ObjectId,
  title: string,
  message: string,
  link = "/student/calendar"
) {
  const [enrollments, batch] = await Promise.all([
    StudentEnrollment.find({ batchId, status: "active" }).select("studentId").lean(),
    StudentBatch.findById(batchId).select("mentorId").lean(),
  ]);

  const studentIds = enrollments.map((e) => e.studentId);
  const students =
    studentIds.length > 0
      ? await Student.find({ _id: { $in: studentIds }, userId: { $ne: null } })
          .select("userId")
          .lean()
      : [];

  const userIds = new Set<string>();
  students.forEach((s) => {
    if (s.userId) userIds.add(s.userId.toString());
  });
  if (batch?.mentorId) {
    userIds.add(batch.mentorId.toString());
  }

  if (userIds.size === 0) return;

  await StudentNotification.insertMany(
    Array.from(userIds).map((uid) => ({
      userId: new mongoose.Types.ObjectId(uid),
      type: "class_session",
      title,
      message,
      link,
      isRead: false,
    }))
  ).catch(() => {});
}

// ==================== 1. LMS OVERVIEW ====================

export const getLmsOverview = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const isAdmin = isAdminOrSuperAdmin(req);
  const mentorBatchIds = isAdmin ? null : await getMentorAssignedBatchIds(req.user!.userId);

  const batchFilter: any = mentorBatchIds ? { _id: { $in: mentorBatchIds } } : {};
  const enrollmentFilter: any = mentorBatchIds
    ? { batchId: { $in: mentorBatchIds }, status: "active" }
    : { status: "active" };
  const sessionFilter: any = mentorBatchIds
    ? { batchId: { $in: mentorBatchIds } }
    : {};

  const [
    totalCourses,
    publishedCourses,
    draftCourses,
    archivedCourses,
    totalBatches,
    activeBatches,
    upcomingBatches,
    completedBatches,
    activeEnrollmentsCount,
    activeMentorsCount,
    upcomingSessions,
    recentAuditLogs,
  ] = await Promise.all([
    StudentCourse.countDocuments(),
    StudentCourse.countDocuments({ status: "Published" }),
    StudentCourse.countDocuments({ status: "Draft" }),
    StudentCourse.countDocuments({ status: "Archived" }),
    StudentBatch.countDocuments(batchFilter),
    StudentBatch.countDocuments({ ...batchFilter, status: "active" }),
    StudentBatch.countDocuments({ ...batchFilter, status: "upcoming" }),
    StudentBatch.countDocuments({ ...batchFilter, status: "completed" }),
    StudentEnrollment.countDocuments(enrollmentFilter),
    User.countDocuments({ role: "MENTOR", status: "active" }),
    ClassSession.find({
      ...sessionFilter,
      status: { $in: ["Scheduled", "Rescheduled"] },
      sessionDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    })
      .populate("courseId", "title code")
      .populate("batchId", "name code")
      .populate("mentorId", "name email avatar")
      .sort({ sessionDate: 1, startTime: 1 })
      .limit(8)
      .lean(),
    isAdmin
      ? StudentAuditLog.find().sort({ createdAt: -1 }).limit(12).lean()
      : Promise.resolve([]),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        stats: {
          totalCourses,
          publishedCourses,
          draftCourses,
          archivedCourses,
          totalBatches,
          activeBatches,
          upcomingBatches,
          completedBatches,
          activeStudents: activeEnrollmentsCount,
          activeMentors: activeMentorsCount,
        },
        upcomingSessions,
        recentAuditLogs,
      },
      "LMS overview fetched"
    )
  );
});

// ==================== 2. COURSES MANAGEMENT ====================

export const listLmsCourses = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { category, level, courseType, status, search } = req.query as Record<string, string>;
  const filter: any = {};

  if (category && category !== "all") filter.category = category;
  if (level && level !== "all") filter.level = level;
  if (courseType && courseType !== "all") filter.courseType = courseType;
  if (status && status !== "all") filter.status = status;
  if (search?.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ title: regex }, { code: regex }, { shortDescription: regex }];
  }

  const courses = await StudentCourse.find(filter).sort({ createdAt: -1 }).lean();
  const courseIds = courses.map((c) => c._id);

  const [batchCounts, enrollmentCounts] = await Promise.all([
    StudentBatch.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: "$courseId", count: { $sum: 1 } } },
    ]),
    StudentEnrollment.aggregate([
      { $match: { courseId: { $in: courseIds }, status: "active" } },
      { $group: { _id: "$courseId", count: { $sum: 1 } } },
    ]),
  ]);

  const batchMap = new Map(batchCounts.map((b) => [b._id.toString(), b.count]));
  const enrollMap = new Map(enrollmentCounts.map((e) => [e._id.toString(), e.count]));

  const enriched = courses.map((c) => ({
    ...c,
    batchCount: batchMap.get(c._id.toString()) || 0,
    enrolledCount: enrollMap.get(c._id.toString()) || 0,
  }));

  res.status(200).json(new ApiResponse(200, enriched, "Courses fetched"));
});

export const getLmsCourseDetail = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const course = await StudentCourse.findById(id).lean();
  if (!course) throw new ApiError(404, "Course not found");

  const [modules, lessons, batches, enrolledCount] = await Promise.all([
    CourseModule.find({ courseId: id }).sort({ order: 1, createdAt: 1 }).lean(),
    CourseLesson.find({ courseId: id }).sort({ order: 1, createdAt: 1 }).lean(),
    StudentBatch.find({ courseId: id })
      .populate("mentorId", "name email avatar")
      .sort({ startDate: -1 })
      .lean(),
    StudentEnrollment.countDocuments({ courseId: id, status: "active" }),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      { course, modules, lessons, batches, enrolledCount },
      "Course details fetched"
    )
  );
});

export const createLmsCourse = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const body = req.body || {};
  if (!body.title?.trim()) {
    throw new ApiError(400, "Course name is required");
  }

  let code = (body.code || "").trim().toUpperCase();
  if (!code) {
    code = generateCode("CRS");
  }
  const existing = await StudentCourse.findOne({ code });
  if (existing) {
    throw new ApiError(409, `Course code ${code} already exists`);
  }

  const status = body.status || "Draft";
  const course = await StudentCourse.create({
    code,
    title: body.title.trim(),
    category: body.category || "Development",
    thumbnail: body.thumbnail || "",
    shortDescription: body.shortDescription || "",
    fullDescription: body.fullDescription || body.description || "",
    description: body.shortDescription || body.fullDescription || body.description || "",
    duration: body.duration || "3 months",
    durationWeeks: Number(body.durationWeeks) || 12,
    level: body.level || "Beginner",
    totalModules: Number(body.totalModules) || 0,
    totalLessons: Number(body.totalLessons) || 0,
    courseFee: Number(body.courseFee) || 0,
    discountFee:
      body.discountFee !== undefined && body.discountFee !== "" && body.discountFee !== null
        ? Number(body.discountFee)
        : null,
    prerequisites: Array.isArray(body.prerequisites)
      ? body.prerequisites
      : typeof body.prerequisites === "string"
        ? body.prerequisites.split("\n").map((s: string) => s.trim()).filter(Boolean)
        : [],
    learningOutcomes: Array.isArray(body.learningOutcomes)
      ? body.learningOutcomes
      : typeof body.learningOutcomes === "string"
        ? body.learningOutcomes.split("\n").map((s: string) => s.trim()).filter(Boolean)
        : [],
    courseType: body.courseType || "Live",
    certificateAvailable: body.certificateAvailable !== false,
    status,
    isActive: status === "Published",
    createdBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
  });

  await logLmsAudit(req, "COURSE_CREATED", "StudentCourse", course._id.toString(), {
    code: course.code,
    title: course.title,
  });

  res.status(201).json(new ApiResponse(201, course, "Course created successfully"));
});

export const updateLmsCourse = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const course = await StudentCourse.findById(id);
  if (!course) throw new ApiError(404, "Course not found");

  const body = req.body || {};
  const updatable = [
    "title",
    "category",
    "thumbnail",
    "shortDescription",
    "fullDescription",
    "duration",
    "level",
    "courseType",
    "certificateAvailable",
    "status",
  ];
  for (const key of updatable) {
    if (body[key] !== undefined) {
      (course as any)[key] = body[key];
    }
  }
  if (body.durationWeeks !== undefined) course.durationWeeks = Number(body.durationWeeks) || 12;
  if (body.courseFee !== undefined) course.courseFee = Number(body.courseFee) || 0;
  if (body.discountFee !== undefined) {
    course.discountFee =
      body.discountFee === "" || body.discountFee === null ? null : Number(body.discountFee);
  }
  if (body.prerequisites !== undefined) {
    course.prerequisites = Array.isArray(body.prerequisites)
      ? body.prerequisites
      : String(body.prerequisites).split("\n").map((s) => s.trim()).filter(Boolean);
  }
  if (body.learningOutcomes !== undefined) {
    course.learningOutcomes = Array.isArray(body.learningOutcomes)
      ? body.learningOutcomes
      : String(body.learningOutcomes).split("\n").map((s) => s.trim()).filter(Boolean);
  }
  course.description = course.shortDescription || course.fullDescription || course.description;
  course.isActive = course.status === "Published";

  await course.save();
  await logLmsAudit(req, "COURSE_UPDATED", "StudentCourse", course._id.toString(), {
    title: course.title,
    status: course.status,
  });

  res.status(200).json(new ApiResponse(200, course, "Course updated successfully"));
});

export const duplicateLmsCourse = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const source = await StudentCourse.findById(id).lean();
  if (!source) throw new ApiError(404, "Source course not found");

  const newCode = generateCode("CRS");
  const clonedCourse = await StudentCourse.create({
    code: newCode,
    title: `${source.title} (Copy)`,
    category: source.category,
    thumbnail: source.thumbnail,
    shortDescription: source.shortDescription,
    fullDescription: source.fullDescription,
    description: source.description,
    duration: source.duration,
    durationWeeks: source.durationWeeks,
    level: source.level,
    totalModules: source.totalModules,
    totalLessons: source.totalLessons,
    courseFee: source.courseFee,
    discountFee: source.discountFee,
    prerequisites: source.prerequisites,
    learningOutcomes: source.learningOutcomes,
    courseType: source.courseType,
    certificateAvailable: source.certificateAvailable,
    status: "Draft",
    isActive: false,
    milestones: source.milestones,
    createdBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
  });

  const modules = await CourseModule.find({ courseId: id }).sort({ order: 1 }).lean();
  for (const mod of modules) {
    const newMod = await CourseModule.create({
      courseId: clonedCourse._id,
      title: mod.title,
      description: mod.description,
      order: mod.order,
      isPublished: mod.isPublished,
    });
    const lessons = await CourseLesson.find({ moduleId: mod._id }).sort({ order: 1 }).lean();
    if (lessons.length > 0) {
      await CourseLesson.insertMany(
        lessons.map((l) => ({
          courseId: clonedCourse._id,
          moduleId: newMod._id,
          title: l.title,
          description: l.description,
          contentType: l.contentType,
          durationMinutes: l.durationMinutes,
          videoUrl: l.videoUrl,
          resourceUrl: l.resourceUrl,
          order: l.order,
          isFreePreview: l.isFreePreview,
        }))
      );
    }
  }

  await recalculateCourseTotals(clonedCourse._id);
  await logLmsAudit(req, "COURSE_DUPLICATED", "StudentCourse", clonedCourse._id.toString(), {
    sourceCourseId: id,
    newCode,
  });

  res.status(201).json(new ApiResponse(201, clonedCourse, "Course duplicated as Draft"));
});

export const updateLmsCourseStatus = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!["Draft", "Published", "Archived"].includes(status)) {
    throw new ApiError(400, "Invalid course status");
  }

  const course = await StudentCourse.findById(id);
  if (!course) throw new ApiError(404, "Course not found");

  course.status = status;
  course.isActive = status === "Published";
  await course.save();

  await logLmsAudit(req, "COURSE_STATUS_CHANGED", "StudentCourse", course._id.toString(), {
    status,
  });

  res.status(200).json(new ApiResponse(200, course, `Course marked as ${status}`));
});

export const deleteLmsCourse = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const course = await StudentCourse.findById(id);
  if (!course) throw new ApiError(404, "Course not found");

  const [activeEnrollments, activeBatches, assignedStudents] = await Promise.all([
    StudentEnrollment.countDocuments({ courseId: id, status: { $in: ["active", "completed"] } }),
    StudentBatch.countDocuments({ courseId: id, status: { $in: ["upcoming", "active"] } }),
    Student.countDocuments({ courseId: id }),
  ]);

  if (activeEnrollments > 0 || activeBatches > 0 || assignedStudents > 0) {
    throw new ApiError(
      400,
      `Cannot delete course: it has ${activeEnrollments} active/completed enrollment(s) and ${activeBatches} active/upcoming batch(es). Archive the course instead.`
    );
  }

  await Promise.all([
    CourseLesson.deleteMany({ courseId: id }),
    CourseModule.deleteMany({ courseId: id }),
    StudentCourse.deleteOne({ _id: id }),
  ]);

  await logLmsAudit(req, "COURSE_DELETED", "StudentCourse", String(id), {
    code: course.code,
    title: course.title,
  });

  res.status(200).json(new ApiResponse(200, null, "Course deleted safely"));
});

// ==================== MODULES & LESSONS ====================

export const createCourseModule = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const courseId = String(req.params.courseId);
  const { title, description, order } = req.body;
  if (!title?.trim()) throw new ApiError(400, "Module title is required");

  const course = await StudentCourse.findById(courseId);
  if (!course) throw new ApiError(404, "Course not found");

  const existingCount = await CourseModule.countDocuments({ courseId });
  const mod = await CourseModule.create({
    courseId,
    title: title.trim(),
    description: description || "",
    order: Number(order) || existingCount + 1,
  });

  await recalculateCourseTotals(courseId);
  res.status(201).json(new ApiResponse(201, mod, "Module added"));
});

export const updateCourseModule = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { moduleId } = req.params;
  const mod = await CourseModule.findByIdAndUpdate(moduleId, req.body, { new: true });
  if (!mod) throw new ApiError(404, "Module not found");
  res.status(200).json(new ApiResponse(200, mod, "Module updated"));
});

export const deleteCourseModule = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { moduleId } = req.params;
  const mod = await CourseModule.findById(moduleId);
  if (!mod) throw new ApiError(404, "Module not found");

  await CourseLesson.deleteMany({ moduleId });
  await CourseModule.deleteOne({ _id: moduleId });
  await recalculateCourseTotals(mod.courseId);

  res.status(200).json(new ApiResponse(200, null, "Module deleted"));
});

export const createCourseLesson = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { moduleId } = req.params;
  const mod = await CourseModule.findById(moduleId);
  if (!mod) throw new ApiError(404, "Module not found");

  const { title, description, contentType, durationMinutes, videoUrl, resourceUrl, order, isFreePreview } =
    req.body;
  if (!title?.trim()) throw new ApiError(400, "Lesson title is required");

  const existingCount = await CourseLesson.countDocuments({ moduleId });
  const lesson = await CourseLesson.create({
    courseId: mod.courseId,
    moduleId,
    title: title.trim(),
    description: description || "",
    contentType: contentType || "video",
    durationMinutes: Number(durationMinutes) || 30,
    videoUrl: videoUrl || "",
    resourceUrl: resourceUrl || "",
    order: Number(order) || existingCount + 1,
    isFreePreview: Boolean(isFreePreview),
  });

  await recalculateCourseTotals(mod.courseId);
  res.status(201).json(new ApiResponse(201, lesson, "Lesson added"));
});

export const updateCourseLesson = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { lessonId } = req.params;
  const lesson = await CourseLesson.findByIdAndUpdate(lessonId, req.body, { new: true });
  if (!lesson) throw new ApiError(404, "Lesson not found");
  res.status(200).json(new ApiResponse(200, lesson, "Lesson updated"));
});

export const deleteCourseLesson = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { lessonId } = req.params;
  const lesson = await CourseLesson.findById(lessonId);
  if (!lesson) throw new ApiError(404, "Lesson not found");

  await CourseLesson.deleteOne({ _id: lessonId });
  await recalculateCourseTotals(lesson.courseId);
  res.status(200).json(new ApiResponse(200, null, "Lesson deleted"));
});

// ==================== 3. BATCHES MANAGEMENT ====================

export const listLmsBatches = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { courseId, mentorId, status, mode, search } = req.query as Record<string, string>;
  const filter: any = {};

  if (!isAdminOrSuperAdmin(req)) {
    const allowedBatchIds = await getMentorAssignedBatchIds(req.user!.userId);
    filter._id = { $in: allowedBatchIds };
  }
  if (courseId && courseId !== "all") filter.courseId = courseId;
  if (mentorId && mentorId !== "all") filter.mentorId = mentorId;
  if (status && status !== "all") filter.status = status.toLowerCase();
  if (mode && mode !== "all") filter.mode = mode;
  if (search?.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ name: regex }, { code: regex }];
  }

  const batches = await StudentBatch.find(filter)
    .populate("courseId", "title code category level")
    .populate("mentorId", "name email avatar phone status")
    .sort({ startDate: -1 })
    .lean();

  const batchIds = batches.map((b) => b._id);
  const enrollCounts = await StudentEnrollment.aggregate([
    { $match: { batchId: { $in: batchIds }, status: "active" } },
    { $group: { _id: "$batchId", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(enrollCounts.map((e) => [e._id.toString(), e.count]));

  const enriched = batches.map((b) => ({
    ...b,
    enrolledCount: countMap.get(b._id.toString()) || 0,
  }));

  res.status(200).json(new ApiResponse(200, enriched, "Batches fetched"));
});

export const getLmsBatchDetail = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  await assertBatchAccess(req, id);

  const batch = await StudentBatch.findById(id)
    .populate("courseId", "title code category level duration")
    .populate("mentorId", "name email avatar phone")
    .lean();

  const [enrollments, sessions, mentorHistory, attendanceCount] = await Promise.all([
    StudentEnrollment.find({ batchId: id, status: { $in: ["active", "completed"] } })
      .populate("studentId", "studentId name email phone avatar status")
      .sort({ enrolledAt: -1 })
      .lean(),
    ClassSession.find({ batchId: id })
      .populate("mentorId", "name email")
      .sort({ sessionDate: 1, startTime: 1 })
      .lean(),
    BatchMentor.find({ batchId: id })
      .populate("mentorId", "name email avatar")
      .sort({ assignedAt: -1 })
      .lean(),
    AttendanceRecord.countDocuments({ batchId: id }),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      { batch, enrollments, sessions, mentorHistory, attendanceCount },
      "Batch details fetched"
    )
  );
});

export const createLmsBatch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const body = req.body || {};
  if (!body.name?.trim() || !body.courseId || !body.startDate) {
    throw new ApiError(400, "Batch name, course, and start date are required");
  }

  const course = await StudentCourse.findById(body.courseId);
  if (!course) throw new ApiError(404, "Selected course not found");

  if (body.mentorId) {
    const mentor = await User.findOne({ _id: body.mentorId, role: "MENTOR", status: "active" });
    if (!mentor) throw new ApiError(400, "Selected mentor is not active or not found");
  }

  let code = (body.code || "").trim().toUpperCase();
  if (!code) code = generateCode("BCH");
  if (await StudentBatch.findOne({ code })) {
    throw new ApiError(409, `Batch ID ${code} already exists`);
  }

  const batch = await StudentBatch.create({
    code,
    name: body.name.trim(),
    courseId: body.courseId,
    mentorId: body.mentorId || undefined,
    startDate: new Date(body.startDate),
    endDate: body.endDate ? new Date(body.endDate) : undefined,
    timezone: body.timezone || "Asia/Kolkata",
    scheduleDays: Array.isArray(body.scheduleDays) ? body.scheduleDays : [],
    classTiming: body.classTiming || "",
    classDuration: body.classDuration || "",
    maxCapacity: Number(body.maxCapacity) || 30,
    enrollmentDeadline: body.enrollmentDeadline ? new Date(body.enrollmentDeadline) : undefined,
    mode: body.mode || "Online",
    meetingLink: body.meetingLink || "",
    notes: body.notes || "",
    status: (body.status || "upcoming").toLowerCase(),
    createdBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
  });

  if (body.mentorId) {
    await BatchMentor.create({
      batchId: batch._id,
      courseId: batch.courseId,
      mentorId: body.mentorId,
      role: "primary",
      isActive: true,
      assignedBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
    });
  }

  await logLmsAudit(req, "BATCH_CREATED", "StudentBatch", batch._id.toString(), {
    code: batch.code,
    name: batch.name,
    courseId: batch.courseId,
  });

  res.status(201).json(new ApiResponse(201, batch, "Batch created successfully"));
});

export const updateLmsBatch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const batch = await StudentBatch.findById(id);
  if (!batch) throw new ApiError(404, "Batch not found");

  const body = req.body || {};
  const previousMentorId = batch.mentorId?.toString();

  if (body.name !== undefined) batch.name = body.name.trim();
  if (body.courseId !== undefined) batch.courseId = body.courseId;
  if (body.mentorId !== undefined) batch.mentorId = body.mentorId || undefined;
  if (body.startDate !== undefined) batch.startDate = new Date(body.startDate);
  if (body.endDate !== undefined) batch.endDate = body.endDate ? new Date(body.endDate) : undefined;
  if (body.scheduleDays !== undefined) batch.scheduleDays = body.scheduleDays;
  if (body.classTiming !== undefined) batch.classTiming = body.classTiming;
  if (body.classDuration !== undefined) batch.classDuration = body.classDuration;
  if (body.maxCapacity !== undefined) batch.maxCapacity = Number(body.maxCapacity) || batch.maxCapacity;
  if (body.enrollmentDeadline !== undefined) {
    batch.enrollmentDeadline = body.enrollmentDeadline
      ? new Date(body.enrollmentDeadline)
      : undefined;
  }
  if (body.mode !== undefined) batch.mode = body.mode;
  if (body.meetingLink !== undefined) batch.meetingLink = body.meetingLink;
  if (body.notes !== undefined) batch.notes = body.notes;
  if (body.status !== undefined) batch.status = body.status.toLowerCase();

  await batch.save();

  if (body.mentorId !== undefined && body.mentorId !== previousMentorId) {
    await BatchMentor.updateMany(
      { batchId: batch._id, isActive: true },
      { $set: { isActive: false, unassignedAt: new Date() } }
    );
    if (body.mentorId) {
      await BatchMentor.create({
        batchId: batch._id,
        courseId: batch.courseId,
        mentorId: body.mentorId,
        role: "primary",
        isActive: true,
        assignedBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
      });
      await Student.updateMany({ batchId: batch._id }, { $set: { mentorId: body.mentorId } });
    }
  }

  await logLmsAudit(req, "BATCH_UPDATED", "StudentBatch", batch._id.toString(), {
    name: batch.name,
    status: batch.status,
  });

  res.status(200).json(new ApiResponse(200, batch, "Batch updated successfully"));
});

export const assignBatchMentor = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { mentorId } = req.body;
  if (!mentorId) throw new ApiError(400, "Mentor ID is required");

  const [batch, mentor] = await Promise.all([
    StudentBatch.findById(id),
    User.findOne({ _id: mentorId, role: "MENTOR", status: "active" }),
  ]);
  if (!batch) throw new ApiError(404, "Batch not found");
  if (!mentor) throw new ApiError(404, "Active mentor not found");

  await BatchMentor.updateMany(
    { batchId: batch._id, isActive: true },
    { $set: { isActive: false, unassignedAt: new Date() } }
  );

  await BatchMentor.create({
    batchId: batch._id,
    courseId: batch.courseId,
    mentorId: mentor._id,
    role: "primary",
    isActive: true,
    assignedBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
  });

  batch.mentorId = mentor._id as any;
  await batch.save();
  await Student.updateMany({ batchId: batch._id }, { $set: { mentorId: mentor._id } });

  await logLmsAudit(req, "BATCH_MENTOR_ASSIGNED", "StudentBatch", batch._id.toString(), {
    mentorId: mentor._id,
    mentorName: mentor.name,
  });

  res.status(200).json(new ApiResponse(200, batch, `Mentor ${mentor.name} assigned to batch`));
});

export const updateBatchStatus = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const normalized = String(status || "").toLowerCase();
  if (!["upcoming", "active", "completed", "cancelled", "archived"].includes(normalized)) {
    throw new ApiError(400, "Invalid batch status");
  }

  const batch = await StudentBatch.findById(id);
  if (!batch) throw new ApiError(404, "Batch not found");

  batch.status = normalized as any;
  await batch.save();

  if (normalized === "cancelled") {
    await notifyBatchParticipants(
      batch._id as mongoose.Types.ObjectId,
      `Batch Cancelled: ${batch.name}`,
      `Your batch ${batch.name} (${batch.code}) has been marked as cancelled.`
    );
  }

  await logLmsAudit(req, "BATCH_STATUS_UPDATED", "StudentBatch", batch._id.toString(), {
    status: normalized,
  });

  res.status(200).json(new ApiResponse(200, batch, `Batch marked as ${normalized}`));
});

// ==================== 4. MENTOR MANAGEMENT ====================

export const listLmsMentors = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const mentors = await User.find({ role: "MENTOR", status: { $ne: "soft_deleted" } })
    .select("name email phone avatar status createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const mentorIds = mentors.map((m) => m._id);
  const [profiles, batches] = await Promise.all([
    MentorProfile.find({ userId: { $in: mentorIds } })
      .populate("assignedCourseIds", "title code")
      .lean(),
    StudentBatch.find({ mentorId: { $in: mentorIds } })
      .populate("courseId", "title code")
      .select("name code status mentorId courseId")
      .lean(),
  ]);

  const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
  const batchMap = new Map<string, any[]>();
  for (const b of batches) {
    const key = b.mentorId?.toString();
    if (!key) continue;
    if (!batchMap.has(key)) batchMap.set(key, []);
    batchMap.get(key)!.push(b);
  }

  const enriched = mentors.map((m) => {
    const prof = profileMap.get(m._id.toString());
    const assignedBatches = batchMap.get(m._id.toString()) || [];
    const derivedCourses = Array.from(
      new Map(
        assignedBatches
          .filter((b) => b.courseId)
          .map((b) => [b.courseId._id.toString(), b.courseId])
      ).values()
    );
    return {
      ...m,
      expertise: prof?.expertise || [],
      bio: prof?.bio || "",
      rights: prof?.rights?.length ? prof.rights : [...MENTOR_RIGHTS],
      assignedCourses: prof?.assignedCourseIds?.length ? prof.assignedCourseIds : derivedCourses,
      assignedBatches,
      isActive: m.status === "active",
    };
  });

  res.status(200).json(new ApiResponse(200, enriched, "Mentors fetched"));
});

export const createLmsMentor = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { name, email, phone, avatar, password, expertise, bio, assignedCourseIds, rights, assignedBatchIds } = req.body;
  if (!name?.trim() || !email?.trim()) {
    throw new ApiError(400, "Mentor name and email are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) {
    throw new ApiError(409, "A user with this email already exists");
  }

  const tempPassword = password?.trim() || crypto.randomBytes(6).toString("hex");
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: tempPassword,
    role: "MENTOR",
    phone: phone || "",
    avatar: avatar || "",
    status: "active",
    isEmailVerified: true,
  });

  const expertiseArr = Array.isArray(expertise)
    ? expertise
    : typeof expertise === "string"
      ? expertise.split(",").map((s: string) => s.trim()).filter(Boolean)
      : [];

  const validRights = Array.isArray(rights)
    ? rights.filter((r: string) => (MENTOR_RIGHTS as readonly string[]).includes(r))
    : [...MENTOR_RIGHTS];

  const profile = await MentorProfile.create({
    userId: user._id,
    expertise: expertiseArr,
    bio: bio || "",
    assignedCourseIds: Array.isArray(assignedCourseIds) ? assignedCourseIds : [],
    rights: validRights,
    isActive: true,
  });

  // Optionally assign batches right at mentor creation
  if (Array.isArray(assignedBatchIds) && assignedBatchIds.length > 0) {
    for (const bId of assignedBatchIds) {
      const batch = await StudentBatch.findById(bId);
      if (!batch) continue;
      await BatchMentor.updateMany(
        { batchId: batch._id, isActive: true },
        { $set: { isActive: false, unassignedAt: new Date() } }
      );
      await BatchMentor.create({
        batchId: batch._id,
        courseId: batch.courseId,
        mentorId: user._id,
        role: "primary",
        isActive: true,
        assignedBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
      });
      batch.mentorId = user._id as any;
      await batch.save();
      await Student.updateMany({ batchId: batch._id }, { $set: { mentorId: user._id } });
    }
  }

  await logLmsAudit(req, "MENTOR_CREATED", "User", user._id.toString(), {
    name: user.name,
    email: user.email,
    rights: validRights,
    assignedBatchIds: assignedBatchIds || [],
  });

  res.status(201).json(
    new ApiResponse(201, { user, profile, temporaryPassword: tempPassword }, "Mentor created successfully")
  );
});

export const updateLmsMentor = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { name, phone, avatar, expertise, bio, assignedCourseIds, isActive, rights, assignedBatchIds } = req.body;

  const user = await User.findOne({ _id: id, role: "MENTOR" });
  if (!user) throw new ApiError(404, "Mentor not found");

  if (name !== undefined) user.name = name.trim();
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;
  if (isActive !== undefined) user.status = isActive ? "active" : "deactivated";
  await user.save();

  const expertiseArr =
    expertise === undefined
      ? undefined
      : Array.isArray(expertise)
        ? expertise
        : String(expertise).split(",").map((s) => s.trim()).filter(Boolean);

  const validRights =
    rights === undefined
      ? undefined
      : Array.isArray(rights)
        ? rights.filter((r: string) => (MENTOR_RIGHTS as readonly string[]).includes(r))
        : undefined;

  const profile = await MentorProfile.findOneAndUpdate(
    { userId: user._id },
    {
      $set: {
        ...(expertiseArr !== undefined ? { expertise: expertiseArr } : {}),
        ...(bio !== undefined ? { bio } : {}),
        ...(assignedCourseIds !== undefined ? { assignedCourseIds } : {}),
        ...(validRights !== undefined ? { rights: validRights } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
    },
    { upsert: true, new: true }
  );

  if (Array.isArray(assignedBatchIds)) {
    const targetIds = new Set(assignedBatchIds.map(String));
    const currentBatches = await StudentBatch.find({ mentorId: user._id }).select("_id").lean();
    for (const cb of currentBatches) {
      if (!targetIds.has(cb._id.toString())) {
        await StudentBatch.updateOne({ _id: cb._id }, { $unset: { mentorId: "" } });
        await BatchMentor.updateMany(
          { batchId: cb._id, mentorId: user._id, isActive: true },
          { $set: { isActive: false, unassignedAt: new Date() } }
        );
      }
    }
    for (const bId of assignedBatchIds) {
      const batch = await StudentBatch.findById(bId);
      if (!batch) continue;
      if (batch.mentorId?.toString() !== user._id.toString()) {
        await BatchMentor.updateMany(
          { batchId: batch._id, isActive: true },
          { $set: { isActive: false, unassignedAt: new Date() } }
        );
        await BatchMentor.create({
          batchId: batch._id,
          courseId: batch.courseId,
          mentorId: user._id,
          role: "primary",
          isActive: true,
          assignedBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
        });
        batch.mentorId = user._id as any;
        await batch.save();
        await Student.updateMany({ batchId: batch._id }, { $set: { mentorId: user._id } });
      }
    }
  }

  await logLmsAudit(req, "MENTOR_UPDATED", "User", user._id.toString(), {
    name: user.name,
    status: user.status,
    rights: validRights,
  });

  res.status(200).json(new ApiResponse(200, { user, profile }, "Mentor updated"));
});

export const getMentorMyProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await User.findById(req.user!.userId).select("name email phone avatar role status").lean();
  if (!user) throw new ApiError(404, "User not found");
  const profile = await MentorProfile.findOne({ userId: user._id })
    .populate("assignedCourseIds", "title code")
    .lean();

  const rights =
    req.user?.role === "SUPER_ADMIN" || req.user?.role === "ADMIN"
      ? [...MENTOR_RIGHTS]
      : profile?.rights?.length
        ? profile.rights
        : [...MENTOR_RIGHTS];

  res.status(200).json(
    new ApiResponse(200, { user, profile, rights }, "Mentor profile fetched")
  );
});

// ==================== 5. STUDENT ENROLLMENTS ====================

export const listLmsEnrollments = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { batchId, courseId, status, paymentStatus, search } = req.query as Record<string, string>;
  const filter: any = {};

  if (!isAdminOrSuperAdmin(req)) {
    const allowedBatchIds = await getMentorAssignedBatchIds(req.user!.userId);
    filter.batchId = { $in: allowedBatchIds };
  }
  if (batchId && batchId !== "all") filter.batchId = batchId;
  if (courseId && courseId !== "all") filter.courseId = courseId;
  if (status && status !== "all") filter.status = status;
  if (paymentStatus && paymentStatus !== "all") filter.paymentStatus = paymentStatus;

  const enrollments = await StudentEnrollment.find(filter)
    .populate("studentId", "studentId name email phone avatar status")
    .populate("courseId", "title code category")
    .populate("batchId", "name code startDate endDate status maxCapacity")
    .sort({ enrolledAt: -1 })
    .lean();

  const studentIds = enrollments
    .map((e: any) => e.studentId?._id)
    .filter(Boolean);

  const [progressDocs, feePlans] = await Promise.all([
    StudentProgress.find({ studentId: { $in: studentIds } })
      .select("studentId overallProgressPercent attendancePercentage assignmentCompletionPercentage")
      .lean(),
    StudentFeePlan.find({ studentId: { $in: studentIds } })
      .select("studentId totalAmountInr paidAmountInr pendingAmountInr")
      .lean(),
  ]);

  const progressMap = new Map(progressDocs.map((p) => [p.studentId.toString(), p]));
  const feeMap = new Map(feePlans.map((f) => [f.studentId.toString(), f]));

  let result = enrollments.map((e: any) => {
    const sid = e.studentId?._id?.toString();
    return {
      ...e,
      progress: sid ? progressMap.get(sid) || null : null,
      feePlan: sid ? feeMap.get(sid) || null : null,
    };
  });

  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (e: any) =>
        e.studentId?.name?.toLowerCase().includes(q) ||
        e.studentId?.email?.toLowerCase().includes(q) ||
        e.studentId?.studentId?.toLowerCase().includes(q)
    );
  }

  res.status(200).json(new ApiResponse(200, result, "Enrollments fetched"));
});

export const enrollStudentToBatch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { studentId, batchId, paymentStatus, notes, ignoreDeadline } = req.body;
  if (!studentId || !batchId) {
    throw new ApiError(400, "Student and batch are required");
  }

  const [student, batch] = await Promise.all([
    Student.findById(studentId),
    StudentBatch.findById(batchId),
  ]);
  if (!student) throw new ApiError(404, "Student not found");
  if (!batch) throw new ApiError(404, "Batch not found");

  if (["cancelled", "completed", "archived"].includes(batch.status)) {
    throw new ApiError(400, `Cannot enroll into a ${batch.status} batch`);
  }

  if (batch.enrollmentDeadline && !ignoreDeadline && new Date() > new Date(batch.enrollmentDeadline)) {
    throw new ApiError(400, "Batch enrollment deadline has passed");
  }

  const currentCount = await StudentEnrollment.countDocuments({ batchId: batch._id, status: "active" });
  if (currentCount >= batch.maxCapacity) {
    throw new ApiError(400, `Batch is full (${currentCount}/${batch.maxCapacity} capacity reached)`);
  }

  let enrollment = await StudentEnrollment.findOne({ studentId: student._id, courseId: batch.courseId });
  const historyEntry = {
    action: "enrolled" as const,
    toBatchId: batch._id as mongoose.Types.ObjectId,
    toCourseId: batch.courseId,
    reason: notes || "Enrolled to batch",
    changedBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
    changedByName: req.user?.name || "Admin",
    changedAt: new Date(),
  };

  if (enrollment) {
    enrollment.batchId = batch._id as mongoose.Types.ObjectId;
    enrollment.status = "active";
    if (paymentStatus) enrollment.paymentStatus = paymentStatus;
    if (notes) enrollment.notes = notes;
    enrollment.enrollmentHistory.push(historyEntry);
    await enrollment.save();
  } else {
    enrollment = await StudentEnrollment.create({
      studentId: student._id,
      courseId: batch.courseId,
      batchId: batch._id,
      status: "active",
      paymentStatus: paymentStatus || "Pending",
      enrolledBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
      notes: notes || "",
      enrollmentHistory: [historyEntry],
    });
  }

  student.courseId = batch.courseId;
  student.batchId = batch._id as mongoose.Types.ObjectId;
  if (batch.mentorId) student.mentorId = batch.mentorId;
  await student.save();

  await logLmsAudit(
    req,
    "STUDENT_ENROLLED",
    "StudentEnrollment",
    enrollment._id.toString(),
    { batchId: batch._id, batchName: batch.name, courseId: batch.courseId },
    student._id as mongoose.Types.ObjectId
  );

  res.status(201).json(new ApiResponse(201, enrollment, "Student enrolled in batch"));
});

export const bulkEnrollStudentsToBatch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { studentIds, batchId, paymentStatus } = req.body;
  if (!Array.isArray(studentIds) || studentIds.length === 0 || !batchId) {
    throw new ApiError(400, "Student IDs array and batch ID are required");
  }

  const batch = await StudentBatch.findById(batchId);
  if (!batch) throw new ApiError(404, "Batch not found");
  if (["cancelled", "completed", "archived"].includes(batch.status)) {
    throw new ApiError(400, `Cannot enroll into a ${batch.status} batch`);
  }

  const currentCount = await StudentEnrollment.countDocuments({ batchId: batch._id, status: "active" });
  const remaining = batch.maxCapacity - currentCount;
  if (studentIds.length > remaining) {
    throw new ApiError(
      400,
      `Cannot enroll ${studentIds.length} students. Only ${Math.max(0, remaining)} seat(s) remaining in this batch.`
    );
  }

  const enrolled: any[] = [];
  for (const sid of studentIds) {
    const student = await Student.findById(sid);
    if (!student) continue;

    let enrollment = await StudentEnrollment.findOne({ studentId: student._id, courseId: batch.courseId });
    const historyEntry = {
      action: "enrolled" as const,
      toBatchId: batch._id as mongoose.Types.ObjectId,
      toCourseId: batch.courseId,
      reason: "Bulk batch enrollment",
      changedBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
      changedByName: req.user?.name || "Admin",
      changedAt: new Date(),
    };

    if (enrollment) {
      enrollment.batchId = batch._id as mongoose.Types.ObjectId;
      enrollment.status = "active";
      if (paymentStatus) enrollment.paymentStatus = paymentStatus;
      enrollment.enrollmentHistory.push(historyEntry);
      await enrollment.save();
    } else {
      enrollment = await StudentEnrollment.create({
        studentId: student._id,
        courseId: batch.courseId,
        batchId: batch._id,
        status: "active",
        paymentStatus: paymentStatus || "Pending",
        enrolledBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
        enrollmentHistory: [historyEntry],
      });
    }

    student.courseId = batch.courseId;
    student.batchId = batch._id as mongoose.Types.ObjectId;
    if (batch.mentorId) student.mentorId = batch.mentorId;
    await student.save();
    enrolled.push(enrollment);
  }

  await logLmsAudit(req, "STUDENTS_BULK_ENROLLED", "StudentBatch", batch._id.toString(), {
    count: enrolled.length,
    batchName: batch.name,
  });

  res.status(201).json(new ApiResponse(201, { count: enrolled.length }, `${enrolled.length} students enrolled`));
});

export const transferStudentBatch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params; // enrollmentId
  const { targetBatchId, reason } = req.body;
  if (!targetBatchId) throw new ApiError(400, "Target batch ID is required");

  const [enrollment, targetBatch] = await Promise.all([
    StudentEnrollment.findById(id),
    StudentBatch.findById(targetBatchId),
  ]);
  if (!enrollment) throw new ApiError(404, "Enrollment not found");
  if (!targetBatch) throw new ApiError(404, "Target batch not found");

  if (["cancelled", "completed", "archived"].includes(targetBatch.status)) {
    throw new ApiError(400, `Cannot transfer to a ${targetBatch.status} batch`);
  }

  const targetCount = await StudentEnrollment.countDocuments({
    batchId: targetBatch._id,
    status: "active",
  });
  if (targetCount >= targetBatch.maxCapacity) {
    throw new ApiError(400, `Target batch is full (${targetCount}/${targetBatch.maxCapacity})`);
  }

  const fromBatchId = enrollment.batchId;
  const fromCourseId = enrollment.courseId;

  enrollment.enrollmentHistory.push({
    action: "transferred",
    fromBatchId,
    toBatchId: targetBatch._id as mongoose.Types.ObjectId,
    fromCourseId,
    toCourseId: targetBatch.courseId,
    reason: reason || "Batch transfer",
    changedBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
    changedByName: req.user?.name || "Admin",
    changedAt: new Date(),
  });

  enrollment.batchId = targetBatch._id as mongoose.Types.ObjectId;
  enrollment.courseId = targetBatch.courseId;
  enrollment.status = "active";
  await enrollment.save();

  await Student.updateOne(
    { _id: enrollment.studentId },
    {
      $set: {
        batchId: targetBatch._id,
        courseId: targetBatch.courseId,
        ...(targetBatch.mentorId ? { mentorId: targetBatch.mentorId } : {}),
      },
    }
  );

  await logLmsAudit(
    req,
    "STUDENT_TRANSFERRED",
    "StudentEnrollment",
    enrollment._id.toString(),
    { fromBatchId, toBatchId: targetBatch._id, reason },
    enrollment.studentId
  );

  res.status(200).json(new ApiResponse(200, enrollment, "Student transferred to new batch"));
});

export const removeStudentFromBatch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body || {};

  const enrollment = await StudentEnrollment.findById(id);
  if (!enrollment) throw new ApiError(404, "Enrollment not found");

  enrollment.enrollmentHistory.push({
    action: "removed",
    fromBatchId: enrollment.batchId,
    fromCourseId: enrollment.courseId,
    reason: reason || "Removed from batch",
    changedBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
    changedByName: req.user?.name || "Admin",
    changedAt: new Date(),
  });
  enrollment.status = "dropped";
  await enrollment.save();

  await Student.updateOne(
    { _id: enrollment.studentId, batchId: enrollment.batchId },
    { $unset: { batchId: "" } }
  );

  await logLmsAudit(
    req,
    "STUDENT_REMOVED_FROM_BATCH",
    "StudentEnrollment",
    enrollment._id.toString(),
    { reason },
    enrollment.studentId
  );

  res.status(200).json(new ApiResponse(200, enrollment, "Student removed from batch"));
});

export const updateEnrollmentPaymentStatus = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { paymentStatus } = req.body;
    if (!["Pending", "Partial", "Paid", "Waived"].includes(paymentStatus)) {
      throw new ApiError(400, "Invalid payment status");
    }

    const enrollment = await StudentEnrollment.findByIdAndUpdate(
      id,
      { $set: { paymentStatus } },
      { new: true }
    );
    if (!enrollment) throw new ApiError(404, "Enrollment not found");

    await logLmsAudit(
      req,
      "ENROLLMENT_PAYMENT_UPDATED",
      "StudentEnrollment",
      enrollment._id.toString(),
      { paymentStatus },
      enrollment.studentId
    );

    res.status(200).json(new ApiResponse(200, enrollment, "Payment status updated"));
  }
);

// ==================== 6. CLASS SESSIONS & SCHEDULING ====================

export const listClassSessions = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { batchId, courseId, status, fromDate, toDate } = req.query as Record<string, string>;
  const filter: any = {};

  if (!isAdminOrSuperAdmin(req)) {
    const allowedBatchIds = await getMentorAssignedBatchIds(req.user!.userId);
    filter.batchId = { $in: allowedBatchIds };
  }
  if (batchId && batchId !== "all") filter.batchId = batchId;
  if (courseId && courseId !== "all") filter.courseId = courseId;
  if (status && status !== "all") filter.status = status;
  if (fromDate || toDate) {
    filter.sessionDate = {};
    if (fromDate) filter.sessionDate.$gte = new Date(fromDate);
    if (toDate) filter.sessionDate.$lte = new Date(toDate);
  }

  const sessions = await ClassSession.find(filter)
    .populate("courseId", "title code")
    .populate("batchId", "name code mode")
    .populate("mentorId", "name email avatar")
    .populate("materialIds", "title type externalUrl")
    .sort({ sessionDate: 1, startTime: 1 })
    .lean();

  res.status(200).json(new ApiResponse(200, sessions, "Class sessions fetched"));
});

export const createClassSession = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    batchId,
    title,
    description,
    sessionDate,
    startTime,
    endTime,
    mentorId,
    mode,
    meetingLink,
    moduleId,
    lessonId,
  } = req.body;

  if (!batchId || !title?.trim() || !sessionDate || !startTime || !endTime) {
    throw new ApiError(400, "Batch, title, date, start time, and end time are required");
  }

  const batch = await assertBatchAccess(req, batchId);

  const session = await ClassSession.create({
    sessionCode: generateCode("CLS"),
    batchId: batch._id,
    courseId: batch.courseId,
    mentorId: mentorId || batch.mentorId || undefined,
    moduleId: moduleId || undefined,
    lessonId: lessonId || undefined,
    title: title.trim(),
    description: description || "",
    sessionDate: new Date(sessionDate),
    startTime,
    endTime,
    mode: mode || batch.mode || "Online",
    meetingLink: meetingLink || batch.meetingLink || "",
    status: "Scheduled",
    createdBy: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : undefined,
  });

  await notifyBatchParticipants(
    batch._id as mongoose.Types.ObjectId,
    `New Class Scheduled: ${session.title}`,
    `${session.title} on ${new Date(session.sessionDate).toDateString()} (${session.startTime} - ${session.endTime})`
  );

  await logLmsAudit(req, "CLASS_SESSION_CREATED", "ClassSession", session._id.toString(), {
    batchId: batch._id,
    title: session.title,
    sessionDate: session.sessionDate,
  });

  res.status(201).json(new ApiResponse(201, session, "Class session scheduled"));
});

export const rescheduleClassSession = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { sessionDate, startTime, endTime, meetingLink, reason } = req.body;

    const session = await ClassSession.findById(id);
    if (!session) throw new ApiError(404, "Class session not found");
    await assertBatchAccess(req, session.batchId.toString());

    session.rescheduledFrom = {
      sessionDate: session.sessionDate,
      startTime: session.startTime,
      endTime: session.endTime,
      reason: reason || "",
    };
    if (sessionDate) session.sessionDate = new Date(sessionDate);
    if (startTime) session.startTime = startTime;
    if (endTime) session.endTime = endTime;
    if (meetingLink !== undefined) session.meetingLink = meetingLink;
    session.status = "Rescheduled";
    await session.save();

    await notifyBatchParticipants(
      session.batchId,
      `Class Rescheduled: ${session.title}`,
      `${session.title} moved to ${new Date(session.sessionDate).toDateString()} (${session.startTime} - ${session.endTime}).`
    );

    await logLmsAudit(req, "CLASS_SESSION_RESCHEDULED", "ClassSession", session._id.toString(), {
      reason,
      newDate: session.sessionDate,
    });

    res.status(200).json(new ApiResponse(200, session, "Class session rescheduled"));
  }
);

export const cancelClassSession = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body || {};

  const session = await ClassSession.findById(id);
  if (!session) throw new ApiError(404, "Class session not found");
  await assertBatchAccess(req, session.batchId.toString());

  session.status = "Cancelled";
  session.cancellationReason = reason || "Cancelled by instructor/admin";
  await session.save();

  await notifyBatchParticipants(
    session.batchId,
    `Class Cancelled: ${session.title}`,
    `${session.title} scheduled for ${new Date(session.sessionDate).toDateString()} has been cancelled. ${reason || ""}`
  );

  await logLmsAudit(req, "CLASS_SESSION_CANCELLED", "ClassSession", session._id.toString(), {
    reason,
  });

  res.status(200).json(new ApiResponse(200, session, "Class session cancelled"));
});

export const getSessionAttendance = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params; // classSessionId
  const session = await ClassSession.findById(id)
    .populate("batchId", "name code")
    .populate("courseId", "title code")
    .lean();
  if (!session) throw new ApiError(404, "Class session not found");
  await assertBatchAccess(req, (session.batchId as any)._id?.toString() || session.batchId.toString());

  const batchId = (session.batchId as any)._id || session.batchId;
  const enrollments = await StudentEnrollment.find({ batchId, status: "active" })
    .populate("studentId", "studentId name email avatar")
    .lean();

  const records = session.attendanceSessionId
    ? await AttendanceRecord.find({ sessionId: session.attendanceSessionId }).lean()
    : [];

  const recordMap = new Map(records.map((r) => [r.studentId.toString(), r]));
  const roster = enrollments.map((e: any) => ({
    student: e.studentId,
    record: e.studentId ? recordMap.get(e.studentId._id.toString()) || null : null,
  }));

  res.status(200).json(new ApiResponse(200, { session, roster }, "Session attendance fetched"));
});

export const recordSessionAttendance = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params; // classSessionId
    const { entries } = req.body as {
      entries: Array<{ studentId: string; status: "Present" | "Absent" | "Late" | "Excused"; remarks?: string }>;
    };
    if (!Array.isArray(entries) || entries.length === 0) {
      throw new ApiError(400, "Attendance entries are required");
    }

    const classSession = await ClassSession.findById(id);
    if (!classSession) throw new ApiError(404, "Class session not found");
    await assertBatchAccess(req, classSession.batchId.toString());

    const dateStr = new Date(classSession.sessionDate).toISOString().slice(0, 10);
    let attSession = classSession.attendanceSessionId
      ? await AttendanceSession.findById(classSession.attendanceSessionId)
      : null;

    if (!attSession) {
      attSession = await AttendanceSession.findOneAndUpdate(
        {
          batchId: classSession.batchId,
          date: dateStr,
          title: classSession.title,
        },
        {
          $setOnInsert: {
            batchId: classSession.batchId,
            courseId: classSession.courseId,
            date: dateStr,
            sessionDate: classSession.sessionDate,
            title: classSession.title,
            scheduledStartTime: classSession.startTime,
            scheduledEndTime: classSession.endTime,
            createdBy: new mongoose.Types.ObjectId(req.user!.userId),
          },
        },
        { upsert: true, new: true }
      );
      if (!attSession) throw new ApiError(500, "Failed to create attendance session");
      classSession.attendanceSessionId = attSession._id as mongoose.Types.ObjectId;
      await classSession.save();
    }

    for (const entry of entries) {
      const existing = await AttendanceRecord.findOne({
        sessionId: attSession._id,
        studentId: entry.studentId,
      });

      if (existing) {
        existing.history.push({
          previousStatus: existing.status,
          newStatus: entry.status,
          reason: entry.remarks || "Updated in LMS session",
          changedBy: new mongoose.Types.ObjectId(req.user!.userId),
          changedByName: req.user!.name || "Admin",
          changedAt: new Date(),
        });
        existing.status = entry.status;
        existing.remarks = entry.remarks || "";
        existing.markedBy = new mongoose.Types.ObjectId(req.user!.userId);
        existing.markedAt = new Date();
        await existing.save();
      } else {
        await AttendanceRecord.create({
          sessionId: attSession._id,
          studentId: entry.studentId,
          batchId: classSession.batchId,
          date: dateStr,
          status: entry.status,
          remarks: entry.remarks || "",
          markedBy: new mongoose.Types.ObjectId(req.user!.userId),
          markedAt: new Date(),
        });
      }

      // Recompute attendance percentage on StudentProgress
      const allRecords = await AttendanceRecord.find({ studentId: entry.studentId })
        .select("status")
        .lean();
      const attended = allRecords.filter((r) => r.status === "Present" || r.status === "Late").length;
      const attPct = allRecords.length > 0 ? Math.round((attended / allRecords.length) * 100) : 0;
      await StudentProgress.updateOne(
        { studentId: entry.studentId },
        { $set: { attendancePercentage: attPct, batchId: classSession.batchId } },
        { upsert: true }
      );
    }

    await logLmsAudit(req, "SESSION_ATTENDANCE_RECORDED", "ClassSession", classSession._id.toString(), {
      count: entries.length,
    });

    res.status(200).json(new ApiResponse(200, { recorded: entries.length }, "Attendance recorded"));
  }
);

// ==================== 7. PROGRESS & REPORTS ====================

export const getLmsReports = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const isAdmin = isAdminOrSuperAdmin(req);
  const mentorBatchIds = isAdmin ? null : await getMentorAssignedBatchIds(req.user!.userId);
  const batchFilter: any = mentorBatchIds ? { _id: { $in: mentorBatchIds } } : {};

  const [batches, enrollments, progressList, assignments] = await Promise.all([
    StudentBatch.find(batchFilter)
      .populate("courseId", "title code")
      .populate("mentorId", "name")
      .lean(),
    StudentEnrollment.find(mentorBatchIds ? { batchId: { $in: mentorBatchIds } } : {})
      .populate("studentId", "studentId name email status")
      .populate("courseId", "title code")
      .populate("batchId", "name code")
      .lean(),
    StudentProgress.find().lean(),
    TaskAssignment.find().select("studentId status").lean(),
  ]);

  const progressMap = new Map(progressList.map((p) => [p.studentId.toString(), p]));
  const assignMap = new Map<string, { total: number; completed: number }>();
  for (const a of assignments) {
    const sid = a.studentId.toString();
    const cur = assignMap.get(sid) || { total: 0, completed: 0 };
    cur.total += 1;
    if (["Approved", "Completed", "Evaluated"].includes(a.status)) cur.completed += 1;
    assignMap.set(sid, cur);
  }

  const batchUtilization = batches.map((b) => {
    const activeCount = enrollments.filter(
      (e: any) => e.batchId?._id?.toString() === b._id.toString() && e.status === "active"
    ).length;
    return {
      _id: b._id,
      code: b.code,
      name: b.name,
      courseTitle: (b.courseId as any)?.title || "-",
      mentorName: (b.mentorId as any)?.name || "Unassigned",
      status: b.status,
      enrolled: activeCount,
      maxCapacity: b.maxCapacity,
      utilizationPercent: b.maxCapacity > 0 ? Math.round((activeCount / b.maxCapacity) * 100) : 0,
    };
  });

  const studentReports = enrollments.map((e: any) => {
    const sid = e.studentId?._id?.toString();
    const prog = sid ? progressMap.get(sid) : null;
    const taskStat = sid ? assignMap.get(sid) || { total: 0, completed: 0 } : { total: 0, completed: 0 };
    return {
      enrollmentId: e._id,
      student: e.studentId,
      course: e.courseId,
      batch: e.batchId,
      enrollmentStatus: e.status,
      paymentStatus: e.paymentStatus,
      overallProgressPercent: prog?.overallProgressPercent || 0,
      attendancePercentage: prog?.attendancePercentage || 0,
      assignmentsCompleted: taskStat.completed,
      assignmentsTotal: taskStat.total,
      rating: prog?.rating || null,
    };
  });

  res.status(200).json(
    new ApiResponse(200, { batchUtilization, studentReports }, "LMS reports generated")
  );
});
