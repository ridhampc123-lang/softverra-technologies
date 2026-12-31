"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { lmsApi } from "@/lib/api/lms-api";
import { LmsKpiHeader } from "@/components/lms/lms-kpi-header";
import {
  BookOpen,
  Layers,
  Users,
  UserPlus,
  Calendar,
  Clock,
  LineChart,
  ArrowRight,
  History,
  Loader2,
} from "lucide-react";

export default function LmsOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["lms-overview"],
    queryFn: () => lmsApi.getOverview(),
  });

  const stats = data?.stats;
  const upcomingSessions = data?.upcomingSessions || [];
  const auditLogs = data?.recentAuditLogs || [];

  const quickLinks = [
    { label: "Manage Courses", href: "/admin/lms/courses", icon: BookOpen, desc: "Create, publish, modules & lessons" },
    { label: "Manage Batches", href: "/admin/lms/batches", icon: Layers, desc: "Schedules, mentors & capacity" },
    { label: "Enrollments", href: "/admin/lms/enrollments", icon: Users, desc: "Enroll, bulk-add & transfer students" },
    { label: "Mentors", href: "/admin/lms/mentors", icon: UserPlus, desc: "Mentor profiles & batch assignments" },
    { label: "Class Schedule", href: "/admin/lms/schedule", icon: Calendar, desc: "Calendar, reschedule & cancel classes" },
    { label: "Attendance", href: "/admin/lms/attendance", icon: Clock, desc: "Session-wise attendance marking" },
    { label: "Progress & Reports", href: "/admin/lms/reports", icon: LineChart, desc: "Batch utilization & student progress" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Learning Management Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Courses define what students learn; batches define when, where, and with whom they learn.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/lms/courses"
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            + Manage Courses
          </Link>
          <Link
            href="/admin/lms/batches"
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            + Manage Batches
          </Link>
        </div>
      </div>

      <LmsKpiHeader stats={stats} isLoading={isLoading} />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {quickLinks.map((q) => {
          const Icon = q.icon;
          return (
            <Link
              key={q.href}
              href={q.href}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-500/50 hover:shadow-md transition-all flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    {q.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{q.desc}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0 mt-1" />
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              Upcoming Class Sessions
            </h2>
            <Link href="/admin/lms/schedule" className="text-xs font-semibold text-blue-600 hover:underline">
              View All
            </Link>
          </div>
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            </div>
          ) : upcomingSessions.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No upcoming class sessions scheduled yet.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingSessions.map((s: any) => (
                <div
                  key={s._id}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{s.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {s.batchId?.name || "-"} • {new Date(s.sessionDate).toLocaleDateString()} • {s.startTime} - {s.endTime}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-600" />
              Recent LMS Audit Logs
            </h2>
          </div>
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            </div>
          ) : auditLogs.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No administrative actions recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {auditLogs.map((log: any) => (
                <div
                  key={log._id}
                  className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{log.action}</span>
                    <span className="text-slate-500 dark:text-slate-400 ml-2">
                      by {log.actorName} ({log.actorRole})
                    </span>
                  </div>
                  <span className="text-slate-400 shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
