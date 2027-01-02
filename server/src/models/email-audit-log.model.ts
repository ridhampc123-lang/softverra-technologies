import mongoose, { Schema, Document } from "mongoose";

export interface IEmailAuditLog extends Document {
  adminUserId: mongoose.Types.ObjectId;
  adminEmail?: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

const EmailAuditLogSchema = new Schema<IEmailAuditLog>(
  {
    adminUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    adminEmail: { type: String },
    action: { type: String, required: true, index: true },
    targetType: { type: String, required: true },
    targetId: { type: String },
    details: { type: Schema.Types.Mixed },
    ipAddress: { type: String, default: "127.0.0.1" },
    userAgent: { type: String, default: "Unknown" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

EmailAuditLogSchema.index({ createdAt: -1 });

export const EmailAuditLog = mongoose.model<IEmailAuditLog>(
  "EmailAuditLog",
  EmailAuditLogSchema
);
