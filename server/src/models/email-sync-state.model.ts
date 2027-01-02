import mongoose, { Schema, Document } from "mongoose";

export interface IEmailSyncState extends Document {
  mailboxEmail: string;
  lastHistoryId: string;
  lastSyncedAt?: Date;
  status: "idle" | "syncing" | "error";
  isSyncing: boolean;
  lastError?: string;
  totalSynced: number;
  consecutiveFailures: number;
  updatedAt: Date;
}

const EmailSyncStateSchema = new Schema<IEmailSyncState>(
  {
    mailboxEmail: { type: String, required: true, unique: true, lowercase: true, trim: true },
    lastHistoryId: { type: String, default: "" },
    lastSyncedAt: { type: Date },
    status: { type: String, enum: ["idle", "syncing", "error"], default: "idle" },
    isSyncing: { type: Boolean, default: false },
    lastError: { type: String },
    totalSynced: { type: Number, default: 0 },
    consecutiveFailures: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const EmailSyncState = mongoose.model<IEmailSyncState>(
  "EmailSyncState",
  EmailSyncStateSchema
);
