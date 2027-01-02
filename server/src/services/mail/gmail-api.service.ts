import { google, gmail_v1 } from "googleapis";
import { getAuthenticatedGmailClient } from "./gmail-oauth.service.js";
import { sanitizeEmailHtml, htmlToPlainText } from "./email-sanitizer.service.js";
import { EmailMessageMetadata, IEmailAttachmentMeta, IEmailParticipant } from "../../models/email-message-metadata.model.js";
import { EmailThreadMetadata } from "../../models/email-thread-metadata.model.js";
import { MailboxConnection } from "../../models/mailbox-connection.model.js";
import { categorizeEmail } from "./email-categorizer.service.js";
import { ApiError } from "../../utils/api-error.js";

export interface ParsedGmailMessage {
  gmailMessageId: string;
  gmailThreadId: string;
  labelIds: string[];
  folder: "inbox" | "sent" | "drafts" | "archive" | "spam" | "trash";
  from: IEmailParticipant;
  to: IEmailParticipant[];
  cc: IEmailParticipant[];
  bcc: IEmailParticipant[];
  subject: string;
  snippet: string;
  date: Date;
  internalDateMs: number;
  isRead: boolean;
  isStarred: boolean;
  isArchived: boolean;
  isSpam: boolean;
  isTrash: boolean;
  isDraft: boolean;
  hasAttachments: boolean;
  attachmentsMeta: IEmailAttachmentMeta[];
  bodyHtml: string;
  bodyText: string;
  headers: {
    messageId?: string;
    inReplyTo?: string;
    references?: string;
  };
}

