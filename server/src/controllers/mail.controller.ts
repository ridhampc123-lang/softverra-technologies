import { Request, Response } from "express";
import mongoose from "mongoose";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { AuthenticatedRequest } from "../types/index.js";
import {
  disconnectMailbox,
  generateGmailAuthUrl,
  getActiveMailboxConnection,
  getRedirectUri,
  handleGmailOAuthCallback,
  isGoogleOAuthConfigured,
  PRIMARY_MAILBOX_EMAIL,
} from "../services/mail/gmail-oauth.service.js";
import {
  createOrUpdateGmailDraft,
  deleteGmailDraft,
  fetchGmailAttachment,
  fetchGmailMessageDetail,
  fetchGmailThreadDetail,
  getRemainingDailyQuota,
  modifyGmailMessageLabels,
  OutgoingAttachment,
  sendGmailMessage,
  trashGmailMessage,
} from "../services/mail/gmail-api.service.js";
import { syncGmailMailbox } from "../services/mail/email-sync.service.js";
import { ensureMailDefaultsSeeded } from "../services/mail/email-categorizer.service.js";
import { executeEmailCampaign } from "../services/mail/email-campaign.service.js";
import { sanitizeEmailHtml } from "../services/mail/email-sanitizer.service.js";
import { EmailMessageMetadata } from "../models/email-message-metadata.model.js";
import { EmailThreadMetadata } from "../models/email-thread-metadata.model.js";
import { EmailContact } from "../models/email-contact.model.js";
import { EmailCategory } from "../models/email-category.model.js";
import { EmailTemplate } from "../models/email-template.model.js";
import { EmailCampaign } from "../models/email-campaign.model.js";
import { EmailSendLog } from "../models/email-send-log.model.js";
import { EmailSyncState } from "../models/email-sync-state.model.js";
import { EmailAuditLog } from "../models/email-audit-log.model.js";

async function logMailAudit(
  req: AuthenticatedRequest,
  action: string,
  targetType: string,
  targetId?: string,
  details?: Record<string, any>
) {
  try {
    await EmailAuditLog.create({
      adminUserId: req.user?.userId,
      adminEmail: req.user?.email,
      action,
      targetType,
      targetId,
      details,
      ipAddress: req.ip || "127.0.0.1",
      userAgent: req.get("user-agent") || "Unknown",
    });
  } catch {
    // Never block primary flow on audit write failure
  }
}

function extractUploadedAttachments(req: Request): OutgoingAttachment[] {
  const files = (req as any).files as Express.Multer.File[] | undefined;
  if (!files || !Array.isArray(files)) return [];
  return files.map((f) => ({
    filename: f.originalname,
    mimeType: f.mimetype || "application/octet-stream",
    content: f.buffer,
  }));
}

function parseJsonField<T>(val: any, fallback: T): T {
  if (val === undefined || val === null) return fallback;
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

// ==================== CONNECTION & OAUTH ====================

export const getMailStatus = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  await ensureMailDefaultsSeeded();
  const oauthConfigured = isGoogleOAuthConfigured();
  const connection = await getActiveMailboxConnection();
  const syncState = connection
    ? await EmailSyncState.findOne({ mailboxEmail: connection.email }).lean()
    : null;
  const quota = await getRemainingDailyQuota();

  res.status(200).json(
    new ApiResponse(200, {
      oauthConfigured,
      redirectUri: getRedirectUri(),
      primaryMailbox: PRIMARY_MAILBOX_EMAIL,
      status: connection?.status || "disconnected",
      connectedEmail: connection?.status === "connected" ? connection.email : null,
      connectedAt: connection?.connectedAt || null,
      scopes: connection?.scopes || [],
      lastError: connection?.lastError || null,
      settings: connection?.settings || {
        senderName: "Softverra Technologies",
        defaultSignatureHtml:
          "<p>Best regards,<br/><strong>Softverra Technologies</strong><br/><a href='https://softverra.tech'>softverra.tech</a></p>",
        syncIntervalMinutes: 5,
        autoSyncEnabled: true,
        notifyOnNewInquiry: true,
        dailySendQuota: 400,
        dailySentCount: 0,
        dailySentDate: "",
      },
      quota,
      sync: syncState
        ? {
            lastSyncedAt: syncState.lastSyncedAt,
            status: syncState.status,
            isSyncing: syncState.isSyncing,
            totalSynced: syncState.totalSynced,
            lastError: syncState.lastError,
          }
        : null,
    })
  );
});

