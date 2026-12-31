"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClassSession = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ClassSessionSchema = new mongoose_1.Schema({
    sessionCode: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    batchId: { type: mongoose_1.Schema.Types.ObjectId, ref: "StudentBatch", required: true, index: true },
    courseId: { type: mongoose_1.Schema.Types.ObjectId, ref: "StudentCourse", required: true, index: true },
    mentorId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", index: true },
    moduleId: { type: mongoose_1.Schema.Types.ObjectId, ref: "CourseModule" },
    lessonId: { type: mongoose_1.Schema.Types.ObjectId, ref: "CourseLesson" },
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
    materialIds: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "LearningResource" }],
    attendanceSessionId: { type: mongoose_1.Schema.Types.ObjectId, ref: "AttendanceSession" },
    createdBy: { type: mongoose_1.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true, collection: "class_sessions" });
ClassSessionSchema.index({ batchId: 1, sessionDate: 1 });
ClassSessionSchema.index({ mentorId: 1, sessionDate: 1 });
exports.ClassSession = mongoose_1.default.model("ClassSession", ClassSessionSchema);
