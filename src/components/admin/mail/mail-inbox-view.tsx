"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Star,
  Archive,
  Trash2,
  ShieldAlert,
  MailOpen,
  Mail,
  Reply,
  ReplyAll,
  Forward,
  Paperclip,
  Download,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  StickyNote,
  Send,
  Tag,
  Inbox as InboxIcon,
} from "lucide-react";
import {
  mailApi,
  MailCategory,
  MailMessageMeta,
} from "@/lib/api/mail-api";
import { SafeEmailBody } from "./safe-email-body";
import { toast } from "sonner";

interface MailInboxViewProps {
  folder: "inbox" | "sent" | "drafts" | "starred" | "archive" | "spam" | "trash";
  categories: MailCategory[];
  onComposeForward: (msg: MailMessageMeta) => void;
  onEditDraft: (msg: MailMessageMeta) => void;
  refreshTrigger: number;
}

export function MailInboxView({
  folder,
  categories,
  onComposeForward,
  onEditDraft,
  refreshTrigger,
}: MailInboxViewProps) {
  const [messages, setMessages] = useState<MailMessageMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [senderFilter, setSenderFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");

  const [selectedMsg, setSelectedMsg] = useState<MailMessageMeta | null>(null);
  const [threadMessages, setThreadMessages] = useState<MailMessageMeta[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);

  const [replyOpen, setReplyOpen] = useState(false);
  const [replyAllMode, setReplyAllMode] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [noteInput, setNoteInput] = useState("");

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await mailApi.listMessages({
        folder,
        search: search || undefined,
        category: categoryFilter !== "all" ? categoryFilter : undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
        sender: senderFilter || undefined,
        dateFrom: dateFrom || undefined,
        page,
        limit: 20,
      });
      setMessages(res.messages);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load messages");
    } finally {
      setLoading(false);
    }
  }, [folder, search, categoryFilter, statusFilter, senderFilter, dateFrom, page, refreshTrigger]);

  useEffect(() => {
    setPage(1);
    setSelectedMsg(null);
    setThreadMessages([]);
  }, [folder]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const openThread = async (msg: MailMessageMeta) => {
    if (msg.isDraft) {
      onEditDraft(msg);
      return;
    }

    setSelectedMsg(msg);
    setReplyOpen(false);
    setLoadingThread(true);
    try {
      const data = await mailApi.getThread(msg.gmailThreadId);
      setThreadMessages(data.messages);
      if (!msg.isRead) {
        await mailApi.toggleRead(msg.gmailMessageId, true);
        setMessages((prev) =>
          prev.map((m) =>
            m.gmailMessageId === msg.gmailMessageId ? { ...m, isRead: true } : m
          )
        );
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load email thread");
    } finally {
      setLoadingThread(false);
    }
  };

  const handleToggleStar = async (msg: MailMessageMeta, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      const next = !msg.isStarred;
      await mailApi.toggleStar(msg.gmailMessageId, next);
      setMessages((prev) =>
        prev.map((m) =>
          m.gmailMessageId === msg.gmailMessageId ? { ...m, isStarred: next } : m
        )
      );
      if (selectedMsg?.gmailMessageId === msg.gmailMessageId) {
        setSelectedMsg({ ...selectedMsg, isStarred: next });
      }
    } catch {
      toast.error("Failed to update star status");
    }
  };

  const handleAction = async (action: "archive" | "spam" | "trash" | "unread") => {
    if (!selectedMsg) return;
    if (action === "trash" && !window.confirm("Move this email to Trash?")) return;
    try {
      if (action === "archive") await mailApi.archiveMessage(selectedMsg.gmailMessageId);
      if (action === "spam") await mailApi.markSpam(selectedMsg.gmailMessageId);
      if (action === "trash") await mailApi.trashMessage(selectedMsg.gmailMessageId);
      if (action === "unread") await mailApi.toggleRead(selectedMsg.gmailMessageId, false);
      toast.success("Action completed");
      if (action !== "unread") {
        setSelectedMsg(null);
        setThreadMessages([]);
      }
      loadMessages();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Action failed");
    }
  };

  const handleSendReply = async () => {
    if (!selectedMsg || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const html = `<p>${replyText.replace(/\n/g, "<br/>")}</p>`;
      await mailApi.replyEmail({
        messageId: selectedMsg.gmailMessageId,
        replyAll: replyAllMode,
        bodyHtml: html,
      });
      toast.success("Reply sent");
      setReplyText("");
      setReplyOpen(false);
      openThread(selectedMsg);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to send reply");
    } finally {
      setSendingReply(false);
    }
  };

  const handleCategoryChange = async (newCat: string) => {
    if (!selectedMsg) return;
    try {
      await mailApi.updateCategory(selectedMsg.gmailMessageId, newCat);
      setSelectedMsg({ ...selectedMsg, category: newCat });
      setMessages((prev) =>
        prev.map((m) =>
          m.gmailMessageId === selectedMsg.gmailMessageId ? { ...m, category: newCat } : m
        )
      );
      toast.success(`Category updated to ${newCat}`);
    } catch {
      toast.error("Failed to update category");
    }
  };

  const handleAddNote = async () => {
    if (!selectedMsg || !noteInput.trim()) return;
    try {
      const notes = await mailApi.addNote(selectedMsg.gmailMessageId, noteInput.trim());
      setSelectedMsg({ ...selectedMsg, internalNotes: notes });
      setNoteInput("");
      toast.success("Internal note saved");
    } catch {
      toast.error("Failed to save note");
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[640px]">
      {/* Filter Toolbar */}
      <div className="p-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search subject, sender, or preview..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-blue-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700"
        >
          <option value="all">All Status</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
        </select>
        <input
          type="text"
          value={senderFilter}
          onChange={(e) => setSenderFilter(e.target.value)}
          placeholder="Filter sender..."
          className="w-36 text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none"
        />
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none"
        />
        <button
          onClick={loadMessages}
          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          title="Refresh list"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Split Pane: List + Reader */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* Message List */}
        <div className="lg:col-span-5 border-r border-slate-200 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="py-16 px-6 text-center text-slate-500">
                <InboxIcon className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-medium text-slate-700">No emails in {folder}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Try syncing the mailbox or adjusting your search filters.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isSelected = selectedMsg?.gmailMessageId === msg.gmailMessageId;
                return (
                  <div
                    key={msg.gmailMessageId}
                    onClick={() => openThread(msg)}
                    className={`p-3.5 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-blue-50/70 border-l-2 border-l-blue-600"
                        : msg.isRead
                        ? "hover:bg-slate-50"
                        : "bg-slate-50/60 hover:bg-slate-100/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {!msg.isRead && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                        )}
                        <span
                          className={`text-xs truncate ${
                            msg.isRead ? "font-medium text-slate-700" : "font-semibold text-slate-900"
                          }`}
                        >
                          {msg.from?.name || msg.from?.email || "Unknown"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] text-slate-400">
                          {new Date(msg.date).toLocaleDateString()}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleToggleStar(msg, e)}
                          className="text-slate-400 hover:text-amber-500"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              msg.isStarred ? "fill-amber-400 text-amber-500" : ""
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                    <p
                      className={`text-xs mt-1 truncate ${
                        msg.isRead ? "text-slate-700" : "font-semibold text-slate-900"
                      }`}
                    >
                      {msg.subject}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{msg.snippet}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700">
                        {msg.category}
                      </span>
                      {msg.hasAttachments && (
                        <Paperclip className="w-3 h-3 text-slate-400" />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination */}
          <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
            <span>
              {total} message(s) • Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-1 rounded border border-slate-200 bg-white disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1 rounded border border-slate-200 bg-white disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Thread / Message Detail */}
        <div className="lg:col-span-7 flex flex-col min-h-0 bg-white">
          {!selectedMsg ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <Mail className="w-12 h-12 text-slate-200 mb-3" />
              <p className="text-sm font-medium text-slate-600">Select an email to read</p>
              <p className="text-xs text-slate-400 mt-1">
                Full conversation threads, attachments, and internal notes appear here.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
              {/* Action Bar */}
              <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setReplyAllMode(false);
                      setReplyOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    Reply
                  </button>
                  <button
                    onClick={() => {
                      setReplyAllMode(true);
                      setReplyOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs hover:bg-slate-100"
                  >
                    <ReplyAll className="w-3.5 h-3.5" />
                    Reply All
                  </button>
                  <button
                    onClick={() => onComposeForward(selectedMsg)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs hover:bg-slate-100"
                  >
                    <Forward className="w-3.5 h-3.5" />
                    Forward
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={selectedMsg.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700"
                    title="Change Category"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleAction("unread")}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                    title="Mark as Unread"
                  >
                    <MailOpen className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleAction("archive")}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                    title="Archive"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleAction("spam")}
                    className="p-1.5 rounded-lg border border-slate-200 text-amber-600 hover:bg-amber-50"
                    title="Mark as Spam"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleAction("trash")}
                    className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                    title="Move to Trash"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Subject & Thread */}
              <div className="p-5 space-y-5 flex-1">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{selectedMsg.subject}</h2>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Category: {selectedMsg.category}</span>
                    <span>•</span>
                    <span>{threadMessages.length} message(s) in thread</span>
                  </div>
                </div>

                {loadingThread ? (
                  <div className="py-12 flex items-center justify-center text-slate-400 gap-2 text-xs">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    Loading conversation from Gmail...
                  </div>
                ) : (
                  <div className="space-y-4">
                    {threadMessages.map((tm) => (
                      <div
                        key={tm.gmailMessageId}
                        className="border border-slate-200 rounded-xl p-4 bg-white"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                          <div>
                            <p className="text-xs font-semibold text-slate-900">
                              {tm.from.name ? `${tm.from.name} <${tm.from.email}>` : tm.from.email}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              To: {tm.to.map((r) => r.email).join(", ") || "—"}
                              {tm.cc?.length ? ` • CC: ${tm.cc.map((r) => r.email).join(", ")}` : ""}
                            </p>
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {new Date(tm.date).toLocaleString()}
                          </span>
                        </div>

                        <SafeEmailBody html={tm.bodyHtml} text={tm.bodyText} />

                        {tm.attachmentsMeta?.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                            {tm.attachmentsMeta.map((att) => (
                              <a
                                key={att.attachmentId}
                                href={mailApi.getAttachmentUrl(tm.gmailMessageId, att.attachmentId)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700 hover:bg-slate-100"
                              >
                                <Download className="w-3.5 h-3.5 text-blue-600" />
                                <span className="max-w-[180px] truncate">{att.filename}</span>
                                <span className="text-slate-400">
                                  ({Math.round((att.size || 0) / 1024)} KB)
                                </span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Reply Box */}
                {replyOpen && (
                  <div className="border border-blue-200 rounded-xl p-4 bg-blue-50/30 space-y-3">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>{replyAllMode ? "Reply All" : "Reply"} to thread</span>
                      <button
                        onClick={() => setReplyOpen(false)}
                        className="text-slate-500 hover:text-slate-800"
                      >
                        Cancel
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write your reply..."
                      className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs outline-none focus:border-blue-500"
                    />
                    <div className="flex justify-end">
                      <button
                        onClick={handleSendReply}
                        disabled={sendingReply || !replyText.trim()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
                      >
                        {sendingReply ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        Send Reply
                      </button>
                    </div>
                  </div>
                )}

                {/* Internal Admin Notes (Stored separately from email content) */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <StickyNote className="w-3.5 h-3.5 text-amber-600" />
                    Internal Team Notes (Private — never sent to external recipients)
                  </div>
                  {selectedMsg.internalNotes && selectedMsg.internalNotes.length > 0 && (
                    <div className="space-y-2">
                      {selectedMsg.internalNotes.map((n, idx) => (
                        <div
                          key={idx}
                          className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs"
                        >
                          <p className="text-slate-800">{n.note}</p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            {n.authorName} • {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Add an internal note..."
                      className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none"
                    />
                    <button
                      onClick={handleAddNote}
                      disabled={!noteInput.trim()}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium disabled:opacity-40"
                    >
                      Add Note
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
