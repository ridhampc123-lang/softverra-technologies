import mongoose, { Schema, Document } from "mongoose";

export type BatchMode = "Online" | "Offline" | "Hybrid";
export type BatchStatus = "upcoming" | "active" | "completed" | "cancelled" | "archived";

export interface IStudentBatch extends Document {
  code: string;
  name: string;
  courseId: mongoose.Types.ObjectId;
  mentorId?: mongoose.Types.ObjectId;
  startDate: Date;
  endDate?: Date;
  timezone: string;
  scheduleDays: string[];
  classTiming: string;
  classDuration: string;
  maxCapacity: number;
  enrollmentDeadline?: Date;
  mode: BatchMode;
  meetingLink: string;
  notes?: string;
  status: BatchStatus;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const StudentBatchSchema = new Schema<IStudentBatch>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    courseId: { type: Schema.Types.ObjectId, ref: "StudentCourse", required: true, index: true },
    mentorId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    timezone: { type: String, default: "Asia/Kolkata" },
    scheduleDays: [{ type: String, trim: true }],
    classTiming: { type: String, default: "", trim: true },
    classDuration: { type: String, default: "", trim: true },
    maxCapacity: { type: Number, default: 50, min: 1 },
    enrollmentDeadline: { type: Date },
    mode: {
      type: String,
      enum: ["Online", "Offline", "Hybrid"],
      default: "Online",
      index: true,
    },
    meetingLink: { type: String, default: "", trim: true },
    notes: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["upcoming", "active", "completed", "cancelled", "archived"],
      default: "upcoming",
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

StudentBatchSchema.index({ courseId: 1, status: 1 });
StudentBatchSchema.index({ mentorId: 1, status: 1 });

export const StudentBatch = mongoose.model<IStudentBatch>("StudentBatch", StudentBatchSchema);
