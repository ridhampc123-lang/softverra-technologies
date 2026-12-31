import { z } from "zod";

export const createLeadSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, "Full name must be at least 2 characters."),
    email: z.string().email("Please enter a valid email address (e.g. name@example.com)."),
    phone: z
      .string()
      .min(10, "Phone / WhatsApp number is required (at least 10 digits, e.g. +91 98765 43210).")
      .refine(
        (val) => val.replace(/\D/g, "").length >= 10 && val.replace(/\D/g, "").length <= 15,
        "Please enter a valid 10 to 15 digit phone number (e.g. +91 98765 43210)."
      ),
    company: z.string().optional(),
    serviceCategory: z.string().optional(),
    budgetRange: z.string().optional(),
    timeline: z.string().optional(),
    inquiryType: z.enum(["project", "candidate"]).optional(),
    sourcePlatform: z.string().optional(),
    linkedinUrl: z.string().optional(),
    portfolioUrl: z.string().optional(),
    roleInterest: z.string().optional(),
    experienceLevel: z.string().optional(),
    resumeFileName: z.string().optional(),
    message: z.string().optional().default(""),
  }),
});
