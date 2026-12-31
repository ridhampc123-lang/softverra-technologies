import mongoose, { Schema, Document } from "mongoose";

export type EnrollmentStatus = "active" | "completed" | "dropped" | "transferred";
export type EnrollmentPaymentStatus = "Pending" | "Partial" | "Paid" | "Waived";

export interface IEnrollmentHistoryItem {
  action: "enrolled" | "transferred" | "removed" | "completed" | "reactivated";
  fromBatchId?: mongoose.Types.ObjectId;
  toBatchId?: mongoose.Types.ObjectId;
  fromCourseId?: mongoose.Types.ObjectId;
  toCourseId?: mongoose.Types.ObjectId;
  reason?: string;
  changedBy?: mongoose.Types.ObjectId;
  changedByName?: string;
  changedAt: Date;
}

export interface IStudentEnrollment extends Document {
  studentId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  batchId?: mongoose.Types.ObjectId;
  enrolledAt: Date;
  completedAt?: Date;
  status: EnrollmentStatus;
  paymentStatus: EnrollmentPaymentStatus;
  completedMilestones: string[];
  enrolledBy?: mongoose.Types.ObjectId;
  notes?: string;
  enrollmentHistory: IEnrollmentHistoryItem[];
  createdAt: Date;
  updatedAt: Date;
}

const StudentEnrollmentSchema = new Schema<IStudentEnrollment>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "StudentCourse", required: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: "StudentBatch", index: true },
    enrolledAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
    status: {
      type: String,
      enum: ["active", "completed", "dropped", "transferred"],
      default: "active",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Partial", "Paid", "Waived"],
      default: "Pending",
      index: true,
    },
    completedMilestones: [{ type: String }],
    enrolledBy: { type: Schema.Types.ObjectId, ref: "User" },
    notes: { type: String, default: "", trim: true },
    enrollmentHistory: [
      {
        action: {
          type: String,
          enum: ["enrolled", "transferred", "removed", "completed", "reactivated"],
          required: true,
        },
        fromBatchId: { type: Schema.Types.ObjectId, ref: "StudentBatch" },
        toBatchId: { type: Schema.Types.ObjectId, ref: "StudentBatch" },
        fromCourseId: { type: Schema.Types.ObjectId, ref: "StudentCourse" },
        toCourseId: { type: Schema.Types.ObjectId, ref: "StudentCourse" },
        reason: { type: String, default: "" },
        changedBy: { type: Schema.Types.ObjectId, ref: "User" },
        changedByName: { type: String, default: "" },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

StudentEnrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });
StudentEnrollmentSchema.index({ batchId: 1, status: 1 });

export const StudentEnrollment = mongoose.model<IStudentEnrollment>(
  "StudentEnrollment",
  StudentEnrollmentSchema
);
