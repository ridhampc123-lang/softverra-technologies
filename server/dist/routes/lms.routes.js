"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const lms_controller_js_1 = require("../controllers/lms.controller.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.verifyJWT);
router.use((0, auth_middleware_js_1.requireRole)("SUPER_ADMIN", "ADMIN", "MENTOR", "MANAGER", "DEVELOPER", "DESIGNER", "QA_ENGINEER", "EMPLOYEE"));
const requireLmsView = (0, auth_middleware_js_1.requireRoleOrPermission)(["SUPER_ADMIN", "ADMIN", "MENTOR"], ["lms.view", "students.view"]);
const requireLmsAdmin = (0, auth_middleware_js_1.requireRole)("SUPER_ADMIN", "ADMIN");
// Overview
router.get("/overview", requireLmsView, lms_controller_js_1.getLmsOverview);
// Courses
router.get("/courses", requireLmsView, lms_controller_js_1.listLmsCourses);
router.get("/courses/:id", requireLmsView, lms_controller_js_1.getLmsCourseDetail);
router.post("/courses", requireLmsAdmin, lms_controller_js_1.createLmsCourse);
router.put("/courses/:id", requireLmsAdmin, lms_controller_js_1.updateLmsCourse);
router.post("/courses/:id/duplicate", requireLmsAdmin, lms_controller_js_1.duplicateLmsCourse);
router.patch("/courses/:id/status", requireLmsAdmin, lms_controller_js_1.updateLmsCourseStatus);
router.delete("/courses/:id", requireLmsAdmin, lms_controller_js_1.deleteLmsCourse);
// Modules & Lessons
router.post("/courses/:courseId/modules", requireLmsAdmin, lms_controller_js_1.createCourseModule);
router.put("/modules/:moduleId", requireLmsAdmin, lms_controller_js_1.updateCourseModule);
router.delete("/modules/:moduleId", requireLmsAdmin, lms_controller_js_1.deleteCourseModule);
router.post("/modules/:moduleId/lessons", requireLmsAdmin, lms_controller_js_1.createCourseLesson);
router.put("/lessons/:lessonId", requireLmsAdmin, lms_controller_js_1.updateCourseLesson);
router.delete("/lessons/:lessonId", requireLmsAdmin, lms_controller_js_1.deleteCourseLesson);
// Batches
router.get("/batches", requireLmsView, lms_controller_js_1.listLmsBatches);
router.get("/batches/:id", requireLmsView, lms_controller_js_1.getLmsBatchDetail);
router.post("/batches", requireLmsAdmin, lms_controller_js_1.createLmsBatch);
router.put("/batches/:id", requireLmsAdmin, lms_controller_js_1.updateLmsBatch);
router.patch("/batches/:id/mentor", requireLmsAdmin, lms_controller_js_1.assignBatchMentor);
router.patch("/batches/:id/status", requireLmsAdmin, lms_controller_js_1.updateBatchStatus);
// Mentors
router.get("/mentors/me", (0, auth_middleware_js_1.requireRole)("SUPER_ADMIN", "ADMIN", "MENTOR"), lms_controller_js_1.getMentorMyProfile);
router.get("/mentors", requireLmsView, lms_controller_js_1.listLmsMentors);
router.post("/mentors", requireLmsAdmin, lms_controller_js_1.createLmsMentor);
router.put("/mentors/:id", requireLmsAdmin, lms_controller_js_1.updateLmsMentor);
// Enrollments
router.get("/enrollments", requireLmsView, lms_controller_js_1.listLmsEnrollments);
router.post("/enrollments", requireLmsAdmin, lms_controller_js_1.enrollStudentToBatch);
router.post("/enrollments/bulk", requireLmsAdmin, lms_controller_js_1.bulkEnrollStudentsToBatch);
router.post("/enrollments/:id/transfer", requireLmsAdmin, lms_controller_js_1.transferStudentBatch);
router.post("/enrollments/:id/remove", requireLmsAdmin, lms_controller_js_1.removeStudentFromBatch);
router.patch("/enrollments/:id/payment-status", requireLmsAdmin, lms_controller_js_1.updateEnrollmentPaymentStatus);
// Class Sessions & Attendance
router.get("/sessions", requireLmsView, lms_controller_js_1.listClassSessions);
router.post("/sessions", (0, auth_middleware_js_1.requireRoleOrPermission)(["SUPER_ADMIN", "ADMIN", "MENTOR"], ["lms.sessions.manage", "students.meetings.manage"]), lms_controller_js_1.createClassSession);
router.patch("/sessions/:id/reschedule", (0, auth_middleware_js_1.requireRoleOrPermission)(["SUPER_ADMIN", "ADMIN", "MENTOR"], ["lms.sessions.manage", "students.meetings.manage"]), lms_controller_js_1.rescheduleClassSession);
router.patch("/sessions/:id/cancel", (0, auth_middleware_js_1.requireRoleOrPermission)(["SUPER_ADMIN", "ADMIN", "MENTOR"], ["lms.sessions.manage", "students.meetings.manage"]), lms_controller_js_1.cancelClassSession);
router.get("/sessions/:id/attendance", requireLmsView, lms_controller_js_1.getSessionAttendance);
router.post("/sessions/:id/attendance", (0, auth_middleware_js_1.requireRoleOrPermission)(["SUPER_ADMIN", "ADMIN", "MENTOR"], ["lms.attendance.manage", "students.attendance.manage"]), lms_controller_js_1.recordSessionAttendance);
// Reports
router.get("/reports", requireLmsView, lms_controller_js_1.getLmsReports);
exports.default = router;
