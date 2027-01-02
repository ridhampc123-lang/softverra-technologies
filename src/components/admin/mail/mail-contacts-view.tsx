"use client";

import React, { useState, useRef } from "react";
import {
  UserPlus,
  Upload,
  Download,
  Search,
  Edit3,
  Trash2,
  History,
  X,
  Loader2,
} from "lucide-react";
import { mailApi, MailContact } from "@/lib/api/mail-api";
import { toast } from "sonner";

const CONTACT_CATEGORIES: MailContact["category"][] = [
  "Students",
  "Job Applicants",
  "Clients",
  "Business Partners",
  "General Contacts",
];

interface MailContactsViewProps {
  contacts: MailContact[];
  onRefresh: () => void;
  onComposeTo: (email: string) => void;
}

export function MailContactsView({ contacts, onRefresh, onComposeTo }: MailContactsViewProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MailContact | null>(null);
  const [historyData, setHistoryData] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    category: "General Contacts" as MailContact["category"],
    company: "",
    notes: "",
    tagsText: "",
  });

  const filtered = contacts.filter((c) => {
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

  const openNew = () => {
    setEditing(null);
    setForm({
      fullName: "",
      email: "",
      phone: "",
      category: "General Contacts",
      company: "",
      notes: "",
      tagsText: "",
    });
    setModalOpen(true);
  };

  const openEdit = (c: MailContact) => {
    setEditing(c);
    setForm({
      fullName: c.fullName,
      email: c.email,
      phone: c.phone || "",
      category: c.category,
      company: c.company || "",
      notes: c.notes || "",
      tagsText: (c.tags || []).join(", "),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        category: form.category,
        company: form.company.trim(),
        notes: form.notes.trim(),
        tags: form.tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (editing) {
        await mailApi.updateContact(editing._id, payload);
        toast.success("Contact updated");
      } else {
        await mailApi.createContact(payload);
        toast.success("Contact added");
      }
      setModalOpen(false);
      onRefresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to save contact");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this contact?")) return;
    try {
      await mailApi.deleteContact(id);
      toast.success("Contact deleted");
      onRefresh();
    } catch {
      toast.error("Failed to delete contact");
    }
  };

  const handleExportCsv = () => {
    const headers = ["Full Name", "Email", "Phone", "Category", "Company", "Tags", "Notes"];
    const rows = filtered.map((c) => [
      c.fullName,
      c.email,
      c.phone || "",
      c.category,
      c.company || "",
      (c.tags || []).join(";"),
      (c.notes || "").replace(/\r?\n/g, " "),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `softverra-contacts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        toast.error("CSV file must include a header row and at least one contact.");
        return;
      }
      const parsedRows = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        const [fullName, email, phone, category, company, tagsStr, notes] = cols;
        if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
        const validCat = CONTACT_CATEGORIES.includes(category as any)
          ? (category as MailContact["category"])
          : "General Contacts";
        parsedRows.push({
          fullName,
          email,
          phone: phone || "",
          category: validCat,
          company: company || "",
          tags: tagsStr ? tagsStr.split(";").map((t) => t.trim()).filter(Boolean) : [],
          notes: notes || "",
        });
      }
      if (parsedRows.length === 0) {
        toast.error("No valid contact rows found in CSV.");
        return;
      }
      const res = await mailApi.importContactsCsv(parsedRows);
      toast.success(`Imported ${res.created} contacts (${res.duplicates} duplicates skipped)`);
      onRefresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "CSV import failed");
    } finally {
      e.target.value = "";
    }
  };

  const viewHistory = async (id: string) => {
    try {
      const data = await mailApi.getContactHistory(id);
      setHistoryData(data);
    } catch {
      toast.error("Failed to load contact history");
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contacts by name, email, company..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700"
          >
            <option value="all">All Categories ({contacts.length})</option>
            {CONTACT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleImportCsv}
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Upload className="w-3.5 h-3.5" />
            Import CSV
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-semibold">Name</th>
              <th className="py-3 px-4 font-semibold">Email</th>
              <th className="py-3 px-4 font-semibold">Category</th>
              <th className="py-3 px-4 font-semibold">Company / Institution</th>
              <th className="py-3 px-4 font-semibold">Phone</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  No contacts found. Add a contact or import a CSV file.
                </td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-medium text-slate-900">{c.fullName}</td>
                  <td className="py-3 px-4 text-blue-600">
                    <button onClick={() => onComposeTo(c.email)} className="hover:underline">
                      {c.email}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                      {c.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{c.company || "—"}</td>
                  <td className="py-3 px-4 text-slate-600">{c.phone || "—"}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => viewHistory(c._id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                        title="Contact History"
                      >
                        <History className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openEdit(c)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(c._id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Contact Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSave}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-5 space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                {editing ? "Edit Contact" : "Add New Contact"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <input
              required
              placeholder="Full Name *"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <input
              required
              type="email"
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                placeholder="Phone (optional)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as MailContact["category"] })
                }
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
              >
                {CONTACT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <input
              placeholder="Company / Institution (optional)"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <input
              placeholder="Tags (comma-separated)"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              placeholder="Notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2 pt-2">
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Contact
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contact History Modal */}
      {historyData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {historyData.contact.fullName}
                </h3>
                <p className="text-xs text-slate-500">{historyData.contact.email}</p>
              </div>
              <button onClick={() => setHistoryData(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-700">Recent Send Logs</h4>
              {historyData.sendLogs.length === 0 ? (
                <p className="text-xs text-slate-400">No outbound emails logged yet.</p>
              ) : (
                historyData.sendLogs.map((l: any) => (
                  <div
                    key={l._id}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs flex justify-between"
                  >
                    <span className="font-medium text-slate-800">{l.subject}</span>
                    <span className="text-slate-500">
                      {l.status} • {new Date(l.sentAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
