import mongoose, { Schema, Document } from "mongoose";

export interface ILead extends Document {
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  serviceCategory: string;
  budgetRange?: string;
  timeline?: string;
  message: string;
  inquiryType: "project" | "candidate";
  sourcePlatform?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  roleInterest?: string;
  experienceLevel?: string;
  resumeFileName?: string;
  status: "new" | "contacted" | "qualified" | "converted" | "closed";
  meetingLink?: string;
  meetingTime?: string;
  adminNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    serviceCategory: { type: String, required: true, default: "General Inquiry" },
    budgetRange: { type: String, default: "Undisclosed" },
    timeline: { type: String, default: "Flexible" },
    message: { type: String, default: "" },
    inquiryType: { type: String, enum: ["project", "candidate"], default: "project" },
    sourcePlatform: { type: String, default: "Website" },
    linkedinUrl: { type: String, default: "" },
    portfolioUrl: { type: String, default: "" },
    roleInterest: { type: String, default: "" },
    experienceLevel: { type: String, default: "" },
    resumeFileName: { type: String, default: "" },
    status: {
      type: String,
      enum: ["new", "contacted", "qualified", "converted", "closed"],
      default: "new",
    },
    meetingLink: { type: String, default: "" },
    meetingTime: { type: String, default: "" },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Lead = mongoose.model<ILead>("Lead", LeadSchema);
