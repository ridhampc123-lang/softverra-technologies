"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { lmsApi } from "@/lib/api/lms-api";
import { LmsKpiHeader } from "@/components/lms/lms-kpi-header";
import { Loader2, LineChart } from "lucide-react";

export default function LmsReportsPage() {
  const { data: overview } = useQuery({
    queryKey: ["lms-overview"],
    queryFn: () => lmsApi.getOverview(),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["lms-reports"],
    queryFn: () => lmsApi.getReports(),
  });

  const batchUtilization = data?.batchUtilization || [];
  const studentReports = data?.studentReports || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Progress & Reports
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Live batch capacity utilization, student attendance, assignment completion, and overall progress.
        </p>
      </div>

      <LmsKpiHeader stats={overview?.stats} />

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <LineChart className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold">Batch Capacity Utilization</h2>
            </div>
            {batchUtilization.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">No batches available.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Batch</th>
                      <th className="py-3 px-4">Course</th>
                      <th className="py-3 px-4">Mentor</th>
                      <th className="py-3 px-4">Enrolled / Cap</th>
                      <th className="py-3 px-4">Utilization</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {batchUtilization.map((b: any) => (
                      <tr key={b._id}>
                        <td className="py-3 px-4 font-semibold">
                          {b.name} <span className="text-xs text-slate-400 font-mono">({b.code})</span>
                        </td>
                        <td className="py-3 px-4">{b.courseTitle}</td>
                        <td className="py-3 px-4">{b.mentorName}</td>
                        <td className="py-3 px-4 font-mono text-xs">
                          {b.enrolled} / {b.maxCapacity}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-blue-600 rounded-full"
                                style={{ width: `${Math.min(100, b.utilizationPercent)}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold">{b.utilizationPercent}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-bold">Student Progress Report</h2>
            </div>
            {studentReports.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">No enrolled students found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Course & Batch</th>
                      <th className="py-3 px-4">Attendance</th>
                      <th className="py-3 px-4">Assignments</th>
                      <th className="py-3 px-4">Overall Progress</th>
                      <th className="py-3 px-4">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {studentReports.map((r: any) => (
                      <tr key={r.enrollmentId}>
                        <td className="py-3 px-4">
                          <p className="font-semibold">{r.student?.name || "-"}</p>
                          <p className="text-xs text-slate-400">{r.student?.email}</p>
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <p className="font-medium">{r.course?.title || "-"}</p>
                          <p className="text-slate-400">{r.batch?.name || "-"}</p>
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold">{r.attendancePercentage}%</td>
                        <td className="py-3 px-4 text-xs">
                          {r.assignmentsCompleted} / {r.assignmentsTotal}
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold text-blue-600">
                          {r.overallProgressPercent}%
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold">{r.paymentStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
