import mongoose, { Schema, Document } from "mongoose";

export interface ISiteSettings extends Document {
  siteName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  whatsappMessage: string;
  address: string;
  socialLinks: {
    linkedin?: string;
    github?: string;
    twitter?: string;
    instagram?: string;
  };
  footer: {
    description: string;
    studioBadge: string;
    studioSubtext: string;
    newsletterTitle: string;
    newsletterDescription: string;
    brandWatermark: string;
    copyrightText: string;
  };
  mobileSidebar: {
    eyebrow: string;
    title: string;
    connectLabel: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
  };
  seoTitle: string;
  seoDescription: string;
  maintenanceMode: boolean;
  showInternshipOfferButton: boolean;
  showDirectOfferPortalLink: boolean;
  showPostSubmitOfferButton: boolean;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    siteName: { type: String, default: "Softverra Technologies" },
    tagline: { type: String, default: "Innovate. Build. Elevate." },
    contactEmail: { type: String, default: "softverra.tech@gmail.com" },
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
        default:
          "Premium software engineering and design delivery for modern enterprises. Strategy, systems, and execution aligned under one global studio.",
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
    showInternshipOfferButton: { type: Boolean, default: false },
    showDirectOfferPortalLink: { type: Boolean, default: false },
    showPostSubmitOfferButton: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
