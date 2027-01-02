import { apiClient, getApiBaseUrl } from "./api-client";

export type MailNavSection =
  | "overview"
  | "inbox"
  | "sent"
  | "drafts"
  | "starred"
  | "archive"
  | "spam"
  | "trash"
  | "contacts"
  | "categories"
  | "templates"
  | "campaigns"
  | "settings";

export interface MailParticipant {
  name: string;
  email: string;
}

export interface MailAttachmentMeta {
  attachmentId: string;
  filename: string;
  mimeType: string;
  size: number;
}

export interface MailMessageMeta {
  _id?: string;
  gmailMessageId: string;
  gmailThreadId: string;
  folder: "inbox" | "sent" | "drafts" | "archive" | "spam" | "trash";
  from: MailParticipant;
  to: MailParticipant[];
  cc: MailParticipant[];
  bcc: MailParticipant[];
  subject: string;
  snippet: string;
  date: string;
  isRead: boolean;
  isStarred: boolean;
  isArchived: boolean;
  isSpam: boolean;
  isTrash: boolean;
  isDraft: boolean;
  gmailDraftId?: string;
  hasAttachments: boolean;
  attachmentsMeta: MailAttachmentMeta[];
  category: string;
  categoryAssignedBy?: "auto" | "manual";
  internalNotes?: Array<{
    note: string;
    authorName: string;
    createdAt: string;
  }>;
  bodyHtml?: string;
  bodyText?: string;
}

export interface MailContact {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  category: "Students" | "Job Applicants" | "Clients" | "Business Partners" | "General Contacts";
  company?: string;
  notes?: string;
  tags: string[];
  createdAt: string;
}

export interface MailCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  keywords: string[];
  senderPatterns: string[];
  isSystem: boolean;
  priority: number;
}

export interface MailTemplate {
  _id: string;
  name: string;
  slug: string;
  category: string;
  subject: string;
  bodyHtml: string;
  bodyText?: string;
  placeholders: string[];
  isSystem: boolean;
  updatedAt: string;
}

export interface MailCampaign {
  _id: string;
  name: string;
  subject: string;
  bodyHtml: string;
  status: "draft" | "sending" | "completed" | "paused_quota" | "failed";
  totalCount: number;
  sentCount: number;
  failedCount: number;
  skippedCount: number;
  lastError?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
}

export interface MailStatusResponse {
  oauthConfigured: boolean;
  redirectUri: string;
  primaryMailbox: string;
  status: "connected" | "disconnected" | "expired" | "error";
  connectedEmail: string | null;
  connectedAt: string | null;
  scopes: string[];
  lastError: string | null;
  settings: {
    senderName: string;
    defaultSignatureHtml: string;
    syncIntervalMinutes: number;
    autoSyncEnabled: boolean;
    notifyOnNewInquiry: boolean;
    dailySendQuota: number;
    dailySentCount: number;
    dailySentDate: string;
  };
  quota: { used: number; quota: number; remaining: number };
  sync: {
    lastSyncedAt?: string;
    status: string;
    isSyncing: boolean;
    totalSynced: number;
    lastError?: string;
  } | null;
}

