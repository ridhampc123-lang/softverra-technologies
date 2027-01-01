"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { SectionTitle } from "@/components/common/section-title";
import { submitLeadInquiry } from "@/lib/api/public-api";
import { usePublicSiteSettingsQuery } from "@/hooks/use-api-queries";
import { CelebrationModal } from "@/components/common/celebration-modal";
import {
  Send,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Sparkles,
  Building2,
  Mail,
  User,
  Phone,
  IndianRupee,
  Calendar,
  Tag,
  Briefcase,
  Globe,
  GraduationCap,
  Upload,
  FileText,
  X,
  MapPin,
  Clock,
} from "lucide-react";

type FieldErrors = Partial<
  Record<"fullName" | "email" | "phone" | "linkedinUrl" | "portfolioUrl" | "resume", string>
>;

export function ContactSection({ headingAs = "h2" }: { headingAs?: "h1" | "h2" } = {}) {
  const { data: siteSettings } = usePublicSiteSettingsQuery();
  const showPostSubmitOfferButton = Boolean(
    siteSettings?.showPostSubmitOfferButton ?? siteSettings?.showInternshipOfferButton
  );
  const [inquiryMode, setInquiryMode] = useState<"project" | "candidate">("project");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    serviceCategory: "AI Systems & Machine Learning",
    budgetRange: "₹25,000 - ₹50,000",
    timeline: "1 - 3 Months",
    sourcePlatform: "LinkedIn",
    linkedinUrl: "",
    portfolioUrl: "",
    roleInterest: "Full-Stack Developer",
    experienceLevel: "Fresher / Student",
    message: "",
  });

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const validateForm = (): boolean => {
    const errors: FieldErrors = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errors.fullName =
        "Full Name is required (at least 2 characters). Please enter your complete name, e.g. Aarav Sharma.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = "Email Address is required. Please enter an active email like name@gmail.com.";
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email =
        "Invalid email format — please include '@' and a valid domain (e.g. alexander@company.com).";
    }

    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (!formData.phone.trim()) {
      errors.phone =
        "Phone / WhatsApp number is mandatory so our team can reach you. Enter a 10-digit number (e.g. +91 98765 43210).";
    } else if (/[a-zA-Z]/.test(formData.phone)) {
      errors.phone =
        "Phone number cannot contain letters. Please enter digits only (e.g. +91 98765 43210).";
    } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      errors.phone = `You entered ${phoneDigits.length} digit(s). Please enter a valid 10 to 15 digit phone/WhatsApp number (e.g. +91 98765 43210).`;
    }

    if (formData.linkedinUrl.trim() && !/^https?:\/\/.+/i.test(formData.linkedinUrl.trim())) {
      errors.linkedinUrl =
        "LinkedIn URL must start with https:// or http:// (e.g. https://linkedin.com/in/yourname).";
    }

    if (formData.portfolioUrl.trim() && !/^https?:\/\/.+/i.test(formData.portfolioUrl.trim())) {
      errors.portfolioUrl =
        "Portfolio / GitHub URL must start with https:// or http:// (e.g. https://github.com/yourname).";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const lowerName = file.name.toLowerCase();
    const isValidExt = allowedExtensions.some((ext) => lowerName.endsWith(ext));

    if (!isValidExt) {
      setFieldErrors((prev) => ({
        ...prev,
        resume:
          "Unsupported file type — please upload a PDF, DOC, or DOCX resume file.",
      }));
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: `File "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Please upload a resume smaller than 5 MB.`,
      }));
      e.target.value = "";
      return;
    }

    setFieldErrors((prev) => ({ ...prev, resume: undefined }));
    setResumeFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccess(false);

    if (!validateForm()) {
      setErrorMsg(
        "Please fix the highlighted fields below before submitting — each warning shows what needs to be corrected."
      );
      return;
    }

    setLoading(true);
    try {
      await submitLeadInquiry({
        ...formData,
        inquiryType: inquiryMode,
        serviceCategory:
          inquiryMode === "candidate"
            ? `Internship / Career (${formData.roleInterest})`
            : formData.serviceCategory,
        budgetRange: inquiryMode === "candidate" ? formData.experienceLevel : formData.budgetRange,
        resumeFileName: resumeFile?.name || "",
        message: formData.message.trim(),
      });
      setSuccess(true);
      setFieldErrors({});
      setResumeFile(null);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        company: "",
        serviceCategory: "AI Systems & Machine Learning",
        budgetRange: "₹25,000 - ₹50,000",
        timeline: "1 - 3 Months",
        sourcePlatform: "LinkedIn",
        linkedinUrl: "",
        portfolioUrl: "",
        roleInterest: "Full-Stack Developer",
        experienceLevel: "Fresher / Student",
        message: "",
      });
    } catch (err: any) {
      console.error("Failed to submit inquiry", err);
      const serverMsg = err?.response?.data?.message;
      setErrorMsg(
        serverMsg
          ? `Submission failed: ${serverMsg}. Please check your details and try again.`
          : "Unable to connect to the server. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-slate-950 text-white relative overflow-hidden">
      {/* Dynamic Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-blue-600/10 dark:bg-blue-600/15 blur-[120px] rounded-full pointer-events-none" />

      <Container size="2xl" className="relative z-10">
        <SectionTitle
          as={headingAs}
          eyebrow={inquiryMode === "candidate" ? "Internship & Career Portal" : "Contact & Project Inquiry"}
          title={inquiryMode === "candidate" ? "Start your future with Softverra." : "Let’s map the right engagement."}
          description={
            inquiryMode === "candidate"
              ? "Build real-world production software, learn 1-on-1 from senior mentors, and earn verified industry experience."
              : "Share your product goals and we’ll shape the delivery model around scope, team size, and timeline."
          }
          titleClassName="text-white font-extrabold"
          descriptionClassName="text-slate-400"
        />

        <div className="mt-10 sm:mt-12 max-w-4xl mx-auto">
          {success && (
            <div className="mb-8 p-6 rounded-2xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 flex items-start gap-4 shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-lg text-white mb-1">
                  {inquiryMode === "candidate"
                    ? "Internship / Career Application Received!"
                    : "Inquiry Received Successfully!"}
                </h4>
                <p className="text-sm text-emerald-300/90 leading-relaxed">
                  {inquiryMode === "candidate"
                    ? "Thank you for applying! Our mentorship & hiring team will review your profile and reach out via WhatsApp/Email within 24 hours."
                    : "Thank you for sharing your scope. Our solution architect will analyze your requirements and get in touch with a customized delivery roadmap within 24 hours."}
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-8 p-4 rounded-2xl bg-amber-950/60 border border-amber-700/80 text-amber-200 flex items-start gap-3 shadow-md">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <p className="font-bold text-amber-300 mb-0.5">Action Required</p>
                <p>{errorMsg}</p>
              </div>
            </div>
          )}

          <form
            noValidate
            onSubmit={handleSubmit}
            className="bg-slate-900/70 dark:bg-slate-900/90 border border-slate-800/90 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl space-y-6"
          >
            {/* Inquiry Type Switcher */}
            <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-slate-950/90 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setInquiryMode("project");
                  setFieldErrors({});
                  setErrorMsg("");
                }}
                className={`flex-1 min-w-[180px] py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-all ${
                  inquiryMode === "project"
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Project / Business Inquiry</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInquiryMode("candidate");
                  setFieldErrors({});
                  setErrorMsg("");
                }}
                className={`flex-1 min-w-[180px] py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-all ${
                  inquiryMode === "candidate"
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Internship / Candidate Apply</span>
              </button>
            </div>

            {/* Inspiring Student / Internship Banner */}
            {inquiryMode === "candidate" && (
              <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-blue-950/70 via-indigo-950/60 to-violet-950/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Start Your Tech Career Today
                  </p>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    Work on live client &amp; SaaS products, get 1-on-1 code reviews from senior engineers, and earn an industry-recognized internship certificate.
                  </p>
                </div>
                <span className="shrink-0 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-[11px] font-bold text-white">
                  Online &amp; Offline Batches
                </span>
              </div>
            )}

            {/* Row 1: Full Name & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-400" /> Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder={inquiryMode === "candidate" ? "e.g. Aarav Sharma" : "e.g. Alexander Vance"}
                  value={formData.fullName}
                  onChange={(e) => {
                    setFormData({ ...formData, fullName: e.target.value });
                    if (fieldErrors.fullName) setFieldErrors({ ...fieldErrors, fullName: undefined });
                  }}
                  className={`w-full px-4 py-3 rounded-xl border bg-slate-950/80 text-white placeholder-slate-500 outline-none text-sm transition-all ${
                    fieldErrors.fullName ? "border-amber-500 focus:ring-1 focus:ring-amber-500" : "border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  }`}
                />
                {fieldErrors.fullName && (
                  <p className="mt-1.5 text-[11px] text-amber-300 flex items-start gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{fieldErrors.fullName}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-400" />{" "}
                  {inquiryMode === "candidate" ? "Email Address" : "Business Email"}{" "}
                  <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  placeholder={inquiryMode === "candidate" ? "aarav@gmail.com" : "alexander@company.com"}
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: undefined });
                  }}
                  className={`w-full px-4 py-3 rounded-xl border bg-slate-950/80 text-white placeholder-slate-500 outline-none text-sm transition-all ${
                    fieldErrors.email ? "border-amber-500 focus:ring-1 focus:ring-amber-500" : "border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  }`}
                />
                {fieldErrors.email && (
                  <p className="mt-1.5 text-[11px] text-amber-300 flex items-start gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{fieldErrors.email}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Row 2 & 3: Conditional Project vs Candidate Fields */}
            {inquiryMode === "project" ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-blue-400" /> Phone / WhatsApp Number <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: undefined });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border bg-slate-950/80 text-white placeholder-slate-500 outline-none text-sm transition-all ${
                        fieldErrors.phone ? "border-amber-500 focus:ring-1 focus:ring-amber-500" : "border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1.5 text-[11px] text-amber-300 flex items-start gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{fieldErrors.phone}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-blue-400" /> Company / Organization <span className="text-slate-500 text-[10px] lowercase font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Apex Technologies Inc."
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-blue-400" /> Service Category
                    </label>
                    <select
                      value={formData.serviceCategory}
                      onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white focus:border-blue-500 outline-none text-sm transition-all cursor-pointer"
                    >
                      <option value="AI Systems & Machine Learning">AI Systems & ML Pipelines</option>
                      <option value="Web & Mobile Engineering">Web & Mobile Engineering</option>
                      <option value="Cloud Infrastructure & DevOps">Cloud Infrastructure & DevOps</option>
                      <option value="Cybersecurity & Compliance">Cybersecurity & Zero-Trust</option>
                      <option value="Enterprise Software Architecture">Enterprise SaaS Architecture</option>
                      <option value="Technical Advisory & Audit">Technical Consulting</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <IndianRupee className="w-3.5 h-3.5 text-blue-400" /> Budget Range
                    </label>
                    <select
                      value={formData.budgetRange}
                      onChange={(e) => setFormData({ ...formData, budgetRange: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white focus:border-blue-500 outline-none text-sm transition-all cursor-pointer"
                    >
                      <option value="Under ₹10,000">&lt; ₹10,000</option>
                      <option value="₹10,000 - ₹25,000">₹10,000 - ₹25,000</option>
                      <option value="₹25,000 - ₹50,000">₹25,000 - ₹50,000</option>
                      <option value="₹50,000 - ₹100,000">₹50,000 - ₹100,000</option>
                      <option value="₹100,000+">₹100,000+</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-400" /> Target Launch Timeline
                    </label>
                    <select
                      value={formData.timeline}
                      onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white focus:border-blue-500 outline-none text-sm transition-all cursor-pointer"
                    >
                      <option value="Immediate (1-2 weeks)">Immediate (1-2 weeks)</option>
                      <option value="1 - 3 Months">1 - 3 Months</option>
                      <option value="3 - 6 Months">3 - 6 Months</option>
                      <option value="Flexible / Discovery">Flexible / Discovery Phase</option>
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-blue-400" /> Phone / WhatsApp <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: undefined });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border bg-slate-950/80 text-white placeholder-slate-500 outline-none text-sm ${
                        fieldErrors.phone ? "border-amber-500 focus:ring-1 focus:ring-amber-500" : "border-slate-800 focus:border-blue-500"
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1.5 text-[11px] text-amber-300 flex items-start gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{fieldErrors.phone}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-blue-400" /> Contacted From (Platform)
                    </label>
                    <select
                      value={formData.sourcePlatform}
                      onChange={(e) => setFormData({ ...formData, sourcePlatform: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white focus:border-blue-500 outline-none text-sm cursor-pointer"
                    >
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Job Portal (Naukri / Indeed)">Job Portal (Naukri / Indeed)</option>
                      <option value="Google Search">Google Search</option>
                      <option value="Referral">Referral</option>
                      <option value="Website">Direct Website</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-blue-400" /> Role / Area of Interest
                    </label>
                    <select
                      value={formData.roleInterest}
                      onChange={(e) => setFormData({ ...formData, roleInterest: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white focus:border-blue-500 outline-none text-sm cursor-pointer"
                    >
                      <option value="Full-Stack Developer">Full-Stack Developer</option>
                      <option value="Frontend / React / Next.js">Frontend / React / Next.js</option>
                      <option value="Backend / Node.js">Backend / Node.js</option>
                      <option value="AI / ML Engineer">AI / ML Engineer</option>
                      <option value="UI/UX Designer">UI/UX Designer</option>
                      <option value="Internship">Internship</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Experience Level
                    </label>
                    <select
                      value={formData.experienceLevel}
                      onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white focus:border-blue-500 outline-none text-sm cursor-pointer"
                    >
                      <option value="Fresher / Student">Fresher / Student</option>
                      <option value="0 - 1 Year">0 - 1 Year</option>
                      <option value="1 - 3 Years">1 - 3 Years</option>
                      <option value="3+ Years">3+ Years</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      LinkedIn Profile URL <span className="text-slate-500 text-[10px] lowercase font-normal">(optional)</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/yourname"
                      value={formData.linkedinUrl}
                      onChange={(e) => {
                        setFormData({ ...formData, linkedinUrl: e.target.value });
                        if (fieldErrors.linkedinUrl) setFieldErrors({ ...fieldErrors, linkedinUrl: undefined });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border bg-slate-950/80 text-white placeholder-slate-500 outline-none text-sm ${
                        fieldErrors.linkedinUrl ? "border-amber-500" : "border-slate-800 focus:border-blue-500"
                      }`}
                    />
                    {fieldErrors.linkedinUrl && (
                      <p className="mt-1.5 text-[11px] text-amber-300 flex items-start gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{fieldErrors.linkedinUrl}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Portfolio / GitHub URL <span className="text-slate-500 text-[10px] lowercase font-normal">(optional)</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://github.com/yourname"
                      value={formData.portfolioUrl}
                      onChange={(e) => {
                        setFormData({ ...formData, portfolioUrl: e.target.value });
                        if (fieldErrors.portfolioUrl) setFieldErrors({ ...fieldErrors, portfolioUrl: undefined });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border bg-slate-950/80 text-white placeholder-slate-500 outline-none text-sm ${
                        fieldErrors.portfolioUrl ? "border-amber-500" : "border-slate-800 focus:border-blue-500"
                      }`}
                    />
                    {fieldErrors.portfolioUrl && (
                      <p className="mt-1.5 text-[11px] text-amber-300 flex items-start gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{fieldErrors.portfolioUrl}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Optional Resume Upload */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-blue-400" /> Upload Resume / CV{" "}
                    <span className="text-slate-500 text-[10px] lowercase font-normal">(optional — PDF, DOC, DOCX, max 5 MB)</span>
                  </label>
                  {resumeFile ? (
                    <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-blue-500/40 bg-blue-950/30 text-xs">
                      <span className="inline-flex items-center gap-2 text-blue-200 font-semibold">
                        <FileText className="w-4 h-4 text-blue-400" />
                        {resumeFile.name} ({(resumeFile.size / 1024).toFixed(0)} KB)
                      </span>
                      <button
                        type="button"
                        onClick={() => setResumeFile(null)}
                        className="text-slate-400 hover:text-white p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-dashed border-slate-700 bg-slate-950/60 text-xs text-slate-300 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
                    />
                  )}
                  {fieldErrors.resume && (
                    <p className="mt-1.5 text-[11px] text-amber-300 flex items-start gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{fieldErrors.resume}</span>
                    </p>
                  )}
                </div>
              </>
            )}

            {/* Row 4: Message Overview (Optional) */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />{" "}
                {inquiryMode === "candidate" ? "Career Goals & Skills" : "Project Details & Goals"}{" "}
                <span className="text-slate-500 text-[10px] lowercase font-normal">(optional)</span>
              </label>
              <textarea
                rows={4}
                placeholder={
                  inquiryMode === "candidate"
                    ? "Tell us about your skills, college/degree, preferred internship duration, or goals (optional)..."
                    : "Describe your project goals, technical requirements, existing tech stack, and key metrics (optional)..."
                }
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm transition-all leading-relaxed"
              />
            </div>

            {/* Submit Button & Legal Consent */}
            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                By submitting, you agree to our{" "}
                <Link href="/privacy-policy" className="text-blue-400 hover:underline">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/terms" className="text-blue-400 hover:underline">
                  Terms &amp; Conditions
                </Link>
                .
              </p>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-xl shadow-blue-600/20 hover:shadow-blue-600/30 transition-all duration-300 disabled:opacity-50 group shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {inquiryMode === "candidate"
                        ? "Submit Internship Application"
                        : "Send Project Inquiry"}
                    </span>
                    <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Direct Contact & Registered Info Strip (Payment Gateway & Trust Compliance) */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Official Email</p>
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="text-slate-400 hover:text-blue-400 transition-colors break-all"
                >
                  {siteConfig.contactEmail}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Phone / WhatsApp</p>
                <a
                  href={`tel:${siteConfig.contactPhone.replace(/\s+/g, "")}`}
                  className="text-slate-400 hover:text-blue-400 transition-colors"
                >
                  {siteConfig.contactPhone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Operating Location</p>
                <p className="text-slate-400">
                  {siteConfig.name}, {siteConfig.address}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Support Hours</p>
                <p className="text-slate-400">Mon–Sat, 10 AM – 7 PM IST</p>
              </div>
            </div>
          </div>
        </div>
      </Container>

      <CelebrationModal
        open={success}
        onClose={() => setSuccess(false)}
        title={
          inquiryMode === "candidate"
            ? "Internship Application Received!"
            : "Inquiry Received Successfully!"
        }
        subtitle={
          inquiryMode === "candidate"
            ? "Thank you for applying to Softverra! Our mentorship & hiring team will review your profile and reach out within 24 hours."
            : "Thank you for sharing your scope. Our solution architect will get in touch with a customized roadmap within 24 hours."
        }
        ctaHref={inquiryMode === "candidate" && showPostSubmitOfferButton ? "/internship-apply" : undefined}
        ctaLabel={inquiryMode === "candidate" && showPostSubmitOfferButton ? "Get Instant Offer Letter" : undefined}
      />
    </section>
  );
}