export const initiateGmailOAuth = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!isGoogleOAuthConfigured()) {
    throw new ApiError(
      503,
      "Google OAuth credentials (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) are not configured on the server."
    );
  }
  const returnUrl = typeof req.query.returnUrl === "string" ? req.query.returnUrl : undefined;
  const authUrl = generateGmailAuthUrl(req.user!.userId, returnUrl);
  await logMailAudit(req, "MAIL_OAUTH_INITIATED", "MailboxConnection", PRIMARY_MAILBOX_EMAIL);
  res.status(200).json(new ApiResponse(200, { authUrl }, "OAuth URL generated"));
});

export const handleOAuthCallback = asyncHandler(async (req: Request, res: Response) => {
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const state = typeof req.query.state === "string" ? req.query.state : "";
  const oauthError = typeof req.query.error === "string" ? req.query.error : "";

  const frontendBase = (
    process.env.FRONTEND_URL ||
    process.env.CLIENT_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

  if (oauthError) {
    return res.redirect(
      `${frontendBase}/admin/mail?tab=settings&oauth=error&reason=${encodeURIComponent(oauthError)}`
    );
  }

  if (!code || !state) {
    return res.redirect(
      `${frontendBase}/admin/mail?tab=settings&oauth=error&reason=missing_code_or_state`
    );
  }

  try {
    const result = await handleGmailOAuthCallback(code, state);
    // Trigger initial background sync
    syncGmailMailbox({ maxResults: 50 }).catch(() => {});

    await EmailAuditLog.create({
      adminUserId: result.adminUserId,
      action: "MAIL_OAUTH_CONNECTED",
      targetType: "MailboxConnection",
      targetId: result.email,
      ipAddress: req.ip || "127.0.0.1",
      userAgent: req.get("user-agent") || "Unknown",
    });

    return res.redirect(`${frontendBase}/admin/mail?tab=overview&oauth=connected`);
  } catch (err: any) {
    return res.redirect(
      `${frontendBase}/admin/mail?tab=settings&oauth=error&reason=${encodeURIComponent(
        err?.message || "oauth_failed"
      )}`
    );
  }
});

export const disconnectGmailMailbox = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await disconnectMailbox();
  await logMailAudit(req, "MAIL_OAUTH_DISCONNECTED", "MailboxConnection", PRIMARY_MAILBOX_EMAIL);
  res.status(200).json(new ApiResponse(200, null, "Mailbox disconnected successfully"));
});

export const updateMailSettings = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const conn = await getActiveMailboxConnection();
  if (!conn) {
    throw new ApiError(400, "Connect the Gmail mailbox before updating settings.");
  }

  const {
    senderName,
    defaultSignatureHtml,
    syncIntervalMinutes,
    autoSyncEnabled,
    notifyOnNewInquiry,
    dailySendQuota,
  } = req.body;

  if (senderName !== undefined) conn.settings.senderName = senderName;
  if (defaultSignatureHtml !== undefined) {
    conn.settings.defaultSignatureHtml = sanitizeEmailHtml(defaultSignatureHtml);
  }
  if (syncIntervalMinutes !== undefined) conn.settings.syncIntervalMinutes = syncIntervalMinutes;
  if (autoSyncEnabled !== undefined) conn.settings.autoSyncEnabled = autoSyncEnabled;
  if (notifyOnNewInquiry !== undefined) conn.settings.notifyOnNewInquiry = notifyOnNewInquiry;
  if (dailySendQuota !== undefined) conn.settings.dailySendQuota = dailySendQuota;

  await conn.save();
  await logMailAudit(req, "MAIL_SETTINGS_UPDATED", "MailboxConnection", conn.email);
  res.status(200).json(new ApiResponse(200, conn.settings, "Mail settings updated"));
});

// ==================== OVERVIEW & SYNC ====================

