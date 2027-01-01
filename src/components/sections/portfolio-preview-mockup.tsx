"use client";

import React from "react";
import type { PortfolioPreviewType } from "@/data/portfolio";

interface PortfolioPreviewMockupProps {
  type?: PortfolioPreviewType;
}

export function PortfolioPreviewMockup({ type = "fintech" }: PortfolioPreviewMockupProps) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-4 top-12 bottom-3 rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/15 shadow-2xl overflow-hidden flex flex-col pointer-events-none select-none"
    >
      {/* Window Chrome */}
      <div className="h-6 px-3 border-b border-white/10 bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-400/80" />
          <span className="w-2 h-2 rounded-full bg-amber-400/80" />
          <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
        </div>
        <span className="text-[9px] font-mono text-slate-400 tracking-wider uppercase">
          {type === "fintech" && "ledger.prod // live"}
          {type === "ai" && "triage-copilot // v2.4"}
          {type === "logistics" && "dispatch.grid // 4,812 active"}
          {type === "saas" && "cohort.studio // multi-tenant"}
          {type === "commerce" && "b2b.checkout // edge"}
          {type === "cloud" && "finops.sentinel // 140 clusters"}
        </span>
      </div>

      {/* Domain-Specific Miniature UI */}
      <div className="p-3 flex-1 flex flex-col justify-between gap-2 text-white">
        {type === "fintech" && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[9px] text-slate-400 uppercase tracking-wider">Net Settled (24h)</div>
                <div className="text-sm font-bold text-white font-mono">₹48.2Cr <span className="text-[10px] text-emerald-400">+14.2%</span></div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-semibold border border-emerald-500/30">
                14/14 Banks Synced
              </span>
            </div>
            <div className="flex items-end gap-1 h-12 pt-1">
              {[38, 52, 46, 68, 61, 82, 74, 92, 86, 98, 91, 100].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-blue-600/80 to-cyan-400/90"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </>
        )}

        {type === "ai" && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-emerald-300 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                FHIR Structured Extraction
              </span>
              <span className="text-[9px] font-mono text-slate-400">97.2% conf</span>
            </div>
            <div className="space-y-1.5">
              <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between text-[10px]">
                <span className="text-slate-300 truncate">CBC + HbA1c Lab Panel</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[8px] font-mono">MAPPED</span>
              </div>
              <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between text-[10px]">
                <span className="text-slate-300 truncate">PII Redaction Guardrail</span>
                <span className="px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 text-[8px] font-mono">VERIFIED</span>
              </div>
            </div>
          </>
        )}

        {type === "logistics" && (
          <>
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-amber-300 font-semibold">Route #IN-408 • Cold Chain</span>
              <span className="font-mono text-emerald-300">2.4°C OK</span>
            </div>
            <div className="relative h-12 rounded-lg bg-slate-900/90 border border-white/10 p-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 ring-4 ring-amber-400/20" />
                <span className="text-[10px] text-slate-300">AMD Hub</span>
              </div>
              <div className="flex-1 mx-2 h-0.5 bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-400 rounded-full" />
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-300">BOM Port</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/20" />
              </div>
            </div>
          </>
        )}

        {type === "saas" && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-violet-300 font-semibold">Cohort #26 • Full-Stack Track</span>
              <span className="text-[9px] font-mono text-slate-400">1,420 active</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-[9px] text-slate-300">
                <span>Lab Sandbox Pass Rate</span>
                <span className="font-mono text-violet-300">94.6%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full w-[94%] rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400" />
              </div>
              <div className="flex gap-1.5 pt-0.5">
                <span className="px-1.5 py-0.5 rounded bg-white/10 text-[8px] text-slate-300">RBAC</span>
                <span className="px-1.5 py-0.5 rounded bg-white/10 text-[8px] text-slate-300">QR Certs</span>
                <span className="px-1.5 py-0.5 rounded bg-white/10 text-[8px] text-slate-300">Runner</span>
              </div>
            </div>
          </>
        )}

        {type === "commerce" && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-rose-300 font-semibold">Wholesale PO #88412</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[8px] font-mono">ERP SYNCED</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="p-1.5 rounded bg-white/5 border border-white/10">
                <div className="text-[8px] text-slate-400">SKUs</div>
                <div className="text-[11px] font-bold font-mono">240K</div>
              </div>
              <div className="p-1.5 rounded bg-white/5 border border-white/10">
                <div className="text-[8px] text-slate-400">LCP</div>
                <div className="text-[11px] font-bold font-mono text-emerald-300">0.9s</div>
              </div>
              <div className="p-1.5 rounded bg-white/5 border border-white/10">
                <div className="text-[8px] text-slate-400">Reorders</div>
                <div className="text-[11px] font-bold font-mono text-rose-300">+64%</div>
              </div>
            </div>
          </>
        )}

        {type === "cloud" && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-sky-300 font-semibold">Multi-Cloud FinOps</span>
              <span className="text-[9px] font-mono text-emerald-300">-$35.2K / mo</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[9px] text-slate-300">
                <span>prod-eks-ap-south-1</span>
                <span className="font-mono text-sky-300">98% utilized</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" />
              </div>
              <div className="flex items-center justify-between text-[9px] text-slate-400 pt-0.5">
                <span>Terraform Drift</span>
                <span className="text-emerald-400 font-mono">0 Violations</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
