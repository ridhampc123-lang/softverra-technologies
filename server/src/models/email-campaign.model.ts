import mongoose, { Schema, Document } from "mongoose";

export interface ICampaignRecipient {
  contactId?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  company?: string;
}

export interface IEmailCampaign extends Document {
  name: string;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  recipients: ICampaignRecipient[];
  status: "draft" | "sending" | "completed" | "paused_quota" | "failed";
  totalCount: number;
  sentCount: number;
  failedCount: number;
  skippedCount: number;
  lastError?: string;
  createdBy: mongoose.Types.ObjectId;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CampaignRecipientSchema = new Schema<ICampaignRecipient>(
  {
    contactId: { type: Schema.Types.ObjectId, ref: "EmailContact" },
    name: { type: String, default: "" },
    email: { type: String, required: true, lowercase: true, trim: true },
    company: { type: String, default: "" },
  },
  { _id: false }
);

const EmailCampaignSchema = new Schema<IEmailCampaign>(
  {
    name: { type: String, required: true, trim: true },
    subject: { type: String, required: true },
    bodyHtml: { type: String, required: true },
    bodyText: { type: String, default: "" },
    recipients: [CampaignRecipientSchema],
    status: {
      type: String,
      enum: ["draft", "sending", "completed", "paused_quota", "failed"],
      default: "draft",
      index: true,
    },
    totalCount: { type: Number, default: 0 },
    sentCount: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    skippedCount: { type: Number, default: 0 },
    lastError: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    startedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export const EmailCampaign = mongoose.model<IEmailCampaign>("EmailCampaign", EmailCampaignSchema);
