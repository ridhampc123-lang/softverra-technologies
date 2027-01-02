import mongoose, { Schema, Document } from "mongoose";

export interface IEmailCategory extends Document {
  name: string;
  slug: string;
  description: string;
  color: string;
  keywords: string[];
  senderPatterns: string[];
  isSystem: boolean;
  priority: number;
  createdAt: Date;
  updatedAt: Date;
}

const EmailCategorySchema = new Schema<IEmailCategory>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    color: { type: String, default: "slate" },
    keywords: [{ type: String, lowercase: true, trim: true }],
    senderPatterns: [{ type: String, lowercase: true, trim: true }],
    isSystem: { type: Boolean, default: false },
    priority: { type: Number, default: 10 },
  },
  { timestamps: true }
);

export const EmailCategory = mongoose.model<IEmailCategory>("EmailCategory", EmailCategorySchema);
