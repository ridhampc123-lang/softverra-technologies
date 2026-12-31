import mongoose, { Schema, Document } from "mongoose";

export interface ICourseModule extends Document {
  courseId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CourseModuleSchema = new Schema<ICourseModule>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "StudentCourse", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    order: { type: Number, default: 1, min: 1 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "course_modules" }
);

CourseModuleSchema.index({ courseId: 1, order: 1 });

export const CourseModule = mongoose.model<ICourseModule>("CourseModule", CourseModuleSchema);
