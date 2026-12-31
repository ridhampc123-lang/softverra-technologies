import { apiClient } from "./api-client";

export const lmsApi = {
  // Overview
  getOverview: async (prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/overview`)).data.data,

  // Courses
  listCourses: async (params: Record<string, any> = {}, prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/courses`, { params })).data.data,
  getCourseDetail: async (id: string, prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/courses/${id}`)).data.data,
  createCourse: async (payload: any, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/courses`, payload)).data.data,
  updateCourse: async (id: string, payload: any, prefix = "/admin/lms") =>
    (await apiClient.put(`${prefix}/courses/${id}`, payload)).data.data,
  duplicateCourse: async (id: string, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/courses/${id}/duplicate`)).data.data,
  updateCourseStatus: async (id: string, status: "Draft" | "Published" | "Archived", prefix = "/admin/lms") =>
    (await apiClient.patch(`${prefix}/courses/${id}/status`, { status })).data.data,
  deleteCourse: async (id: string, prefix = "/admin/lms") =>
    (await apiClient.delete(`${prefix}/courses/${id}`)).data,

  // Modules & Lessons
  createModule: async (courseId: string, payload: any, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/courses/${courseId}/modules`, payload)).data.data,
  updateModule: async (moduleId: string, payload: any, prefix = "/admin/lms") =>
    (await apiClient.put(`${prefix}/modules/${moduleId}`, payload)).data.data,
  deleteModule: async (moduleId: string, prefix = "/admin/lms") =>
    (await apiClient.delete(`${prefix}/modules/${moduleId}`)).data,
  createLesson: async (moduleId: string, payload: any, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/modules/${moduleId}/lessons`, payload)).data.data,
  updateLesson: async (lessonId: string, payload: any, prefix = "/admin/lms") =>
    (await apiClient.put(`${prefix}/lessons/${lessonId}`, payload)).data.data,
  deleteLesson: async (lessonId: string, prefix = "/admin/lms") =>
    (await apiClient.delete(`${prefix}/lessons/${lessonId}`)).data,

  // Batches
  listBatches: async (params: Record<string, any> = {}, prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/batches`, { params })).data.data,
  getBatchDetail: async (id: string, prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/batches/${id}`)).data.data,
  createBatch: async (payload: any, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/batches`, payload)).data.data,
  updateBatch: async (id: string, payload: any, prefix = "/admin/lms") =>
    (await apiClient.put(`${prefix}/batches/${id}`, payload)).data.data,
  assignBatchMentor: async (id: string, mentorId: string, prefix = "/admin/lms") =>
    (await apiClient.patch(`${prefix}/batches/${id}/mentor`, { mentorId })).data.data,
  updateBatchStatus: async (id: string, status: string, prefix = "/admin/lms") =>
    (await apiClient.patch(`${prefix}/batches/${id}/status`, { status })).data.data,

  // Mentors
  getMyMentorProfile: async (prefix = "/mentor/lms") =>
    (await apiClient.get(`${prefix}/mentors/me`)).data.data,
  listMentors: async (prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/mentors`)).data.data,
  createMentor: async (payload: any, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/mentors`, payload)).data.data,
  updateMentor: async (id: string, payload: any, prefix = "/admin/lms") =>
    (await apiClient.put(`${prefix}/mentors/${id}`, payload)).data.data,

  // Enrollments
  listEnrollments: async (params: Record<string, any> = {}, prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/enrollments`, { params })).data.data,
  enrollStudent: async (payload: any, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/enrollments`, payload)).data.data,
  bulkEnrollStudents: async (payload: any, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/enrollments/bulk`, payload)).data.data,
  transferStudent: async (enrollmentId: string, payload: { targetBatchId: string; reason?: string }, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/enrollments/${enrollmentId}/transfer`, payload)).data.data,
  removeStudent: async (enrollmentId: string, reason?: string, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/enrollments/${enrollmentId}/remove`, { reason })).data.data,
  updatePaymentStatus: async (enrollmentId: string, paymentStatus: string, prefix = "/admin/lms") =>
    (await apiClient.patch(`${prefix}/enrollments/${enrollmentId}/payment-status`, { paymentStatus })).data.data,

  // Class Sessions & Attendance
  listSessions: async (params: Record<string, any> = {}, prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/sessions`, { params })).data.data,
  createSession: async (payload: any, prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/sessions`, payload)).data.data,
  rescheduleSession: async (id: string, payload: any, prefix = "/admin/lms") =>
    (await apiClient.patch(`${prefix}/sessions/${id}/reschedule`, payload)).data.data,
  cancelSession: async (id: string, reason?: string, prefix = "/admin/lms") =>
    (await apiClient.patch(`${prefix}/sessions/${id}/cancel`, { reason })).data.data,
  getSessionAttendance: async (id: string, prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/sessions/${id}/attendance`)).data.data,
  recordSessionAttendance: async (id: string, entries: any[], prefix = "/admin/lms") =>
    (await apiClient.post(`${prefix}/sessions/${id}/attendance`, { entries })).data.data,

  // Reports
  getReports: async (prefix = "/admin/lms") =>
    (await apiClient.get(`${prefix}/reports`)).data.data,
};
