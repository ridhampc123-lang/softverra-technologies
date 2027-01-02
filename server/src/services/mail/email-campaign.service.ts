import mongoose from "mongoose";
import { EmailCampaign, ICampaignRecipient } from "../../models/email-campaign.model.js";
import { EmailSendLog } from "../../models/email-send-log.model.js";
import { getRemainingDailyQuota, sendGmailMessage } from "./gmail-api.service.js";
import { ApiError } from "../../utils/api-error.js";

/**
 * Replaces supported personalization placeholders safely.
 */
export function renderPersonalizedText(
  template: string,
  recipient: { name?: string; email: string; company?: string }
): string {
  if (!template) return "";
  return template
    .replace(/\{\{\s*name\s*\}\}/gi, recipient.name || "there")
    .replace(/\{\{\s*email\s*\}\}/gi, recipient.email || "")
    .replace(/\{\{\s*company\s*\}\}/gi, recipient.company || "");
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Executes a bulk email campaign sequentially using ONLY the Gmail API.
 * Enforces duplicate-send prevention, conservative pacing, and quota limits.
 */
export async function executeEmailCampaign(
  campaignId: string,
  adminUserId: string
): Promise<typeof EmailCampaign.prototype> {
  const campaign = await EmailCampaign.findById(campaignId);
  if (!campaign) {
    throw new ApiError(404, "Campaign not found.");
  }

  if (campaign.status === "sending") {
    throw new ApiError(409, "Campaign is already sending.");
  }

  if (campaign.status === "completed") {
    throw new ApiError(400, "Campaign has already completed.");
  }

  // Deduplicate recipients by lowercase email
  const uniqueMap = new Map<string, ICampaignRecipient>();
  for (const r of campaign.recipients) {
    const email = r.email.trim().toLowerCase();
    if (email && !uniqueMap.has(email)) {
      uniqueMap.set(email, { ...r, email });
    }
  }
  const uniqueRecipients = Array.from(uniqueMap.values());

  const quotaInfo = await getRemainingDailyQuota();
  if (quotaInfo.remaining < uniqueRecipients.length) {
    throw new ApiError(
      429,
      `Insufficient daily Gmail sending allowance (${quotaInfo.remaining} remaining, ${uniqueRecipients.length} recipients selected). Reduce recipients or try again tomorrow.`
    );
  }

  campaign.status = "sending";
  campaign.startedAt = new Date();
  campaign.totalCount = uniqueRecipients.length;
  await campaign.save();

  for (const recipient of uniqueRecipients) {
    // Prevent duplicate sends for the same campaign + recipient
    const alreadySent = await EmailSendLog.findOne({
      campaignId: campaign._id,
      recipientEmail: recipient.email,
      status: "sent",
    });

    if (alreadySent) {
      campaign.skippedCount += 1;
      await campaign.save();
      continue;
    }

    const personalizedSubject = renderPersonalizedText(campaign.subject, recipient);
    const personalizedHtml = renderPersonalizedText(campaign.bodyHtml, recipient);

    try {
      const result = await sendGmailMessage({
        to: [recipient.email],
        subject: personalizedSubject,
        bodyHtml: personalizedHtml,
      });

      await EmailSendLog.create({
        campaignId: campaign._id,
        recipientEmail: recipient.email,
        recipientName: recipient.name,
        subject: personalizedSubject,
        status: "sent",
        gmailMessageId: result.gmailMessageId,
        gmailThreadId: result.gmailThreadId,
        sendType: "campaign",
        sentBy: new mongoose.Types.ObjectId(adminUserId),
        sentAt: new Date(),
      });

      campaign.sentCount += 1;
      await campaign.save();

      // Conservative 800ms pause between sequential Gmail API sends
      await delay(800);
    } catch (err: any) {
      const errMsg = err?.message || "Send failed";
      await EmailSendLog.create({
        campaignId: campaign._id,
        recipientEmail: recipient.email,
        recipientName: recipient.name,
        subject: personalizedSubject,
        status: "failed",
        errorMessage: errMsg,
        sendType: "campaign",
        sentBy: new mongoose.Types.ObjectId(adminUserId),
        sentAt: new Date(),
      });

      campaign.failedCount += 1;
      campaign.lastError = errMsg;

      // Stop immediately if Gmail rate limit or daily quota is reached
      if (err?.statusCode === 429 || errMsg.toLowerCase().includes("limit") || errMsg.toLowerCase().includes("quota")) {
        campaign.status = "paused_quota";
        await campaign.save();
        return campaign;
      }

      await campaign.save();
    }
  }

  campaign.status = campaign.failedCount === campaign.totalCount && campaign.totalCount > 0 ? "failed" : "completed";
  campaign.completedAt = new Date();
  await campaign.save();
  return campaign;
}
