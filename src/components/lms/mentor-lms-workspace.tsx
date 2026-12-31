"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { lmsApi } from "@/lib/api/lms-api";
import { studentAdminApi } from "@/lib/api/student-api";
import {
  Layers,
  Users,
  Calendar,
  Clock,
  BookOpen,
  Megaphone,
  TrendingUp,
  Plus,
  CheckCircle2,
  RefreshCw,
  XCircle,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";

type MentorTab = "batches" | "students" | "sessions" | "attendance" | "resources" | "communicate";
type AttStatus = "Present" | "Absent" | "Late" | "Excused";

export function MentorLmsWorkspace() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<MentorTab>("batches");

  // Profile & Rights
  const { data: myProfile, isLoading: profileLoading } = useQuery({
    queryKey: ["mentor-my-profile"],
    queryFn: () => lmsApi.getMyMentorProfile("/mentor/lms"),
  });
  const rights: string[] = myProfile?.rights || [];
  const hasRight = (r: string) => rights.includes(r);

  // Scoped LMS Data
  const { data: batches = [], isLoading: batchesLoading } = useQuery({
    queryKey: ["mentor-lms-batches"],
    queryFn: () => lmsApi.listBatches({}, "/mentor/lms"),
  });

  const { data: enrollments = [], isLoading: enrollmentsLoading } = useQuery({
    queryKey: ["mentor-lms-enrollments"],
    queryFn: () => lmsApi.listEnrollments({}, "/mentor/lms"),
  });

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["mentor-lms-sessions"],
    queryFn: () => lmsApi.listSessions({}, "/mentor/lms"),
  });

  const { data: resources = [] } = useQuery({
    queryKey: ["mentor-resources"],
    queryFn: () => studentAdminApi.listResources("/mentor"),
    enabled: activeTab === "resources",
  });

  const { data: announcements = [] } = useQuery({
    queryKey: ["mentor-announcements"],
    queryFn: () => studentAdminApi.listAnnouncements("/mentor"),
    enabled: activeTab === "communicate",
  });

  // Session Attendance State
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [attEntries, setAttEntries] = useState<Record<string, { status: AttStatus; remarks: string }>>({});
  const { data: attData } = useQuery({
    queryKey: ["mentor-session-att", selectedSessionId],
    queryFn: () => lmsApi.getSessionAttendance(selectedSessionId, "/mentor/lms"),
    enabled: Boolean(selectedSessionId) && activeTab === "attendance",
  });

  useEffect(() => {
    if (attData?.roster) {
      const next: Record<string, { status: AttStatus; remarks: string }> = {};
      for (const row of attData.roster) {
        if (!row.student?._id) continue;
        next[row.student._id] = {
          status: row.record?.status || "Present",
          remarks: row.record?.remarks || "",
        };
      }
      setAttEntries(next);
    }
  }, [attData]);

  // Modals State
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [sessionForm, setSessionForm] = useState({
    batchId: "",
    title: "",
    sessionDate: "",
    startTime: "18:00",
    endTime: "20:00",
    meetingLink: "",
  });

  const [evalTarget, setEvalTarget] = useState<any>(null);
  const [evalForm, setEvalForm] = useState({
    overallProgressPercent: "0",
    performanceRemarks: "",
    improvementSuggestions: "",
    rating: "5",
  });

  const [resourceForm, setResourceForm] = useState({
    title: "",
    type: "tutorial_url",
    batchId: "",
    externalUrl: "",
    description: "",
  });

  const [announceForm, setAnnounceForm] = useState({
    title: "",
    content: "",
    batchId: "",
  });

  // Mutations
  const createSessionMutation = useMutation({
    mutationFn: () => lmsApi.createSession(sessionForm, "/mentor/lms"),
    onSuccess: () => {
      toast.success("Class session scheduled");
      setShowScheduleModal(false);
      queryClient.invalidateQueries({ queryKey: ["mentor-lms-sessions"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to schedule"),
  });

  const cancelSessionMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      lmsApi.cancelSession(id, reason, "/mentor/lms"),
    onSuccess: () => {
      toast.success("Session cancelled");
      queryClient.invalidateQueries({ queryKey: ["mentor-lms-sessions"] });
    },
  });

  const saveAttendanceMutation = useMutation({
    mutationFn: () => {
      const payload = Object.entries(attEntries).map(([studentId, val]) => ({
        studentId,
        status: val.status,
        remarks: val.remarks,
      }));
      return lmsApi.recordSessionAttendance(selectedSessionId, payload, "/mentor/lms");
    },
    onSuccess: () => {
      toast.success("Attendance recorded");
      queryClient.invalidateQueries({ queryKey: ["mentor-session-att", selectedSessionId] });
      queryClient.invalidateQueries({ queryKey: ["mentor-lms-enrollments"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to record attendance"),
  });

  const evalMutation = useMutation({
    mutationFn: () =>
      studentAdminApi.evaluateProgress(
        evalTarget.studentId._id,
        {
          overallProgressPercent: Number(evalForm.overallProgressPercent),
          performanceRemarks: evalForm.performanceRemarks,
          improvementSuggestions: evalForm.improvementSuggestions,
          rating: Number(evalForm.rating),
        },
        "/mentor"
      ),
    onSuccess: () => {
      toast.success("Student progress updated");
      setEvalTarget(null);
      queryClient.invalidateQueries({ queryKey: ["mentor-lms-enrollments"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to update progress"),
  });

  const createResourceMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append("title", resourceForm.title);
      fd.append("type", resourceForm.type);
      fd.append("accessScope", "batch");
      fd.append("batchId", resourceForm.batchId);
      fd.append("externalUrl", resourceForm.externalUrl);
      fd.append("description", resourceForm.description);
      return studentAdminApi.createResource(fd, "/mentor");
    },
    onSuccess: () => {
      toast.success("Learning material uploaded");
      setResourceForm({ title: "", type: "tutorial_url", batchId: "", externalUrl: "", description: "" });
      queryClient.invalidateQueries({ queryKey: ["mentor-resources"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Upload failed"),
  });

  const publishAnnouncementMutation = useMutation({
    mutationFn: () =>
      studentAdminApi.publishAnnouncement(
        {
          title: announceForm.title,
          content: announceForm.content,
          targetScope: "batch",
          batchId: announceForm.batchId,
        },
        "/mentor"
      ),
    onSuccess: () => {
      toast.success("Announcement sent to batch students");
      setAnnounceForm({ title: "", content: "", batchId: "" });
      queryClient.invalidateQueries({ queryKey: ["mentor-announcements"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to send announcement"),
  });

  if (profileLoading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  const tabs: Array<{ key: MentorTab; label: string; icon: any; visible: boolean }> = [
    { key: "batches", label: "Assigned Batches", icon: Layers, visible: hasRight("view_assigned_batches") },
    { key: "students", label: "Assigned Students", icon: Users, visible: hasRight("view_assigned_students") },
    { key: "sessions", label: "Class Sessions", icon: Calendar, visible: hasRight("manage_sessions") || hasRight("view_assigned_batches") },
    { key: "attendance", label: "Attendance", icon: Clock, visible: hasRight("record_attendance") },
    { key: "resources", label: "Learning Materials", icon: BookOpen, visible: hasRight("upload_materials") },
    { key: "communicate", label: "Announcements", icon: Megaphone, visible: hasRight("communicate_students") },
  ];

  const visibleTabs = tabs.filter((t) => t.visible);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Mentor Workspace
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your assigned batches, enrolled students, class sessions, attendance, and progress.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
            {batches.length} Assigned Batch(es)
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            {enrollments.length} Assigned Student(s)
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {visibleTabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. Assigned Batches */}
      {activeTab === "batches" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {batchesLoading ? (
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          ) : batches.length === 0 ? (
            <p className="text-sm text-slate-500 col-span-full py-10 text-center">
              No batches assigned to you yet.
            </p>
          ) : (
            batches.map((b: any) => (
              <div
                key={b._id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{b.name}</h3>
                    <p className="text-xs font-mono text-slate-400">{b.code}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-100 text-indigo-700 capitalize">
                    {b.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                  Course: {b.courseId?.title || "-"}
                </p>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>Students: {b.enrolledCount || 0} / {b.maxCapacity}</p>
                  <p>Schedule: {(b.scheduleDays || []).join(", ")} {b.classTiming ? `• ${b.classTiming}` : ""}</p>
                  <p>Mode: {b.mode || "Online"}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 2. Assigned Students */}
      {activeTab === "students" && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {enrollmentsLoading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            </div>
          ) : enrollments.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              No students enrolled in your assigned batches.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Batch & Course</th>
                    <th className="py-3 px-4">Progress</th>
                    <th className="py-3 px-4">Attendance</th>
                    {hasRight("update_progress") && <th className="py-3 px-4 text-right">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {enrollments.map((e: any) => (
                    <tr key={e._id}>
                      <td className="py-3 px-4">
                        <p className="font-semibold">{e.studentId?.name || "-"}</p>
                        <p className="text-xs text-slate-400">{e.studentId?.email}</p>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <p className="font-medium">{e.batchId?.name || "-"}</p>
                        <p className="text-slate-400">{e.courseId?.title || "-"}</p>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-indigo-600">
                        {e.progress?.overallProgressPercent ?? 0}%
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        {e.progress?.attendancePercentage ?? 0}%
                      </td>
                      {hasRight("update_progress") && (
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setEvalTarget(e);
                              setEvalForm({
                                overallProgressPercent: String(e.progress?.overallProgressPercent ?? 0),
                                performanceRemarks: "",
                                improvementSuggestions: "",
                                rating: "5",
                              });
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                          >
                            <TrendingUp className="w-3.5 h-3.5" />
                            Update Progress
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. Class Sessions */}
      {activeTab === "sessions" && (
        <div className="space-y-4">
          {hasRight("manage_sessions") && (
            <div className="flex justify-end">
              <button
                onClick={() => setShowScheduleModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                <Plus className="w-4 h-4" />
                Schedule Class Session
              </button>
            </div>
          )}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {sessionsLoading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              </div>
            ) : sessions.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                No class sessions for your assigned batches yet.
              </p>
            ) : (
              sessions.map((s: any) => (
                <div key={s._id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm">{s.title}</p>
                    <p className="text-xs text-slate-500">
                      {s.batchId?.name} • {new Date(s.sessionDate).toLocaleDateString()} • {s.startTime} - {s.endTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-700">
                      {s.status}
                    </span>
                    {hasRight("manage_sessions") && s.status !== "Cancelled" && (
                      <button
                        onClick={() => {
                          const reason = prompt("Cancellation reason?") || "Cancelled by mentor";
                          cancelSessionMutation.mutate({ id: s._id, reason });
                        }}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Cancel Session"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. Attendance */}
      {activeTab === "attendance" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center gap-3">
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="flex-1 min-w-[260px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="">Select class session to mark attendance...</option>
              {sessions
                .filter((s: any) => s.status !== "Cancelled")
                .map((s: any) => (
                  <option key={s._id} value={s._id}>
                    {s.title} — {s.batchId?.name} ({new Date(s.sessionDate).toLocaleDateString()})
                  </option>
                ))}
            </select>
            {selectedSessionId && (attData?.roster?.length || 0) > 0 && (
              <button
                onClick={() => saveAttendanceMutation.mutate()}
                disabled={saveAttendanceMutation.isPending}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save Attendance
              </button>
            )}
          </div>

          {selectedSessionId && attData?.roster?.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
              {attData.roster.map((row: any) => {
                if (!row.student?._id) return null;
                const sid = row.student._id;
                const cur = attEntries[sid] || { status: "Present" as AttStatus, remarks: "" };
                return (
                  <div key={sid} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm">{row.student.name}</p>
                      <p className="text-xs text-slate-400">{row.student.email}</p>
                    </div>
                    <div className="flex gap-1.5">
                      {(["Present", "Absent", "Late", "Excused"] as AttStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            setAttEntries((prev) => ({ ...prev, [sid]: { ...cur, status: st } }))
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                            cur.status === st
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. Learning Materials */}
      {activeTab === "resources" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createResourceMutation.mutate();
            }}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-bold">Upload / Share Material</h3>
            <select
              required
              value={resourceForm.batchId}
              onChange={(e) => setResourceForm({ ...resourceForm, batchId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="">Select assigned batch...</option>
              {batches.map((b: any) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
            <input
              required
              value={resourceForm.title}
              onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
              placeholder="Material title..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              value={resourceForm.externalUrl}
              onChange={(e) => setResourceForm({ ...resourceForm, externalUrl: e.target.value })}
              placeholder="Resource URL..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <button
              type="submit"
              disabled={createResourceMutation.isPending}
              className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Share Material
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="text-sm font-bold">Shared Materials</h3>
            {resources.length === 0 ? (
              <p className="text-xs text-slate-500">No materials uploaded yet.</p>
            ) : (
              resources.map((r: any) => (
                <div key={r._id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs flex justify-between">
                  <div>
                    <p className="font-semibold">{r.title}</p>
                    <p className="text-slate-400">{r.type}</p>
                  </div>
                  {r.externalUrl && (
                    <a href={r.externalUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                      Open Link
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 6. Announcements / Communicate */}
      {activeTab === "communicate" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              publishAnnouncementMutation.mutate();
            }}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-bold">Send Batch Announcement</h3>
            <select
              required
              value={announceForm.batchId}
              onChange={(e) => setAnnounceForm({ ...announceForm, batchId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="">Select assigned batch...</option>
              {batches.map((b: any) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
            <input
              required
              value={announceForm.title}
              onChange={(e) => setAnnounceForm({ ...announceForm, title: e.target.value })}
              placeholder="Title..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <textarea
              required
              rows={3}
              value={announceForm.content}
              onChange={(e) => setAnnounceForm({ ...announceForm, content: e.target.value })}
              placeholder="Message to assigned students..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <button
              type="submit"
              disabled={publishAnnouncementMutation.isPending}
              className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Publish Announcement
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="text-sm font-bold">Recent Announcements</h3>
            {announcements.length === 0 ? (
              <p className="text-xs text-slate-500">No announcements published yet.</p>
            ) : (
              announcements.map((a: any) => (
                <div key={a._id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-slate-500">{a.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Schedule Class Session</h3>
              <button onClick={() => setShowScheduleModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createSessionMutation.mutate();
              }}
              className="space-y-3"
            >
              <select
                required
                value={sessionForm.batchId}
                onChange={(e) => setSessionForm({ ...sessionForm, batchId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="">Select assigned batch...</option>
                {batches.map((b: any) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <input
                required
                value={sessionForm.title}
                onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                placeholder="Session title..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="date"
                  required
                  value={sessionForm.sessionDate}
                  onChange={(e) => setSessionForm({ ...sessionForm, sessionDate: e.target.value })}
                  className="px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <input
                  type="time"
                  required
                  value={sessionForm.startTime}
                  onChange={(e) => setSessionForm({ ...sessionForm, startTime: e.target.value })}
                  className="px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <input
                  type="time"
                  required
                  value={sessionForm.endTime}
                  onChange={(e) => setSessionForm({ ...sessionForm, endTime: e.target.value })}
                  className="px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <input
                value={sessionForm.meetingLink}
                onChange={(e) => setSessionForm({ ...sessionForm, meetingLink: e.target.value })}
                placeholder="Meeting link..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSessionMutation.isPending}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                >
                  Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evaluate Progress Modal */}
      {evalTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold">
              Update Progress — {evalTarget.studentId?.name}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Overall Progress (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={evalForm.overallProgressPercent}
                  onChange={(e) => setEvalForm({ ...evalForm, overallProgressPercent: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Performance Remarks</label>
                <textarea
                  rows={2}
                  value={evalForm.performanceRemarks}
                  onChange={(e) => setEvalForm({ ...evalForm, performanceRemarks: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Improvement Suggestions</label>
                <textarea
                  rows={2}
                  value={evalForm.improvementSuggestions}
                  onChange={(e) => setEvalForm({ ...evalForm, improvementSuggestions: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEvalTarget(null)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => evalMutation.mutate()}
                disabled={evalMutation.isPending}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                Save Evaluation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
