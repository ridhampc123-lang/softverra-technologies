import mongoose, { Schema, Document } from "mongoose";

export type ClassSessionStatus = "Scheduled" | "Rescheduled" | "Completed" | "Cancelled";

export interface IClassSession extends Document {
  sessionCode: string;
  batchId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  mentorId?: mongoose.Types.ObjectId;
  moduleId?: mongoose.Types.ObjectId;
  lessonId?: mongoose.Types.ObjectId;
  title: string;
  description: string;
  sessionDate: Date;
  startTime: string;
  endTime: string;
  mode: "Online" | "Offline" | "Hybrid";
  meetingLink: string;
  status: ClassSessionStatus;
  rescheduledFrom?: {
    sessionDate: Date;
    startTime: string;
    endTime: string;
    reason?: string;
  };
  cancellationReason?: string;
  materialIds: mongoose.Types.ObjectId[];
  attendanceSessionId?: mongoose.Types.ObjectId;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ClassSessionSchema = new Schema<IClassSession>(
  {
    sessionCode: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: "StudentBatch", required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "StudentCourse", required: true, index: true },
    mentorId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    moduleId: { type: Schema.Types.ObjectId, ref: "CourseModule" },
    lessonId: { type: Schema.Types.ObjectId, ref: "CourseLesson" },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    sessionDate: { type: Date, required: true, index: true },
    startTime: { type: String, required: true, trim: true },
    endTime: { type: String, required: true, trim: true },
    mode: { type: String, enum: ["Online", "Offline", "Hybrid"], default: "Online" },
    meetingLink: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["Scheduled", "Rescheduled", "Completed", "Cancelled"],
      default: "Scheduled",
      index: true,
    },
    rescheduledFrom: {
      sessionDate: { type: Date },
      startTime: { type: String },
      endTime: { type: String },
      reason: { type: String, default: "" },
    },
    cancellationReason: { type: String, default: "", trim: true },
    materialIds: [{ type: Schema.Types.ObjectId, ref: "LearningResource" }],
    attendanceSessionId: { type: Schema.Types.ObjectId, ref: "AttendanceSession" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "class_sessions" }
);

ClassSessionSchema.index({ batchId: 1, sessionDate: 1 });
ClassSessionSchema.index({ mentorId: 1, sessionDate: 1 });

export const ClassSession = mongoose.model<IClassSession>("ClassSession", ClassSessionSchema);
