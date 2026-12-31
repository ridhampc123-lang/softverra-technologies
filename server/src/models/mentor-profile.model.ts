import mongoose, { Schema, Document } from "mongoose";

export const MENTOR_RIGHTS = [
  "view_assigned_batches",
  "view_assigned_students",
  "manage_sessions",
  "upload_materials",
  "record_attendance",
  "update_progress",
  "share_assignments",
  "communicate_students",
] as const;

export type MentorRight = (typeof MENTOR_RIGHTS)[number];

export interface IMentorProfile extends Document {
  userId: mongoose.Types.ObjectId;
  expertise: string[];
  bio: string;
  assignedCourseIds: mongoose.Types.ObjectId[];
  rights: MentorRight[];
  isActive: boolean;
  maxActiveBatches: number;
  createdAt: Date;
  updatedAt: Date;
}

const MentorProfileSchema = new Schema<IMentorProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    expertise: [{ type: String, trim: true }],
    bio: { type: String, default: "", trim: true },
    assignedCourseIds: [{ type: Schema.Types.ObjectId, ref: "StudentCourse" }],
    rights: {
      type: [String],
      enum: [...MENTOR_RIGHTS],
      default: [...MENTOR_RIGHTS],
    },
    isActive: { type: Boolean, default: true, index: true },
    maxActiveBatches: { type: Number, default: 5, min: 1 },
  },
  { timestamps: true, collection: "mentor_profiles" }
);

export const MentorProfile = mongoose.model<IMentorProfile>("MentorProfile", MentorProfileSchema);