export function parseAddressHeader(headerVal?: string | null): IEmailParticipant[] {
  if (!headerVal) return [];
  const results: IEmailParticipant[] = [];
  // Split by comma outside quotes
  const parts = headerVal.match(/(?:[^,"]|"(?:\\.|[^"])*")+/g) || [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const angleMatch = trimmed.match(/^(?:"?([^"]*)"?\s*)?<([^>]+@[^>]+)>$/);
    if (angleMatch) {
      results.push({
        name: (angleMatch[1] || "").trim().replace(/^"|"$/g, ""),
        email: angleMatch[2].trim().toLowerCase(),
      });
    } else if (trimmed.includes("@")) {
      results.push({
        name: "",
        email: trimmed.replace(/^<|>$/g, "").trim().toLowerCase(),
      });
    }
  }
  return results;
}

function decodeBase64Url(data?: string | null): Buffer {
  if (!data) return Buffer.alloc(0);
  const b64 = data.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(b64, "base64");
}

function extractParts(
  payload: gmail_v1.Schema$MessagePart | undefined,
  acc: { html: string[]; text: string[]; attachments: IEmailAttachmentMeta[] }
): void {
  if (!payload) return;

  const mimeType = (payload.mimeType || "").toLowerCase();
  const filename = payload.filename || "";

  if (filename && payload.body?.attachmentId) {
    acc.attachments.push({
      attachmentId: payload.body.attachmentId,
      filename,
      mimeType: payload.mimeType || "application/octet-stream",
      size: payload.body.size || 0,
    });
  } else if (mimeType === "text/html" && payload.body?.data) {
    acc.html.push(decodeBase64Url(payload.body.data).toString("utf8"));
  } else if (mimeType === "text/plain" && payload.body?.data) {
    acc.text.push(decodeBase64Url(payload.body.data).toString("utf8"));
  }

  if (payload.parts && payload.parts.length > 0) {
    for (const child of payload.parts) {
      extractParts(child, acc);
    }
  }
}

export function resolveFolderFromLabels(
  labelIds: string[]
): "inbox" | "sent" | "drafts" | "archive" | "spam" | "trash" {
  if (labelIds.includes("TRASH")) return "trash";
  if (labelIds.includes("SPAM")) return "spam";
  if (labelIds.includes("DRAFT")) return "drafts";
  if (labelIds.includes("INBOX")) return "inbox";
  if (labelIds.includes("SENT")) return "sent";
  return "archive";
}

export function parseGmailMessagePayload(msg: gmail_v1.Schema$Message): ParsedGmailMessage {
  const headersList = msg.payload?.headers || [];
  const getHeader = (name: string) =>
    headersList.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || "";

  const labelIds = msg.labelIds || [];
  const folder = resolveFolderFromLabels(labelIds);

  const fromParsed = parseAddressHeader(getHeader("From"))[0] || {
    name: "",
    email: "unknown@unknown.com",
  };
  const toParsed = parseAddressHeader(getHeader("To"));
  const ccParsed = parseAddressHeader(getHeader("Cc"));
  const bccParsed = parseAddressHeader(getHeader("Bcc"));

  const subject = getHeader("Subject") || "(No Subject)";
  const dateHeader = getHeader("Date");
  const internalDateMs = msg.internalDate ? parseInt(msg.internalDate, 10) : Date.now();
  const date = dateHeader && !Number.isNaN(Date.parse(dateHeader))
    ? new Date(dateHeader)
    : new Date(internalDateMs);

  const partsAcc = { html: [] as string[], text: [] as string[], attachments: [] as IEmailAttachmentMeta[] };
  extractParts(msg.payload, partsAcc);

  const rawHtml = partsAcc.html.join("\n");
  const rawText = partsAcc.text.join("\n");
  const safeHtml = rawHtml ? sanitizeEmailHtml(rawHtml) : "";
  const plainText = rawText || (safeHtml ? htmlToPlainText(safeHtml) : msg.snippet || "");

  return {
    gmailMessageId: msg.id || "",
    gmailThreadId: msg.threadId || "",
    labelIds,
    folder,
    from: fromParsed,
    to: toParsed,
    cc: ccParsed,
    bcc: bccParsed,
    subject,
    snippet: msg.snippet || plainText.slice(0, 160),
    date,
    internalDateMs,
    isRead: !labelIds.includes("UNREAD"),
    isStarred: labelIds.includes("STARRED"),
    isArchived: folder === "archive",
    isSpam: labelIds.includes("SPAM"),
    isTrash: labelIds.includes("TRASH"),
    isDraft: labelIds.includes("DRAFT"),
    hasAttachments: partsAcc.attachments.length > 0,
    attachmentsMeta: partsAcc.attachments,
    bodyHtml: safeHtml,
    bodyText: plainText,
    headers: {
      messageId: getHeader("Message-ID") || getHeader("Message-Id") || undefined,
      inReplyTo: getHeader("In-Reply-To") || undefined,
      references: getHeader("References") || undefined,
    },
  };
}

export interface OutgoingAttachment {
  filename: string;
  mimeType: string;
  content: Buffer;
}

export interface ComposeEmailPayload {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  bodyHtml: string;
  bodyText?: string;
  inReplyTo?: string;
  references?: string;
  threadId?: string;
  attachments?: OutgoingAttachment[];
}

function encodeHeaderWord(value: string): string {
  if (/^[\x20-\x7E]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

/**
 * Builds an RFC 2822 MIME message encoded as base64url for Gmail API.
 */
export function buildRawMimeMessage(
  fromHeader: string,
  payload: ComposeEmailPayload
): string {
  const boundary = `----=_Softverra_MIME_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const altBoundary = `----=_Softverra_ALT_${Date.now()}_${Math.random().toString(36).slice(2)}`;

  const safeHtml = sanitizeEmailHtml(payload.bodyHtml || "");
  const plainText = payload.bodyText?.trim() || htmlToPlainText(safeHtml) || " ";

  const headers: string[] = [
    `From: ${fromHeader}`,
    `To: ${payload.to.join(", ")}`,
  ];
  if (payload.cc && payload.cc.length > 0) {
    headers.push(`Cc: ${payload.cc.join(", ")}`);
  }
  if (payload.bcc && payload.bcc.length > 0) {
    headers.push(`Bcc: ${payload.bcc.join(", ")}`);
  }
  headers.push(`Subject: ${encodeHeaderWord(payload.subject || "(No Subject)")}`);
  headers.push("MIME-Version: 1.0");
  if (payload.inReplyTo) {
    headers.push(`In-Reply-To: ${payload.inReplyTo}`);
  }
  if (payload.references) {
    headers.push(`References: ${payload.references}`);
  }

  const hasAttachments = payload.attachments && payload.attachments.length > 0;

  if (!hasAttachments) {
    headers.push(`Content-Type: multipart/alternative; boundary="${altBoundary}"`);
    const body = [
      ...headers,
      "",
      `--${altBoundary}`,
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from(plainText, "utf8").toString("base64"),
      "",
      `--${altBoundary}`,
      "Content-Type: text/html; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from(safeHtml || `<p>${plainText}</p>`, "utf8").toString("base64"),
      "",
      `--${altBoundary}--`,
    ].join("\r\n");

    return Buffer.from(body, "utf8").toString("base64url");
  }

  headers.push(`Content-Type: multipart/mixed; boundary="${boundary}"`);
  const parts: string[] = [
    ...headers,
    "",
    `--${boundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    "",
    `--${altBoundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(plainText, "utf8").toString("base64"),
    "",
    `--${altBoundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(safeHtml || `<p>${plainText}</p>`, "utf8").toString("base64"),
    "",
    `--${altBoundary}--`,
  ];

  for (const att of payload.attachments!) {
    const cleanFilename = att.filename.replace(/["\r\n]/g, "_");
    parts.push(
      `--${boundary}`,
      `Content-Type: ${att.mimeType || "application/octet-stream"}; name="${cleanFilename}"`,
      "Content-Transfer-Encoding: base64",
      `Content-Disposition: attachment; filename="${cleanFilename}"`,
      "",
      att.content.toString("base64")
    );
  }

  parts.push(`--${boundary}--`);
  return Buffer.from(parts.join("\r\n"), "utf8").toString("base64url");
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Checks and increments daily sending quota conservatively to respect Gmail API limits.
 */
export async function checkAndIncrementDailyQuota(count: number = 1): Promise<{
  allowed: boolean;
  remaining: number;
  quota: number;
}> {
  const conn = await MailboxConnection.findOne({ status: "connected" });
  if (!conn) {
    throw new ApiError(400, "Gmail mailbox is not connected.");
  }

  const today = getTodayDateString();
  if (conn.settings.dailySentDate !== today) {
    conn.settings.dailySentDate = today;
    conn.settings.dailySentCount = 0;
  }

  const quota = conn.settings.dailySendQuota || 400;
  const remaining = Math.max(0, quota - conn.settings.dailySentCount);
  if (conn.settings.dailySentCount + count > quota) {
    return { allowed: false, remaining, quota };
  }

  conn.settings.dailySentCount += count;
  await conn.save();
  return { allowed: true, remaining: remaining - count, quota };
}

export async function getRemainingDailyQuota(): Promise<{
  used: number;
  quota: number;
  remaining: number;
}> {
  const conn = await MailboxConnection.findOne({ status: "connected" });
  if (!conn) return { used: 0, quota: 400, remaining: 0 };

  const today = getTodayDateString();
  const used = conn.settings.dailySentDate === today ? conn.settings.dailySentCount : 0;
  const quota = conn.settings.dailySendQuota || 400;
  return { used, quota, remaining: Math.max(0, quota - used) };
}

export async function upsertMessageMetadata(
  parsed: ParsedGmailMessage,
  mailboxEmail: string
): Promise<void> {
  const existing = await EmailMessageMetadata.findOne({
    gmailMessageId: parsed.gmailMessageId,
  });

  if (existing) {
    existing.labelIds = parsed.labelIds;
    existing.folder = parsed.folder;
    existing.isRead = parsed.isRead;
    existing.isStarred = parsed.isStarred;
    existing.isArchived = parsed.isArchived;
    existing.isSpam = parsed.isSpam;
    existing.isTrash = parsed.isTrash;
    existing.isDraft = parsed.isDraft;
    existing.snippet = parsed.snippet;
    await existing.save();
    return;
  }

  const catResult = await categorizeEmail({
    subject: parsed.subject,
    snippet: parsed.snippet,
    fromEmail: parsed.from.email,
    fromName: parsed.from.name,
  });

  await EmailMessageMetadata.create({
    gmailMessageId: parsed.gmailMessageId,
    gmailThreadId: parsed.gmailThreadId,
    mailboxEmail,
    labelIds: parsed.labelIds,
    folder: parsed.folder,
    from: parsed.from,
    to: parsed.to,
    cc: parsed.cc,
    bcc: parsed.bcc,
    subject: parsed.subject,
    snippet: parsed.snippet,
    date: parsed.date,
    internalDateMs: parsed.internalDateMs,
    isRead: parsed.isRead,
    isStarred: parsed.isStarred,
    isArchived: parsed.isArchived,
    isSpam: parsed.isSpam,
    isTrash: parsed.isTrash,
    isDraft: parsed.isDraft,
    hasAttachments: parsed.hasAttachments,
    attachmentsMeta: parsed.attachmentsMeta,
    category: catResult.category,
    categoryAssignedBy: "auto",
    categoryRuleMatched: catResult.ruleMatched,
    headers: parsed.headers,
  });

  await refreshThreadMetadata(parsed.gmailThreadId, mailboxEmail);
}

export async function refreshThreadMetadata(
  gmailThreadId: string,
  mailboxEmail: string
): Promise<void> {
  const messages = await EmailMessageMetadata.find({ gmailThreadId })
    .sort({ date: 1 })
    .lean();
  if (messages.length === 0) return;

  const latest = messages[messages.length - 1];
  const participantMap = new Map<string, { name: string; email: string }>();
  for (const m of messages) {
    if (m.from?.email) participantMap.set(m.from.email, m.from);
    for (const r of m.to || []) {
      if (r.email && !participantMap.has(r.email)) participantMap.set(r.email, r);
    }
  }

  await EmailThreadMetadata.findOneAndUpdate(
    { gmailThreadId },
    {
      $set: {
        mailboxEmail,
        subject: messages[0].subject,
        participants: Array.from(participantMap.values()),
        snippet: latest.snippet,
        messageCount: messages.length,
        unreadCount: messages.filter((m) => !m.isRead).length,
        lastMessageDate: latest.date,
        category: latest.category,
        isStarred: messages.some((m) => m.isStarred),
        isArchived: messages.every((m) => m.isArchived),
        isSpam: messages.some((m) => m.isSpam),
        isTrash: messages.every((m) => m.isTrash),
        hasAttachments: messages.some((m) => m.hasAttachments),
      },
    },
    { upsert: true, new: true }
  );
}

export async function fetchGmailMessageDetail(gmailMessageId: string): Promise<ParsedGmailMessage> {
  const { oauth2Client, connection } = await getAuthenticatedGmailClient();
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const resp = await gmail.users.messages.get({
    userId: "me",
    id: gmailMessageId,
    format: "full",
  });

  const parsed = parseGmailMessagePayload(resp.data);
  await upsertMessageMetadata(parsed, connection.email);
  return parsed;
}

export async function fetchGmailThreadDetail(gmailThreadId: string): Promise<{
  threadId: string;
  messages: ParsedGmailMessage[];
}> {
  const { oauth2Client, connection } = await getAuthenticatedGmailClient();
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const resp = await gmail.users.threads.get({
    userId: "me",
    id: gmailThreadId,
    format: "full",
  });

  const parsedMessages = (resp.data.messages || []).map(parseGmailMessagePayload);
  for (const pm of parsedMessages) {
    await upsertMessageMetadata(pm, connection.email);
  }

  return {
    threadId: gmailThreadId,
    messages: parsedMessages,
  };
}

export async function fetchGmailAttachment(
  gmailMessageId: string,
  attachmentId: string
): Promise<Buffer> {
  const { oauth2Client } = await getAuthenticatedGmailClient();
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const resp = await gmail.users.messages.attachments.get({
    userId: "me",
    messageId: gmailMessageId,
    id: attachmentId,
  });

  return decodeBase64Url(resp.data.data);
}

export async function sendGmailMessage(payload: ComposeEmailPayload): Promise<{
  gmailMessageId: string;
  gmailThreadId: string;
}> {
  const quotaCheck = await checkAndIncrementDailyQuota(1);
  if (!quotaCheck.allowed) {
    throw new ApiError(
      429,
      `Daily sending limit (${quotaCheck.quota} emails/day) reached. Remaining: ${quotaCheck.remaining}. Please try again tomorrow.`
    );
  }

  const { oauth2Client, connection } = await getAuthenticatedGmailClient();
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const senderName = connection.settings.senderName || "Softverra Technologies";
  const fromHeader = `${encodeHeaderWord(senderName)} <${connection.email}>`;
  const raw = buildRawMimeMessage(fromHeader, payload);

  try {
    const resp = await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw,
        threadId: payload.threadId || undefined,
      },
    });

    const sentId = resp.data.id || "";
    const sentThreadId = resp.data.threadId || payload.threadId || "";

    if (sentId) {
      try {
        await fetchGmailMessageDetail(sentId);
      } catch {
        // Non-fatal: sync will pick it up
      }
    }

    return { gmailMessageId: sentId, gmailThreadId: sentThreadId };
  } catch (err: any) {
    const status = err?.code || err?.response?.status;
    if (status === 429 || status === 403) {
      throw new ApiError(
        429,
        "Gmail API rate limit or sending quota reached. Sending has been paused to protect the mailbox."
      );
    }
    throw new ApiError(502, `Gmail send failed: ${err?.message || "Unknown error"}`);
  }
}

export async function createOrUpdateGmailDraft(
  payload: ComposeEmailPayload,
  existingDraftId?: string
): Promise<{ draftId: string; messageId: string }> {
  const { oauth2Client, connection } = await getAuthenticatedGmailClient();
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const senderName = connection.settings.senderName || "Softverra Technologies";
  const fromHeader = `${encodeHeaderWord(senderName)} <${connection.email}>`;
  const raw = buildRawMimeMessage(fromHeader, payload);

  if (existingDraftId) {
    const resp = await gmail.users.drafts.update({
      userId: "me",
      id: existingDraftId,
      requestBody: {
        message: { raw, threadId: payload.threadId || undefined },
      },
    });
    return {
      draftId: resp.data.id || existingDraftId,
      messageId: resp.data.message?.id || "",
    };
  }

  const resp = await gmail.users.drafts.create({
    userId: "me",
    requestBody: {
      message: { raw, threadId: payload.threadId || undefined },
    },
  });

  const draftId = resp.data.id || "";
  const messageId = resp.data.message?.id || "";

  if (messageId) {
    try {
      const msgResp = await gmail.users.messages.get({
        userId: "me",
        id: messageId,
        format: "full",
      });
      const parsed = parseGmailMessagePayload(msgResp.data);
      await EmailMessageMetadata.findOneAndUpdate(
        { gmailMessageId: messageId },
        {
          $set: {
            ...parsed,
            mailboxEmail: connection.email,
            isDraft: true,
            folder: "drafts",
            gmailDraftId: draftId,
          },
        },
        { upsert: true }
      );
    } catch {
      // Non-fatal
    }
  }

  return { draftId, messageId };
}

export async function deleteGmailDraft(draftId: string): Promise<void> {
  const { oauth2Client } = await getAuthenticatedGmailClient();
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  await gmail.users.drafts.delete({ userId: "me", id: draftId });
  await EmailMessageMetadata.deleteOne({
    $or: [{ gmailDraftId: draftId }, { gmailMessageId: draftId }],
  });
}

export async function modifyGmailMessageLabels(
  gmailMessageId: string,
  addLabelIds: string[],
  removeLabelIds: string[]
): Promise<void> {
  const { oauth2Client, connection } = await getAuthenticatedGmailClient();
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const resp = await gmail.users.messages.modify({
    userId: "me",
    id: gmailMessageId,
    requestBody: { addLabelIds, removeLabelIds },
  });

  const labelIds = resp.data.labelIds || [];
  const folder = resolveFolderFromLabels(labelIds);

  const updated = await EmailMessageMetadata.findOneAndUpdate(
    { gmailMessageId },
    {
      $set: {
        labelIds,
        folder,
        isRead: !labelIds.includes("UNREAD"),
        isStarred: labelIds.includes("STARRED"),
        isArchived: folder === "archive",
        isSpam: labelIds.includes("SPAM"),
        isTrash: labelIds.includes("TRASH"),
      },
    },
    { new: true }
  );

  if (updated) {
    await refreshThreadMetadata(updated.gmailThreadId, connection.email);
  }
}

export async function trashGmailMessage(gmailMessageId: string): Promise<void> {
  const { oauth2Client, connection } = await getAuthenticatedGmailClient();
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const resp = await gmail.users.messages.trash({
    userId: "me",
    id: gmailMessageId,
  });

  const labelIds = resp.data.labelIds || ["TRASH"];
  const updated = await EmailMessageMetadata.findOneAndUpdate(
    { gmailMessageId },
    {
      $set: {
        labelIds,
        folder: "trash",
        isTrash: true,
      },
    },
    { new: true }
  );

  if (updated) {
    await refreshThreadMetadata(updated.gmailThreadId, connection.email);
  }
}
