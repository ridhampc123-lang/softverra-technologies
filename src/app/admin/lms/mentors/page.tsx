"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { lmsApi } from "@/lib/api/lms-api";
import { Plus, Edit3, Loader2, X, UserCheck, ExternalLink, ShieldCheck, Copy } from "lucide-react";
import { toast } from "sonner";

const MENTOR_RIGHT_OPTIONS = [
  { key: "view_assigned_batches", label: "View assigned batches only" },
  { key: "view_assigned_students", label: "View assigned students" },
  { key: "manage_sessions", label: "Manage class sessions" },
  { key: "upload_materials", label: "Upload learning materials" },
  { key: "record_attendance", label: "Record attendance" },
  { key: "update_progress", label: "Update student progress" },
  { key: "share_assignments", label: "Share & evaluate assignments" },
  { key: "communicate_students", label: "Communicate with assigned students" },
];

const EMPTY_MENTOR = {
  name: "",
  email: "",
  phone: "",
  avatar: "",
  password: "",
  expertise: "",
  bio: "",
  isActive: true,
  rights: MENTOR_RIGHT_OPTIONS.map((r) => r.key),
  assignedBatchIds: [] as string[],
};

export default function LmsMentorsPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_MENTOR });
  const [createdCreds, setCreatedCreds] = useState<{ email: string; password: string } | null>(null);

  const { data: mentors = [], isLoading } = useQuery({
    queryKey: ["lms-mentors"],
    queryFn: () => lmsApi.listMentors(),
  });

  const { data: batches = [] } = useQuery({
    queryKey: ["lms-batches-for-mentors"],
    queryFn: () => lmsApi.listBatches(),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: any) =>
      editingId ? lmsApi.updateMentor(editingId, payload) : lmsApi.createMentor(payload),
    onSuccess: (res: any) => {
      toast.success(editingId ? "Mentor updated" : "Mentor created");
      if (!editingId && res?.temporaryPassword && res?.user?.email) {
        setCreatedCreds({ email: res.user.email, password: res.temporaryPassword });
      }
      setShowModal(false);
      setEditingId(null);
      setForm({ ...EMPTY_MENTOR });
      queryClient.invalidateQueries({ queryKey: ["lms-mentors"] });
      queryClient.invalidateQueries({ queryKey: ["lms-batches-for-mentors"] });
      queryClient.invalidateQueries({ queryKey: ["lms-overview"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to save mentor"),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      lmsApi.updateMentor(id, { isActive }),
    onSuccess: () => {
      toast.success("Mentor status updated");
      queryClient.invalidateQueries({ queryKey: ["lms-mentors"] });
    },
  });

  const openEdit = (m: any) => {
    setEditingId(m._id);
    setForm({
      name: m.name || "",
      email: m.email || "",
      phone: m.phone || "",
      avatar: m.avatar || "",
      password: "",
      expertise: Array.isArray(m.expertise) ? m.expertise.join(", ") : "",
      bio: m.bio || "",
      isActive: Boolean(m.isActive),
      rights: Array.isArray(m.rights) && m.rights.length > 0 ? m.rights : MENTOR_RIGHT_OPTIONS.map((r) => r.key),
      assignedBatchIds: (m.assignedBatches || []).map((b: any) => b._id),
    });
    setShowModal(true);
  };

  const toggleRight = (key: string) => {
    setForm((prev) => ({
      ...prev,
      rights: prev.rights.includes(key)
        ? prev.rights.filter((r) => r !== key)
        : [...prev.rights, key],
    }));
  };

  const toggleBatch = (batchId: string) => {
    setForm((prev) => ({
      ...prev,
      assignedBatchIds: prev.assignedBatchIds.includes(batchId)
        ? prev.assignedBatchIds.filter((id) => id !== batchId)
        : [...prev.assignedBatchIds, batchId],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Mentor Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Create mentors, assign granular rights & batches, and open the Mentor Panel.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/mentor"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ExternalLink className="w-4 h-4 text-indigo-600" />
            Open Mentor Panel
          </Link>
          <button
            onClick={() => {
              setEditingId(null);
              setForm({ ...EMPTY_MENTOR });
              setShowModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Add Mentor
          </button>
        </div>
      </div>

      {createdCreds && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 flex items-center justify-between gap-4">
          <div className="text-xs space-y-1">
            <p className="font-bold text-emerald-800 dark:text-emerald-300">
              Mentor Account Created — Share Login Credentials
            </p>
            <p className="text-emerald-700 dark:text-emerald-400 font-mono">
              Email: {createdCreds.email} | Password: {createdCreds.password}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                navigator.clipboard.writeText(
                  `Email: ${createdCreds.email}\nPassword: ${createdCreds.password}\nPortal: /mentor`
                );
                toast.success("Credentials copied");
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy
            </button>
            <button onClick={() => setCreatedCreds(null)} className="p-1 text-emerald-700">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      ) : mentors.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-16 text-center text-slate-500">
          <UserCheck className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No mentors found in database.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {mentors.map((m: any) => (
            <div
              key={m._id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-blue-600/10 text-blue-600 font-bold flex items-center justify-center text-sm uppercase">
                    {m.name?.slice(0, 2) || "MN"}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">{m.name}</h3>
                    <p className="text-xs text-slate-500">{m.email}</p>
                    {m.phone && <p className="text-xs text-slate-400">{m.phone}</p>}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    m.isActive
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {m.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {m.expertise?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {m.expertise.map((exp: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300"
                    >
                      {exp}
                    </span>
                  ))}
                </div>
              )}

              <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p>
                  <strong className="text-slate-700 dark:text-slate-300">Assigned Batches:</strong>{" "}
                  {(m.assignedBatches || []).length > 0
                    ? m.assignedBatches.map((b: any) => b.name).join(", ")
                    : "None"}
                </p>
                <p>
                  <strong className="text-slate-700 dark:text-slate-300">Assigned Courses:</strong>{" "}
                  {(m.assignedCourses || []).length > 0
                    ? m.assignedCourses.map((c: any) => c.title).join(", ")
                    : "None"}
                </p>
                <p className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium pt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {(m.rights || []).length} / {MENTOR_RIGHT_OPTIONS.length} Rights Enabled
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => openEdit(m)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit & Assign Rights
                </button>
                <button
                  onClick={() =>
                    toggleStatusMutation.mutate({ id: m._id, isActive: !m.isActive })
                  }
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  {m.isActive ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingId ? "Edit Mentor & Assign Rights" : "Create Mentor & Assign Rights"}
              </h2>
              <button onClick={() => setShowModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate(form);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Mentor Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                {!editingId && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Email *</label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Initial Password</label>
                      <input
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Auto-generated if blank"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      />
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-xs font-semibold mb-1">Expertise (comma-separated)</label>
                  <input
                    value={form.expertise}
                    onChange={(e) => setForm({ ...form, expertise: e.target.value })}
                    placeholder="React, Node.js, System Design"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Profile Photo URL</label>
                  <input
                    value={form.avatar}
                    onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              {/* Assign Mentor Rights */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Mentor Permissions / Rights
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                  {MENTOR_RIGHT_OPTIONS.map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.rights.includes(opt.key)}
                        onChange={() => toggleRight(opt.key)}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Assign Batches */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Assign Batches
                </label>
                <div className="max-h-36 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                  {batches.length === 0 ? (
                    <p className="text-xs text-slate-400">No batches available yet.</p>
                  ) : (
                    batches.map((b: any) => (
                      <label key={b._id} className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.assignedBatchIds.includes(b._id)}
                          onChange={() => toggleBatch(b._id)}
                        />
                        <span className="truncate">
                          {b.name} ({b.code})
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  {saveMutation.isPending ? "Saving..." : editingId ? "Save Changes" : "Create Mentor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
