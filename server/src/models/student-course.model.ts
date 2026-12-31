import mongoose, { Schema, Document } from "mongoose";

export type CourseCategory = "Development" | "AI/ML" | "Design" | "Marketing";
export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";
export type CourseType = "Live" | "Recorded" | "Hybrid";
export type CourseStatus = "Draft" | "Published" | "Archived";

export interface ICourseMilestone {
  key: string;
  title: string;
  description?: string;
  order: number;
  weight: number;
}

export interface IStudentCourse extends Document {
  code: string;
  title: string;
  category: CourseCategory;
  thumbnail: string;
  shortDescription: string;
  fullDescription: string;
  description: string;
  duration: string;
  durationWeeks: number;
  level: CourseLevel;
  totalModules: number;
  totalLessons: number;
  courseFee: number;
  discountFee?: number | null;
  prerequisites: string[];
  learningOutcomes: string[];
  courseType: CourseType;
  certificateAvailable: boolean;
  status: CourseStatus;
  milestones: ICourseMilestone[];
  isActive: boolean;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const StudentCourseSchema = new Schema<IStudentCourse>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Development", "AI/ML", "Design", "Marketing"],
      default: "Development",
      index: true,
    },
    thumbnail: { type: String, default: "", trim: true },
    shortDescription: { type: String, default: "", trim: true },
    fullDescription: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    duration: { type: String, default: "3 months", trim: true },
    durationWeeks: { type: Number, default: 12, min: 1 },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
      index: true,
    },
    totalModules: { type: Number, default: 0, min: 0 },
    totalLessons: { type: Number, default: 0, min: 0 },
    courseFee: { type: Number, default: 0, min: 0 },
    discountFee: { type: Number, default: null, min: 0 },
    prerequisites: [{ type: String, trim: true }],
    learningOutcomes: [{ type: String, trim: true }],
    courseType: {
      type: String,
      enum: ["Live", "Recorded", "Hybrid"],
      default: "Live",
      index: true,
    },
    certificateAvailable: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["Draft", "Published", "Archived"],
      default: "Published",
      index: true,
    },
    milestones: [
      {
        key: { type: String, required: true, trim: true },
        title: { type: String, required: true, trim: true },
        description: { type: String, default: "" },
        order: { type: Number, default: 1 },
        weight: { type: Number, default: 1, min: 0 },
      },
    ],
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const StudentCourse = mongoose.model<IStudentCourse>("StudentCourse", StudentCourseSchema);
