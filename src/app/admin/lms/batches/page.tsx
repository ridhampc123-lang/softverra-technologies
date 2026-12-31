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
  UserCheck,
  CheckCircle2,
  XCircle,
  Loader2,
  X,
  Layers,
} from "lucide-react";
import { toast } from "sonner";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const EMPTY_BATCH = {
  name: "",
  code: "",
  courseId: "",
  mentorId: "",
  startDate: "",
  endDate: "",
  scheduleDays: ["Monday", "Wednesday", "Friday"],
  classTiming: "6 PM – 8 PM",
  classDuration: "2 hours",
  maxCapacity: "30",
  enrollmentDeadline: "",
  mode: "Online",
  meetingLink: "",
  status: "upcoming",
};

export default function LmsBatchesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_BATCH });

  const [detailBatchId, setDetailBatchId] = useState<string | null>(null);
  const [assignMentorBatchId, setAssignMentorBatchId] = useState<string | null>(null);
  const [selectedMentorId, setSelectedMentorId] = useState("");

  const { data: overview } = useQuery({
    queryKey: ["lms-overview"],
    queryFn: () => lmsApi.getOverview(),
  });

  const { data: courses = [] } = useQuery({
    queryKey: ["lms-courses-list"],
    queryFn: () => lmsApi.listCourses(),
  });

  const { data: mentors = [] } = useQuery({
    queryKey: ["lms-mentors-list"],
    queryFn: () => lmsApi.listMentors(),
  });

  const { data: batches = [], isLoading } = useQuery({
    queryKey: ["lms-batches", search, statusFilter, courseFilter],
    queryFn: () =>
      lmsApi.listBatches({
        search: search || undefined,
        status: statusFilter,
        courseId: courseFilter,
      }),
  });

  const { data: batchDetail, isLoading: detailLoading } = useQuery({
    queryKey: ["lms-batch-detail", detailBatchId],
    queryFn: () => lmsApi.getBatchDetail(detailBatchId!),
    enabled: Boolean(detailBatchId),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["lms-batches"] });
    queryClient.invalidateQueries({ queryKey: ["lms-overview"] });
    if (detailBatchId) {
      queryClient.invalidateQueries({ queryKey: ["lms-batch-detail", detailBatchId] });
    }
  };

  const saveMutation = useMutation({
    mutationFn: (payload: any) =>
      editingId ? lmsApi.updateBatch(editingId, payload) : lmsApi.createBatch(payload),
    onSuccess: () => {
      toast.success(editingId ? "Batch updated" : "Batch created");
      setShowModal(false);
      setEditingId(null);
      setForm({ ...EMPTY_BATCH });
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to save batch"),
  });

  const assignMentorMutation = useMutation({
    mutationFn: ({ id, mentorId }: { id: string; mentorId: string }) =>
      lmsApi.assignBatchMentor(id, mentorId),
    onSuccess: () => {
      toast.success("Mentor assigned to batch");
      setAssignMentorBatchId(null);
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to assign mentor"),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      lmsApi.updateBatchStatus(id, status),
    onSuccess: () => {
      toast.success("Batch status updated");
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Status update failed"),
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_BATCH });
    setShowModal(true);
  };

  const openEdit = (b: any) => {
    setEditingId(b._id);
    setForm({
      name: b.name || "",
      code: b.code || "",
      courseId: b.courseId?._id || b.courseId || "",
      mentorId: b.mentorId?._id || b.mentorId || "",
      startDate: b.startDate ? new Date(b.startDate).toISOString().slice(0, 10) : "",
      endDate: b.endDate ? new Date(b.endDate).toISOString().slice(0, 10) : "",
      scheduleDays: b.scheduleDays || [],
      classTiming: b.classTiming || "",
      classDuration: b.classDuration || "",
      maxCapacity: String(b.maxCapacity || 30),
      enrollmentDeadline: b.enrollmentDeadline
        ? new Date(b.enrollmentDeadline).toISOString().slice(0, 10)
        : "",
      mode: b.mode || "Online",
      meetingLink: b.meetingLink || "",
      status: b.status || "upcoming",
    });
    setShowModal(true);
  };

  const toggleDay = (day: string) => {
    setForm((prev) => ({
      ...prev,
      scheduleDays: prev.scheduleDays.includes(day)
        ? prev.scheduleDays.filter((d) => d !== day)
        : [...prev.scheduleDays, day],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Batches Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Schedule course cohorts, assign mentors, manage capacity, and track batch status.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Batch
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
            placeholder="Search by batch name or ID..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
        </div>
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="all">All Courses</option>
          {courses.map((c: any) => (
            <option key={c._id} value={c._id}>
              {c.title}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="upcoming">Upcoming</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Batches Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          </div>
        ) : batches.length === 0 ? (
          <div className="py-16 text-center text-slate-500 dark:text-slate-400">
            <Layers className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">No batches found in database.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Batch</th>
                  <th className="py-3.5 px-4">Course & Mentor</th>
                  <th className="py-3.5 px-4">Schedule</th>
                  <th className="py-3.5 px-4">Capacity</th>
                  <th className="py-3.5 px-4">Mode</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {batches.map((b: any) => (
                  <tr key={b._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{b.name}</p>
                      <p className="text-xs text-slate-500 font-mono">{b.code}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {b.courseId?.title || "-"}
                      </p>
                      <p className="text-xs text-slate-500">
                        Mentor: {b.mentorId?.name || "Unassigned"}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                      <p>
                        {new Date(b.startDate).toLocaleDateString()}
                        {b.endDate ? ` – ${new Date(b.endDate).toLocaleDateString()}` : ""}
                      </p>
                      <p className="text-slate-400">
                        {(b.scheduleDays || []).join(", ")} {b.classTiming ? `• ${b.classTiming}` : ""}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold">
                      {b.enrolledCount || 0} / {b.maxCapacity}
                    </td>
                    <td className="py-3.5 px-4 text-xs">{b.mode || "Online"}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${
                          b.status === "active"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                            : b.status === "upcoming"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                              : b.status === "completed"
                                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                                : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setDetailBatchId(b._id)}
                          title="View Batch Students & Schedule"
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(b)}
                          title="Edit Batch"
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setAssignMentorBatchId(b._id);
                            setSelectedMentorId(b.mentorId?._id || "");
                          }}
                          title="Assign / Change Mentor"
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-600"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                        {b.status !== "completed" && b.status !== "cancelled" && (
                          <>
                            <button
                              onClick={() => statusMutation.mutate({ id: b._id, status: "completed" })}
                              title="Mark Completed"
                              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-emerald-600"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Cancel batch "${b.name}"?`)) {
                                  statusMutation.mutate({ id: b._id, status: "cancelled" });
                                }
                              }}
                              title="Cancel Batch"
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Batch Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editingId ? "Edit Batch" : "Create New Batch"}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate(form);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Batch Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full Stack – January 2027"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Batch ID (Auto if blank)</label>
                  <input
                    disabled={Boolean(editingId)}
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="Auto-generated"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Select Course *</label>
                  <select
                    required
                    value={form.courseId}
                    onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="">Choose course...</option>
                    {courses.map((c: any) => (
                      <option key={c._id} value={c._id}>
                        {c.title} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Assign Mentor</label>
                  <select
                    value={form.mentorId}
                    onChange={(e) => setForm({ ...form, mentorId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="">Unassigned</option>
                    {mentors
                      .filter((m: any) => m.isActive)
                      .map((m: any) => (
                        <option key={m._id} value={m._id}>
                          {m.name} ({m.email})
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Class Timing</label>
                  <input
                    value={form.classTiming}
                    onChange={(e) => setForm({ ...form, classTiming: e.target.value })}
                    placeholder="6 PM – 8 PM"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Class Duration</label>
                  <input
                    value={form.classDuration}
                    onChange={(e) => setForm({ ...form, classDuration: e.target.value })}
                    placeholder="2 hours"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Maximum Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={form.maxCapacity}
                    onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Enrollment Deadline</label>
                  <input
                    type="date"
                    value={form.enrollmentDeadline}
                    onChange={(e) => setForm({ ...form, enrollmentDeadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Batch Mode</label>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Meeting Link (if Online/Hybrid)</label>
                <input
                  value={form.meetingLink}
                  onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Class Days</label>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map((d) => {
                    const active = form.scheduleDays.includes(d);
                    return (
                      <button
                        type="button"
                        key={d}
                        onClick={() => toggleDay(d)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          active
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                >
                  {saveMutation.isPending ? "Saving..." : editingId ? "Save Changes" : "Create Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Mentor Modal */}
      {assignMentorBatchId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold">Assign / Change Batch Mentor</h3>
            <select
              value={selectedMentorId}
              onChange={(e) => setSelectedMentorId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="">Select active mentor...</option>
              {mentors
                .filter((m: any) => m.isActive)
                .map((m: any) => (
                  <option key={m._id} value={m._id}>
                    {m.name} ({m.email})
                  </option>
                ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAssignMentorBatchId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                disabled={!selectedMentorId || assignMentorMutation.isPending}
                onClick={() =>
                  assignMentorMutation.mutate({ id: assignMentorBatchId, mentorId: selectedMentorId })
                }
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold disabled:opacity-50"
              >
                Assign Mentor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Batch Detail Modal */}
      {detailBatchId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">{batchDetail?.batch?.name || "Batch Details"}</h2>
                <p className="text-xs text-slate-500 font-mono">{batchDetail?.batch?.code}</p>
              </div>
              <button onClick={() => setDetailBatchId(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            {detailLoading ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold mb-2">
                    Enrolled Students ({batchDetail?.enrollments?.length || 0})
                  </h3>
                  {(batchDetail?.enrollments || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No students enrolled in this batch yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {batchDetail.enrollments.map((e: any) => (
                        <div
                          key={e._id}
                          className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-semibold">{e.studentId?.name}</p>
                            <p className="text-slate-500">{e.studentId?.email} • {e.studentId?.studentId}</p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                            {e.paymentStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-bold mb-2">
                    Class Schedule ({batchDetail?.sessions?.length || 0})
                  </h3>
                  {(batchDetail?.sessions || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No class sessions scheduled yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {batchDetail.sessions.map((s: any) => (
                        <div
                          key={s._id}
                          className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-semibold">{s.title}</p>
                            <p className="text-slate-500">
                              {new Date(s.sessionDate).toLocaleDateString()} • {s.startTime} - {s.endTime}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">
                            {s.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
