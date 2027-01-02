"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  Send,
  FileEdit,
  Star,
  Archive,
  ShieldAlert,
  Trash2,
  Users,
  Tag,
  FileText,
  Megaphone,
  Settings,
  RefreshCw,
  Plus,
  Mail,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  mailApi,
  MailCampaign,
  MailCategory,
  MailContact,
  MailMessageMeta,
  MailNavSection,
  MailStatusResponse,
  MailTemplate,
} from "@/lib/api/mail-api";
import { MailSetupBanner } from "@/components/admin/mail/mail-setup-banner";
import { MailComposerModal } from "@/components/admin/mail/mail-composer-modal";
import { MailInboxView } from "@/components/admin/mail/mail-inbox-view";
import { MailContactsView } from "@/components/admin/mail/mail-contacts-view";
import { MailTemplatesView } from "@/components/admin/mail/mail-templates-view";
import { MailCampaignsView } from "@/components/admin/mail/mail-campaigns-view";
import { MailSettingsView } from "@/components/admin/mail/mail-settings-view";
import { toast } from "sonner";

const NAV_ITEMS: Array<{ key: MailNavSection; label: string; icon: React.ComponentType<any> }> = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "inbox", label: "Inbox", icon: Inbox },
  { key: "sent", label: "Sent", icon: Send },
  { key: "drafts", label: "Drafts", icon: FileEdit },
  { key: "starred", label: "Starred", icon: Star },
  { key: "archive", label: "Archive", icon: Archive },
  { key: "spam", label: "Spam", icon: ShieldAlert },
  { key: "trash", label: "Trash", icon: Trash2 },
  { key: "contacts", label: "Contacts", icon: Users },
  { key: "categories", label: "Categories", icon: Tag },
  { key: "templates", label: "Templates", icon: FileText },
  { key: "campaigns", label: "Campaigns", icon: Megaphone },
  { key: "settings", label: "Settings", icon: Settings },
];

