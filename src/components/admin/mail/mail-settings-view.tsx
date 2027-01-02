"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  Unplug,
  Save,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { mailApi, MailStatusResponse } from "@/lib/api/mail-api";
import { toast } from "sonner";

interface MailSettingsViewProps {
  status: MailStatusResponse;
  onConnect: () => void;
  onRefresh: () => void;
}

export function MailSettingsView({ status, onConnect, onRefresh }: MailSettingsViewProps) {
  const [senderName, setSenderName] = useState(status.settings.senderName);
  const [signature, setSignature] = useState(status.settings.defaultSignatureHtml);
  const [syncInterval, setSyncInterval] = useState(status.settings.syncIntervalMinutes);
  const [autoSync, setAutoSync] = useState(status.settings.autoSyncEnabled);
  const [notifyInquiry, setNotifyInquiry] = useState(status.settings.notifyOnNewInquiry);
  const [dailyQuota, setDailyQuota] = useState(status.settings.dailySendQuota);
  const [saving, setSaving] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await mailApi.updateSettings({
        senderName,
        defaultSignatureHtml: signature,
        syncIntervalMinutes: Number(syncInterval),
        autoSyncEnabled: autoSync,
        notifyOnNewInquiry: notifyInquiry,
        dailySendQuota: Number(dailyQuota),
      });
      toast.success("Mail Center settings saved");
      onRefresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm("Disconnect the Gmail mailbox? Existing metadata stays safe, and you can reconnect anytime.")) {
      return;
    }
    setDisconnecting(true);
    try {
      await mailApi.disconnect();
      toast.success("Mailbox disconnected");
      onRefresh();
    } catch {
      toast.error("Failed to disconnect mailbox");
    } finally {
      setDisconnecting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Connection Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Gmail OAuth 2.0 Connection</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Primary Mailbox: <span className="font-mono">{status.primaryMailbox}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {status.status === "connected" ? (
              <>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Connected ({status.connectedEmail})
                </span>
                <button
                  onClick={onConnect}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium hover:bg-slate-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reconnect
                </button>
                <button
                  onClick={handleDisconnect}
                  disabled={disconnecting}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50"
                >
                  <Unplug className="w-3.5 h-3.5" />
                  Disconnect
                </button>
              </>
            ) : (
              <button
                onClick={onConnect}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Connect Gmail Account
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 text-xs">
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
            <p className="text-slate-500">Sync Status</p>
            <p className="font-semibold text-slate-900 mt-1">
              {status.sync?.lastSyncedAt
                ? `Last synced ${new Date(status.sync.lastSyncedAt).toLocaleString()}`
                : "Not synced yet"}
            </p>
          </div>
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
            <p className="text-slate-500">Daily Sending Quota</p>
            <p className="font-semibold text-slate-900 mt-1">
              {status.quota.used} used / {status.quota.quota} daily cap
            </p>
          </div>
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
            <p className="text-slate-500">Security</p>
            <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              AES-256-GCM Encrypted Tokens
            </p>
          </div>
        </div>
      </div>

      {/* Preferences Form */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
      >
        <h3 className="text-sm font-semibold text-slate-900">
          Sender Identity, Sync &amp; Signature Settings
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-700">Default Sender Name</label>
            <input
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">
              Auto-Sync Interval (Minutes)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={syncInterval}
              onChange={(e) => setSyncInterval(Number(e.target.value))}
              className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700">
              Conservative Daily Send Cap
            </label>
            <input
              type="number"
              min={1}
              max={2000}
              value={dailyQuota}
              onChange={(e) => setDailyQuota(Number(e.target.value))}
              className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-700">
            Default Email Signature (HTML)
          </label>
          <textarea
            rows={4}
            value={signature}
            onChange={(e) => setSignature(e.target.value)}
            className="w-full mt-1 border border-slate-200 rounded-xl p-3 text-xs font-mono"
          />
        </div>

        <div className="flex flex-wrap gap-6 text-xs text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => setAutoSync(e.target.checked)}
              className="rounded border-slate-300"
            />
            Enable background Gmail synchronization
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={notifyInquiry}
              onChange={(e) => setNotifyInquiry(e.target.checked)}
              className="rounded border-slate-300"
            />
            Highlight new student &amp; client inquiries in Overview
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || status.status !== "connected"}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
