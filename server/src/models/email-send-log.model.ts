import mongoose, { Schema, Document } from "mongoose";

export interface IEmailSendLog extends Document {
  campaignId?: mongoose.Types.ObjectId;
  recipientEmail: string;
  recipientName?: string;
  subject: string;
  status: "sent" | "failed" | "skipped";
  gmailMessageId?: string;
  gmailThreadId?: string;
  errorMessage?: string;
  sendType: "single" | "reply" | "forward" | "campaign";
  sentBy: mongoose.Types.ObjectId;
  sentAt: Date;
}

const EmailSendLogSchema = new Schema<IEmailSendLog>(
  {
    campaignId: { type: Schema.Types.ObjectId, ref: "EmailCampaign", index: true },
    recipientEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    recipientName: { type: String },
    subject: { type: String, required: true },
    status: { type: String, enum: ["sent", "failed", "skipped"], required: true, index: true },
    gmailMessageId: { type: String },
    gmailThreadId: { type: String },
    errorMessage: { type: String },
    sendType: { type: String, enum: ["single", "reply", "forward", "campaign"], default: "single" },
    sentBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sentAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

EmailSendLogSchema.index({ campaignId: 1, recipientEmail: 1 });

export const EmailSendLog = mongoose.model<IEmailSendLog>("EmailSendLog", EmailSendLogSchema);
