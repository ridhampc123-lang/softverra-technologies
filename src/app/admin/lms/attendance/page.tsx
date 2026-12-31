"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { lmsApi } from "@/lib/api/lms-api";
import { CheckCircle2, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";

type AttStatus = "Present" | "Absent" | "Late" | "Excused";

export default function LmsAttendancePage() {
  const queryClient = useQueryClient();
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [entries, setEntries] = useState<Record<string, { status: AttStatus; remarks: string }>>({});

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["lms-sessions-for-att"],
    queryFn: () => lmsApi.listSessions(),
  });

  const { data: attData, isLoading: attLoading } = useQuery({
    queryKey: ["lms-session-att", selectedSessionId],
    queryFn: () => lmsApi.getSessionAttendance(selectedSessionId),
    enabled: Boolean(selectedSessionId),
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
      setEntries(next);
    }
  }, [attData]);

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = Object.entries(entries).map(([studentId, val]) => ({
        studentId,
        status: val.status,
        remarks: val.remarks,
      }));
      return lmsApi.recordSessionAttendance(selectedSessionId, payload);
    },
    onSuccess: () => {
      toast.success("Session attendance saved");
      queryClient.invalidateQueries({ queryKey: ["lms-session-att", selectedSessionId] });
      queryClient.invalidateQueries({ queryKey: ["lms-reports"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to save attendance"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          LMS Session Attendance
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Select a scheduled class session to record or update student attendance.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center gap-3">
        <select
          value={selectedSessionId}
          onChange={(e) => setSelectedSessionId(e.target.value)}
          className="flex-1 min-w-[260px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="">
            {sessionsLoading ? "Loading sessions..." : "Select a class session..."}
          </option>
          {sessions
            .filter((s: any) => s.status !== "Cancelled")
            .map((s: any) => (
              <option key={s._id} value={s._id}>
                {s.title} — {s.batchId?.name} ({new Date(s.sessionDate).toLocaleDateString()} {s.startTime})
              </option>
            ))}
        </select>

        {selectedSessionId && (attData?.roster?.length || 0) > 0 && (
          <button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            {saveMutation.isPending ? "Saving..." : "Save Attendance"}
          </button>
        )}
      </div>

      {!selectedSessionId ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-16 text-center text-slate-500 text-sm">
          <Clock className="w-10 h-10 mx-auto mb-2 opacity-40" />
          Choose a class session above to mark attendance.
        </div>
      ) : attLoading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      ) : (attData?.roster?.length || 0) === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-16 text-center text-slate-500 text-sm">
          No active enrolled students in this batch.
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {attData.roster.map((row: any) => {
                if (!row.student?._id) return null;
                const sid = row.student._id;
                const cur = entries[sid] || { status: "Present" as AttStatus, remarks: "" };

                return (
                  <tr key={sid}>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {row.student.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {row.student.email} • {row.student.studentId}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(["Present", "Absent", "Late", "Excused"] as AttStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              setEntries((prev) => ({
                                ...prev,
                                [sid]: { ...cur, status: st },
                              }))
                            }
                            className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                              cur.status === st
                                ? st === "Present"
                                  ? "bg-emerald-600 text-white border-emerald-600"
                                  : st === "Absent"
                                    ? "bg-red-600 text-white border-red-600"
                                    : st === "Late"
                                      ? "bg-amber-500 text-white border-amber-500"
                                      : "bg-blue-600 text-white border-blue-600"
                                : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <input
                        value={cur.remarks}
                        onChange={(e) =>
                          setEntries((prev) => ({
                            ...prev,
                            [sid]: { ...cur, remarks: e.target.value },
                          }))
                        }
                        placeholder="Optional remarks..."
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
