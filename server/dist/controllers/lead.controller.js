"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteLead = exports.updateLeadStatus = exports.getLeads = exports.createLead = void 0;
const lead_model_js_1 = require("../models/lead.model.js");
const async_handler_js_1 = require("../utils/async-handler.js");
const api_response_js_1 = require("../utils/api-response.js");
const api_error_js_1 = require("../utils/api-error.js");
const index_js_1 = require("../socket/index.js");
exports.createLead = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { fullName, email, phone, company, serviceCategory, budgetRange, timeline, inquiryType, sourcePlatform, linkedinUrl, portfolioUrl, roleInterest, experienceLevel, message, } = req.body;
    const isCandidate = inquiryType === "candidate";
    const lead = await lead_model_js_1.Lead.create({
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
        message,
    });
    try {
        const { User } = await import("../models/user.model.js");
        const { Notification } = await import("../models/notification.model.js");
        const admins = await User.find({ role: { $in: ["SUPER_ADMIN", "ADMIN"] }, status: "active" })
            .select("_id")
            .lean();
        if (admins.length > 0) {
            await Notification.insertMany(admins.map((a) => ({
                recipientId: a._id,
                title: isCandidate ? "New Candidate Contact" : "New Project Lead",
                message: isCandidate
                    ? `${fullName} (${sourcePlatform || "Direct"}) reached out${roleInterest ? ` for ${roleInterest}` : ""}.`
                    : `${fullName} submitted a project inquiry.`,
                type: "info",
                link: "/admin/leads",
            })));
        }
    }
    catch { }
    try {
        (0, index_js_1.getIO)().to("admin_room").emit("dashboard_update");
        (0, index_js_1.getIO)().to("admin_room").emit("new_lead", lead);
    }
    catch (socketErr) {
        console.log("Socket emit warning:", socketErr);
    }
    return res.status(201).json(new api_response_js_1.ApiResponse(201, lead, isCandidate
        ? "Thank you for reaching out! Our hiring & talent team will review your profile shortly."
        : "Lead inquiry submitted successfully. Our team will contact you shortly."));
});
exports.getLeads = (0, async_handler_js_1.asyncHandler)(async (_req, res) => {
    const leads = await lead_model_js_1.Lead.find().sort({ createdAt: -1 });
    return res.status(200).json(new api_response_js_1.ApiResponse(200, leads, "Leads retrieved successfully"));
});
exports.updateLeadStatus = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const lead = await lead_model_js_1.Lead.findByIdAndUpdate(id, { status }, { new: true });
    if (!lead) {
        throw new api_error_js_1.ApiError(404, "Lead not found");
    }
    try {
        (0, index_js_1.getIO)().to("admin_room").emit("dashboard_update");
    }
    catch { }
    return res.status(200).json(new api_response_js_1.ApiResponse(200, lead, "Lead status updated successfully"));
});
exports.deleteLead = (0, async_handler_js_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const lead = await lead_model_js_1.Lead.findByIdAndDelete(id);
    if (!lead) {
        throw new api_error_js_1.ApiError(404, "Lead not found");
    }
    try {
        (0, index_js_1.getIO)().to("admin_room").emit("dashboard_update");
    }
    catch { }
    return res.status(200).json(new api_response_js_1.ApiResponse(200, null, "Lead deleted successfully"));
});
