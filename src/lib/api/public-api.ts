import { apiClient } from "./api-client";

export interface PublicSiteSettings {
  siteName?: string;
  tagline?: string;
  contactEmail?: string;
  contactPhone?: string;
  whatsappMessage?: string;
  address?: string;
  socialLinks?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
    instagram?: string;
  };
  footer?: {
    description?: string;
    studioBadge?: string;
    studioSubtext?: string;
    newsletterTitle?: string;
    newsletterDescription?: string;
    brandWatermark?: string;
    copyrightText?: string;
  };
  mobileSidebar?: {
    eyebrow?: string;
    title?: string;
    connectLabel?: string;
    primaryCtaLabel?: string;
    primaryCtaHref?: string;
    secondaryCtaLabel?: string;
    secondaryCtaHref?: string;
  };
  maintenanceMode?: boolean;
  showInternshipOfferButton?: boolean;
  showDirectOfferPortalLink?: boolean;
  showPostSubmitOfferButton?: boolean;
}

export const getPublicSiteSettings = async (): Promise<PublicSiteSettings | null> => {
  try {
    const { data } = await apiClient.get("/public/site-settings");
    return data.data;
  } catch {
    return null;
  }
};

export const getPublicServices = async () => {
  try {
    const { data } = await apiClient.get("/services");
    return data.data;
  } catch {
    return [];
  }
};

export const getPublicBlogs = async () => {
  try {
    const { data } = await apiClient.get("/blogs");
    return data.data;
  } catch {
    return [];
  }
};

export const getPublicBlogBySlug = async (slug: string) => {
  try {
    const { data } = await apiClient.get(`/blogs/${slug}`);
    return data.data;
  } catch {
    return null;
  }
};

export const getPublicPortfolio = async () => {
  try {
    const { data } = await apiClient.get("/public/portfolio");
    return data.data;
  } catch {
    return [];
  }
};

export const getPublicCaseStudies = async () => {
  try {
    const { data } = await apiClient.get("/public/case-studies");
    return data.data;
  } catch {
    return [];
  }
};

export const getPublicCaseStudyBySlug = async (slug: string) => {
  try {
    const { data } = await apiClient.get(`/public/case-studies/${slug}`);
    return data.data;
  } catch {
    return null;
  }
};

export const getHomepageData = async () => {
  const { data } = await apiClient.get("/public/homepage");
  return data.data;
};

export const bookConsultationMeeting = async (payload: {
  organizerName: string;
  organizerEmail: string;
  companyName?: string;
  meetingDate: string;
  timeSlot: string;
  topic: string;
}) => {
  const { data } = await apiClient.post("/public/meetings/book", payload);
  return data.data;
};

export const subscribeNewsletter = async (email: string) => {
  const { data } = await apiClient.post("/public/newsletter/subscribe", { email });
  return data.data;
};

export const submitLeadInquiry = async (payload: {
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  serviceCategory?: string;
  budgetRange?: string;
  timeline?: string;
  inquiryType?: "project" | "candidate";
  sourcePlatform?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  roleInterest?: string;
  experienceLevel?: string;
  resumeFileName?: string;
  message?: string;
}) => {
  const { data } = await apiClient.post("/leads", payload);
  return data.data;
};

export const getPublicPricingData = async () => {
  try {
    const { data } = await apiClient.get("/public/pricing");
    return data.data;
  } catch (error) {
    console.warn("Failed to fetch dynamic public pricing, using fallback", error);
    return null;
  }
};

export const getPublicCurrencies = async () => {
  try {
    const { data } = await apiClient.get("/public/currencies");
    return data.data;
  } catch {
    return [];
  }
};

