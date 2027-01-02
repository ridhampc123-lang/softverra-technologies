"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Send,
  Save,
  Paperclip,
  Trash2,
  Bold,
  Italic,
  Underline,
  List,
  Link as LinkIcon,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { mailApi, MailContact, MailTemplate } from "@/lib/api/mail-api";
import { toast } from "sonner";

interface MailComposerModalProps {
  open: boolean;
  onClose: () => void;
  onSent: () => void;
  defaultSignatureHtml?: string;
  initialTo?: string[];
  initialCc?: string[];
  initialSubject?: string;
  initialBodyHtml?: string;
  initialDraftId?: string;
  contacts: MailContact[];
  templates: MailTemplate[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function MailComposerModal({
  open,
  onClose,
  onSent,
  defaultSignatureHtml = "",
  initialTo = [],
  initialCc = [],
  initialSubject = "",
  initialBodyHtml = "",
  initialDraftId,
  contacts,
  templates,
}: MailComposerModalProps) {
  const [toInput, setToInput] = useState("");
  const [toList, setToList] = useState<string[]>(initialTo);
  const [ccInput, setCcInput] = useState("");
  const [ccList, setCcList] = useState<string[]>(initialCc);
  const [bccInput, setBccInput] = useState("");
  const [bccList, setBccList] = useState<string[]>([]);
  const [showCcBcc, setShowCcBcc] = useState(initialCc.length > 0);
  const [subject, setSubject] = useState(initialSubject);
  const [includeSignature, setIncludeSignature] = useState(true);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [draftId, setDraftId] = useState<string | undefined>(initialDraftId);
  const [sending, setSending] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);
  const [showAutocomplete, setShowAutocomplete] = useState(false);

  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setToList(initialTo);
      setCcList(initialCc);
      setBccList([]);
      setSubject(initialSubject);
      setDraftId(initialDraftId);
      setConfirmSend(false);
      setAttachments([]);
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.innerHTML = initialBodyHtml || "";
        }
      }, 20);
    }
  }, [open, initialTo, initialCc, initialSubject, initialBodyHtml, initialDraftId]);

  if (!open) return null;

  const addRecipient = (
    value: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    clearInput: () => void
  ) => {
    const cleaned = value.trim().replace(/,$/, "").toLowerCase();
    if (!cleaned) return;
    if (!EMAIL_REGEX.test(cleaned)) {
      toast.error(`Invalid email address: ${cleaned}`);
      return;
    }
    if (!list.includes(cleaned)) {
      setList([...list, cleaned]);
    }
    clearInput();
    setShowAutocomplete(false);
  };

  const filteredContacts = toInput.trim()
    ? contacts
        .filter(
          (c) =>
            !toList.includes(c.email.toLowerCase()) &&
            (c.fullName.toLowerCase().includes(toInput.toLowerCase()) ||
              c.email.toLowerCase().includes(toInput.toLowerCase()))
        )
        .slice(0, 6)
    : [];

  const execFormat = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
  };

  const applyTemplate = (tplId: string) => {
    const tpl = templates.find((t) => t._id === tplId);
    if (!tpl) return;
    if (!subject.trim()) setSubject(tpl.subject);
    if (editorRef.current) {
      editorRef.current.innerHTML = tpl.bodyHtml;
    }
    toast.success(`Applied template: ${tpl.name}`);
  };

  const getComposedHtml = () => {
    const body = editorRef.current?.innerHTML || "";
    if (includeSignature && defaultSignatureHtml) {
      return `${body}<br/>${defaultSignatureHtml}`;
    }
    return body;
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    try {
      const res = await mailApi.saveDraft({
        to: toList,
        cc: ccList,
        bcc: bccList,
        subject,
        bodyHtml: editorRef.current?.innerHTML || "",
        draftId,
      });
      setDraftId(res.draftId);
      toast.success("Draft saved to Gmail");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to save draft");
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSend = async () => {
    const finalTo = [...toList];
    if (toInput.trim() && EMAIL_REGEX.test(toInput.trim())) {
      finalTo.push(toInput.trim().toLowerCase());
    }
    if (finalTo.length === 0) {
      toast.error("Please enter at least one valid recipient.");
      return;
    }
    if (!subject.trim()) {
      toast.error("Please enter an email subject.");
      return;
    }
    const html = getComposedHtml();
    if (!html.replace(/<[^>]+>/g, "").trim()) {
      toast.error("Please enter a message body.");
      return;
    }

    if (!confirmSend) {
      setConfirmSend(true);
      return;
    }

    setSending(true);
    try {
      const formData = new FormData();
      formData.append("to", JSON.stringify(finalTo));
      formData.append("cc", JSON.stringify(ccList));
      formData.append("bcc", JSON.stringify(bccList));
      formData.append("subject", subject.trim());
      formData.append("bodyHtml", html);
      if (draftId) formData.append("draftId", draftId);
      for (const file of attachments) {
        formData.append("attachments", file);
      }

      await mailApi.sendEmail(formData);
      toast.success("Email sent via Gmail API");
      onSent();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to send email");
    } finally {
      setSending(false);
      setConfirmSend(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-6">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-900">Compose Email</h3>
          <div className="flex items-center gap-2">
            <select
              onChange={(e) => {
                if (e.target.value) applyTemplate(e.target.value);
                e.target.value = "";
              }}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700"
              defaultValue=""
            >
              <option value="" disabled>
                Insert Template...
              </option>
              {templates.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/60"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Fields */}
        <div className="px-5 py-3 space-y-2.5 border-b border-slate-200 text-sm">
          {/* To */}
          <div className="relative flex items-start gap-2">
            <span className="text-xs font-medium text-slate-500 w-10 pt-1.5">To</span>
            <div className="flex-1 flex flex-wrap items-center gap-1.5 border border-slate-200 rounded-lg px-2.5 py-1.5 focus-within:border-blue-500">
              {toList.map((email) => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-md px-2 py-0.5 text-xs"
                >
                  {email}
                  <button
                    type="button"
                    onClick={() => setToList(toList.filter((e) => e !== email))}
                    className="hover:text-blue-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={toInput}
                onChange={(e) => {
                  setToInput(e.target.value);
                  setShowAutocomplete(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addRecipient(toInput, toList, setToList, () => setToInput(""));
                  }
                }}
                placeholder="Type email and press Enter..."
                className="flex-1 min-w-[160px] outline-none text-xs text-slate-800 bg-transparent"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowCcBcc(!showCcBcc)}
              className="text-xs text-slate-500 hover:text-blue-600 pt-1.5 shrink-0"
            >
              CC/BCC
            </button>

            {showAutocomplete && filteredContacts.length > 0 && (
              <div className="absolute left-12 right-12 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden">
                {filteredContacts.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() =>
                      addRecipient(c.email, toList, setToList, () => setToInput(""))
                    }
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center justify-between text-xs border-b border-slate-100 last:border-0"
                  >
                    <span className="font-medium text-slate-800">{c.fullName}</span>
                    <span className="text-slate-500">{c.email}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {showCcBcc && (
            <>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500 w-10">CC</span>
                <div className="flex-1 flex flex-wrap items-center gap-1.5 border border-slate-200 rounded-lg px-2.5 py-1.5">
                  {ccList.map((email) => (
                    <span
                      key={email}
                      className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 rounded-md px-2 py-0.5 text-xs"
                    >
                      {email}
                      <button
                        type="button"
                        onClick={() => setCcList(ccList.filter((e) => e !== email))}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={ccInput}
                    onChange={(e) => setCcInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addRecipient(ccInput, ccList, setCcList, () => setCcInput(""));
                      }
                    }}
                    placeholder="Add CC..."
                    className="flex-1 min-w-[140px] outline-none text-xs text-slate-800 bg-transparent"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500 w-10">BCC</span>
                <div className="flex-1 flex flex-wrap items-center gap-1.5 border border-slate-200 rounded-lg px-2.5 py-1.5">
                  {bccList.map((email) => (
                    <span
                      key={email}
                      className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 rounded-md px-2 py-0.5 text-xs"
                    >
                      {email}
                      <button
                        type="button"
                        onClick={() => setBccList(bccList.filter((e) => e !== email))}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={bccInput}
                    onChange={(e) => setBccInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addRecipient(bccInput, bccList, setBccList, () => setBccInput(""));
                      }
                    }}
                    placeholder="Add BCC..."
                    className="flex-1 min-w-[140px] outline-none text-xs text-slate-800 bg-transparent"
                  />
                </div>
              </div>
            </>
          )}

          {/* Subject */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 w-10">Subject</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter email subject..."
              className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Formatting Toolbar */}
        <div className="px-5 py-2 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => execFormat("bold")}
              className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              title="Bold"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => execFormat("italic")}
              className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              title="Italic"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => execFormat("underline")}
              className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              title="Underline"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => execFormat("insertUnorderedList")}
              className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              title="Bullet List"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                const url = window.prompt("Enter link URL:");
                if (url) execFormat("createLink", url);
              }}
              className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
              title="Insert Link"
            >
              <LinkIcon className="w-3.5 h-3.5" />
            </button>
          </div>
          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={includeSignature}
              onChange={(e) => setIncludeSignature(e.target.checked)}
              className="rounded border-slate-300"
            />
            Include Signature
          </label>
        </div>

        {/* Rich Text Editor */}
        <div className="flex-1 overflow-y-auto p-5">
          <div
            ref={editorRef}
            contentEditable
            className="min-h-[200px] outline-none text-sm text-slate-800 leading-relaxed"
          />

          {attachments.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
              {attachments.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="inline-flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span className="max-w-[160px] truncate">{file.name}</span>
                  <span className="text-slate-400">({Math.round(file.size / 1024)} KB)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setAttachments(attachments.filter((_, i) => i !== idx))
                    }
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Confirmation Banner */}
        {confirmSend && (
          <div className="px-5 py-2.5 bg-amber-50 border-t border-amber-200 flex items-center justify-between text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>
                Confirm sending this email to{" "}
                <strong>{toList.length + (toInput.trim() ? 1 : 0)}</strong> recipient(s)?
              </span>
            </div>
            <button
              type="button"
              onClick={() => setConfirmSend(false)}
              className="text-amber-700 underline"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) {
                  const next = [...attachments, ...Array.from(e.target.files)].slice(0, 5);
                  setAttachments(next);
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <Paperclip className="w-3.5 h-3.5" />
              Attach ({attachments.length}/5)
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={savingDraft}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
            >
              {savingDraft ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save Draft
            </button>
          </div>

          <button
            type="button"
            onClick={handleSend}
            disabled={sending}
            className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white transition-colors disabled:opacity-60 ${
              confirmSend ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {sending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            {confirmSend ? "Confirm & Send Now" : "Send Email"}
          </button>
        </div>
      </div>
    </div>
  );
}
