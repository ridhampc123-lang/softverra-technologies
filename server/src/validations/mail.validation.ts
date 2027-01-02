import { z } from "zod";
import { CONTACT_CATEGORIES } from "../models/email-contact.model.js";

const emailArraySchema = z.array(z.string().email("Invalid email address")).default([]);

export const sendEmailSchema = z.object({
  body: z.object({
    to: z.array(z.string().email("Invalid recipient email")).min(1, "At least one recipient is required"),
    cc: emailArraySchema.optional(),
    bcc: emailArraySchema.optional(),
    subject: z.string().min(1, "Subject is required").max(500),
    bodyHtml: z.string().min(1, "Email body is required"),
    bodyText: z.string().optional(),
    draftId: z.string().optional(),
  }),
});

export const replyEmailSchema = z.object({
  body: z.object({
    messageId: z.string().min(1, "Original message ID is required"),
    replyAll: z.boolean().optional().default(false),
    bodyHtml: z.string().min(1, "Reply body is required"),
    bodyText: z.string().optional(),
  }),
});

export const forwardEmailSchema = z.object({
  body: z.object({
    messageId: z.string().min(1, "Original message ID is required"),
    to: z.array(z.string().email("Invalid recipient email")).min(1, "At least one recipient is required"),
    cc: emailArraySchema.optional(),
    bodyHtml: z.string().optional().default(""),
  }),
});

export const draftSchema = z.object({
  body: z.object({
    to: emailArraySchema.optional(),
    cc: emailArraySchema.optional(),
    bcc: emailArraySchema.optional(),
    subject: z.string().max(500).optional().default(""),
    bodyHtml: z.string().optional().default(""),
    bodyText: z.string().optional(),
    threadId: z.string().optional(),
    inReplyTo: z.string().optional(),
    references: z.string().optional(),
  }),
});

export const contactSchema = z.object({
  body: z.object({
    fullName: z.string().min(1, "Full name is required").max(150),
    email: z.string().email("Valid email address is required"),
    phone: z.string().max(30).optional().default(""),
    category: z.enum(CONTACT_CATEGORIES).default("General Contacts"),
    company: z.string().max(150).optional().default(""),
    notes: z.string().max(2000).optional().default(""),
    tags: z.array(z.string().max(50)).optional().default([]),
  }),
});

export const importContactsCsvSchema = z.object({
  body: z.object({
    rows: z
      .array(
        z.object({
          fullName: z.string().min(1),
          email: z.string().email(),
          phone: z.string().optional().default(""),
          category: z.enum(CONTACT_CATEGORIES).optional().default("General Contacts"),
          company: z.string().optional().default(""),
          notes: z.string().optional().default(""),
          tags: z.array(z.string()).optional().default([]),
        })
      )
      .min(1)
      .max(1000),
  }),
});

export const templateSchema = z.object({
  body: z.object({
    name: z.string().min(1, "Template name is required").max(150),
    category: z.string().max(100).optional().default("General"),
    subject: z.string().min(1, "Subject is required").max(500),
    bodyHtml: z.string().min(1, "Template body is required"),
    bodyText: z.string().optional(),
    placeholders: z.array(z.string()).optional().default(["name", "email", "company"]),
  }),
});

export const campaignSchema = z.object({
  body: z.object({
    name: z.string().min(1, "Campaign name is required").max(150),
    subject: z.string().min(1, "Subject is required").max(500),
    bodyHtml: z.string().min(1, "Body is required"),
    recipients: z
      .array(
        z.object({
          contactId: z.string().optional(),
          name: z.string().optional().default(""),
          email: z.string().email(),
          company: z.string().optional().default(""),
        })
      )
      .min(1, "Select at least one recipient")
      .max(400),
    sendNow: z.boolean().optional().default(true),
  }),
});

export const updateMailSettingsSchema = z.object({
  body: z.object({
    senderName: z.string().min(1).max(120).optional(),
    defaultSignatureHtml: z.string().max(5000).optional(),
    syncIntervalMinutes: z.number().int().min(1).max(60).optional(),
    autoSyncEnabled: z.boolean().optional(),
    notifyOnNewInquiry: z.boolean().optional(),
    dailySendQuota: z.number().int().min(1).max(2000).optional(),
  }),
});
