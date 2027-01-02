"use client";

import React, { useState } from "react";
import {
  FileText,
  Plus,
  Copy,
  Trash2,
  Edit3,
  Tag,
  X,
  Loader2,
  Send,
} from "lucide-react";
import { mailApi, MailCategory, MailTemplate } from "@/lib/api/mail-api";
import { SafeEmailBody } from "./safe-email-body";
import { toast } from "sonner";

interface MailTemplatesViewProps {
  mode: "templates" | "categories";
  templates: MailTemplate[];
  categories: MailCategory[];
  onRefresh: () => void;
  onUseTemplate: (tpl: MailTemplate) => void;
}

export function MailTemplatesView({
  mode,
  templates,
  categories,
  onRefresh,
  onUseTemplate,
}: MailTemplatesViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MailTemplate | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "General",
    subject: "",
    bodyHtml: "",
  });

  const [editingCat, setEditingCat] = useState<MailCategory | null>(null);
  const [catKeywords, setCatKeywords] = useState("");
  const [catSenders, setCatSenders] = useState("");

  const openNewTemplate = () => {
    setEditing(null);
    setForm({ name: "", category: "General", subject: "", bodyHtml: "" });
    setModalOpen(true);
  };

  const openEditTemplate = (tpl: MailTemplate) => {
    setEditing(tpl);
    setForm({
      name: tpl.name,
      category: tpl.category,
      subject: tpl.subject,
      bodyHtml: tpl.bodyHtml,
    });
    setModalOpen(true);
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await mailApi.updateTemplate(editing._id, form);
        toast.success("Template updated");
      } else {
        await mailApi.createTemplate(form);
        toast.success("Template created");
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to save template");
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await mailApi.duplicateTemplate(id);
      toast.success("Template duplicated");
      onRefresh();
    } catch {
      toast.error("Failed to duplicate template");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this template?")) return;
    try {
      await mailApi.deleteTemplate(id);
      toast.success("Template deleted");
      onRefresh();
    } catch {
      toast.error("Failed to delete template");
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    setSaving(true);
    try {
      await mailApi.updateCategoryRules(editingCat._id, {
        keywords: catKeywords.split(",").map((k) => k.trim()).filter(Boolean),
        senderPatterns: catSenders.split(",").map((s) => s.trim()).filter(Boolean),
      });
      toast.success("Category rules updated");
      setEditingCat(null);
      onRefresh();
    } catch {
      toast.error("Failed to update category rules");
    } finally {
      setSaving(false);
    }
  };

  if (mode === "categories") {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Automatic Email Categorization Rules
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Transparent rule-based classification. Emails are never deleted or rejected automatically, and admins can override categories anytime.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="border border-slate-200 rounded-xl p-4 space-y-2.5 bg-slate-50/40"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-semibold text-slate-900">{cat.name}</h3>
                </div>
                <button
                  onClick={() => {
                    setEditingCat(cat);
                    setCatKeywords((cat.keywords || []).join(", "));
                    setCatSenders((cat.senderPatterns || []).join(", "));
                  }}
                  className="text-xs text-blue-600 hover:underline font-medium"
                >
                  Edit Rules
                </button>
              </div>
              <p className="text-xs text-slate-600">{cat.description}</p>
              <div className="text-[11px] text-slate-500">
                <strong>Keywords:</strong>{" "}
                {cat.keywords?.length ? cat.keywords.join(", ") : "Default fallback"}
              </div>
              {cat.senderPatterns?.length > 0 && (
                <div className="text-[11px] text-slate-500">
                  <strong>Sender Patterns:</strong> {cat.senderPatterns.join(", ")}
                </div>
              )}
            </div>
          ))}
        </div>

        {editingCat && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <form
              onSubmit={handleSaveCategory}
              className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Edit Rules: {editingCat.name}
                </h3>
                <button type="button" onClick={() => setEditingCat(null)}>
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Keywords (comma-separated)
                </label>
                <textarea
                  rows={3}
                  value={catKeywords}
                  onChange={(e) => setCatKeywords(e.target.value)}
                  className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Sender Patterns (comma-separated)
                </label>
                <input
                  value={catSenders}
                  onChange={(e) => setCatSenders(e.target.value)}
                  className="w-full mt-1 border border-slate-200 rounded-xl p-2.5 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium"
                >
                  Save Rules
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Email Templates</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Supports dynamic placeholders: {"{{name}}"}, {"{{email}}"}, {"{{company}}"}. Templates are never sent automatically without admin action.
          </p>
        </div>
        <button
          onClick={openNewTemplate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
        >
          <Plus className="w-3.5 h-3.5" />
          New Template
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((tpl) => (
          <div
            key={tpl._id}
            className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-slate-300 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <h3 className="text-sm font-semibold text-slate-900">{tpl.name}</h3>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-medium text-slate-600">
                  {tpl.category}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-700">Subject: {tpl.subject}</p>
              <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 max-h-24 overflow-hidden">
                <SafeEmailBody html={tpl.bodyHtml} className="text-xs" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                onClick={() => onUseTemplate(tpl)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline"
              >
                <Send className="w-3.5 h-3.5" />
                Use in Composer
              </button>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDuplicate(tpl._id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  title="Duplicate"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => openEditTemplate(tpl)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  title="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(tpl._id)}
                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSaveTemplate}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                {editing ? "Edit Template" : "Create Template"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                placeholder="Template Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
              <input
                placeholder="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <input
              required
              placeholder="Subject *"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={8}
              placeholder="HTML Body (supports {{name}}, {{email}}, {{company}}) *"
              value={form.bodyHtml}
              onChange={(e) => setForm({ ...form, bodyHtml: e.target.value })}
              className="w-full border border-slate-200 rounded-xl p-3 text-xs font-mono"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Template
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
