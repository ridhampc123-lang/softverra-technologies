import { Router } from "express";
import {
  verifyJWT,
  requireRole,
  requireRoleOrPermission,
} from "../middleware/auth.middleware.js";
import {
  getLmsOverview,
  listLmsCourses,
  getLmsCourseDetail,
  createLmsCourse,
  updateLmsCourse,
  duplicateLmsCourse,
  updateLmsCourseStatus,
  deleteLmsCourse,
  createCourseModule,
  updateCourseModule,
  deleteCourseModule,
  createCourseLesson,
  updateCourseLesson,
  deleteCourseLesson,
  listLmsBatches,
  getLmsBatchDetail,
  createLmsBatch,
  updateLmsBatch,
  assignBatchMentor,
  updateBatchStatus,
  listLmsMentors,
  createLmsMentor,
  updateLmsMentor,
  getMentorMyProfile,
  listLmsEnrollments,
  enrollStudentToBatch,
  bulkEnrollStudentsToBatch,
  transferStudentBatch,
  removeStudentFromBatch,
  updateEnrollmentPaymentStatus,
  listClassSessions,
  createClassSession,
  rescheduleClassSession,
  cancelClassSession,
  getSessionAttendance,
  recordSessionAttendance,
  getLmsReports,
} from "../controllers/lms.controller.js";

const router = Router();

router.use(verifyJWT);
router.use(
  requireRole(
    "SUPER_ADMIN",
    "ADMIN",
    "MENTOR",
    "MANAGER",
    "DEVELOPER",
    "DESIGNER",
    "QA_ENGINEER",
    "EMPLOYEE"
  )
);

const requireLmsView = requireRoleOrPermission(
  ["SUPER_ADMIN", "ADMIN", "MENTOR"],
  ["lms.view", "students.view"]
);
const requireLmsAdmin = requireRole("SUPER_ADMIN", "ADMIN");

// Overview
router.get("/overview", requireLmsView, getLmsOverview);

// Courses
router.get("/courses", requireLmsView, listLmsCourses);
router.get("/courses/:id", requireLmsView, getLmsCourseDetail);
router.post("/courses", requireLmsAdmin, createLmsCourse);
router.put("/courses/:id", requireLmsAdmin, updateLmsCourse);
router.post("/courses/:id/duplicate", requireLmsAdmin, duplicateLmsCourse);
router.patch("/courses/:id/status", requireLmsAdmin, updateLmsCourseStatus);
router.delete("/courses/:id", requireLmsAdmin, deleteLmsCourse);

// Modules & Lessons
router.post("/courses/:courseId/modules", requireLmsAdmin, createCourseModule);
router.put("/modules/:moduleId", requireLmsAdmin, updateCourseModule);
router.delete("/modules/:moduleId", requireLmsAdmin, deleteCourseModule);
router.post("/modules/:moduleId/lessons", requireLmsAdmin, createCourseLesson);
router.put("/lessons/:lessonId", requireLmsAdmin, updateCourseLesson);
router.delete("/lessons/:lessonId", requireLmsAdmin, deleteCourseLesson);

// Batches
router.get("/batches", requireLmsView, listLmsBatches);
router.get("/batches/:id", requireLmsView, getLmsBatchDetail);
router.post("/batches", requireLmsAdmin, createLmsBatch);
router.put("/batches/:id", requireLmsAdmin, updateLmsBatch);
router.patch("/batches/:id/mentor", requireLmsAdmin, assignBatchMentor);
router.patch("/batches/:id/status", requireLmsAdmin, updateBatchStatus);

// Mentors
router.get("/mentors/me", requireRole("SUPER_ADMIN", "ADMIN", "MENTOR"), getMentorMyProfile);
router.get("/mentors", requireLmsView, listLmsMentors);
router.post("/mentors", requireLmsAdmin, createLmsMentor);
router.put("/mentors/:id", requireLmsAdmin, updateLmsMentor);

// Enrollments
router.get("/enrollments", requireLmsView, listLmsEnrollments);
router.post("/enrollments", requireLmsAdmin, enrollStudentToBatch);
router.post("/enrollments/bulk", requireLmsAdmin, bulkEnrollStudentsToBatch);
router.post("/enrollments/:id/transfer", requireLmsAdmin, transferStudentBatch);
router.post("/enrollments/:id/remove", requireLmsAdmin, removeStudentFromBatch);
router.patch("/enrollments/:id/payment-status", requireLmsAdmin, updateEnrollmentPaymentStatus);

// Class Sessions & Attendance
router.get("/sessions", requireLmsView, listClassSessions);
router.post(
  "/sessions",
  requireRoleOrPermission(["SUPER_ADMIN", "ADMIN", "MENTOR"], ["lms.sessions.manage", "students.meetings.manage"]),
  createClassSession
);
router.patch(
  "/sessions/:id/reschedule",
  requireRoleOrPermission(["SUPER_ADMIN", "ADMIN", "MENTOR"], ["lms.sessions.manage", "students.meetings.manage"]),
  rescheduleClassSession
);
router.patch(
  "/sessions/:id/cancel",
  requireRoleOrPermission(["SUPER_ADMIN", "ADMIN", "MENTOR"], ["lms.sessions.manage", "students.meetings.manage"]),
  cancelClassSession
);
router.get("/sessions/:id/attendance", requireLmsView, getSessionAttendance);
router.post(
  "/sessions/:id/attendance",
  requireRoleOrPermission(["SUPER_ADMIN", "ADMIN", "MENTOR"], ["lms.attendance.manage", "students.attendance.manage"]),
  recordSessionAttendance
);

// Reports
router.get("/reports", requireLmsView, getLmsReports);

export default router;
