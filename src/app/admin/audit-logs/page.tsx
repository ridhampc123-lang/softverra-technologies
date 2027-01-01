"use client";

import React, { useMemo, useState } from "react";
import {
  History,
  Search,
  Filter,
  ShieldCheck,
  Terminal,
  RefreshCw,
  Loader2,
  User as UserIcon,
  Clock,
} from "lucide-react";
import { useAdminAuditLogsQuery } from "@/hooks/use-api-queries";

function formatRelativeTime(dateInput?: string) {
  if (!dateInput) return "Just now";
  const time = new Date(dateInput).getTime();
  if (Number.isNaN(time)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function formatDetails(details: unknown): string {
  if (!details || typeof details !== "object") return "";
  const entries = Object.entries(details as Record<string, unknown>).filter(
    ([, value]) => value !== undefined && value !== null && value !== ""
  );
  if (entries.length === 0) return "";
  return entries
    .map(([key, value]) => {
      const valStr = typeof value === "object" ? JSON.stringify(value) : String(value);
      return `${key}: ${valStr}`;
    })
    .join(" • ");
}

function getActorDisplay(log: any): { primary: string; secondary?: string } {
  const actor = log.userId;
  if (actor && typeof actor === "object") {
    return {
      primary: actor.name || actor.email || "Admin User",
      secondary: [actor.email, actor.role].filter(Boolean).join(" • "),
    };
  }
  if (typeof log.user === "string" && log.user.trim()) {
    return { primary: log.user };
  }
  if (typeof actor === "string" && actor.trim()) {
    return { primary: actor };
  }
  return { primary: "System" };
}

export default function AuditLogsPage() {
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { data: logs = [], isLoading, isFetching, refetch } = useAdminAuditLogsQuery();

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((log: any) => {
      const severityMatch =
        filterSeverity === "all" ||
        String(log.severity || "INFO").toUpperCase() === filterSeverity;
      if (!severityMatch) return false;
      if (!q) return true;

      const actor = getActorDisplay(log);
      const detailsText = formatDetails(log.details);
      const haystack = [
        log.action,
        log.event,
        actor.primary,
        actor.secondary,
        log.ipAddress,
        detailsText,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [logs, filterSeverity, searchQuery]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-widest">
            <History className="w-4 h-4" />
            <span>Security & Compliance Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            System Audit & Event Logs
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm">
            Real-time audit trail showing who performed each action, what changed, and exact timestamps.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700 transition-colors self-start sm:self-center disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          <span>{isFetching ? "Refreshing..." : "Refresh Logs"}</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search action, user, email, IP, or details..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Severity:</span>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none"
            >
              <option value="all">All Events</option>
              <option value="INFO">INFO Only</option>
              <option value="WARNING">WARNING Only</option>
            </select>
          </div>
        </div>

        <div className="text-xs font-mono font-bold text-slate-400">
          {filteredLogs.length} Events Logged
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-sm">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 space-y-3">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
            <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Loading audit trail...
            </div>
          </div>
        ) : filteredLogs.length > 0 ? (
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                <th className="p-4 pl-6">Event &amp; What Changed</th>
                <th className="p-4">Actor (Who)</th>
                <th className="p-4">IP Address</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">When (Timestamp)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
              {filteredLogs.map((log: any, idx: number) => {
                const actor = getActorDisplay(log);
                const detailsText = formatDetails(log.details);
                const isWarning = String(log.severity || "INFO").toUpperCase() === "WARNING";
                const isSuccess = String(log.status || "SUCCESS").toUpperCase() === "SUCCESS";

                return (
                  <tr
                    key={log._id || idx}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="p-4 pl-6 align-top">
                      <div className="flex items-start gap-2">
                        <Terminal
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isWarning ? "text-amber-500" : "text-blue-500"
                          }`}
                        />
                        <div className="space-y-1">
                          <div className="font-mono font-bold text-slate-900 dark:text-white">
                            {log.action || log.event || "SYSTEM_EVENT"}
                          </div>
                          {detailsText && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono break-all max-w-md">
                              {detailsText}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 align-top">
                      <div className="flex items-start gap-2">
                        <UserIcon className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {actor.primary}
                          </div>
                          {actor.secondary && (
                            <div className="text-[11px] text-slate-500">{actor.secondary}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 align-top font-mono text-slate-500">
                      <div>{log.ipAddress || log.ip || "127.0.0.1"}</div>
                    </td>
                    <td className="p-4 align-top">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            isSuccess
                              ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400"
                              : "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {log.status || "SUCCESS"}
                        </span>
                        <span
                          className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isWarning
                              ? "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {log.severity || "INFO"}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 pr-6 text-right align-top">
                      <div className="inline-flex flex-col items-end">
                        <span className="font-mono text-slate-700 dark:text-slate-200 font-semibold">
                          {log.createdAt
                            ? new Date(log.createdAt).toLocaleString("en-IN", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })
                            : log.timestamp || "Just now"}
                        </span>
                        {log.createdAt && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {formatRelativeTime(log.createdAt)}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-slate-400 space-y-3">
            <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
              No Security Events Found
            </div>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              No audit log entries match your current filter or search criteria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
