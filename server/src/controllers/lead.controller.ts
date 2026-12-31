import { Request, Response } from "express";
import { Lead } from "../models/lead.model.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { getIO } from "../socket/index.js";

export const createLead = asyncHandler(async (req: Request, res: Response) => {
  const {
    fullName,
    email,
    phone,
    company,
    serviceCategory,
    budgetRange,
    timeline,
    inquiryType,
    sourcePlatform,
    linkedinUrl,
    portfolioUrl,
    roleInterest,
    experienceLevel,
    resumeFileName,
    message,
  } = req.body;

  const isCandidate = inquiryType === "candidate";

  const lead = await Lead.create({
    fullName,
    email,
    phone: phone || "",
    company: company || "",
    serviceCategory: serviceCategory || (isCandidate ? "Candidate Direct Contact" : "General Inquiry"),
    budgetRange: budgetRange || (isCandidate ? "N/A" : "Undisclosed"),
    timeline: timeline || "Flexible",
    inquiryType: isCandidate ? "candidate" : "project",
    sourcePlatform: sourcePlatform || "Website",
    linkedinUrl: linkedinUrl || "",
    portfolioUrl: portfolioUrl || "",
    roleInterest: roleInterest || "",
    experienceLevel: experienceLevel || "",
    resumeFileName: resumeFileName || "",
    message: message || "",
  });

  try {
    const { User } = await import("../models/user.model.js");
    const { Notification } = await import("../models/notification.model.js");
    const admins = await User.find({ role: { $in: ["SUPER_ADMIN", "ADMIN"] }, status: "active" })
      .select("_id")
      .lean();
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((a) => ({
          recipientId: a._id,
          title: isCandidate ? "New Candidate Contact" : "New Project Lead",
          message: isCandidate
            ? `${fullName} (${sourcePlatform || "Direct"}) reached out${roleInterest ? ` for ${roleInterest}` : ""}.`
            : `${fullName} submitted a project inquiry.`,
          type: "info",
          link: "/admin/leads",
        }))
      );
    }
  } catch {}

  try {
    getIO().to("admin_room").emit("dashboard_update");
    getIO().to("admin_room").emit("new_lead", lead);
  } catch (socketErr) {
    console.log("Socket emit warning:", socketErr);
  }

  return res.status(201).json(
    new ApiResponse(
      201,
      lead,
      isCandidate
        ? "Thank you for reaching out! Our hiring & talent team will review your profile shortly."
        : "Lead inquiry submitted successfully. Our team will contact you shortly."
    )
  );
});

export const getLeads = asyncHandler(async (_req: Request, res: Response) => {
  const leads = await Lead.find().sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, leads, "Leads retrieved successfully"));
});

export const updateLeadStatus = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const lead = await Lead.findByIdAndUpdate(id, { status }, { new: true });
  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }
  try {
    getIO().to("admin_room").emit("dashboard_update");
  } catch {}

  return res.status(200).json(new ApiResponse(200, lead, "Lead status updated successfully"));
});

export const deleteLead = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const lead = await Lead.findByIdAndDelete(id);
  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }
  try {
    getIO().to("admin_room").emit("dashboard_update");
  } catch {}

  return res.status(200).json(new ApiResponse(200, null, "Lead deleted successfully"));
});
