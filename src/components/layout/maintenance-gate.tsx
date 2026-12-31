"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert, Lock, Wrench } from "lucide-react";
import { apiClient } from "@/lib/api/api-client";

const ALLOWED_DURING_MAINTENANCE = [
  "/admin",
  "/login",
  "/forgot-password",
  "/reset-password",
];

function isPathAllowedDuringMaintenance(pathname: string | null): boolean {
  if (!pathname) return false;
  return ALLOWED_DURING_MAINTENANCE.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  useEffect(() => {
    let active = true;

    const checkStatus = async () => {
      try {
        const { data } = await apiClient.get("/public/maintenance-status");
        if (active && typeof data?.data?.maintenanceMode === "boolean") {
          setMaintenanceMode(data.data.maintenanceMode);
        }
      } catch {
        // Non-blocking: keep normal rendering if status check fails
      }
    };

    void checkStatus();

    const handleEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ enabled?: boolean }>).detail;
      if (typeof detail?.enabled === "boolean") {
        setMaintenanceMode(detail.enabled);
      }
    };

    window.addEventListener("Softverra:maintenance-mode", handleEvent);
    return () => {
      active = false;
      window.removeEventListener("Softverra:maintenance-mode", handleEvent);
    };
  }, [pathname]);

  if (maintenanceMode && !isPathAllowedDuringMaintenance(pathname)) {
    return (
      <div className="min-h-screen w-full bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-3xl border border-slate-800 bg-slate-900/90 p-8 text-center shadow-2xl space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
            <Wrench className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-bold border border-amber-500/30">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Scheduled Maintenance</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              We&apos;ll Be Back Shortly
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Softverra Technologies is currently performing scheduled platform maintenance and upgrades.
              All public pages and user portals are temporarily paused.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-center">
            <Link
              href="/login?portal=admin"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Administrator Access</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
