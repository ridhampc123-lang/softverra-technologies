"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { lmsApi } from "@/lib/api/lms-api";
import { LmsKpiHeader } from "@/components/lms/lms-kpi-header";
import {
  Plus,
  Search,
  Edit3,
  Eye,
  Copy,
  Archive,
  Trash2,
  CheckCircle2,
  XCircle,
  BookOpen,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";

const EMPTY_COURSE = {
  title: "",
  code: "",
  category: "Development",
  thumbnail: "",
  shortDescription: "",
  fullDescription: "",
  duration: "3 months",
  durationWeeks: "12",
  level: "Beginner",
  courseFee: "0",
  discountFee: "",
  prerequisites: "",
  learningOutcomes: "",
  courseType: "Live",
  certificateAvailable: true,
  status: "Draft",
};

export default function LmsCoursesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_COURSE });

  const [detailCourseId, setDetailCourseId] = useState<string | null>(null);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [newLessonByMod, setNewLessonByMod] = useState<Record<string, { title: string; durationMinutes: string; contentType: string }>>({});

  const { data: overview } = useQuery({
    queryKey: ["lms-overview"],
    queryFn: () => lmsApi.getOverview(),
  });

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["lms-courses", search, categoryFilter, statusFilter],
    queryFn: () =>
      lmsApi.listCourses({
        search: search || undefined,
        category: categoryFilter,
        status: statusFilter,
      }),
  });

  const { data: courseDetail, isLoading: detailLoading } = useQuery({
    queryKey: ["lms-course-detail", detailCourseId],
    queryFn: () => lmsApi.getCourseDetail(detailCourseId!),
    enabled: Boolean(detailCourseId),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["lms-courses"] });
    queryClient.invalidateQueries({ queryKey: ["lms-overview"] });
    if (detailCourseId) {
      queryClient.invalidateQueries({ queryKey: ["lms-course-detail", detailCourseId] });
    }
  };

  const saveMutation = useMutation({
    mutationFn: (payload: any) =>
      editingId ? lmsApi.updateCourse(editingId, payload) : lmsApi.createCourse(payload),
    onSuccess: () => {
      toast.success(editingId ? "Course updated" : "Course created");
      setShowFormModal(false);
      setEditingId(null);
      setForm({ ...EMPTY_COURSE });
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to save course"),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => lmsApi.duplicateCourse(id),
    onSuccess: () => {
      toast.success("Course duplicated as Draft");
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Duplicate failed"),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "Draft" | "Published" | "Archived" }) =>
      lmsApi.updateCourseStatus(id, status),
    onSuccess: (_data, vars) => {
      toast.success(`Course marked as ${vars.status}`);
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Status update failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => lmsApi.deleteCourse(id),
    onSuccess: () => {
      toast.success("Course deleted");
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Cannot delete course"),
  });

  const addModuleMutation = useMutation({
    mutationFn: () => lmsApi.createModule(detailCourseId!, { title: newModuleTitle }),
    onSuccess: () => {
      toast.success("Module added");
      setNewModuleTitle("");
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to add module"),
  });

  const deleteModuleMutation = useMutation({
    mutationFn: (moduleId: string) => lmsApi.deleteModule(moduleId),
    onSuccess: () => {
      toast.success("Module removed");
      invalidate();
    },
  });

  const addLessonMutation = useMutation({
    mutationFn: ({ moduleId, payload }: { moduleId: string; payload: any }) =>
      lmsApi.createLesson(moduleId, payload),
    onSuccess: (_d, vars) => {
      toast.success("Lesson added");
      setNewLessonByMod((prev) => ({
        ...prev,
        [vars.moduleId]: { title: "", durationMinutes: "30", contentType: "video" },
      }));
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to add lesson"),
  });

  const deleteLessonMutation = useMutation({
    mutationFn: (lessonId: string) => lmsApi.deleteLesson(lessonId),
    onSuccess: () => {
      toast.success("Lesson removed");
      invalidate();
    },
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_COURSE });
    setShowFormModal(true);
  };

  const openEdit = (c: any) => {
    setEditingId(c._id);
    setForm({
      title: c.title || "",
      code: c.code || "",
      category: c.category || "Development",
      thumbnail: c.thumbnail || "",
      shortDescription: c.shortDescription || "",
      fullDescription: c.fullDescription || c.description || "",
      duration: c.duration || "3 months",
      durationWeeks: String(c.durationWeeks || 12),
      level: c.level || "Beginner",
      courseFee: String(c.courseFee ?? 0),
      discountFee: c.discountFee !== null && c.discountFee !== undefined ? String(c.discountFee) : "",
      prerequisites: Array.isArray(c.prerequisites) ? c.prerequisites.join("\n") : "",
      learningOutcomes: Array.isArray(c.learningOutcomes) ? c.learningOutcomes.join("\n") : "",
      courseType: c.courseType || "Live",
      certificateAvailable: c.certificateAvailable !== false,
      status: c.status || "Draft",
    });
    setShowFormModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Courses Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Create, structure modules & lessons, publish, duplicate, or archive courses.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Course
        </button>
      </div>

      <LmsKpiHeader stats={overview?.stats} />

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by course name or code..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="all">All Categories</option>
          <option value="Development">Development</option>
          <option value="AI/ML">AI/ML</option>
          <option value="Design">Design</option>
          <option value="Marketing">Marketing</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {/* Courses Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          </div>
        ) : courses.length === 0 ? (
          <div className="py-16 text-center text-slate-500 dark:text-slate-400">
            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">No courses found in database.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Course</th>
                  <th className="py-3.5 px-4">Category & Level</th>
                  <th className="py-3.5 px-4">Type & Duration</th>
                  <th className="py-3.5 px-4">Curriculum</th>
                  <th className="py-3.5 px-4">Fee</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {courses.map((c: any) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{c.title}</p>
                      <p className="text-xs text-slate-500 font-mono">{c.code}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-slate-800 dark:text-slate-200 font-medium">{c.category}</p>
                      <p className="text-xs text-slate-500">{c.level}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-slate-800 dark:text-slate-200">{c.courseType}</p>
                      <p className="text-xs text-slate-500">{c.duration || `${c.durationWeeks} weeks`}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                      <p>{c.totalModules || 0} Modules • {c.totalLessons || 0} Lessons</p>
                      <p className="text-slate-400">{c.batchCount || 0} Batches • {c.enrolledCount || 0} Enrolled</p>
                    </td>
                    <td className="py-3.5 px-4">
                      {c.discountFee !== null && c.discountFee !== undefined ? (
                        <div>
                          <span className="font-semibold text-emerald-600">₹{c.discountFee}</span>
                          <span className="text-xs text-slate-400 line-through ml-1.5">₹{c.courseFee}</span>
                        </div>
                      ) : (
                        <span className="font-semibold text-slate-800 dark:text-slate-200">₹{c.courseFee || 0}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          c.status === "Published"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                            : c.status === "Archived"
                              ? "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setDetailCourseId(c._id)}
                          title="View Details & Curriculum"
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(c)}
                          title="Edit Course"
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => duplicateMutation.mutate(c._id)}
                          title="Duplicate Course"
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-600"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        {c.status !== "Published" ? (
                          <button
                            onClick={() => statusMutation.mutate({ id: c._id, status: "Published" })}
                            title="Publish Course"
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-emerald-600"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => statusMutation.mutate({ id: c._id, status: "Draft" })}
                            title="Unpublish to Draft"
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-amber-600"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        {c.status !== "Archived" && (
                          <button
                            onClick={() => statusMutation.mutate({ id: c._id, status: "Archived" })}
                            title="Archive Course"
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (confirm(`Delete course "${c.title}"? Only safe if no active enrollments or batches exist.`)) {
                              deleteMutation.mutate(c._id);
                            }
                          }}
                          title="Delete Course"
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingId ? "Edit Course" : "Create New Course"}
              </h2>
              <button onClick={() => setShowFormModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Course Name *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Full Stack Web Development"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Course Code (Auto if blank)</label>
                  <input
                    disabled={Boolean(editingId)}
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="Auto-generated"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="Development">Development</option>
                    <option value="AI/ML">AI/ML</option>
                    <option value="Design">Design</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Level</label>
                  <select
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Course Type</label>
                  <select
                    value={form.courseType}
                    onChange={(e) => setForm({ ...form, courseType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="Live">Live</option>
                    <option value="Recorded">Recorded</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Duration</label>
                  <input
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="3 months"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Course Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.courseFee}
                    onChange={(e) => setForm({ ...form, courseFee: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Discount Fee (₹ Optional)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.discountFee}
                    onChange={(e) => setForm({ ...form, discountFee: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Thumbnail URL</label>
                  <input
                    value={form.thumbnail}
                    onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Short Description</label>
                <input
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={form.fullDescription}
                  onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Prerequisites (one per line)</label>
                  <textarea
                    rows={3}
                    value={form.prerequisites}
                    onChange={(e) => setForm({ ...form, prerequisites: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Learning Outcomes (one per line)</label>
                  <textarea
                    rows={3}
                    value={form.learningOutcomes}
                    onChange={(e) => setForm({ ...form, learningOutcomes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.certificateAvailable}
                  onChange={(e) => setForm({ ...form, certificateAvailable: e.target.checked })}
                />
                Certificate available upon completion
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
                >
                  {saveMutation.isPending ? "Saving..." : editingId ? "Save Changes" : "Create Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Course Details & Modules/Lessons Modal */}
      {detailCourseId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {courseDetail?.course?.title || "Course Details"}
                </h2>
                <p className="text-xs text-slate-500 font-mono">{courseDetail?.course?.code}</p>
              </div>
              <button onClick={() => setDetailCourseId(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailLoading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-400">Category</p>
                    <p className="font-semibold mt-0.5">{courseDetail?.course?.category}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-400">Level & Type</p>
                    <p className="font-semibold mt-0.5">
                      {courseDetail?.course?.level} • {courseDetail?.course?.courseType}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-400">Certificate</p>
                    <p className="font-semibold mt-0.5">
                      {courseDetail?.course?.certificateAvailable ? "Included" : "Not Included"}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-400">Enrolled Students</p>
                    <p className="font-semibold mt-0.5">{courseDetail?.enrolledCount || 0}</p>
                  </div>
                </div>

                {/* Modules & Lessons Builder */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Curriculum (Modules & Lessons)
                  </h3>
                  <div className="flex gap-2">
                    <input
                      value={newModuleTitle}
                      onChange={(e) => setNewModuleTitle(e.target.value)}
                      placeholder="New module title..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                    <button
                      onClick={() => newModuleTitle.trim() && addModuleMutation.mutate()}
                      disabled={addModuleMutation.isPending}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                    >
                      + Add Module
                    </button>
                  </div>

                  {(courseDetail?.modules || []).map((mod: any, idx: number) => {
                    const modLessons = (courseDetail?.lessons || []).filter(
                      (l: any) => l.moduleId === mod._id
                    );
                    const draft = newLessonByMod[mod._id] || {
                      title: "",
                      durationMinutes: "30",
                      contentType: "video",
                    };

                    return (
                      <div
                        key={mod._id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-sm text-slate-900 dark:text-white">
                            Module {idx + 1}: {mod.title}
                          </p>
                          <button
                            onClick={() => deleteModuleMutation.mutate(mod._id)}
                            className="text-xs text-red-600 hover:underline"
                          >
                            Delete Module
                          </button>
                        </div>

                        <div className="space-y-1.5 pl-3 border-l-2 border-slate-200 dark:border-slate-700">
                          {modLessons.map((l: any, lIdx: number) => (
                            <div
                              key={l._id}
                              className="flex items-center justify-between text-xs py-1.5 px-2 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                            >
                              <span>
                                {lIdx + 1}. {l.title}{" "}
                                <span className="text-slate-400">
                                  ({l.contentType} • {l.durationMinutes} min)
                                </span>
                              </span>
                              <button
                                onClick={() => deleteLessonMutation.mutate(l._id)}
                                className="text-red-500 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          ))}

                          <div className="flex flex-wrap gap-2 pt-2">
                            <input
                              value={draft.title}
                              onChange={(e) =>
                                setNewLessonByMod((p) => ({
                                  ...p,
                                  [mod._id]: { ...draft, title: e.target.value },
                                }))
                              }
                              placeholder="Lesson title..."
                              className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            />
                            <select
                              value={draft.contentType}
                              onChange={(e) =>
                                setNewLessonByMod((p) => ({
                                  ...p,
                                  [mod._id]: { ...draft, contentType: e.target.value },
                                }))
                              }
                              className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            >
                              <option value="video">Video</option>
                              <option value="live">Live</option>
                              <option value="article">Article</option>
                              <option value="assignment">Assignment</option>
                              <option value="quiz">Quiz</option>
                            </select>
                            <input
                              type="number"
                              min="1"
                              value={draft.durationMinutes}
                              onChange={(e) =>
                                setNewLessonByMod((p) => ({
                                  ...p,
                                  [mod._id]: { ...draft, durationMinutes: e.target.value },
                                }))
                              }
                              className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                              placeholder="Min"
                            />
                            <button
                              onClick={() =>
                                draft.title.trim() &&
                                addLessonMutation.mutate({ moduleId: mod._id, payload: draft })
                              }
                              className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold"
                            >
                              + Lesson
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