export const getMailOverview = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  await ensureMailDefaultsSeeded();
  const conn = await getActiveMailboxConnection();
  const mailboxEmail = conn?.email || PRIMARY_MAILBOX_EMAIL;

  const [
    totalReceived,
    unreadCount,
    sentCount,
    draftCount,
    starredCount,
    archivedCount,
    failedSendCount,
    recentMessages,
    categoryAgg,
    recentSendLogs,
    quota,
    syncState,
  ] = await Promise.all([
    EmailMessageMetadata.countDocuments({ mailboxEmail, folder: "inbox", isTrash: false }),
    EmailMessageMetadata.countDocuments({ mailboxEmail, folder: "inbox", isRead: false, isTrash: false }),
    EmailMessageMetadata.countDocuments({ mailboxEmail, folder: "sent", isTrash: false }),
    EmailMessageMetadata.countDocuments({ mailboxEmail, folder: "drafts", isTrash: false }),
    EmailMessageMetadata.countDocuments({ mailboxEmail, isStarred: true, isTrash: false }),
    EmailMessageMetadata.countDocuments({ mailboxEmail, folder: "archive", isTrash: false }),
    EmailSendLog.countDocuments({ status: "failed" }),
    EmailMessageMetadata.find({ mailboxEmail, isTrash: false, isSpam: false })
      .sort({ date: -1 })
      .limit(8)
      .lean(),
    EmailMessageMetadata.aggregate([
      { $match: { mailboxEmail, isTrash: false, isSpam: false } },
      { $group: { _id: "$category", count: { $sum: 1 }, unread: { $sum: { $cond: ["$isRead", 0, 1] } } } },
      { $sort: { count: -1 } },
    ]),
    EmailSendLog.find({}).sort({ sentAt: -1 }).limit(8).lean(),
    getRemainingDailyQuota(),
    EmailSyncState.findOne({ mailboxEmail }).lean(),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      connectionStatus: conn?.status || "disconnected",
      connectedEmail: conn?.status === "connected" ? conn.email : null,
      stats: {
        totalReceived,
        unreadCount,
        sentCount,
        draftCount,
        starredCount,
        archivedCount,
        failedSendCount,
      },
      categories: categoryAgg.map((c) => ({
        category: c._id || "General",
        count: c.count,
        unread: c.unread,
      })),
      recentMessages,
      recentSendLogs,
      quota,
      syncState,
    })
  );
});

export const triggerManualSync = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await syncGmailMailbox({ maxResults: 50 });
  await logMailAudit(req, "MAIL_MANUAL_SYNC", "EmailSyncState", PRIMARY_MAILBOX_EMAIL, result);
  res.status(200).json(new ApiResponse(200, result, `Synchronized ${result.syncedCount} messages`));
});

export const getSyncStatus = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const conn = await getActiveMailboxConnection();
  const syncState = conn
    ? await EmailSyncState.findOne({ mailboxEmail: conn.email }).lean()
    : null;
  res.status(200).json(new ApiResponse(200, syncState));
});

// ==================== MESSAGES & THREADS ====================

export const listMessages = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const conn = await getActiveMailboxConnection();
  const mailboxEmail = conn?.email || PRIMARY_MAILBOX_EMAIL;

  const folder = String(req.query.folder || "inbox");
  const search = String(req.query.search || "").trim();
  const category = String(req.query.category || "").trim();
  const sender = String(req.query.sender || "").trim();
  const status = String(req.query.status || "").trim(); // read | unread
  const dateFrom = String(req.query.dateFrom || "").trim();
  const dateTo = String(req.query.dateTo || "").trim();
  const page = Math.max(1, parseInt(String(req.query.page || "1"), 10));
  const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit || "25"), 10)));

  const filter: Record<string, any> = { mailboxEmail };

  if (folder === "starred") {
    filter.isStarred = true;
    filter.isTrash = false;
  } else if (folder !== "all") {
    filter.folder = folder;
  }

  if (category && category !== "all") {
    filter.category = category;
  }

  if (sender) {
    filter["from.email"] = { $regex: sender, $options: "i" };
  }

  if (status === "unread") {
    filter.isRead = false;
  } else if (status === "read") {
    filter.isRead = true;
  }

  if (dateFrom || dateTo) {
    filter.date = {};
    if (dateFrom) filter.date.$gte = new Date(dateFrom);
    if (dateTo) filter.date.$lte = new Date(dateTo);
  }

  if (search) {
    filter.$or = [
      { subject: { $regex: search, $options: "i" } },
      { snippet: { $regex: search, $options: "i" } },
      { "from.name": { $regex: search, $options: "i" } },
      { "from.email": { $regex: search, $options: "i" } },
    ];
  }

  const [messages, total] = await Promise.all([
    EmailMessageMetadata.find(filter)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    EmailMessageMetadata.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, messages, "Messages retrieved", {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    })
  );
});

