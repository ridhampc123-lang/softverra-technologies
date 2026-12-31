"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLeadSchema = void 0;
const zod_1 = require("zod");
exports.createLeadSchema = zod_1.z.object({
    body: zod_1.z.object({
        fullName: zod_1.z.string().min(2, "Full name is required"),
        email: zod_1.z.string().email("Valid email address required"),
        phone: zod_1.z.string().optional(),
        company: zod_1.z.string().optional(),
        serviceCategory: zod_1.z.string().optional(),
        budgetRange: zod_1.z.string().optional(),
        timeline: zod_1.z.string().optional(),
        inquiryType: zod_1.z.enum(["project", "candidate"]).optional(),
        sourcePlatform: zod_1.z.string().optional(),
        linkedinUrl: zod_1.z.string().optional(),
        portfolioUrl: zod_1.z.string().optional(),
        roleInterest: zod_1.z.string().optional(),
        experienceLevel: zod_1.z.string().optional(),
        message: zod_1.z.string().min(3, "Message is required"),
    }),
});
