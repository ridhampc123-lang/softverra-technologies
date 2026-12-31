import mongoose, { Schema, Document } from "mongoose";

export interface IBatchMentor extends Document {
  batchId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  mentorId: mongoose.Types.ObjectId;
  role: "primary" | "assistant";
  isActive: boolean;
  assignedAt: Date;
  unassignedAt?: Date;
  assignedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const BatchMentorSchema = new Schema<IBatchMentor>(
  {
    batchId: { type: Schema.Types.ObjectId, ref: "StudentBatch", required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "StudentCourse", required: true, index: true },
    mentorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["primary", "assistant"], default: "primary" },
    isActive: { type: Boolean, default: true, index: true },
    assignedAt: { type: Date, default: Date.now },
    unassignedAt: { type: Date },
    assignedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "batch_mentors" }
);

BatchMentorSchema.index({ batchId: 1, mentorId: 1, isActive: 1 });
BatchMentorSchema.index({ mentorId: 1, isActive: 1 });

export const BatchMentor = mongoose.model<IBatchMentor>("BatchMentor", BatchMentorSchema);