export const getMessageDetail = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  const parsed = await fetchGmailMessageDetail(id);
  const meta = await EmailMessageMetadata.findOne({ gmailMessageId: id }).lean();
  res.status(200).json(
    new ApiResponse(200, {
      ...parsed,
      category: meta?.category || "General",
      categoryAssignedBy: meta?.categoryAssignedBy || "auto",
      internalNotes: meta?.internalNotes || [],
      gmailDraftId: meta?.gmailDraftId,
    })
  );
});

export const getThreadDetail = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const threadId = String(req.params.id);
  const threadData = await fetchGmailThreadDetail(threadId);
  const metas = await EmailMessageMetadata.find({ gmailThreadId: threadId }).lean();
  const metaMap = new Map(metas.map((m) => [m.gmailMessageId, m]));

  const enrichedMessages = threadData.messages.map((m) => {
    const meta = metaMap.get(m.gmailMessageId);
    return {
      ...m,
      category: meta?.category || "General",
      internalNotes: meta?.internalNotes || [],
    };
  });

  res.status(200).json(
    new ApiResponse(200, {
      threadId: threadData.threadId,
      messages: enrichedMessages,
    })
  );
});

export const downloadAttachment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const messageId = String(req.params.id);
  const attachmentId = String(req.params.attachmentId);
  const meta = await EmailMessageMetadata.findOne({ gmailMessageId: messageId }).lean();
  const attMeta = meta?.attachmentsMeta?.find((a) => a.attachmentId === attachmentId);

  const buffer = await fetchGmailAttachment(messageId, attachmentId);
  const filename = (attMeta?.filename || "attachment").replace(/["\r\n]/g, "_");
  res.setHeader("Content-Type", attMeta?.mimeType || "application/octet-stream");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(buffer);
});

// ==================== SEND, REPLY, FORWARD, DRAFTS ====================

export const sendEmail = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const to = parseJsonField<string[]>(req.body.to, Array.isArray(req.body.to) ? req.body.to : []);
  const cc = parseJsonField<string[]>(req.body.cc, Array.isArray(req.body.cc) ? req.body.cc : []);
  const bcc = parseJsonField<string[]>(req.body.bcc, Array.isArray(req.body.bcc) ? req.body.bcc : []);
  const subject = String(req.body.subject || "").trim();
  const bodyHtml = String(req.body.bodyHtml || "");
  const draftId = req.body.draftId ? String(req.body.draftId) : undefined;
  const attachments = extractUploadedAttachments(req);

  if (!to.length) throw new ApiError(400, "At least one recipient email is required.");
  if (!subject) throw new ApiError(400, "Subject is required.");
  if (!bodyHtml.trim()) throw new ApiError(400, "Email body is required.");

  const result = await sendGmailMessage({
    to,
    cc,
    bcc,
    subject,
    bodyHtml,
    attachments,
  });

  if (draftId) {
    await deleteGmailDraft(draftId).catch(() => {});
  }

  for (const recipient of to) {
    await EmailSendLog.create({
      recipientEmail: recipient.toLowerCase(),
      subject,
      status: "sent",
      gmailMessageId: result.gmailMessageId,
      gmailThreadId: result.gmailThreadId,
      sendType: "single",
      sentBy: new mongoose.Types.ObjectId(req.user!.userId),
      sentAt: new Date(),
    });
  }

  await logMailAudit(req, "MAIL_SENT", "EmailMessage", result.gmailMessageId, {
    recipientCount: to.length + cc.length + bcc.length,
  });

  res.status(200).json(new ApiResponse(200, result, "Email sent successfully"));
});

