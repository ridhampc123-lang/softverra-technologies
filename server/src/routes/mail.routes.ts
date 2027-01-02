import { Router } from "express";
import multer from "multer";
import { rateLimit } from "express-rate-limit";
import { verifyJWT, requireRoleOrPermission } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  campaignSchema,
  contactSchema,
  draftSchema,
  forwardEmailSchema,
  importContactsCsvSchema,
  replyEmailSchema,
  sendEmailSchema,
  templateSchema,
  updateMailSettingsSchema,
} from "../validations/mail.validation.js";
import {
  addInternalNote,
  archiveMessage,
  createAndRunCampaign,
  createContact,
  createDraft,
  createTemplate,
  deleteContact,
  deleteTemplate,
  disconnectGmailMailbox,
  downloadAttachment,
  duplicateTemplate,
  forwardEmail,
  getCampaignDetail,
  getContactHistory,
  getMailOverview,
  getMailStatus,
  getMessageDetail,
  getSyncStatus,
  getThreadDetail,
  handleOAuthCallback,
  importContactsCsv,
  initiateGmailOAuth,
  listCampaigns,
  listCategories,
  listContacts,
  listMessages,
  listTemplates,
  markSpam,
  removeDraft,
  replyToEmail,
  sendEmail,
  toggleRead,
  toggleStar,
  trashMessage,
  updateCategoryRules,
  updateContact,
  updateDraft,
  updateMailSettings,
  updateMessageCategory,
  updateTemplate,
  triggerManualSync,
} from "../controllers/mail.controller.js";

const router = Router();

// Memory upload for email attachments (max 15MB per file, up to 5 files per email)
const attachmentUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024,
    files: 5,
  },
});

const mailSendLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: "Too many email send requests. Please wait a moment.",
  },
});

// Public OAuth callback (verified via HMAC-SHA256 signed state parameter)
router.get("/oauth/callback", handleOAuthCallback);

// All remaining Mail Center routes require authenticated Admin or authorized staff
router.use(verifyJWT);
const requireMailView = requireRoleOrPermission(["SUPER_ADMIN", "ADMIN"], ["mail_center.view"]);
const requireMailManage = requireRoleOrPermission(["SUPER_ADMIN", "ADMIN"], ["mail_center.manage"]);
const requireMailSend = requireRoleOrPermission(["SUPER_ADMIN", "ADMIN"], ["mail_center.send"]);

// Status, OAuth & Settings
router.get("/status", requireMailView, getMailStatus);
router.get("/oauth/url", requireMailManage, initiateGmailOAuth);
router.post("/oauth/disconnect", requireMailManage, disconnectGmailMailbox);
router.patch("/settings", requireMailManage, validate(updateMailSettingsSchema), updateMailSettings);

// Overview & Sync
router.get("/overview", requireMailView, getMailOverview);
router.get("/sync/status", requireMailView, getSyncStatus);
router.post("/sync", requireMailView, triggerManualSync);

// Messages & Threads
router.get("/messages", requireMailView, listMessages);
router.get("/messages/:id", requireMailView, getMessageDetail);
router.get("/messages/:id/attachments/:attachmentId", requireMailView, downloadAttachment);
router.get("/threads/:id", requireMailView, getThreadDetail);

// Message Actions
router.patch("/messages/:id/read", requireMailView, toggleRead);
router.patch("/messages/:id/star", requireMailView, toggleStar);
router.post("/messages/:id/archive", requireMailView, archiveMessage);
router.post("/messages/:id/spam", requireMailView, markSpam);
router.post("/messages/:id/trash", requireMailView, trashMessage);
router.patch("/messages/:id/category", requireMailView, updateMessageCategory);
router.post("/messages/:id/notes", requireMailView, addInternalNote);

// Send, Reply, Forward, Drafts
router.post(
  "/send",
  requireMailSend,
  mailSendLimiter,
  attachmentUpload.array("attachments", 5),
  sendEmail
);
router.post(
  "/reply",
  requireMailSend,
  mailSendLimiter,
  attachmentUpload.array("attachments", 5),
  validate(replyEmailSchema),
  replyToEmail
);
router.post("/forward", requireMailSend, mailSendLimiter, validate(forwardEmailSchema), forwardEmail);
router.post("/drafts", requireMailSend, validate(draftSchema), createDraft);
router.put("/drafts/:id", requireMailSend, validate(draftSchema), updateDraft);
router.delete("/drafts/:id", requireMailSend, removeDraft);

// Contacts
router.get("/contacts", requireMailView, listContacts);
router.post("/contacts", requireMailManage, validate(contactSchema), createContact);
router.post("/contacts/import", requireMailManage, validate(importContactsCsvSchema), importContactsCsv);
router.get("/contacts/:id/history", requireMailView, getContactHistory);
router.put("/contacts/:id", requireMailManage, updateContact);
router.delete("/contacts/:id", requireMailManage, deleteContact);

// Categories
router.get("/categories", requireMailView, listCategories);
router.patch("/categories/:id", requireMailManage, updateCategoryRules);

// Templates
router.get("/templates", requireMailView, listTemplates);
router.post("/templates", requireMailManage, validate(templateSchema), createTemplate);
router.put("/templates/:id", requireMailManage, updateTemplate);
router.post("/templates/:id/duplicate", requireMailManage, duplicateTemplate);
router.delete("/templates/:id", requireMailManage, deleteTemplate);

// Campaigns (Bulk Email)
router.get("/campaigns", requireMailView, listCampaigns);
router.post("/campaigns", requireMailSend, mailSendLimiter, validate(campaignSchema), createAndRunCampaign);
router.get("/campaigns/:id", requireMailView, getCampaignDetail);

export default router;
