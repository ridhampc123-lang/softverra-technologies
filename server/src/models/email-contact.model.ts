import mongoose, { Schema, Document } from "mongoose";

export const CONTACT_CATEGORIES = [
  "Students",
  "Job Applicants",
  "Clients",
  "Business Partners",
  "General Contacts",
] as const;

export type ContactCategory = (typeof CONTACT_CATEGORIES)[number];

export interface IEmailContact extends Document {
  fullName: string;
  email: string;
  phone?: string;
  category: ContactCategory;
  company?: string;
  notes?: string;
  tags: string[];
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EmailContactSchema = new Schema<IEmailContact>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true, default: "" },
    category: {
      type: String,
      enum: CONTACT_CATEGORIES,
      default: "General Contacts",
      index: true,
    },
    company: { type: String, trim: true, default: "" },
    notes: { type: String, default: "" },
    tags: [{ type: String, trim: true }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

EmailContactSchema.index({ fullName: "text", email: "text", company: "text", tags: "text" });

export const EmailContact = mongoose.model<IEmailContact>("EmailContact", EmailContactSchema);