export const replyToEmail = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { messageId, replyAll, bodyHtml } = req.body;
  const original = await fetchGmailMessageDetail(messageId);
  const conn = await getActiveMailboxConnection();
  const myEmail = (conn?.email || PRIMARY_MAILBOX_EMAIL).toLowerCase();

  const toSet = new Set<string>();
  if (original.from.email && original.from.email.toLowerCase() !== myEmail) {
    toSet.add(original.from.email.toLowerCase());
  } else {
    for (const r of original.to) {
      if (r.email.toLowerCase() !== myEmail) toSet.add(r.email.toLowerCase());
    }
  }

  const ccSet = new Set<string>();
  if (replyAll) {
    for (const r of [...original.to, ...original.cc]) {
      const em = r.email.toLowerCase();
      if (em !== myEmail && !toSet.has(em)) {
        ccSet.add(em);
      }
    }
  }

  if (toSet.size === 0) {
    throw new ApiError(400, "Could not determine reply recipient.");
  }

  const subject = original.subject.toLowerCase().startsWith("re:")
    ? original.subject
    : `Re: ${original.subject}`;

  const references = [original.headers.references, original.headers.messageId]
    .filter(Boolean)
    .join(" ");

  const result = await sendGmailMessage({
    to: Array.from(toSet),
    cc: Array.from(ccSet),
    subject,
    bodyHtml,
    inReplyTo: original.headers.messageId,
    references: references || undefined,
    threadId: original.gmailThreadId,
    attachments: extractUploadedAttachments(req),
  });

  await EmailSendLog.create({
    recipientEmail: Array.from(toSet).join(", "),
    subject,
    status: "sent",
    gmailMessageId: result.gmailMessageId,
    gmailThreadId: result.gmailThreadId,
    sendType: "reply",
    sentBy: new mongoose.Types.ObjectId(req.user!.userId),
    sentAt: new Date(),
  });

  await logMailAudit(req, "MAIL_REPLIED", "EmailMessage", result.gmailMessageId, {
    inReplyTo: messageId,
    replyAll: Boolean(replyAll),
  });

  res.status(200).json(new ApiResponse(200, result, "Reply sent successfully"));
});

export const forwardEmail = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { messageId, to, cc, bodyHtml } = req.body;
  const original = await fetchGmailMessageDetail(messageId);
  const subject = original.subject.toLowerCase().startsWith("fwd:")
    ? original.subject
    : `Fwd: ${original.subject}`;

  const forwardedBody = `
    ${bodyHtml || ""}
    <br/><hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
    <div style="color:#475569;font-size:13px;">
      <strong>---------- Forwarded message ---------</strong><br/>
      From: ${original.from.name ? `${original.from.name} &lt;${original.from.email}&gt;` : original.from.email}<br/>
      Date: ${original.date.toUTCString()}<br/>
      Subject: ${original.subject}<br/>
    </div>
    <br/>
    ${original.bodyHtml || `<pre>${original.bodyText}</pre>`}
  `;

  const result = await sendGmailMessage({
    to,
    cc: cc || [],
    subject,
    bodyHtml: forwardedBody,
  });

  await EmailSendLog.create({
    recipientEmail: to.join(", "),
    subject,
    status: "sent",
    gmailMessageId: result.gmailMessageId,
    gmailThreadId: result.gmailThreadId,
    sendType: "forward",
    sentBy: new mongoose.Types.ObjectId(req.user!.userId),
    sentAt: new Date(),
  });

  await logMailAudit(req, "MAIL_FORWARDED", "EmailMessage", result.gmailMessageId);
  res.status(200).json(new ApiResponse(200, result, "Email forwarded successfully"));
});

export const createDraft = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await createOrUpdateGmailDraft(req.body);
  res.status(201).json(new ApiResponse(201, result, "Draft saved"));
});

export const updateDraft = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const draftId = String(req.params.id);
  const result = await createOrUpdateGmailDraft(req.body, draftId);
  res.status(200).json(new ApiResponse(200, result, "Draft updated"));
});

export const removeDraft = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const draftId = String(req.params.id);
  await deleteGmailDraft(draftId);
  res.status(200).json(new ApiResponse(200, null, "Draft deleted"));
});

// ==================== MESSAGE ACTIONS ====================

export const toggleRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  const isRead = Boolean(req.body.isRead);
  await modifyGmailMessageLabels(id, isRead ? [] : ["UNREAD"], isRead ? ["UNREAD"] : []);
  res.status(200).json(new ApiResponse(200, { isRead }, "Read status updated"));
});

export const toggleStar = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  const isStarred = Boolean(req.body.isStarred);
  await modifyGmailMessageLabels(id, isStarred ? ["STARRED"] : [], isStarred ? [] : ["STARRED"]);
  res.status(200).json(new ApiResponse(200, { isStarred }, "Star status updated"));
});

export const archiveMessage = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  await modifyGmailMessageLabels(id, [], ["INBOX"]);
  res.status(200).json(new ApiResponse(200, null, "Message archived"));
});

export const markSpam = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  await modifyGmailMessageLabels(id, ["SPAM"], ["INBOX"]);
  res.status(200).json(new ApiResponse(200, null, "Marked as spam"));
});

