"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { lmsApi } from "@/lib/api/lms-api";
import { studentAdminApi } from "@/lib/api/student-api";
import {
  UserPlus,
  Users,
  ArrowRightLeft,
  Trash2,
  Search,
  History,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";

export default function LmsEnrollmentsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    studentId: "",
    batchId: "",
    paymentStatus: "Pending",
    notes: "",
  });

  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkBatchId, setBulkBatchId] = useState("");
  const [bulkPaymentStatus, setBulkPaymentStatus] = useState("Pending");
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  const [transferTarget, setTransferTarget] = useState<any>(null);
  const [targetBatchId, setTargetBatchId] = useState("");
  const [transferReason, setTransferReason] = useState("");

  const [historyItem, setHistoryItem] = useState<any>(null);

  const { data: enrollments = [], isLoading } = useQuery({
    queryKey: ["lms-enrollments", search, batchFilter, statusFilter],
    queryFn: () =>
      lmsApi.listEnrollments({
        search: search || undefined,
        batchId: batchFilter,
        status: statusFilter,
      }),
  });

  const { data: batches = [] } = useQuery({
    queryKey: ["lms-batches-list"],
    queryFn: () => lmsApi.listBatches(),
  });

  const { data: studentsData } = useQuery({
    queryKey: ["lms-all-students"],
    queryFn: () => studentAdminApi.listStudents({ limit: 500 }),
  });
  const students = Array.isArray(studentsData) ? studentsData : studentsData?.students || [];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["lms-enrollments"] });
    queryClient.invalidateQueries({ queryKey: ["lms-batches-list"] });
    queryClient.invalidateQueries({ queryKey: ["lms-overview"] });
  };

  const enrollMutation = useMutation({
    mutationFn: () => lmsApi.enrollStudent(enrollForm),
    onSuccess: () => {
      toast.success("Student enrolled in batch");
      setShowEnrollModal(false);
      setEnrollForm({ studentId: "", batchId: "", paymentStatus: "Pending", notes: "" });
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Enrollment failed"),
  });

  const bulkEnrollMutation = useMutation({
    mutationFn: () =>
      lmsApi.bulkEnrollStudents({
        studentIds: selectedStudentIds,
        batchId: bulkBatchId,
        paymentStatus: bulkPaymentStatus,
      }),
    onSuccess: (res: any) => {
      toast.success(`Enrolled ${res?.count || selectedStudentIds.length} students`);
      setShowBulkModal(false);
      setSelectedStudentIds([]);
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Bulk enrollment failed"),
  });

  const transferMutation = useMutation({
    mutationFn: () =>
      lmsApi.transferStudent(transferTarget._id, {
        targetBatchId,
        reason: transferReason,
      }),
    onSuccess: () => {
      toast.success("Student transferred to new batch");
      setTransferTarget(null);
      setTargetBatchId("");
      setTransferReason("");
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Transfer failed"),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => lmsApi.removeStudent(id, "Removed by admin"),
    onSuccess: () => {
      toast.success("Student removed from batch");
      invalidate();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Remove failed"),
  });

  const paymentMutation = useMutation({
    mutationFn: ({ id, paymentStatus }: { id: string; paymentStatus: string }) =>
      lmsApi.updatePaymentStatus(id, paymentStatus),
    onSuccess: () => {
      toast.success("Payment status updated");
      invalidate();
    },
  });

  const toggleBulkStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Students & Enrollments
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Enroll students into batches, bulk enroll, transfer with full history, and track payment & progress.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowBulkModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Users className="w-4 h-4" />
            Bulk Enroll
          </button>
          <button
            onClick={() => setShowEnrollModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <UserPlus className="w-4 h-4" />
            Enroll Student
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student name, email or ID..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
        </div>
        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="all">All Batches</option>
          {batches.map((b: any) => (
            <option key={b._id} value={b._id}>
              {b.name} ({b.code})
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="dropped">Removed / Dropped</option>
        </select>
      </div>

      {/* Enrollments Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          </div>
        ) : enrollments.length === 0 ? (
          <div className="py-16 text-center text-slate-500 dark:text-slate-400 text-sm">
            No student enrollments found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Course & Batch</th>
                  <th className="py-3.5 px-4">Payment Status</th>
                  <th className="py-3.5 px-4">Progress</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {enrollments.map((e: any) => (
                  <tr key={e._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {e.studentId?.name || "-"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {e.studentId?.email} • {e.studentId?.studentId}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {e.courseId?.title || "-"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {e.batchId ? `${e.batchId.name} (${e.batchId.code})` : "No batch assigned"}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={e.paymentStatus || "Pending"}
                        onChange={(ev) =>
                          paymentMutation.mutate({ id: e._id, paymentStatus: ev.target.value })
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Partial">Partial</option>
                        <option value="Paid">Paid</option>
                        <option value="Waived">Waived</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <p className="font-semibold">
                        {e.progress?.overallProgressPercent ?? 0}% Overall
                      </p>
                      <p className="text-slate-400">
                        {e.progress?.attendancePercentage ?? 0}% Attendance
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${
                          e.status === "active"
                            ? "bg-emerald-100 text-emerald-700"
                            : e.status === "completed"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {e.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setHistoryItem(e)}
                          title="View Enrollment History"
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          <History className="w-4 h-4" />
                        </button>
                        {e.status === "active" && (
                          <>
                            <button
                              onClick={() => {
                                setTransferTarget(e);
                                setTargetBatchId("");
                              }}
                              title="Transfer Batch"
                              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600"
                            >
                              <ArrowRightLeft className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm("Remove student from this batch?")) {
                                  removeMutation.mutate(e._id);
                                }
                              }}
                              title="Remove from Batch"
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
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

      {/* Single Enroll Modal */}
      {showEnrollModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Enroll Student to Batch</h2>
              <button onClick={() => setShowEnrollModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Select Student *</label>
                <select
                  value={enrollForm.studentId}
                  onChange={(e) => setEnrollForm({ ...enrollForm, studentId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="">Choose student...</option>
                  {students.map((s: any) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Select Batch *</label>
                <select
                  value={enrollForm.batchId}
                  onChange={(e) => setEnrollForm({ ...enrollForm, batchId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="">Choose batch...</option>
                  {batches.map((b: any) => (
                    <option key={b._id} value={b._id}>
                      {b.name} ({b.enrolledCount || 0}/{b.maxCapacity})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Payment Status</label>
                <select
                  value={enrollForm.paymentStatus}
                  onChange={(e) => setEnrollForm({ ...enrollForm, paymentStatus: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="Pending">Pending</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                  <option value="Waived">Waived</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowEnrollModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                disabled={!enrollForm.studentId || !enrollForm.batchId || enrollMutation.isPending}
                onClick={() => enrollMutation.mutate()}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold disabled:opacity-50"
              >
                {enrollMutation.isPending ? "Enrolling..." : "Enroll Student"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Enroll Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Bulk Enroll Students</h2>
              <button onClick={() => setShowBulkModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Target Batch *</label>
                <select
                  value={bulkBatchId}
                  onChange={(e) => setBulkBatchId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="">Choose batch...</option>
                  {batches.map((b: any) => (
                    <option key={b._id} value={b._id}>
                      {b.name} ({b.enrolledCount || 0}/{b.maxCapacity})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Payment Status</label>
                <select
                  value={bulkPaymentStatus}
                  onChange={(e) => setBulkPaymentStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="Pending">Pending</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                  <option value="Waived">Waived</option>
                </select>
              </div>
            </div>
            <div className="max-h-60 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((s: any) => (
                <label
                  key={s._id}
                  className="flex items-center gap-3 p-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedStudentIds.includes(s._id)}
                    onChange={() => toggleBulkStudent(s._id)}
                  />
                  <span className="font-semibold">{s.name}</span>
                  <span className="text-slate-400">{s.email}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowBulkModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                disabled={!bulkBatchId || selectedStudentIds.length === 0 || bulkEnrollMutation.isPending}
                onClick={() => bulkEnrollMutation.mutate()}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold disabled:opacity-50"
              >
                Enroll {selectedStudentIds.length} Selected
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {transferTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold">
              Transfer {transferTarget.studentId?.name}
            </h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Target Batch *</label>
              <select
                value={targetBatchId}
                onChange={(e) => setTargetBatchId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="">Choose target batch...</option>
                {batches
                  .filter((b: any) => b._id !== transferTarget.batchId?._id)
                  .map((b: any) => (
                    <option key={b._id} value={b._id}>
                      {b.name} ({b.enrolledCount || 0}/{b.maxCapacity})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Transfer Reason</label>
              <input
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                placeholder="Schedule change / upgrade..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setTransferTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                disabled={!targetBatchId || transferMutation.isPending}
                onClick={() => transferMutation.mutate()}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold disabled:opacity-50"
              >
                Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                Enrollment History — {historyItem.studentId?.name}
              </h3>
              <button onClick={() => setHistoryItem(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {(historyItem.enrollmentHistory || []).length === 0 ? (
                <p className="text-xs text-slate-500">No transfer or status history recorded.</p>
              ) : (
                historyItem.enrollmentHistory.map((h: any, i: number) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold">
                      <span className="uppercase text-blue-600">{h.action}</span>
                      <span className="text-slate-400">
                        {new Date(h.changedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-slate-500">
                      By: {h.changedByName || "Admin"} {h.reason ? `• ${h.reason}` : ""}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
