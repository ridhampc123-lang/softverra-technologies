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
exports.SiteSettings = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const SiteSettingsSchema = new mongoose_1.Schema({
    siteName: { type: String, default: "Softverra Technologies" },
    tagline: { type: String, default: "Innovate. Build. Elevate." },
    contactEmail: { type: String, default: "contact@softverra.tech" },
    contactPhone: { type: String, default: "+91 9512654319" },
    whatsappMessage: {
        type: String,
        default: "Hello Softverra Technologies! I would like to inquire about your services.",
    },
    address: { type: String, default: "Ahmedabad, Gujarat, India" },
    socialLinks: {
        linkedin: { type: String, default: "https://www.linkedin.com" },
        github: { type: String, default: "https://github.com" },
        twitter: { type: String, default: "https://x.com" },
        instagram: { type: String, default: "" },
    },
    footer: {
        description: {
            type: String,
            default: "Premium software engineering and design delivery for modern enterprises. Strategy, systems, and execution aligned under one global studio.",
        },
        studioBadge: { type: String, default: "Studio" },
        studioSubtext: { type: String, default: "Available worldwide" },
        newsletterTitle: { type: String, default: "Newsletter" },
        newsletterDescription: { type: String, default: "Monthly product insights and technical notes." },
        brandWatermark: { type: String, default: "Softverra" },
        copyrightText: { type: String, default: "All rights reserved." },
    },
    mobileSidebar: {
        eyebrow: { type: String, default: "Navigation" },
        title: { type: String, default: "Explore Softverra" },
        connectLabel: { type: String, default: "Connect" },
        primaryCtaLabel: { type: String, default: "Book consultation" },
        primaryCtaHref: { type: String, default: "/book-consultation" },
        secondaryCtaLabel: { type: String, default: "Contact sales" },
        secondaryCtaHref: { type: String, default: "/contact" },
    },
    seoTitle: { type: String, default: "Softverra Technologies — Enterprise Digital Engineering" },
    seoDescription: { type: String, default: "Deliver world-class software, AI, cloud, and digital solutions." },
    maintenanceMode: { type: Boolean, default: false },
}, { timestamps: true });
exports.SiteSettings = mongoose_1.default.model("SiteSettings", SiteSettingsSchema);