export const trashMessage = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  await trashGmailMessage(id);
  res.status(200).json(new ApiResponse(200, null, "Moved to trash"));
});

export const updateMessageCategory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  const category = String(req.body.category || "General");
  const updated = await EmailMessageMetadata.findOneAndUpdate(
    { gmailMessageId: id },
    { $set: { category, categoryAssignedBy: "manual" } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, "Message not found");
  res.status(200).json(new ApiResponse(200, updated, "Category updated"));
});

export const addInternalNote = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  const note = String(req.body.note || "").trim();
  if (!note) throw new ApiError(400, "Note text is required");

  const updated = await EmailMessageMetadata.findOneAndUpdate(
    { gmailMessageId: id },
    {
      $push: {
        internalNotes: {
          note,
          authorId: new mongoose.Types.ObjectId(req.user!.userId),
          authorName: req.user!.name || req.user!.email,
          createdAt: new Date(),
        },
      },
    },
    { new: true }
  );
  if (!updated) throw new ApiError(404, "Message not found");
  res.status(200).json(new ApiResponse(200, updated.internalNotes, "Internal note added"));
});

// ==================== CONTACTS ====================

export const listContacts = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const search = String(req.query.search || "").trim();
  const category = String(req.query.category || "").trim();
  const filter: Record<string, any> = {};

  if (category && category !== "all") filter.category = category;
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { company: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
    ];
  }

  const contacts = await EmailContact.find(filter).sort({ createdAt: -1 }).lean();
  res.status(200).json(new ApiResponse(200, contacts));
});

export const createContact = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const email = req.body.email.trim().toLowerCase();
  const existing = await EmailContact.findOne({ email });
  if (existing) {
    throw new ApiError(409, `A contact with email ${email} already exists.`);
  }

  const contact = await EmailContact.create({
    ...req.body,
    email,
    createdBy: new mongoose.Types.ObjectId(req.user!.userId),
  });
  await logMailAudit(req, "MAIL_CONTACT_CREATED", "EmailContact", contact._id.toString());
  res.status(201).json(new ApiResponse(201, contact, "Contact created"));
});

export const updateContact = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  const email = req.body.email?.trim().toLowerCase();
  if (email) {
    const dup = await EmailContact.findOne({ email, _id: { $ne: id } });
    if (dup) throw new ApiError(409, `Another contact already uses ${email}.`);
  }

  const updated = await EmailContact.findByIdAndUpdate(
    id,
    { $set: { ...req.body, ...(email ? { email } : {}) } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, "Contact not found");
  res.status(200).json(new ApiResponse(200, updated, "Contact updated"));
});

export const deleteContact = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  const deleted = await EmailContact.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, "Contact not found");
  await logMailAudit(req, "MAIL_CONTACT_DELETED", "EmailContact", id);
  res.status(200).json(new ApiResponse(200, null, "Contact deleted"));
});

export const importContactsCsv = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const rows = req.body.rows as Array<any>;
  let created = 0;
  let duplicates = 0;

  for (const row of rows) {
    const email = row.email.trim().toLowerCase();
    const exists = await EmailContact.findOne({ email });
    if (exists) {
      duplicates++;
      continue;
    }
    await EmailContact.create({
      ...row,
      email,
      createdBy: new mongoose.Types.ObjectId(req.user!.userId),
    });
    created++;
  }

  await logMailAudit(req, "MAIL_CONTACTS_IMPORTED", "EmailContact", undefined, {
    created,
    duplicates,
  });

  res.status(200).json(
    new ApiResponse(
      200,
      { created, duplicates, totalProcessed: rows.length },
      `Imported ${created} contacts (${duplicates} duplicates skipped)`
    )
  );
});

export const getContactHistory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const contact = await EmailContact.findById(req.params.id).lean();
  if (!contact) throw new ApiError(404, "Contact not found");

  const [messages, sendLogs] = await Promise.all([
    EmailMessageMetadata.find({
      $or: [{ "from.email": contact.email }, { "to.email": contact.email }],
    })
      .sort({ date: -1 })
      .limit(30)
      .lean(),
    EmailSendLog.find({ recipientEmail: contact.email }).sort({ sentAt: -1 }).limit(30).lean(),
  ]);

  res.status(200).json(new ApiResponse(200, { contact, messages, sendLogs }));
});

