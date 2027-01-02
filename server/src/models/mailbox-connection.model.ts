import mongoose, { Schema, Document } from "mongoose";

export interface IMailboxConnection extends Document {
  email: string;
  provider: "gmail";
  status: "connected" | "disconnected" | "expired" | "error";
  encryptedAccessToken: string;
  encryptedRefreshToken: string;
  tokenExpiresAt?: Date;
  scopes: string[];
  connectedBy?: mongoose.Types.ObjectId;
  connectedAt?: Date;
  disconnectedAt?: Date;
  lastError?: string;
  settings: {
    senderName: string;
    defaultSignatureHtml: string;
    syncIntervalMinutes: number;
    autoSyncEnabled: boolean;
    notifyOnNewInquiry: boolean;
    dailySendQuota: number;
    dailySentCount: number;
    dailySentDate: string; // YYYY-MM-DD
  };
  createdAt: Date;
  updatedAt: Date;
}

const MailboxConnectionSchema = new Schema<IMailboxConnection>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    provider: { type: String, enum: ["gmail"], default: "gmail" },
    status: {
      type: String,
      enum: ["connected", "disconnected", "expired", "error"],
      default: "disconnected",
    },
    encryptedAccessToken: { type: String, default: "" },
    encryptedRefreshToken: { type: String, default: "" },
    tokenExpiresAt: { type: Date },
    scopes: [{ type: String }],
    connectedBy: { type: Schema.Types.ObjectId, ref: "User" },
    connectedAt: { type: Date },
    disconnectedAt: { type: Date },
    lastError: { type: String },
    settings: {
      senderName: { type: String, default: "Softverra Technologies" },
      defaultSignatureHtml: {
        type: String,
        default:
          "<p>Best regards,<br/><strong>Softverra Technologies</strong><br/><a href='https://softverra.tech'>softverra.tech</a></p>",
      },
      syncIntervalMinutes: { type: Number, default: 5, min: 1, max: 60 },
      autoSyncEnabled: { type: Boolean, default: true },
      notifyOnNewInquiry: { type: Boolean, default: true },
      dailySendQuota: { type: Number, default: 400, min: 1, max: 2000 },
      dailySentCount: { type: Number, default: 0, min: 0 },
      dailySentDate: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export const MailboxConnection = mongoose.model<IMailboxConnection>(
  "MailboxConnection",
  MailboxConnectionSchema
);
