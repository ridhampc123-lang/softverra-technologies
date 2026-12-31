import { Request, Response, NextFunction } from "express";
import { SiteSettings } from "../models/site-settings.model.js";

/**
 * Zero-latency in-memory Maintenance Mode cache.
 * Synchronized at server startup, on every settings update, and refreshed
 * periodically in the background (every 30s) so normal requests have ~0.01ms overhead.
 */
let cachedMaintenanceMode = false;
let lastSyncTime = 0;
let syncInFlight: Promise<boolean> | null = null;
const CACHE_TTL_MS = 30_000;

export function getMaintenanceModeCached(): boolean {
  if (Date.now() - lastSyncTime > CACHE_TTL_MS && !syncInFlight) {
    // Non-blocking background refresh so request path never waits on MongoDB
    void syncMaintenanceModeFromDB();
  }
  return cachedMaintenanceMode;
}

export function setMaintenanceModeCache(enabled: boolean): void {
  cachedMaintenanceMode = Boolean(enabled);
  lastSyncTime = Date.now();
}

export async function syncMaintenanceModeFromDB(): Promise<boolean> {
  if (syncInFlight) return syncInFlight;
  syncInFlight = (async () => {
    try {
      const settings = await SiteSettings.findOne().select("maintenanceMode").lean();
      cachedMaintenanceMode = Boolean(settings?.maintenanceMode);
      lastSyncTime = Date.now();
    } catch {
      // Keep last known state on transient DB error
    } finally {
      syncInFlight = null;
    }
    return cachedMaintenanceMode;
  })();
  return syncInFlight;
}

const MAINTENANCE_ALLOWED_PREFIXES = [
  "/health",
  "/public/maintenance-status",
  "/auth/login",
  "/auth/refresh",
  "/auth/logout",
  "/auth/me",
  "/admin",
];

/**
 * Blocks all non-admin portals and public API endpoints when maintenanceMode is active.
 * Admin Panel (/api/v1/admin/*), auth endpoints, and health checks remain accessible.
 */
export function maintenanceMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (!getMaintenanceModeCached()) {
    return next();
  }

  const reqPath = req.path || "/";
  const isAllowed = MAINTENANCE_ALLOWED_PREFIXES.some(
    (prefix) => reqPath === prefix || reqPath.startsWith(`${prefix}/`)
  );

  if (isAllowed) {
    return next();
  }

  res.status(503).json({
    success: false,
    statusCode: 503,
    maintenanceMode: true,
    message:
      "Softverra Technologies is currently undergoing scheduled maintenance. Only the Admin Panel is available.",
  });
}
