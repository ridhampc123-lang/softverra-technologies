"use client";

import React, { useState } from "react";
import {
  Send,
  Users,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { mailApi, MailCampaign, MailContact, MailTemplate } from "@/lib/api/mail-api";
import { SafeEmailBody } from "./safe-email-body";
import { toast } from "sonner";

interface MailCampaignsViewProps {
  contacts: MailContact[];
  templates: MailTemplate[];
  campaigns: MailCampaign[];
  quota: { used: number; quota: number; remaining: number };
  onRefresh: () => void;
}

function renderPreview(text: string, c?: MailContact) {
  if (!c) return text;
  return text
    .replace(/\{\{\s*name\s*\}\}/gi, c.fullName || "there")
    .replace(/\{\{\s*email\s*\}\}/gi, c.email || "")
    .replace(/\{\{\s*company\s*\}\}/gi, c.company || "");
}

export function MailCampaignsView({
  contacts,
  templates,
  campaigns,
  quota,
  onRefresh,
}: MailCampaignsViewProps) {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [campaignName, setCampaignName] = useState("");
  const [subject, setSubject] = useState("");
  const [bodyHtml, setBodyHtml] = useState("<p>Dear {{name}},</p><p></p>");
  const [previewIdx, setPreviewIdx] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);

  const filteredContacts = contacts.filter((c) => {
    if (categoryFilter !== "all" && c.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.company || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedContacts = contacts.filter((c) => selectedIds.includes(c._id));
  const exceedsQuota = selectedContacts.length > quota.remaining;

  const toggleContact = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAllFiltered = () => {
    const ids = filteredContacts.map((c) => c._id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
  };

  const clearSelection = () => setSelectedIds([]);

  const handleRunCampaign = async () => {
    if (!campaignName.trim() || !subject.trim() || !bodyHtml.trim()) {
      toast.error("Please fill in campaign name, subject, and message body.");
      return;
    }
    if (selectedContacts.length === 0) {
      toast.error("Select at least one recipient.");
      return;
    }
    if (exceedsQuota) {
      toast.error(`Selected recipients (${selectedContacts.length}) exceed remaining daily Gmail quota (${quota.remaining}).`);
      return;
    }

    setSending(true);
    try {
      await mailApi.createCampaign({
        name: campaignName.trim(),
        subject: subject.trim(),
        bodyHtml,
        recipients: selectedContacts.map((c) => ({
          contactId: c._id,
          name: c.fullName,
          email: c.email,
          company: c.company || "",
        })),
        sendNow: true,
      });
      toast.success("Campaign started via Gmail API");
      setConfirmOpen(false);
      setCampaignName("");
      setSelectedIds([]);
      onRefresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Campaign failed to start");
    } finally {
      setSending(false);
    }
  };

  const previewContact = selectedContacts[previewIdx] || selectedContacts[0];

  return (
    <div className="space-y-6">
      {/* Quota Notice */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Bulk Email Campaigns (Gmail API Only — ₹0 Extra Cost)
            </h2>
            <p className="text-xs text-slate-500">
              Sequential sending with conservative pacing and duplicate-send protection.
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold text-slate-900">
            Daily Allowance: {quota.remaining} / {quota.quota} remaining
          </p>
          <p className="text-[11px] text-slate-500">Used today: {quota.used}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Contact Selection */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 space-y-3 flex flex-col max-h-[560px]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              1. Select Recipients ({selectedContacts.length})
            </h3>
            <div className="flex items-center gap-2 text-xs">
              <button onClick={selectAllFiltered} className="text-blue-600 hover:underline">
                Select Filtered
              </button>
              <button onClick={clearSelection} className="text-slate-500 hover:underline">
                Clear
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contacts..."
              className="flex-1 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white"
            >
              <option value="all">All</option>
              <option value="Students">Students</option>
              <option value="Job Applicants">Job Applicants</option>
              <option value="Clients">Clients</option>
              <option value="Business Partners">Business Partners</option>
              <option value="General Contacts">General Contacts</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
            {filteredContacts.map((c) => (
              <label
                key={c._id}
                className="flex items-center gap-2.5 p-2.5 hover:bg-slate-50 cursor-pointer text-xs"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(c._id)}
                  onChange={() => toggleContact(c._id)}
                  className="rounded border-slate-300"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-900 truncate">{c.fullName}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {c.email} {c.company ? `• ${c.company}` : ""}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Right: Campaign Composer & Preview */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              2. Compose & Personalize
            </h3>
            <select
              defaultValue=""
              onChange={(e) => {
                const tpl = templates.find((t) => t._id === e.target.value);
                if (tpl) {
                  setSubject(tpl.subject);
                  setBodyHtml(tpl.bodyHtml);
                }
                e.target.value = "";
              }}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1 bg-white"
            >
              <option value="" disabled>
                Load Template...
              </option>
              {templates.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <input
            placeholder="Campaign Name (e.g. Summer Internship Cohort Update)"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <input
            placeholder="Email Subject (supports {{name}}, {{company}})"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          />
          <textarea
            rows={6}
            value={bodyHtml}
            onChange={(e) => setBodyHtml(e.target.value)}
            placeholder="HTML Body (supports {{name}}, {{email}}, {{company}})"
            className="w-full border border-slate-200 rounded-xl p-3 text-xs font-mono"
          />

          {/* Live Personalized Preview */}
          {previewContact && (
            <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-blue-600" />
                  Personalized Preview for {previewContact.fullName} ({previewContact.email})
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={previewIdx <= 0}
                    onClick={() => setPreviewIdx((i) => i - 1)}
                    className="text-blue-600 disabled:text-slate-400"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={previewIdx >= selectedContacts.length - 1}
                    onClick={() => setPreviewIdx((i) => i + 1)}
                    className="text-blue-600 disabled:text-slate-400"
                  >
                    Next
                  </button>
                </div>
              </div>
              <p className="text-xs font-medium text-slate-800">
                Subject: {renderPreview(subject, previewContact)}
              </p>
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <SafeEmailBody html={renderPreview(bodyHtml, previewContact)} />
              </div>
            </div>
          )}

          {exceedsQuota && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Selected recipients ({selectedContacts.length}) exceed your remaining daily Gmail quota ({quota.remaining}).
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              disabled={selectedContacts.length === 0 || exceedsQuota || sending}
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              Review &amp; Send Campaign ({selectedContacts.length})
            </button>
          </div>
        </div>
      </div>

      {/* Campaign History */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Campaign History &amp; Progress</h3>
          <button
            onClick={onRefresh}
            className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-4">Campaign</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Sent</th>
                <th className="py-2.5 px-4">Failed</th>
                <th className="py-2.5 px-4">Skipped</th>
                <th className="py-2.5 px-4">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No campaigns executed yet.
                  </td>
                </tr>
              ) : (
                campaigns.map((camp) => (
                  <tr key={camp._id}>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{camp.name}</td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                        {camp.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-emerald-600 font-medium">
                      {camp.sentCount}/{camp.totalCount}
                    </td>
                    <td className="py-2.5 px-4 text-red-600">{camp.failedCount}</td>
                    <td className="py-2.5 px-4 text-slate-500">{camp.skippedCount}</td>
                    <td className="py-2.5 px-4 text-slate-500">
                      {new Date(camp.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explicit Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 text-slate-900">
              <CheckCircle2 className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-semibold">Confirm Bulk Campaign Send</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              You are about to send <strong>{selectedContacts.length}</strong> personalized emails sequentially from your connected Gmail account. Duplicate recipients are automatically skipped.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleRunCampaign}
                disabled={sending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
              >
                {sending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm &amp; Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