// ==================== CATEGORIES & TEMPLATES ====================

export const listCategories = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  await ensureMailDefaultsSeeded();
  const categories = await EmailCategory.find({}).sort({ priority: 1 }).lean();
  res.status(200).json(new ApiResponse(200, categories));
});

export const updateCategoryRules = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id);
  const { keywords, senderPatterns, description } = req.body;
  const updated = await EmailCategory.findByIdAndUpdate(
    id,
    {
      $set: {
        ...(Array.isArray(keywords) ? { keywords } : {}),
        ...(Array.isArray(senderPatterns) ? { senderPatterns } : {}),
        ...(description !== undefined ? { description } : {}),
      },
    },
    { new: true }
  );
  if (!updated) throw new ApiError(404, "Category not found");
  res.status(200).json(new ApiResponse(200, updated, "Category rules updated"));
});

export const listTemplates = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  await ensureMailDefaultsSeeded();
  const templates = await EmailTemplate.find({}).sort({ isSystem: -1, updatedAt: -1 }).lean();
  res.status(200).json(new ApiResponse(200, templates));
});

export const createTemplate = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const slug = `${req.body.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${Date.now().toString(36)}`;

  const tpl = await EmailTemplate.create({
    ...req.body,
    slug,
    bodyHtml: sanitizeEmailHtml(req.body.bodyHtml),
    isSystem: false,
    createdBy: new mongoose.Types.ObjectId(req.user!.userId),
  });
  res.status(201).json(new ApiResponse(201, tpl, "Template created"));
});

export const updateTemplate = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const updated = await EmailTemplate.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        ...req.body,
        ...(req.body.bodyHtml ? { bodyHtml: sanitizeEmailHtml(req.body.bodyHtml) } : {}),
      },
    },
    { new: true }
  );
  if (!updated) throw new ApiError(404, "Template not found");
  res.status(200).json(new ApiResponse(200, updated, "Template updated"));
});

export const duplicateTemplate = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const src = await EmailTemplate.findById(req.params.id).lean();
  if (!src) throw new ApiError(404, "Template not found");

  const copy = await EmailTemplate.create({
    name: `${src.name} (Copy)`,
    slug: `${src.slug}-copy-${Date.now().toString(36)}`,
    category: src.category,
    subject: src.subject,
    bodyHtml: src.bodyHtml,
    bodyText: src.bodyText,
    placeholders: src.placeholders,
    isSystem: false,
    createdBy: new mongoose.Types.ObjectId(req.user!.userId),
  });
  res.status(201).json(new ApiResponse(201, copy, "Template duplicated"));
});

export const deleteTemplate = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const deleted = await EmailTemplate.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Template not found");
  res.status(200).json(new ApiResponse(200, null, "Template deleted"));
});

// ==================== BULK CAMPAIGNS ====================

export const listCampaigns = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const campaigns = await EmailCampaign.find({})
    .select("-recipients")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.status(200).json(new ApiResponse(200, campaigns));
});

export const createAndRunCampaign = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { name, subject, bodyHtml, recipients, sendNow } = req.body;
  const campaign = await EmailCampaign.create({
    name,
    subject,
    bodyHtml: sanitizeEmailHtml(bodyHtml),
    recipients,
    totalCount: recipients.length,
    status: "draft",
    createdBy: new mongoose.Types.ObjectId(req.user!.userId),
  });

  await logMailAudit(req, "MAIL_CAMPAIGN_CREATED", "EmailCampaign", campaign._id.toString(), {
    recipientCount: recipients.length,
  });

  if (sendNow) {
    // Run campaign sequentially; for smaller batches wait or return immediately if > 10
    if (recipients.length <= 10) {
      const completed = await executeEmailCampaign(campaign._id.toString(), req.user!.userId);
      return res.status(201).json(new ApiResponse(201, completed, "Campaign executed"));
    }
    executeEmailCampaign(campaign._id.toString(), req.user!.userId).catch(() => {});
  }

  res.status(201).json(new ApiResponse(201, campaign, "Campaign created and queued"));
});

export const getCampaignDetail = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const campaign = await EmailCampaign.findById(req.params.id).lean();
  if (!campaign) throw new ApiError(404, "Campaign not found");
  const logs = await EmailSendLog.find({ campaignId: campaign._id }).sort({ sentAt: -1 }).lean();
  res.status(200).json(new ApiResponse(200, { campaign, logs }));
});
