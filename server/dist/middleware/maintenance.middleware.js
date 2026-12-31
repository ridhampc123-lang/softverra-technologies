"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMaintenanceModeCached = getMaintenanceModeCached;
exports.setMaintenanceModeCache = setMaintenanceModeCache;
exports.syncMaintenanceModeFromDB = syncMaintenanceModeFromDB;
exports.maintenanceMiddleware = maintenanceMiddleware;
const site_settings_model_js_1 = require("../models/site-settings.model.js");
/**
 * Zero-latency in-memory Maintenance Mode cache.
 * Synchronized at server startup, on every settings update, and refreshed
 * periodically in the background (every 30s) so normal requests have ~0.01ms overhead.
 */
let cachedMaintenanceMode = false;
let lastSyncTime = 0;
let syncInFlight = null;
const CACHE_TTL_MS = 30_000;
function getMaintenanceModeCached() {
    if (Date.now() - lastSyncTime > CACHE_TTL_MS && !syncInFlight) {
        // Non-blocking background refresh so request path never waits on MongoDB
        void syncMaintenanceModeFromDB();
    }
    return cachedMaintenanceMode;
}
function setMaintenanceModeCache(enabled) {
    cachedMaintenanceMode = Boolean(enabled);
    lastSyncTime = Date.now();
}
async function syncMaintenanceModeFromDB() {
    if (syncInFlight)
        return syncInFlight;
    syncInFlight = (async () => {
        try {
            const settings = await site_settings_model_js_1.SiteSettings.findOne().select("maintenanceMode").lean();
            cachedMaintenanceMode = Boolean(settings?.maintenanceMode);
            lastSyncTime = Date.now();
        }
        catch {
            // Keep last known state on transient DB error
        }
        finally {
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
function maintenanceMiddleware(req, res, next) {
    if (!getMaintenanceModeCached()) {
        return next();
    }
    const reqPath = req.path || "/";
    const isAllowed = MAINTENANCE_ALLOWED_PREFIXES.some((prefix) => reqPath === prefix || reqPath.startsWith(`${prefix}/`));
    if (isAllowed) {
        return next();
    }
    res.status(503).json({
        success: false,
        statusCode: 503,
        maintenanceMode: true,
        message: "Softverra Technologies is currently undergoing scheduled maintenance. Only the Admin Panel is available.",
    });
}