export const mailApi = {
  getStatus: async (): Promise<MailStatusResponse> => {
    const { data } = await apiClient.get("/mail/status");
    return data.data;
  },

  getOAuthUrl: async (): Promise<string> => {
    const { data } = await apiClient.get("/mail/oauth/url");
    return data.data.authUrl;
  },

  disconnect: async () => {
    const { data } = await apiClient.post("/mail/oauth/disconnect");
    return data;
  },

  updateSettings: async (payload: Partial<MailStatusResponse["settings"]>) => {
    const { data } = await apiClient.patch("/mail/settings", payload);
    return data.data;
  },

  getOverview: async () => {
    const { data } = await apiClient.get("/mail/overview");
    return data.data;
  },

  syncNow: async () => {
    const { data } = await apiClient.post("/mail/sync");
    return data.data;
  },

  listMessages: async (params: {
    folder?: string;
    search?: string;
    category?: string;
    sender?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }) => {
    const { data } = await apiClient.get("/mail/messages", { params });
    return {
      messages: (data.data || []) as MailMessageMeta[],
      pagination: data.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 },
    };
  },

  getThread: async (threadId: string) => {
    const { data } = await apiClient.get(`/mail/threads/${threadId}`);
    return data.data as { threadId: string; messages: MailMessageMeta[] };
  },

  getAttachmentUrl: (messageId: string, attachmentId: string) =>
    `${getApiBaseUrl()}/mail/messages/${messageId}/attachments/${attachmentId}`,

  sendEmail: async (formData: FormData) => {
    const { data } = await apiClient.post("/mail/send", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data;
  },

  replyEmail: async (payload: { messageId: string; replyAll: boolean; bodyHtml: string }) => {
    const { data } = await apiClient.post("/mail/reply", payload);
    return data.data;
  },

  forwardEmail: async (payload: {
    messageId: string;
    to: string[];
    cc?: string[];
    bodyHtml?: string;
  }) => {
    const { data } = await apiClient.post("/mail/forward", payload);
    return data.data;
  },

  saveDraft: async (payload: {
    to?: string[];
    cc?: string[];
    bcc?: string[];
    subject?: string;
    bodyHtml?: string;
    draftId?: string;
  }) => {
    if (payload.draftId) {
      const { data } = await apiClient.put(`/mail/drafts/${payload.draftId}`, payload);
      return data.data;
    }
    const { data } = await apiClient.post("/mail/drafts", payload);
    return data.data;
  },

  deleteDraft: async (draftId: string) => {
    await apiClient.delete(`/mail/drafts/${draftId}`);
  },

  toggleRead: async (id: string, isRead: boolean) => {
    await apiClient.patch(`/mail/messages/${id}/read`, { isRead });
  },

  toggleStar: async (id: string, isStarred: boolean) => {
    await apiClient.patch(`/mail/messages/${id}/star`, { isStarred });
  },

  archiveMessage: async (id: string) => {
    await apiClient.post(`/mail/messages/${id}/archive`);
  },

  markSpam: async (id: string) => {
    await apiClient.post(`/mail/messages/${id}/spam`);
  },

  trashMessage: async (id: string) => {
    await apiClient.post(`/mail/messages/${id}/trash`);
  },

  updateCategory: async (id: string, category: string) => {
    await apiClient.patch(`/mail/messages/${id}/category`, { category });
  },

  addNote: async (id: string, note: string) => {
    const { data } = await apiClient.post(`/mail/messages/${id}/notes`, { note });
    return data.data;
  },

  listContacts: async (params?: { search?: string; category?: string }) => {
    const { data } = await apiClient.get("/mail/contacts", { params });
    return data.data as MailContact[];
  },

  createContact: async (payload: Omit<MailContact, "_id" | "createdAt">) => {
    const { data } = await apiClient.post("/mail/contacts", payload);
    return data.data as MailContact;
  },

  updateContact: async (id: string, payload: Partial<MailContact>) => {
    const { data } = await apiClient.put(`/mail/contacts/${id}`, payload);
    return data.data as MailContact;
  },

  deleteContact: async (id: string) => {
    await apiClient.delete(`/mail/contacts/${id}`);
  },

  importContactsCsv: async (rows: Array<Omit<MailContact, "_id" | "createdAt">>) => {
    const { data } = await apiClient.post("/mail/contacts/import", { rows });
    return data.data as { created: number; duplicates: number; totalProcessed: number };
  },

  getContactHistory: async (id: string) => {
    const { data } = await apiClient.get(`/mail/contacts/${id}/history`);
    return data.data;
  },

  listCategories: async () => {
    const { data } = await apiClient.get("/mail/categories");
    return data.data as MailCategory[];
  },

  updateCategoryRules: async (
    id: string,
    payload: { keywords?: string[]; senderPatterns?: string[]; description?: string }
  ) => {
    const { data } = await apiClient.patch(`/mail/categories/${id}`, payload);
    return data.data as MailCategory;
  },

  listTemplates: async () => {
    const { data } = await apiClient.get("/mail/templates");
    return data.data as MailTemplate[];
  },

  createTemplate: async (payload: {
    name: string;
    category: string;
    subject: string;
    bodyHtml: string;
  }) => {
    const { data } = await apiClient.post("/mail/templates", payload);
    return data.data as MailTemplate;
  },

  updateTemplate: async (id: string, payload: Partial<MailTemplate>) => {
    const { data } = await apiClient.put(`/mail/templates/${id}`, payload);
    return data.data as MailTemplate;
  },

  duplicateTemplate: async (id: string) => {
    const { data } = await apiClient.post(`/mail/templates/${id}/duplicate`);
    return data.data as MailTemplate;
  },

  deleteTemplate: async (id: string) => {
    await apiClient.delete(`/mail/templates/${id}`);
  },

  listCampaigns: async () => {
    const { data } = await apiClient.get("/mail/campaigns");
    return data.data as MailCampaign[];
  },

  createCampaign: async (payload: {
    name: string;
    subject: string;
    bodyHtml: string;
    recipients: Array<{ contactId?: string; name: string; email: string; company?: string }>;
    sendNow: boolean;
  }) => {
    const { data } = await apiClient.post("/mail/campaigns", payload);
    return data.data as MailCampaign;
  },

  getCampaignDetail: async (id: string) => {
    const { data } = await apiClient.get(`/mail/campaigns/${id}`);
    return data.data;
  },
};