function MailCenterContent() {
  const searchParams = useSearchParams();
  const [activeNav, setActiveNav] = useState<MailNavSection>("overview");
  const [status, setStatus] = useState<MailStatusResponse | null>(null);
  const [overview, setOverview] = useState<any>(null);
  const [contacts, setContacts] = useState<MailContact[]>([]);
  const [categories, setCategories] = useState<MailCategory[]>([]);
  const [templates, setTemplates] = useState<MailTemplate[]>([]);
  const [campaigns, setCampaigns] = useState<MailCampaign[]>([]);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerInit, setComposerInit] = useState<{
    to?: string[];
    cc?: string[];
    subject?: string;
    bodyHtml?: string;
    draftId?: string;
  }>({});

  useEffect(() => {
    const tabParam = searchParams.get("tab") as MailNavSection | null;
    if (tabParam && NAV_ITEMS.some((n) => n.key === tabParam)) {
      setActiveNav(tabParam);
    }
    const oauthResult = searchParams.get("oauth");
    if (oauthResult === "connected") {
      toast.success("Gmail mailbox connected successfully!");
    } else if (oauthResult === "error") {
      const reason = searchParams.get("reason") || "OAuth authorization failed";
      toast.error(decodeURIComponent(reason));
    }
  }, [searchParams]);

  const loadAll = useCallback(async () => {
    try {
      const [st, ov, cts, cats, tpls, camps] = await Promise.all([
        mailApi.getStatus(),
        mailApi.getOverview(),
        mailApi.listContacts(),
        mailApi.listCategories(),
        mailApi.listTemplates(),
        mailApi.listCampaigns(),
      ]);
      setStatus(st);
      setOverview(ov);
      setContacts(cts);
      setCategories(cats);
      setTemplates(tpls);
      setCampaigns(camps);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load Mail Center");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll, refreshTrigger]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const authUrl = await mailApi.getOAuthUrl();
      window.location.href = authUrl;
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Unable to start Google OAuth flow");
      setConnecting(false);
    }
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    try {
      const res = await mailApi.syncNow();
      toast.success(`Synced ${res.syncedCount} messages (${res.mode})`);
      setRefreshTrigger((n) => n + 1);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Synchronization failed");
    } finally {
      setSyncing(false);
    }
  };

  const openBlankComposer = () => {
    setComposerInit({});
    setComposerOpen(true);
  };

  const openForwardComposer = (msg: MailMessageMeta) => {
    setComposerInit({
      subject: msg.subject.startsWith("Fwd:") ? msg.subject : `Fwd: ${msg.subject}`,
      bodyHtml: `<br/><hr/><p><strong>Forwarded from ${msg.from.email}:</strong></p><p>${msg.snippet}</p>`,
    });
    setComposerOpen(true);
  };

  const openDraftComposer = (msg: MailMessageMeta) => {
    setComposerInit({
      to: msg.to.map((r) => r.email),
      cc: msg.cc.map((r) => r.email),
      subject: msg.subject,
      bodyHtml: msg.bodyHtml || `<p>${msg.snippet}</p>`,
      draftId: msg.gmailDraftId || msg.gmailMessageId,
    });
    setComposerOpen(true);
  };

  if (loading || !status) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="text-xs font-medium">Loading Softverra Mail Center...</span>
      </div>
    );
  }

  const isConnected = status.status === "connected";

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Softverra Mail Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
            <span>Primary Mailbox: {status.primaryMailbox}</span>
            <span>•</span>
            {isConnected ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                Not Connected
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isConnected && (
            <button
              onClick={handleSyncNow}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing..." : "Sync Now"}
            </button>
          )}
          <button
            onClick={openBlankComposer}
            disabled={!isConnected}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            Compose Email
          </button>
        </div>
      </div>

      {/* Horizontal Sub-Navigation for all 13 sections */}
      <div className="bg-white border border-slate-200 rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setActiveNav(item.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Connection Setup Screen when Gmail is not connected */}
      {!isConnected &&
        ["overview", "inbox", "sent", "drafts", "starred", "archive", "spam", "trash"].includes(
          activeNav
        ) && (
          <MailSetupBanner
            status={status}
            onConnect={handleConnect}
            isConnecting={connecting}
          />
        )}

      {/* Overview Dashboard (Real Statistics Only) */}
      {activeNav === "overview" && isConnected && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { label: "Received", value: overview.stats.totalReceived },
              { label: "Unread", value: overview.stats.unreadCount },
              { label: "Sent", value: overview.stats.sentCount },
              { label: "Drafts", value: overview.stats.draftCount },
              { label: "Starred", value: overview.stats.starredCount },
              { label: "Archived", value: overview.stats.archivedCount },
              { label: "Failed Sends", value: overview.stats.failedSendCount },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs"
              >
                <p className="text-[11px] font-medium text-slate-500">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Recent Conversations */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Recent Conversations</h2>
                <button
                  onClick={() => setActiveNav("inbox")}
                  className="text-xs text-blue-600 hover:underline font-medium"
                >
                  Open Inbox
                </button>
              </div>
              {overview.recentMessages.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  <Mail className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  No synced emails yet. Click &ldquo;Sync Now&rdquo; to fetch your Gmail inbox.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {overview.recentMessages.map((m: MailMessageMeta) => (
                    <div
                      key={m.gmailMessageId}
                      onClick={() => setActiveNav("inbox")}
                      className="py-2.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 px-2 rounded-lg"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {m.from?.name || m.from?.email} — {m.subject}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{m.snippet}</p>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 shrink-0">
                        {m.category}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Category Breakdown & Recent Outbound Activity */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-900">Category Summary</h2>
                {overview.categories.length === 0 ? (
                  <p className="text-xs text-slate-400">No categorized messages yet.</p>
                ) : (
                  <div className="space-y-2">
                    {overview.categories.map((c: any) => (
                      <div
                        key={c.category}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                      >
                        <span className="font-medium text-slate-800">{c.category}</span>
                        <span className="text-slate-500">
                          {c.count} total ({c.unread} unread)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-900">Recent Send Activity</h2>
                {overview.recentSendLogs.length === 0 ? (
                  <p className="text-xs text-slate-400">No outbound sends logged yet.</p>
                ) : (
                  <div className="space-y-2">
                    {overview.recentSendLogs.map((log: any) => (
                      <div
                        key={log._id}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-medium text-slate-800 truncate">
                            {log.recipientEmail}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{log.subject}</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-medium shrink-0 ${
                            log.status === "sent"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {log.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mailbox Folder Views */}
      {isConnected &&
        (["inbox", "sent", "drafts", "starred", "archive", "spam", "trash"] as const).includes(
          activeNav as any
        ) && (
          <MailInboxView
            folder={activeNav as any}
            categories={categories}
            onComposeForward={openForwardComposer}
            onEditDraft={openDraftComposer}
            refreshTrigger={refreshTrigger}
          />
        )}

      {/* Contacts */}
      {activeNav === "contacts" && (
        <MailContactsView
          contacts={contacts}
          onRefresh={() => setRefreshTrigger((n) => n + 1)}
          onComposeTo={(email) => {
            setComposerInit({ to: [email] });
            setComposerOpen(true);
          }}
        />
      )}

      {/* Categories & Templates */}
      {(activeNav === "templates" || activeNav === "categories") && (
        <MailTemplatesView
          mode={activeNav}
          templates={templates}
          categories={categories}
          onRefresh={() => setRefreshTrigger((n) => n + 1)}
          onUseTemplate={(tpl) => {
            setComposerInit({ subject: tpl.subject, bodyHtml: tpl.bodyHtml });
            setComposerOpen(true);
          }}
        />
      )}

      {/* Campaigns */}
      {activeNav === "campaigns" && (
        <MailCampaignsView
          contacts={contacts}
          templates={templates}
          campaigns={campaigns}
          quota={status.quota}
          onRefresh={() => setRefreshTrigger((n) => n + 1)}
        />
      )}

      {/* Settings */}
      {activeNav === "settings" && (
        <MailSettingsView
          status={status}
          onConnect={handleConnect}
          onRefresh={() => setRefreshTrigger((n) => n + 1)}
        />
      )}

      {/* Composer Modal */}
      <MailComposerModal
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        onSent={() => setRefreshTrigger((n) => n + 1)}
        defaultSignatureHtml={status.settings.defaultSignatureHtml}
        initialTo={composerInit.to}
        initialCc={composerInit.cc}
        initialSubject={composerInit.subject}
        initialBodyHtml={composerInit.bodyHtml}
        initialDraftId={composerInit.draftId}
        contacts={contacts}
        templates={templates}
      />
    </div>
  );
}

export default function AdminMailCenterPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <MailCenterContent />
    </Suspense>
  );
}
