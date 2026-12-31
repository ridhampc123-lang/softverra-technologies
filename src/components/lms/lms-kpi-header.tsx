"use client";

import React from "react";
import { BookOpen, Layers, Users, UserCheck } from "lucide-react";

interface LmsStats {
  totalCourses?: number;
  totalBatches?: number;
  activeStudents?: number;
  activeMentors?: number;
}

export function LmsKpiHeader({
  stats,
  isLoading,
}: {
  stats?: LmsStats | null;
  isLoading?: boolean;
}) {
  const cards = [
    {
      label: "Total Courses",
      value: isLoading || stats?.totalCourses === undefined ? "--" : stats.totalCourses,
      sub: "All courses",
      icon: BookOpen,
      color: "text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400",
    },
    {
      label: "Total Batches",
      value: isLoading || stats?.totalBatches === undefined ? "--" : stats.totalBatches,
      sub: "All batches",
      icon: Layers,
      color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 dark:text-indigo-400",
    },
    {
      label: "Active Students",
      value: isLoading || stats?.activeStudents === undefined ? "--" : stats.activeStudents,
      sub: "Currently enrolled",
      icon: Users,
      color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400",
    },
    {
      label: "Active Mentors",
      value: isLoading || stats?.activeMentors === undefined ? "--" : stats.activeMentors,
      sub: "Currently assigned",
      icon: UserCheck,
      color: "text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-center justify-between shadow-sm"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {c.label}
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {c.value}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{c.sub}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
