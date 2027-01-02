import mongoose, { Schema, Document } from "mongoose";

export interface IEmailThreadMetadata extends Document {
  gmailThreadId: string;
  mailboxEmail: string;
  subject: string;
  participants: Array<{ name: string; email: string }>;
  snippet: string;
  messageCount: number;
  unreadCount: number;
  lastMessageDate: Date;
  category: string;
  isStarred: boolean;
  isArchived: boolean;
  isSpam: boolean;
  isTrash: boolean;
  hasAttachments: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EmailThreadMetadataSchema = new Schema<IEmailThreadMetadata>(
  {
    gmailThreadId: { type: String, required: true, unique: true, index: true },
    mailboxEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    subject: { type: String, default: "(No Subject)" },
    participants: [
      {
        name: { type: String, default: "" },
        email: { type: String, required: true, lowercase: true, trim: true },
      },
    ],
    snippet: { type: String, default: "" },
    messageCount: { type: Number, default: 1 },
    unreadCount: { type: Number, default: 0 },
    lastMessageDate: { type: Date, required: true, index: true },
    category: { type: String, default: "General", index: true },
    isStarred: { type: Boolean, default: false, index: true },
    isArchived: { type: Boolean, default: false },
    isSpam: { type: Boolean, default: false },
    isTrash: { type: Boolean, default: false },
    hasAttachments: { type: Boolean, default: false },
  },
  { timestamps: true }
);

EmailThreadMetadataSchema.index({ mailboxEmail: 1, lastMessageDate: -1 });

export const EmailThreadMetadata = mongoose.model<IEmailThreadMetadata>(
  "EmailThreadMetadata",
  EmailThreadMetadataSchema
);
