import mongoose, { Schema, Document } from "mongoose";

export type LessonContentType = "video" | "article" | "live" | "quiz" | "assignment";

export interface ICourseLesson extends Document {
  courseId: mongoose.Types.ObjectId;
  moduleId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  contentType: LessonContentType;
  durationMinutes: number;
  videoUrl: string;
  resourceUrl: string;
  order: number;
  isFreePreview: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CourseLessonSchema = new Schema<ICourseLesson>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "StudentCourse", required: true, index: true },
    moduleId: { type: Schema.Types.ObjectId, ref: "CourseModule", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    contentType: {
      type: String,
      enum: ["video", "article", "live", "quiz", "assignment"],
      default: "video",
    },
    durationMinutes: { type: Number, default: 30, min: 1 },
    videoUrl: { type: String, default: "", trim: true },
    resourceUrl: { type: String, default: "", trim: true },
    order: { type: Number, default: 1, min: 1 },
    isFreePreview: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "course_lessons" }
);

CourseLessonSchema.index({ moduleId: 1, order: 1 });
CourseLessonSchema.index({ courseId: 1, order: 1 });

export const CourseLesson = mongoose.model<ICourseLesson>("CourseLesson", CourseLessonSchema);
