import mongoose, { Schema, Document } from "mongoose";

export interface IEmailParticipant {
  name: string;
  email: string;
}

export interface IEmailAttachmentMeta {
  attachmentId: string;
  filename: string;
  mimeType: string;
  size: number;
}

export interface IEmailMessageMetadata extends Document {
  gmailMessageId: string;
  gmailThreadId: string;
  mailboxEmail: string;
  labelIds: string[];
  folder: "inbox" | "sent" | "drafts" | "archive" | "spam" | "trash";
  from: IEmailParticipant;
  to: IEmailParticipant[];
  cc: IEmailParticipant[];
  bcc: IEmailParticipant[];
  subject: string;
  snippet: string;
  date: Date;
  isRead: boolean;
  isStarred: boolean;
  isArchived: boolean;
  isSpam: boolean;
  isTrash: boolean;
  isDraft: boolean;
  gmailDraftId?: string;
  hasAttachments: boolean;
  attachmentsMeta: IEmailAttachmentMeta[];
  category: string;
  categoryAssignedBy: "auto" | "manual";
  categoryRuleMatched?: string;
  internalNotes: Array<{
    note: string;
    authorId: mongoose.Types.ObjectId;
    authorName: string;
    createdAt: Date;
  }>;
  headers: {
    messageId?: string;
    inReplyTo?: string;
    references?: string;
  };
  internalDateMs: number;
  createdAt: Date;
  updatedAt: Date;
}

const ParticipantSchema = new Schema<IEmailParticipant>(
  {
    name: { type: String, default: "" },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { _id: false }
);

const AttachmentMetaSchema = new Schema<IEmailAttachmentMeta>(
  {
    attachmentId: { type: String, required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, default: "application/octet-stream" },
    size: { type: Number, default: 0 },
  },
  { _id: false }
);

const EmailMessageMetadataSchema = new Schema<IEmailMessageMetadata>(
  {
    gmailMessageId: { type: String, required: true, unique: true, index: true },
    gmailThreadId: { type: String, required: true, index: true },
    mailboxEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    labelIds: [{ type: String }],
    folder: {
      type: String,
      enum: ["inbox", "sent", "drafts", "archive", "spam", "trash"],
      default: "inbox",
      index: true,
    },
    from: { type: ParticipantSchema, required: true },
    to: [ParticipantSchema],
    cc: [ParticipantSchema],
    bcc: [ParticipantSchema],
    subject: { type: String, default: "(No Subject)" },
    snippet: { type: String, default: "" },
    date: { type: Date, required: true, index: true },
    isRead: { type: Boolean, default: false, index: true },
    isStarred: { type: Boolean, default: false, index: true },
    isArchived: { type: Boolean, default: false, index: true },
    isSpam: { type: Boolean, default: false, index: true },
    isTrash: { type: Boolean, default: false, index: true },
    isDraft: { type: Boolean, default: false, index: true },
    gmailDraftId: { type: String },
    hasAttachments: { type: Boolean, default: false },
    attachmentsMeta: [AttachmentMetaSchema],
    category: { type: String, default: "General", index: true },
    categoryAssignedBy: { type: String, enum: ["auto", "manual"], default: "auto" },
    categoryRuleMatched: { type: String },
    internalNotes: [
      {
        note: { type: String, required: true },
        authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        authorName: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    headers: {
      messageId: { type: String },
      inReplyTo: { type: String },
      references: { type: String },
    },
    internalDateMs: { type: Number, default: 0 },
  },
  { timestamps: true }
);

EmailMessageMetadataSchema.index({ "from.email": 1, date: -1 });
EmailMessageMetadataSchema.index({ mailboxEmail: 1, folder: 1, date: -1 });
EmailMessageMetadataSchema.index({ mailboxEmail: 1, category: 1, date: -1 });
EmailMessageMetadataSchema.index({ subject: "text", snippet: "text", "from.name": "text", "from.email": "text" });

export const EmailMessageMetadata = mongoose.model<IEmailMessageMetadata>(
  "EmailMessageMetadata",
  EmailMessageMetadataSchema
);
