"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLmsReports = exports.recordSessionAttendance = exports.getSessionAttendance = exports.cancelClassSession = exports.rescheduleClassSession = exports.createClassSession = exports.listClassSessions = exports.updateEnrollmentPaymentStatus = exports.removeStudentFromBatch = exports.transferStudentBatch = exports.bulkEnrollStudentsToBatch = exports.enrollStudentToBatch = exports.listLmsEnrollments = exports.getMentorMyProfile = exports.updateLmsMentor = exports.createLmsMentor = exports.listLmsMentors = exports.updateBatchStatus = exports.assignBatchMentor = exports.updateLmsBatch = exports.createLmsBatch = exports.getLmsBatchDetail = exports.listLmsBatches = exports.deleteCourseLesson = exports.updateCourseLesson = exports.createCourseLesson = exports.deleteCourseModule = exports.updateCourseModule = exports.createCourseModule = exports.deleteLmsCourse = exports.updateLmsCourseStatus = exports.duplicateLmsCourse = exports.updateLmsCourse = exports.createLmsCourse = exports.getLmsCourseDetail = exports.listLmsCourses = exports.getLmsOverview = void 0;
const crypto_1 = __importDefault(require("crypto"));
const mongoose_1 = __importDefault(require("mongoose"));
const async_handler_js_1 = require("../utils/async-handler.js");
const api_error_js_1 = require("../utils/api-error.js");
const api_response_js_1 = require("../utils/api-response.js");
const user_model_js_1 = require("../models/user.model.js");
const student_model_js_1 = require("../models/student.model.js");
const student_course_model_js_1 = require("../models/student-course.model.js");
const course_module_model_js_1 = require("../models/course-module.model.js");
const course_lesson_model_js_1 = require("../models/course-lesson.model.js");
const student_batch_model_js_1 = require("../models/student-batch.model.js");
const batch_mentor_model_js_1 = require("../models/batch-mentor.model.js");
const mentor_profile_model_js_1 = require("../models/mentor-profile.model.js");
const student_enrollment_model_js_1 = require("../models/student-enrollment.model.js");
const class_session_model_js_1 = require("../models/class-session.model.js");
const attendance_session_model_js_1 = require("../models/attendance-session.model.js");
const attendance_record_model_js_1 = require("../models/attendance-record.model.js");
const student_progress_model_js_1 = require("../models/student-progress.model.js");
const student_notification_model_js_1 = require("../models/student-notification.model.js");
const student_audit_log_model_js_1 = require("../models/student-audit-log.model.js");
const student_fee_plan_model_js_1 = require("../models/student-fee-plan.model.js");
const task_assignment_model_js_1 = require("../models/task-assignment.model.js");
function isAdminOrSuperAdmin(req) {
    const role = req.user?.role;
    return role === "SUPER_ADMIN" || role === "ADMIN";
}
function generateCode(prefix) {
    const rand = crypto_1.default.randomBytes(3).toString("hex").toUpperCase();
    return `${prefix}-${rand}`;
}
async function logLmsAudit(req, action, entityType, entityId, details, studentId) {
    await student_audit_log_model_js_1.StudentAuditLog.create({
        actorUserId: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
        actorName: req.user?.name || "System",
        actorRole: req.user?.role || "SYSTEM",
        studentId,
        action,
        entityType,
        entityId,
        details,
        ipAddress: req.ip || "127.0.0.1",
    }).catch(() => { });
}
async function getMentorAssignedBatchIds(userId) {
    const [directBatches, mappedBatches] = await Promise.all([
        student_batch_model_js_1.StudentBatch.find({ mentorId: userId }).select("_id").lean(),
        batch_mentor_model_js_1.BatchMentor.find({ mentorId: userId, isActive: true }).select("batchId").lean(),
    ]);
    const set = new Set();
    directBatches.forEach((b) => set.add(b._id.toString()));
    mappedBatches.forEach((b) => set.add(b.batchId.toString()));
    return Array.from(set).map((id) => new mongoose_1.default.Types.ObjectId(id));
}
async function assertBatchAccess(req, batchId) {
    const batch = await student_batch_model_js_1.StudentBatch.findById(batchId);
    if (!batch)
        throw new api_error_js_1.ApiError(404, "Batch not found");
    if (isAdminOrSuperAdmin(req))
        return batch;
    const isPrimary = batch.mentorId?.toString() === req.user.userId;
    const isMapped = await batch_mentor_model_js_1.BatchMentor.exists({
        batchId: batch._id,
        mentorId: req.user.userId,
        isActive: true,
    });
    if (!isPrimary && !isMapped) {
        throw new api_error_js_1.ApiError(403, "Access denied. You are not assigned to this batch.");
    }
    return batch;
}
async function recalculateCourseTotals(courseId) {
    const [totalModules, totalLessons] = await Promise.all([
        course_module_model_js_1.CourseModule.countDocuments({ courseId }),
        course_lesson_model_js_1.CourseLesson.countDocuments({ courseId }),
    ]);
    await student_course_model_js_1.StudentCourse.updateOne({ _id: courseId }, { $set: { totalModules, totalLessons } });
    return { totalModules, totalLessons };
}
async function notifyBatchParticipants(batchId, title, message, link = "/student/calendar") {
    const [enrollments, batch] = await Promise.all([
        student_enrollment_model_js_1.StudentEnrollment.find({ batchId, status: "active" }).select("studentId").lean(),
        student_batch_model_js_1.StudentBatch.findById(batchId).select("mentorId").lean(),
    ]);
    const studentIds = enrollments.map((e) => e.studentId);
    const students = studentIds.length > 0
        ? await student_model_js_1.Student.find({ _id: { $in: studentIds }, userId: { $ne: null } })
            .select("userId")
            .lean()
        : [];
    const userIds = new Set();
    students.forEach((s) => {
        if (s.userId)
            userIds.add(s.userId.toString());
    });
    if (batch?.mentorId) {
        userIds.add(batch.mentorId.toString());
    }
    if (userIds.size === 0)
        return;
    await student_notification_model_js_1.StudentNotification.insertMany(Array.from(userIds).map((uid) => ({
        userId: new mongoose_1.default.Types.ObjectId(uid),
        type: "class_session",
        title,
        message,
        link,
        isRead: false,
    }))).catch(() => { });
}
// ==================== 1. LMS OVERVIEW ====================
exports.getLmsOverview = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const isAdmin = isAdminOrSuperAdmin(req);
    const mentorBatchIds = isAdmin ? null : await getMentorAssignedBatchIds(req.user.userId);
    const batchFilter = mentorBatchIds ? { _id: { $in: mentorBatchIds } } : {};
    const enrollmentFilter = mentorBatchIds
        ? { batchId: { $in: mentorBatchIds }, status: "active" }
        : { status: "active" };
    const sessionFilter = mentorBatchIds
        ? { batchId: { $in: mentorBatchIds } }
        : {};
    const [totalCourses, publishedCourses, draftCourses, archivedCourses, totalBatches, activeBatches, upcomingBatches, completedBatches, activeEnrollmentsCount, activeMentorsCount, upcomingSessions, recentAuditLogs,] = await Promise.all([
        student_course_model_js_1.StudentCourse.countDocuments(),
        student_course_model_js_1.StudentCourse.countDocuments({ status: "Published" }),
        student_course_model_js_1.StudentCourse.countDocuments({ status: "Draft" }),
        student_course_model_js_1.StudentCourse.countDocuments({ status: "Archived" }),
        student_batch_model_js_1.StudentBatch.countDocuments(batchFilter),
        student_batch_model_js_1.StudentBatch.countDocuments({ ...batchFilter, status: "active" }),
        student_batch_model_js_1.StudentBatch.countDocuments({ ...batchFilter, status: "upcoming" }),
        student_batch_model_js_1.StudentBatch.countDocuments({ ...batchFilter, status: "completed" }),
        student_enrollment_model_js_1.StudentEnrollment.countDocuments(enrollmentFilter),
        user_model_js_1.User.countDocuments({ role: "MENTOR", status: "active" }),
        class_session_model_js_1.ClassSession.find({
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
            ? student_audit_log_model_js_1.StudentAuditLog.find().sort({ createdAt: -1 }).limit(12).lean()
            : Promise.resolve([]),
    ]);
    res.status(200).json(new api_response_js_1.ApiResponse(200, {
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
    }, "LMS overview fetched"));
});
// ==================== 2. COURSES MANAGEMENT ====================
exports.listLmsCourses = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { category, level, courseType, status, search } = req.query;
    const filter = {};
    if (category && category !== "all")
        filter.category = category;
    if (level && level !== "all")
        filter.level = level;
    if (courseType && courseType !== "all")
        filter.courseType = courseType;
    if (status && status !== "all")
        filter.status = status;
    if (search?.trim()) {
        const regex = new RegExp(search.trim(), "i");
        filter.$or = [{ title: regex }, { code: regex }, { shortDescription: regex }];
    }
    const courses = await student_course_model_js_1.StudentCourse.find(filter).sort({ createdAt: -1 }).lean();
    const courseIds = courses.map((c) => c._id);
    const [batchCounts, enrollmentCounts] = await Promise.all([
        student_batch_model_js_1.StudentBatch.aggregate([
            { $match: { courseId: { $in: courseIds } } },
            { $group: { _id: "$courseId", count: { $sum: 1 } } },
        ]),
        student_enrollment_model_js_1.StudentEnrollment.aggregate([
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
    res.status(200).json(new api_response_js_1.ApiResponse(200, enriched, "Courses fetched"));
});
exports.getLmsCourseDetail = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const course = await student_course_model_js_1.StudentCourse.findById(id).lean();
    if (!course)
        throw new api_error_js_1.ApiError(404, "Course not found");
    const [modules, lessons, batches, enrolledCount] = await Promise.all([
        course_module_model_js_1.CourseModule.find({ courseId: id }).sort({ order: 1, createdAt: 1 }).lean(),
        course_lesson_model_js_1.CourseLesson.find({ courseId: id }).sort({ order: 1, createdAt: 1 }).lean(),
        student_batch_model_js_1.StudentBatch.find({ courseId: id })
            .populate("mentorId", "name email avatar")
            .sort({ startDate: -1 })
            .lean(),
        student_enrollment_model_js_1.StudentEnrollment.countDocuments({ courseId: id, status: "active" }),
    ]);
    res.status(200).json(new api_response_js_1.ApiResponse(200, { course, modules, lessons, batches, enrolledCount }, "Course details fetched"));
});
exports.createLmsCourse = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const body = req.body || {};
    if (!body.title?.trim()) {
        throw new api_error_js_1.ApiError(400, "Course name is required");
    }
    let code = (body.code || "").trim().toUpperCase();
    if (!code) {
        code = generateCode("CRS");
    }
    const existing = await student_course_model_js_1.StudentCourse.findOne({ code });
    if (existing) {
        throw new api_error_js_1.ApiError(409, `Course code ${code} already exists`);
    }
    const status = body.status || "Draft";
    const course = await student_course_model_js_1.StudentCourse.create({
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
        discountFee: body.discountFee !== undefined && body.discountFee !== "" && body.discountFee !== null
            ? Number(body.discountFee)
            : null,
        prerequisites: Array.isArray(body.prerequisites)
            ? body.prerequisites
            : typeof body.prerequisites === "string"
                ? body.prerequisites.split("\n").map((s) => s.trim()).filter(Boolean)
                : [],
        learningOutcomes: Array.isArray(body.learningOutcomes)
            ? body.learningOutcomes
            : typeof body.learningOutcomes === "string"
                ? body.learningOutcomes.split("\n").map((s) => s.trim()).filter(Boolean)
                : [],
        courseType: body.courseType || "Live",
        certificateAvailable: body.certificateAvailable !== false,
        status,
        isActive: status === "Published",
        createdBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
    });
    await logLmsAudit(req, "COURSE_CREATED", "StudentCourse", course._id.toString(), {
        code: course.code,
        title: course.title,
    });
    res.status(201).json(new api_response_js_1.ApiResponse(201, course, "Course created successfully"));
});
exports.updateLmsCourse = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const course = await student_course_model_js_1.StudentCourse.findById(id);
    if (!course)
        throw new api_error_js_1.ApiError(404, "Course not found");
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
            course[key] = body[key];
        }
    }
    if (body.durationWeeks !== undefined)
        course.durationWeeks = Number(body.durationWeeks) || 12;
    if (body.courseFee !== undefined)
        course.courseFee = Number(body.courseFee) || 0;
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
    res.status(200).json(new api_response_js_1.ApiResponse(200, course, "Course updated successfully"));
});
exports.duplicateLmsCourse = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const source = await student_course_model_js_1.StudentCourse.findById(id).lean();
    if (!source)
        throw new api_error_js_1.ApiError(404, "Source course not found");
    const newCode = generateCode("CRS");
    const clonedCourse = await student_course_model_js_1.StudentCourse.create({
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
        createdBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
    });
    const modules = await course_module_model_js_1.CourseModule.find({ courseId: id }).sort({ order: 1 }).lean();
    for (const mod of modules) {
        const newMod = await course_module_model_js_1.CourseModule.create({
            courseId: clonedCourse._id,
            title: mod.title,
            description: mod.description,
            order: mod.order,
            isPublished: mod.isPublished,
        });
        const lessons = await course_lesson_model_js_1.CourseLesson.find({ moduleId: mod._id }).sort({ order: 1 }).lean();
        if (lessons.length > 0) {
            await course_lesson_model_js_1.CourseLesson.insertMany(lessons.map((l) => ({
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
            })));
        }
    }
    await recalculateCourseTotals(clonedCourse._id);
    await logLmsAudit(req, "COURSE_DUPLICATED", "StudentCourse", clonedCourse._id.toString(), {
        sourceCourseId: id,
        newCode,
    });
    res.status(201).json(new api_response_js_1.ApiResponse(201, clonedCourse, "Course duplicated as Draft"));
});
exports.updateLmsCourseStatus = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    if (!["Draft", "Published", "Archived"].includes(status)) {
        throw new api_error_js_1.ApiError(400, "Invalid course status");
    }
    const course = await student_course_model_js_1.StudentCourse.findById(id);
    if (!course)
        throw new api_error_js_1.ApiError(404, "Course not found");
    course.status = status;
    course.isActive = status === "Published";
    await course.save();
    await logLmsAudit(req, "COURSE_STATUS_CHANGED", "StudentCourse", course._id.toString(), {
        status,
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, course, `Course marked as ${status}`));
});
exports.deleteLmsCourse = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const course = await student_course_model_js_1.StudentCourse.findById(id);
    if (!course)
        throw new api_error_js_1.ApiError(404, "Course not found");
    const [activeEnrollments, activeBatches, assignedStudents] = await Promise.all([
        student_enrollment_model_js_1.StudentEnrollment.countDocuments({ courseId: id, status: { $in: ["active", "completed"] } }),
        student_batch_model_js_1.StudentBatch.countDocuments({ courseId: id, status: { $in: ["upcoming", "active"] } }),
        student_model_js_1.Student.countDocuments({ courseId: id }),
    ]);
    if (activeEnrollments > 0 || activeBatches > 0 || assignedStudents > 0) {
        throw new api_error_js_1.ApiError(400, `Cannot delete course: it has ${activeEnrollments} active/completed enrollment(s) and ${activeBatches} active/upcoming batch(es). Archive the course instead.`);
    }
    await Promise.all([
        course_lesson_model_js_1.CourseLesson.deleteMany({ courseId: id }),
        course_module_model_js_1.CourseModule.deleteMany({ courseId: id }),
        student_course_model_js_1.StudentCourse.deleteOne({ _id: id }),
    ]);
    await logLmsAudit(req, "COURSE_DELETED", "StudentCourse", String(id), {
        code: course.code,
        title: course.title,
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, null, "Course deleted safely"));
});
// ==================== MODULES & LESSONS ====================
exports.createCourseModule = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const courseId = String(req.params.courseId);
    const { title, description, order } = req.body;
    if (!title?.trim())
        throw new api_error_js_1.ApiError(400, "Module title is required");
    const course = await student_course_model_js_1.StudentCourse.findById(courseId);
    if (!course)
        throw new api_error_js_1.ApiError(404, "Course not found");
    const existingCount = await course_module_model_js_1.CourseModule.countDocuments({ courseId });
    const mod = await course_module_model_js_1.CourseModule.create({
        courseId,
        title: title.trim(),
        description: description || "",
        order: Number(order) || existingCount + 1,
    });
    await recalculateCourseTotals(courseId);
    res.status(201).json(new api_response_js_1.ApiResponse(201, mod, "Module added"));
});
exports.updateCourseModule = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { moduleId } = req.params;
    const mod = await course_module_model_js_1.CourseModule.findByIdAndUpdate(moduleId, req.body, { new: true });
    if (!mod)
        throw new api_error_js_1.ApiError(404, "Module not found");
    res.status(200).json(new api_response_js_1.ApiResponse(200, mod, "Module updated"));
});
exports.deleteCourseModule = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { moduleId } = req.params;
    const mod = await course_module_model_js_1.CourseModule.findById(moduleId);
    if (!mod)
        throw new api_error_js_1.ApiError(404, "Module not found");
    await course_lesson_model_js_1.CourseLesson.deleteMany({ moduleId });
    await course_module_model_js_1.CourseModule.deleteOne({ _id: moduleId });
    await recalculateCourseTotals(mod.courseId);
    res.status(200).json(new api_response_js_1.ApiResponse(200, null, "Module deleted"));
});
exports.createCourseLesson = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { moduleId } = req.params;
    const mod = await course_module_model_js_1.CourseModule.findById(moduleId);
    if (!mod)
        throw new api_error_js_1.ApiError(404, "Module not found");
    const { title, description, contentType, durationMinutes, videoUrl, resourceUrl, order, isFreePreview } = req.body;
    if (!title?.trim())
        throw new api_error_js_1.ApiError(400, "Lesson title is required");
    const existingCount = await course_lesson_model_js_1.CourseLesson.countDocuments({ moduleId });
    const lesson = await course_lesson_model_js_1.CourseLesson.create({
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
    res.status(201).json(new api_response_js_1.ApiResponse(201, lesson, "Lesson added"));
});
exports.updateCourseLesson = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { lessonId } = req.params;
    const lesson = await course_lesson_model_js_1.CourseLesson.findByIdAndUpdate(lessonId, req.body, { new: true });
    if (!lesson)
        throw new api_error_js_1.ApiError(404, "Lesson not found");
    res.status(200).json(new api_response_js_1.ApiResponse(200, lesson, "Lesson updated"));
});
exports.deleteCourseLesson = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { lessonId } = req.params;
    const lesson = await course_lesson_model_js_1.CourseLesson.findById(lessonId);
    if (!lesson)
        throw new api_error_js_1.ApiError(404, "Lesson not found");
    await course_lesson_model_js_1.CourseLesson.deleteOne({ _id: lessonId });
    await recalculateCourseTotals(lesson.courseId);
    res.status(200).json(new api_response_js_1.ApiResponse(200, null, "Lesson deleted"));
});
// ==================== 3. BATCHES MANAGEMENT ====================
exports.listLmsBatches = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { courseId, mentorId, status, mode, search } = req.query;
    const filter = {};
    if (!isAdminOrSuperAdmin(req)) {
        const allowedBatchIds = await getMentorAssignedBatchIds(req.user.userId);
        filter._id = { $in: allowedBatchIds };
    }
    if (courseId && courseId !== "all")
        filter.courseId = courseId;
    if (mentorId && mentorId !== "all")
        filter.mentorId = mentorId;
    if (status && status !== "all")
        filter.status = status.toLowerCase();
    if (mode && mode !== "all")
        filter.mode = mode;
    if (search?.trim()) {
        const regex = new RegExp(search.trim(), "i");
        filter.$or = [{ name: regex }, { code: regex }];
    }
    const batches = await student_batch_model_js_1.StudentBatch.find(filter)
        .populate("courseId", "title code category level")
        .populate("mentorId", "name email avatar phone status")
        .sort({ startDate: -1 })
        .lean();
    const batchIds = batches.map((b) => b._id);
    const enrollCounts = await student_enrollment_model_js_1.StudentEnrollment.aggregate([
        { $match: { batchId: { $in: batchIds }, status: "active" } },
        { $group: { _id: "$batchId", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(enrollCounts.map((e) => [e._id.toString(), e.count]));
    const enriched = batches.map((b) => ({
        ...b,
        enrolledCount: countMap.get(b._id.toString()) || 0,
    }));
    res.status(200).json(new api_response_js_1.ApiResponse(200, enriched, "Batches fetched"));
});
exports.getLmsBatchDetail = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const id = String(req.params.id);
    await assertBatchAccess(req, id);
    const batch = await student_batch_model_js_1.StudentBatch.findById(id)
        .populate("courseId", "title code category level duration")
        .populate("mentorId", "name email avatar phone")
        .lean();
    const [enrollments, sessions, mentorHistory, attendanceCount] = await Promise.all([
        student_enrollment_model_js_1.StudentEnrollment.find({ batchId: id, status: { $in: ["active", "completed"] } })
            .populate("studentId", "studentId name email phone avatar status")
            .sort({ enrolledAt: -1 })
            .lean(),
        class_session_model_js_1.ClassSession.find({ batchId: id })
            .populate("mentorId", "name email")
            .sort({ sessionDate: 1, startTime: 1 })
            .lean(),
        batch_mentor_model_js_1.BatchMentor.find({ batchId: id })
            .populate("mentorId", "name email avatar")
            .sort({ assignedAt: -1 })
            .lean(),
        attendance_record_model_js_1.AttendanceRecord.countDocuments({ batchId: id }),
    ]);
    res.status(200).json(new api_response_js_1.ApiResponse(200, { batch, enrollments, sessions, mentorHistory, attendanceCount }, "Batch details fetched"));
});
exports.createLmsBatch = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const body = req.body || {};
    if (!body.name?.trim() || !body.courseId || !body.startDate) {
        throw new api_error_js_1.ApiError(400, "Batch name, course, and start date are required");
    }
    const course = await student_course_model_js_1.StudentCourse.findById(body.courseId);
    if (!course)
        throw new api_error_js_1.ApiError(404, "Selected course not found");
    if (body.mentorId) {
        const mentor = await user_model_js_1.User.findOne({ _id: body.mentorId, role: "MENTOR", status: "active" });
        if (!mentor)
            throw new api_error_js_1.ApiError(400, "Selected mentor is not active or not found");
    }
    let code = (body.code || "").trim().toUpperCase();
    if (!code)
        code = generateCode("BCH");
    if (await student_batch_model_js_1.StudentBatch.findOne({ code })) {
        throw new api_error_js_1.ApiError(409, `Batch ID ${code} already exists`);
    }
    const batch = await student_batch_model_js_1.StudentBatch.create({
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
        createdBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
    });
    if (body.mentorId) {
        await batch_mentor_model_js_1.BatchMentor.create({
            batchId: batch._id,
            courseId: batch.courseId,
            mentorId: body.mentorId,
            role: "primary",
            isActive: true,
            assignedBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
        });
    }
    await logLmsAudit(req, "BATCH_CREATED", "StudentBatch", batch._id.toString(), {
        code: batch.code,
        name: batch.name,
        courseId: batch.courseId,
    });
    res.status(201).json(new api_response_js_1.ApiResponse(201, batch, "Batch created successfully"));
});
exports.updateLmsBatch = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const batch = await student_batch_model_js_1.StudentBatch.findById(id);
    if (!batch)
        throw new api_error_js_1.ApiError(404, "Batch not found");
    const body = req.body || {};
    const previousMentorId = batch.mentorId?.toString();
    if (body.name !== undefined)
        batch.name = body.name.trim();
    if (body.courseId !== undefined)
        batch.courseId = body.courseId;
    if (body.mentorId !== undefined)
        batch.mentorId = body.mentorId || undefined;
    if (body.startDate !== undefined)
        batch.startDate = new Date(body.startDate);
    if (body.endDate !== undefined)
        batch.endDate = body.endDate ? new Date(body.endDate) : undefined;
    if (body.scheduleDays !== undefined)
        batch.scheduleDays = body.scheduleDays;
    if (body.classTiming !== undefined)
        batch.classTiming = body.classTiming;
    if (body.classDuration !== undefined)
        batch.classDuration = body.classDuration;
    if (body.maxCapacity !== undefined)
        batch.maxCapacity = Number(body.maxCapacity) || batch.maxCapacity;
    if (body.enrollmentDeadline !== undefined) {
        batch.enrollmentDeadline = body.enrollmentDeadline
            ? new Date(body.enrollmentDeadline)
            : undefined;
    }
    if (body.mode !== undefined)
        batch.mode = body.mode;
    if (body.meetingLink !== undefined)
        batch.meetingLink = body.meetingLink;
    if (body.notes !== undefined)
        batch.notes = body.notes;
    if (body.status !== undefined)
        batch.status = body.status.toLowerCase();
    await batch.save();
    if (body.mentorId !== undefined && body.mentorId !== previousMentorId) {
        await batch_mentor_model_js_1.BatchMentor.updateMany({ batchId: batch._id, isActive: true }, { $set: { isActive: false, unassignedAt: new Date() } });
        if (body.mentorId) {
            await batch_mentor_model_js_1.BatchMentor.create({
                batchId: batch._id,
                courseId: batch.courseId,
                mentorId: body.mentorId,
                role: "primary",
                isActive: true,
                assignedBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
            });
            await student_model_js_1.Student.updateMany({ batchId: batch._id }, { $set: { mentorId: body.mentorId } });
        }
    }
    await logLmsAudit(req, "BATCH_UPDATED", "StudentBatch", batch._id.toString(), {
        name: batch.name,
        status: batch.status,
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, batch, "Batch updated successfully"));
});
exports.assignBatchMentor = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { mentorId } = req.body;
    if (!mentorId)
        throw new api_error_js_1.ApiError(400, "Mentor ID is required");
    const [batch, mentor] = await Promise.all([
        student_batch_model_js_1.StudentBatch.findById(id),
        user_model_js_1.User.findOne({ _id: mentorId, role: "MENTOR", status: "active" }),
    ]);
    if (!batch)
        throw new api_error_js_1.ApiError(404, "Batch not found");
    if (!mentor)
        throw new api_error_js_1.ApiError(404, "Active mentor not found");
    await batch_mentor_model_js_1.BatchMentor.updateMany({ batchId: batch._id, isActive: true }, { $set: { isActive: false, unassignedAt: new Date() } });
    await batch_mentor_model_js_1.BatchMentor.create({
        batchId: batch._id,
        courseId: batch.courseId,
        mentorId: mentor._id,
        role: "primary",
        isActive: true,
        assignedBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
    });
    batch.mentorId = mentor._id;
    await batch.save();
    await student_model_js_1.Student.updateMany({ batchId: batch._id }, { $set: { mentorId: mentor._id } });
    await logLmsAudit(req, "BATCH_MENTOR_ASSIGNED", "StudentBatch", batch._id.toString(), {
        mentorId: mentor._id,
        mentorName: mentor.name,
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, batch, `Mentor ${mentor.name} assigned to batch`));
});
exports.updateBatchStatus = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const normalized = String(status || "").toLowerCase();
    if (!["upcoming", "active", "completed", "cancelled", "archived"].includes(normalized)) {
        throw new api_error_js_1.ApiError(400, "Invalid batch status");
    }
    const batch = await student_batch_model_js_1.StudentBatch.findById(id);
    if (!batch)
        throw new api_error_js_1.ApiError(404, "Batch not found");
    batch.status = normalized;
    await batch.save();
    if (normalized === "cancelled") {
        await notifyBatchParticipants(batch._id, `Batch Cancelled: ${batch.name}`, `Your batch ${batch.name} (${batch.code}) has been marked as cancelled.`);
    }
    await logLmsAudit(req, "BATCH_STATUS_UPDATED", "StudentBatch", batch._id.toString(), {
        status: normalized,
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, batch, `Batch marked as ${normalized}`));
});
// ==================== 4. MENTOR MANAGEMENT ====================
exports.listLmsMentors = (0, async_handler_js_1.asyncHandler)(async (_req, res) => {
    const mentors = await user_model_js_1.User.find({ role: "MENTOR", status: { $ne: "soft_deleted" } })
        .select("name email phone avatar status createdAt")
        .sort({ createdAt: -1 })
        .lean();
    const mentorIds = mentors.map((m) => m._id);
    const [profiles, batches] = await Promise.all([
        mentor_profile_model_js_1.MentorProfile.find({ userId: { $in: mentorIds } })
            .populate("assignedCourseIds", "title code")
            .lean(),
        student_batch_model_js_1.StudentBatch.find({ mentorId: { $in: mentorIds } })
            .populate("courseId", "title code")
            .select("name code status mentorId courseId")
            .lean(),
    ]);
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
    const batchMap = new Map();
    for (const b of batches) {
        const key = b.mentorId?.toString();
        if (!key)
            continue;
        if (!batchMap.has(key))
            batchMap.set(key, []);
        batchMap.get(key).push(b);
    }
    const enriched = mentors.map((m) => {
        const prof = profileMap.get(m._id.toString());
        const assignedBatches = batchMap.get(m._id.toString()) || [];
        const derivedCourses = Array.from(new Map(assignedBatches
            .filter((b) => b.courseId)
            .map((b) => [b.courseId._id.toString(), b.courseId])).values());
        return {
            ...m,
            expertise: prof?.expertise || [],
            bio: prof?.bio || "",
            rights: prof?.rights?.length ? prof.rights : [...mentor_profile_model_js_1.MENTOR_RIGHTS],
            assignedCourses: prof?.assignedCourseIds?.length ? prof.assignedCourseIds : derivedCourses,
            assignedBatches,
            isActive: m.status === "active",
        };
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, enriched, "Mentors fetched"));
});
exports.createLmsMentor = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { name, email, phone, avatar, password, expertise, bio, assignedCourseIds, rights, assignedBatchIds } = req.body;
    if (!name?.trim() || !email?.trim()) {
        throw new api_error_js_1.ApiError(400, "Mentor name and email are required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await user_model_js_1.User.findOne({ email: normalizedEmail })) {
        throw new api_error_js_1.ApiError(409, "A user with this email already exists");
    }
    const tempPassword = password?.trim() || crypto_1.default.randomBytes(6).toString("hex");
    const user = await user_model_js_1.User.create({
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
            ? expertise.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
    const validRights = Array.isArray(rights)
        ? rights.filter((r) => mentor_profile_model_js_1.MENTOR_RIGHTS.includes(r))
        : [...mentor_profile_model_js_1.MENTOR_RIGHTS];
    const profile = await mentor_profile_model_js_1.MentorProfile.create({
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
            const batch = await student_batch_model_js_1.StudentBatch.findById(bId);
            if (!batch)
                continue;
            await batch_mentor_model_js_1.BatchMentor.updateMany({ batchId: batch._id, isActive: true }, { $set: { isActive: false, unassignedAt: new Date() } });
            await batch_mentor_model_js_1.BatchMentor.create({
                batchId: batch._id,
                courseId: batch.courseId,
                mentorId: user._id,
                role: "primary",
                isActive: true,
                assignedBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
            });
            batch.mentorId = user._id;
            await batch.save();
            await student_model_js_1.Student.updateMany({ batchId: batch._id }, { $set: { mentorId: user._id } });
        }
    }
    await logLmsAudit(req, "MENTOR_CREATED", "User", user._id.toString(), {
        name: user.name,
        email: user.email,
        rights: validRights,
        assignedBatchIds: assignedBatchIds || [],
    });
    res.status(201).json(new api_response_js_1.ApiResponse(201, { user, profile, temporaryPassword: tempPassword }, "Mentor created successfully"));
});
exports.updateLmsMentor = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { name, phone, avatar, expertise, bio, assignedCourseIds, isActive, rights, assignedBatchIds } = req.body;
    const user = await user_model_js_1.User.findOne({ _id: id, role: "MENTOR" });
    if (!user)
        throw new api_error_js_1.ApiError(404, "Mentor not found");
    if (name !== undefined)
        user.name = name.trim();
    if (phone !== undefined)
        user.phone = phone;
    if (avatar !== undefined)
        user.avatar = avatar;
    if (isActive !== undefined)
        user.status = isActive ? "active" : "deactivated";
    await user.save();
    const expertiseArr = expertise === undefined
        ? undefined
        : Array.isArray(expertise)
            ? expertise
            : String(expertise).split(",").map((s) => s.trim()).filter(Boolean);
    const validRights = rights === undefined
        ? undefined
        : Array.isArray(rights)
            ? rights.filter((r) => mentor_profile_model_js_1.MENTOR_RIGHTS.includes(r))
            : undefined;
    const profile = await mentor_profile_model_js_1.MentorProfile.findOneAndUpdate({ userId: user._id }, {
        $set: {
            ...(expertiseArr !== undefined ? { expertise: expertiseArr } : {}),
            ...(bio !== undefined ? { bio } : {}),
            ...(assignedCourseIds !== undefined ? { assignedCourseIds } : {}),
            ...(validRights !== undefined ? { rights: validRights } : {}),
            ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
        },
    }, { upsert: true, new: true });
    if (Array.isArray(assignedBatchIds)) {
        const targetIds = new Set(assignedBatchIds.map(String));
        const currentBatches = await student_batch_model_js_1.StudentBatch.find({ mentorId: user._id }).select("_id").lean();
        for (const cb of currentBatches) {
            if (!targetIds.has(cb._id.toString())) {
                await student_batch_model_js_1.StudentBatch.updateOne({ _id: cb._id }, { $unset: { mentorId: "" } });
                await batch_mentor_model_js_1.BatchMentor.updateMany({ batchId: cb._id, mentorId: user._id, isActive: true }, { $set: { isActive: false, unassignedAt: new Date() } });
            }
        }
        for (const bId of assignedBatchIds) {
            const batch = await student_batch_model_js_1.StudentBatch.findById(bId);
            if (!batch)
                continue;
            if (batch.mentorId?.toString() !== user._id.toString()) {
                await batch_mentor_model_js_1.BatchMentor.updateMany({ batchId: batch._id, isActive: true }, { $set: { isActive: false, unassignedAt: new Date() } });
                await batch_mentor_model_js_1.BatchMentor.create({
                    batchId: batch._id,
                    courseId: batch.courseId,
                    mentorId: user._id,
                    role: "primary",
                    isActive: true,
                    assignedBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
                });
                batch.mentorId = user._id;
                await batch.save();
                await student_model_js_1.Student.updateMany({ batchId: batch._id }, { $set: { mentorId: user._id } });
            }
        }
    }
    await logLmsAudit(req, "MENTOR_UPDATED", "User", user._id.toString(), {
        name: user.name,
        status: user.status,
        rights: validRights,
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, { user, profile }, "Mentor updated"));
});
exports.getMentorMyProfile = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const user = await user_model_js_1.User.findById(req.user.userId).select("name email phone avatar role status").lean();
    if (!user)
        throw new api_error_js_1.ApiError(404, "User not found");
    const profile = await mentor_profile_model_js_1.MentorProfile.findOne({ userId: user._id })
        .populate("assignedCourseIds", "title code")
        .lean();
    const rights = req.user?.role === "SUPER_ADMIN" || req.user?.role === "ADMIN"
        ? [...mentor_profile_model_js_1.MENTOR_RIGHTS]
        : profile?.rights?.length
            ? profile.rights
            : [...mentor_profile_model_js_1.MENTOR_RIGHTS];
    res.status(200).json(new api_response_js_1.ApiResponse(200, { user, profile, rights }, "Mentor profile fetched"));
});
// ==================== 5. STUDENT ENROLLMENTS ====================
exports.listLmsEnrollments = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { batchId, courseId, status, paymentStatus, search } = req.query;
    const filter = {};
    if (!isAdminOrSuperAdmin(req)) {
        const allowedBatchIds = await getMentorAssignedBatchIds(req.user.userId);
        filter.batchId = { $in: allowedBatchIds };
    }
    if (batchId && batchId !== "all")
        filter.batchId = batchId;
    if (courseId && courseId !== "all")
        filter.courseId = courseId;
    if (status && status !== "all")
        filter.status = status;
    if (paymentStatus && paymentStatus !== "all")
        filter.paymentStatus = paymentStatus;
    const enrollments = await student_enrollment_model_js_1.StudentEnrollment.find(filter)
        .populate("studentId", "studentId name email phone avatar status")
        .populate("courseId", "title code category")
        .populate("batchId", "name code startDate endDate status maxCapacity")
        .sort({ enrolledAt: -1 })
        .lean();
    const studentIds = enrollments
        .map((e) => e.studentId?._id)
        .filter(Boolean);
    const [progressDocs, feePlans] = await Promise.all([
        student_progress_model_js_1.StudentProgress.find({ studentId: { $in: studentIds } })
            .select("studentId overallProgressPercent attendancePercentage assignmentCompletionPercentage")
            .lean(),
        student_fee_plan_model_js_1.StudentFeePlan.find({ studentId: { $in: studentIds } })
            .select("studentId totalAmountInr paidAmountInr pendingAmountInr")
            .lean(),
    ]);
    const progressMap = new Map(progressDocs.map((p) => [p.studentId.toString(), p]));
    const feeMap = new Map(feePlans.map((f) => [f.studentId.toString(), f]));
    let result = enrollments.map((e) => {
        const sid = e.studentId?._id?.toString();
        return {
            ...e,
            progress: sid ? progressMap.get(sid) || null : null,
            feePlan: sid ? feeMap.get(sid) || null : null,
        };
    });
    if (search?.trim()) {
        const q = search.trim().toLowerCase();
        result = result.filter((e) => e.studentId?.name?.toLowerCase().includes(q) ||
            e.studentId?.email?.toLowerCase().includes(q) ||
            e.studentId?.studentId?.toLowerCase().includes(q));
    }
    res.status(200).json(new api_response_js_1.ApiResponse(200, result, "Enrollments fetched"));
});
exports.enrollStudentToBatch = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { studentId, batchId, paymentStatus, notes, ignoreDeadline } = req.body;
    if (!studentId || !batchId) {
        throw new api_error_js_1.ApiError(400, "Student and batch are required");
    }
    const [student, batch] = await Promise.all([
        student_model_js_1.Student.findById(studentId),
        student_batch_model_js_1.StudentBatch.findById(batchId),
    ]);
    if (!student)
        throw new api_error_js_1.ApiError(404, "Student not found");
    if (!batch)
        throw new api_error_js_1.ApiError(404, "Batch not found");
    if (["cancelled", "completed", "archived"].includes(batch.status)) {
        throw new api_error_js_1.ApiError(400, `Cannot enroll into a ${batch.status} batch`);
    }
    if (batch.enrollmentDeadline && !ignoreDeadline && new Date() > new Date(batch.enrollmentDeadline)) {
        throw new api_error_js_1.ApiError(400, "Batch enrollment deadline has passed");
    }
    const currentCount = await student_enrollment_model_js_1.StudentEnrollment.countDocuments({ batchId: batch._id, status: "active" });
    if (currentCount >= batch.maxCapacity) {
        throw new api_error_js_1.ApiError(400, `Batch is full (${currentCount}/${batch.maxCapacity} capacity reached)`);
    }
    let enrollment = await student_enrollment_model_js_1.StudentEnrollment.findOne({ studentId: student._id, courseId: batch.courseId });
    const historyEntry = {
        action: "enrolled",
        toBatchId: batch._id,
        toCourseId: batch.courseId,
        reason: notes || "Enrolled to batch",
        changedBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
        changedByName: req.user?.name || "Admin",
        changedAt: new Date(),
    };
    if (enrollment) {
        enrollment.batchId = batch._id;
        enrollment.status = "active";
        if (paymentStatus)
            enrollment.paymentStatus = paymentStatus;
        if (notes)
            enrollment.notes = notes;
        enrollment.enrollmentHistory.push(historyEntry);
        await enrollment.save();
    }
    else {
        enrollment = await student_enrollment_model_js_1.StudentEnrollment.create({
            studentId: student._id,
            courseId: batch.courseId,
            batchId: batch._id,
            status: "active",
            paymentStatus: paymentStatus || "Pending",
            enrolledBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
            notes: notes || "",
            enrollmentHistory: [historyEntry],
        });
    }
    student.courseId = batch.courseId;
    student.batchId = batch._id;
    if (batch.mentorId)
        student.mentorId = batch.mentorId;
    await student.save();
    await logLmsAudit(req, "STUDENT_ENROLLED", "StudentEnrollment", enrollment._id.toString(), { batchId: batch._id, batchName: batch.name, courseId: batch.courseId }, student._id);
    res.status(201).json(new api_response_js_1.ApiResponse(201, enrollment, "Student enrolled in batch"));
});
exports.bulkEnrollStudentsToBatch = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { studentIds, batchId, paymentStatus } = req.body;
    if (!Array.isArray(studentIds) || studentIds.length === 0 || !batchId) {
        throw new api_error_js_1.ApiError(400, "Student IDs array and batch ID are required");
    }
    const batch = await student_batch_model_js_1.StudentBatch.findById(batchId);
    if (!batch)
        throw new api_error_js_1.ApiError(404, "Batch not found");
    if (["cancelled", "completed", "archived"].includes(batch.status)) {
        throw new api_error_js_1.ApiError(400, `Cannot enroll into a ${batch.status} batch`);
    }
    const currentCount = await student_enrollment_model_js_1.StudentEnrollment.countDocuments({ batchId: batch._id, status: "active" });
    const remaining = batch.maxCapacity - currentCount;
    if (studentIds.length > remaining) {
        throw new api_error_js_1.ApiError(400, `Cannot enroll ${studentIds.length} students. Only ${Math.max(0, remaining)} seat(s) remaining in this batch.`);
    }
    const enrolled = [];
    for (const sid of studentIds) {
        const student = await student_model_js_1.Student.findById(sid);
        if (!student)
            continue;
        let enrollment = await student_enrollment_model_js_1.StudentEnrollment.findOne({ studentId: student._id, courseId: batch.courseId });
        const historyEntry = {
            action: "enrolled",
            toBatchId: batch._id,
            toCourseId: batch.courseId,
            reason: "Bulk batch enrollment",
            changedBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
            changedByName: req.user?.name || "Admin",
            changedAt: new Date(),
        };
        if (enrollment) {
            enrollment.batchId = batch._id;
            enrollment.status = "active";
            if (paymentStatus)
                enrollment.paymentStatus = paymentStatus;
            enrollment.enrollmentHistory.push(historyEntry);
            await enrollment.save();
        }
        else {
            enrollment = await student_enrollment_model_js_1.StudentEnrollment.create({
                studentId: student._id,
                courseId: batch.courseId,
                batchId: batch._id,
                status: "active",
                paymentStatus: paymentStatus || "Pending",
                enrolledBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
                enrollmentHistory: [historyEntry],
            });
        }
        student.courseId = batch.courseId;
        student.batchId = batch._id;
        if (batch.mentorId)
            student.mentorId = batch.mentorId;
        await student.save();
        enrolled.push(enrollment);
    }
    await logLmsAudit(req, "STUDENTS_BULK_ENROLLED", "StudentBatch", batch._id.toString(), {
        count: enrolled.length,
        batchName: batch.name,
    });
    res.status(201).json(new api_response_js_1.ApiResponse(201, { count: enrolled.length }, `${enrolled.length} students enrolled`));
});
exports.transferStudentBatch = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params; // enrollmentId
    const { targetBatchId, reason } = req.body;
    if (!targetBatchId)
        throw new api_error_js_1.ApiError(400, "Target batch ID is required");
    const [enrollment, targetBatch] = await Promise.all([
        student_enrollment_model_js_1.StudentEnrollment.findById(id),
        student_batch_model_js_1.StudentBatch.findById(targetBatchId),
    ]);
    if (!enrollment)
        throw new api_error_js_1.ApiError(404, "Enrollment not found");
    if (!targetBatch)
        throw new api_error_js_1.ApiError(404, "Target batch not found");
    if (["cancelled", "completed", "archived"].includes(targetBatch.status)) {
        throw new api_error_js_1.ApiError(400, `Cannot transfer to a ${targetBatch.status} batch`);
    }
    const targetCount = await student_enrollment_model_js_1.StudentEnrollment.countDocuments({
        batchId: targetBatch._id,
        status: "active",
    });
    if (targetCount >= targetBatch.maxCapacity) {
        throw new api_error_js_1.ApiError(400, `Target batch is full (${targetCount}/${targetBatch.maxCapacity})`);
    }
    const fromBatchId = enrollment.batchId;
    const fromCourseId = enrollment.courseId;
    enrollment.enrollmentHistory.push({
        action: "transferred",
        fromBatchId,
        toBatchId: targetBatch._id,
        fromCourseId,
        toCourseId: targetBatch.courseId,
        reason: reason || "Batch transfer",
        changedBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
        changedByName: req.user?.name || "Admin",
        changedAt: new Date(),
    });
    enrollment.batchId = targetBatch._id;
    enrollment.courseId = targetBatch.courseId;
    enrollment.status = "active";
    await enrollment.save();
    await student_model_js_1.Student.updateOne({ _id: enrollment.studentId }, {
        $set: {
            batchId: targetBatch._id,
            courseId: targetBatch.courseId,
            ...(targetBatch.mentorId ? { mentorId: targetBatch.mentorId } : {}),
        },
    });
    await logLmsAudit(req, "STUDENT_TRANSFERRED", "StudentEnrollment", enrollment._id.toString(), { fromBatchId, toBatchId: targetBatch._id, reason }, enrollment.studentId);
    res.status(200).json(new api_response_js_1.ApiResponse(200, enrollment, "Student transferred to new batch"));
});
exports.removeStudentFromBatch = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body || {};
    const enrollment = await student_enrollment_model_js_1.StudentEnrollment.findById(id);
    if (!enrollment)
        throw new api_error_js_1.ApiError(404, "Enrollment not found");
    enrollment.enrollmentHistory.push({
        action: "removed",
        fromBatchId: enrollment.batchId,
        fromCourseId: enrollment.courseId,
        reason: reason || "Removed from batch",
        changedBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
        changedByName: req.user?.name || "Admin",
        changedAt: new Date(),
    });
    enrollment.status = "dropped";
    await enrollment.save();
    await student_model_js_1.Student.updateOne({ _id: enrollment.studentId, batchId: enrollment.batchId }, { $unset: { batchId: "" } });
    await logLmsAudit(req, "STUDENT_REMOVED_FROM_BATCH", "StudentEnrollment", enrollment._id.toString(), { reason }, enrollment.studentId);
    res.status(200).json(new api_response_js_1.ApiResponse(200, enrollment, "Student removed from batch"));
});
exports.updateEnrollmentPaymentStatus = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { paymentStatus } = req.body;
    if (!["Pending", "Partial", "Paid", "Waived"].includes(paymentStatus)) {
        throw new api_error_js_1.ApiError(400, "Invalid payment status");
    }
    const enrollment = await student_enrollment_model_js_1.StudentEnrollment.findByIdAndUpdate(id, { $set: { paymentStatus } }, { new: true });
    if (!enrollment)
        throw new api_error_js_1.ApiError(404, "Enrollment not found");
    await logLmsAudit(req, "ENROLLMENT_PAYMENT_UPDATED", "StudentEnrollment", enrollment._id.toString(), { paymentStatus }, enrollment.studentId);
    res.status(200).json(new api_response_js_1.ApiResponse(200, enrollment, "Payment status updated"));
});
// ==================== 6. CLASS SESSIONS & SCHEDULING ====================
exports.listClassSessions = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { batchId, courseId, status, fromDate, toDate } = req.query;
    const filter = {};
    if (!isAdminOrSuperAdmin(req)) {
        const allowedBatchIds = await getMentorAssignedBatchIds(req.user.userId);
        filter.batchId = { $in: allowedBatchIds };
    }
    if (batchId && batchId !== "all")
        filter.batchId = batchId;
    if (courseId && courseId !== "all")
        filter.courseId = courseId;
    if (status && status !== "all")
        filter.status = status;
    if (fromDate || toDate) {
        filter.sessionDate = {};
        if (fromDate)
            filter.sessionDate.$gte = new Date(fromDate);
        if (toDate)
            filter.sessionDate.$lte = new Date(toDate);
    }
    const sessions = await class_session_model_js_1.ClassSession.find(filter)
        .populate("courseId", "title code")
        .populate("batchId", "name code mode")
        .populate("mentorId", "name email avatar")
        .populate("materialIds", "title type externalUrl")
        .sort({ sessionDate: 1, startTime: 1 })
        .lean();
    res.status(200).json(new api_response_js_1.ApiResponse(200, sessions, "Class sessions fetched"));
});
exports.createClassSession = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { batchId, title, description, sessionDate, startTime, endTime, mentorId, mode, meetingLink, moduleId, lessonId, } = req.body;
    if (!batchId || !title?.trim() || !sessionDate || !startTime || !endTime) {
        throw new api_error_js_1.ApiError(400, "Batch, title, date, start time, and end time are required");
    }
    const batch = await assertBatchAccess(req, batchId);
    const session = await class_session_model_js_1.ClassSession.create({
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
        createdBy: req.user?.userId ? new mongoose_1.default.Types.ObjectId(req.user.userId) : undefined,
    });
    await notifyBatchParticipants(batch._id, `New Class Scheduled: ${session.title}`, `${session.title} on ${new Date(session.sessionDate).toDateString()} (${session.startTime} - ${session.endTime})`);
    await logLmsAudit(req, "CLASS_SESSION_CREATED", "ClassSession", session._id.toString(), {
        batchId: batch._id,
        title: session.title,
        sessionDate: session.sessionDate,
    });
    res.status(201).json(new api_response_js_1.ApiResponse(201, session, "Class session scheduled"));
});
exports.rescheduleClassSession = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { sessionDate, startTime, endTime, meetingLink, reason } = req.body;
    const session = await class_session_model_js_1.ClassSession.findById(id);
    if (!session)
        throw new api_error_js_1.ApiError(404, "Class session not found");
    await assertBatchAccess(req, session.batchId.toString());
    session.rescheduledFrom = {
        sessionDate: session.sessionDate,
        startTime: session.startTime,
        endTime: session.endTime,
        reason: reason || "",
    };
    if (sessionDate)
        session.sessionDate = new Date(sessionDate);
    if (startTime)
        session.startTime = startTime;
    if (endTime)
        session.endTime = endTime;
    if (meetingLink !== undefined)
        session.meetingLink = meetingLink;
    session.status = "Rescheduled";
    await session.save();
    await notifyBatchParticipants(session.batchId, `Class Rescheduled: ${session.title}`, `${session.title} moved to ${new Date(session.sessionDate).toDateString()} (${session.startTime} - ${session.endTime}).`);
    await logLmsAudit(req, "CLASS_SESSION_RESCHEDULED", "ClassSession", session._id.toString(), {
        reason,
        newDate: session.sessionDate,
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, session, "Class session rescheduled"));
});
exports.cancelClassSession = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body || {};
    const session = await class_session_model_js_1.ClassSession.findById(id);
    if (!session)
        throw new api_error_js_1.ApiError(404, "Class session not found");
    await assertBatchAccess(req, session.batchId.toString());
    session.status = "Cancelled";
    session.cancellationReason = reason || "Cancelled by instructor/admin";
    await session.save();
    await notifyBatchParticipants(session.batchId, `Class Cancelled: ${session.title}`, `${session.title} scheduled for ${new Date(session.sessionDate).toDateString()} has been cancelled. ${reason || ""}`);
    await logLmsAudit(req, "CLASS_SESSION_CANCELLED", "ClassSession", session._id.toString(), {
        reason,
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, session, "Class session cancelled"));
});
exports.getSessionAttendance = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params; // classSessionId
    const session = await class_session_model_js_1.ClassSession.findById(id)
        .populate("batchId", "name code")
        .populate("courseId", "title code")
        .lean();
    if (!session)
        throw new api_error_js_1.ApiError(404, "Class session not found");
    await assertBatchAccess(req, session.batchId._id?.toString() || session.batchId.toString());
    const batchId = session.batchId._id || session.batchId;
    const enrollments = await student_enrollment_model_js_1.StudentEnrollment.find({ batchId, status: "active" })
        .populate("studentId", "studentId name email avatar")
        .lean();
    const records = session.attendanceSessionId
        ? await attendance_record_model_js_1.AttendanceRecord.find({ sessionId: session.attendanceSessionId }).lean()
        : [];
    const recordMap = new Map(records.map((r) => [r.studentId.toString(), r]));
    const roster = enrollments.map((e) => ({
        student: e.studentId,
        record: e.studentId ? recordMap.get(e.studentId._id.toString()) || null : null,
    }));
    res.status(200).json(new api_response_js_1.ApiResponse(200, { session, roster }, "Session attendance fetched"));
});
exports.recordSessionAttendance = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params; // classSessionId
    const { entries } = req.body;
    if (!Array.isArray(entries) || entries.length === 0) {
        throw new api_error_js_1.ApiError(400, "Attendance entries are required");
    }
    const classSession = await class_session_model_js_1.ClassSession.findById(id);
    if (!classSession)
        throw new api_error_js_1.ApiError(404, "Class session not found");
    await assertBatchAccess(req, classSession.batchId.toString());
    const dateStr = new Date(classSession.sessionDate).toISOString().slice(0, 10);
    let attSession = classSession.attendanceSessionId
        ? await attendance_session_model_js_1.AttendanceSession.findById(classSession.attendanceSessionId)
        : null;
    if (!attSession) {
        attSession = await attendance_session_model_js_1.AttendanceSession.findOneAndUpdate({
            batchId: classSession.batchId,
            date: dateStr,
            title: classSession.title,
        }, {
            $setOnInsert: {
                batchId: classSession.batchId,
                courseId: classSession.courseId,
                date: dateStr,
                sessionDate: classSession.sessionDate,
                title: classSession.title,
                scheduledStartTime: classSession.startTime,
                scheduledEndTime: classSession.endTime,
                createdBy: new mongoose_1.default.Types.ObjectId(req.user.userId),
            },
        }, { upsert: true, new: true });
        if (!attSession)
            throw new api_error_js_1.ApiError(500, "Failed to create attendance session");
        classSession.attendanceSessionId = attSession._id;
        await classSession.save();
    }
    for (const entry of entries) {
        const existing = await attendance_record_model_js_1.AttendanceRecord.findOne({
            sessionId: attSession._id,
            studentId: entry.studentId,
        });
        if (existing) {
            existing.history.push({
                previousStatus: existing.status,
                newStatus: entry.status,
                reason: entry.remarks || "Updated in LMS session",
                changedBy: new mongoose_1.default.Types.ObjectId(req.user.userId),
                changedByName: req.user.name || "Admin",
                changedAt: new Date(),
            });
            existing.status = entry.status;
            existing.remarks = entry.remarks || "";
            existing.markedBy = new mongoose_1.default.Types.ObjectId(req.user.userId);
            existing.markedAt = new Date();
            await existing.save();
        }
        else {
            await attendance_record_model_js_1.AttendanceRecord.create({
                sessionId: attSession._id,
                studentId: entry.studentId,
                batchId: classSession.batchId,
                date: dateStr,
                status: entry.status,
                remarks: entry.remarks || "",
                markedBy: new mongoose_1.default.Types.ObjectId(req.user.userId),
                markedAt: new Date(),
            });
        }
        // Recompute attendance percentage on StudentProgress
        const allRecords = await attendance_record_model_js_1.AttendanceRecord.find({ studentId: entry.studentId })
            .select("status")
            .lean();
        const attended = allRecords.filter((r) => r.status === "Present" || r.status === "Late").length;
        const attPct = allRecords.length > 0 ? Math.round((attended / allRecords.length) * 100) : 0;
        await student_progress_model_js_1.StudentProgress.updateOne({ studentId: entry.studentId }, { $set: { attendancePercentage: attPct, batchId: classSession.batchId } }, { upsert: true });
    }
    await logLmsAudit(req, "SESSION_ATTENDANCE_RECORDED", "ClassSession", classSession._id.toString(), {
        count: entries.length,
    });
    res.status(200).json(new api_response_js_1.ApiResponse(200, { recorded: entries.length }, "Attendance recorded"));
});
// ==================== 7. PROGRESS & REPORTS ====================
exports.getLmsReports = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const isAdmin = isAdminOrSuperAdmin(req);
    const mentorBatchIds = isAdmin ? null : await getMentorAssignedBatchIds(req.user.userId);
    const batchFilter = mentorBatchIds ? { _id: { $in: mentorBatchIds } } : {};
    const [batches, enrollments, progressList, assignments] = await Promise.all([
        student_batch_model_js_1.StudentBatch.find(batchFilter)
            .populate("courseId", "title code")
            .populate("mentorId", "name")
            .lean(),
        student_enrollment_model_js_1.StudentEnrollment.find(mentorBatchIds ? { batchId: { $in: mentorBatchIds } } : {})
            .populate("studentId", "studentId name email status")
            .populate("courseId", "title code")
            .populate("batchId", "name code")
            .lean(),
        student_progress_model_js_1.StudentProgress.find().lean(),
        task_assignment_model_js_1.TaskAssignment.find().select("studentId status").lean(),
    ]);
    const progressMap = new Map(progressList.map((p) => [p.studentId.toString(), p]));
    const assignMap = new Map();
    for (const a of assignments) {
        const sid = a.studentId.toString();
        const cur = assignMap.get(sid) || { total: 0, completed: 0 };
        cur.total += 1;
        if (["Approved", "Completed", "Evaluated"].includes(a.status))
            cur.completed += 1;
        assignMap.set(sid, cur);
    }
    const batchUtilization = batches.map((b) => {
        const activeCount = enrollments.filter((e) => e.batchId?._id?.toString() === b._id.toString() && e.status === "active").length;
        return {
            _id: b._id,
            code: b.code,
            name: b.name,
            courseTitle: b.courseId?.title || "-",
            mentorName: b.mentorId?.name || "Unassigned",
            status: b.status,
            enrolled: activeCount,
            maxCapacity: b.maxCapacity,
            utilizationPercent: b.maxCapacity > 0 ? Math.round((activeCount / b.maxCapacity) * 100) : 0,
        };
    });
    const studentReports = enrollments.map((e) => {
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
    res.status(200).json(new api_response_js_1.ApiResponse(200, { batchUtilization, studentReports }, "LMS reports generated"));
});
