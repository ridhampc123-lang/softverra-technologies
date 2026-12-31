"use client";

import React, { useState } from "react";
import { Container } from "@/components/ui/container";
import { SectionTitle } from "@/components/common/section-title";
import { submitLeadInquiry } from "@/lib/api/public-api";
import { Send, CheckCircle2, AlertCircle, Loader2, Sparkles, Building2, Mail, User, Phone, IndianRupee, Calendar, Tag, Briefcase, Globe } from "lucide-react";

export function ContactSection({ headingAs = "h2" }: { headingAs?: "h1" | "h2" } = {}) {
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

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccess(false);

    try {
      await submitLeadInquiry({
        ...formData,
        inquiryType: inquiryMode,
        serviceCategory:
          inquiryMode === "candidate"
            ? `Candidate (${formData.roleInterest})`
            : formData.serviceCategory,
        budgetRange: inquiryMode === "candidate" ? formData.experienceLevel : formData.budgetRange,
      });
      setSuccess(true);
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
      setErrorMsg(err.response?.data?.message || "Failed to submit project inquiry. Please try again.");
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
          eyebrow="Contact & Project Inquiry"
          title="Let’s map the right engagement."
          description="Share your product goals and we’ll shape the delivery model around scope, team size, and timeline."
          titleClassName="text-white font-extrabold"
          descriptionClassName="text-slate-400"
        />

        <div className="mt-10 sm:mt-12 max-w-4xl mx-auto">
          {success && (
            <div className="mb-8 p-6 rounded-2xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 flex items-start gap-4 shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-lg text-white mb-1">Inquiry Received Successfully!</h4>
                <p className="text-sm text-emerald-300/90 leading-relaxed">
                  Thank you for sharing your scope. Our solution architect will analyze your requirements and get in touch with a customized delivery roadmap within 24 hours.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-8 p-4 rounded-2xl bg-rose-950/60 border border-rose-800/80 text-rose-300 flex items-center gap-3 shadow-md">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <p className="text-xs font-semibold">{errorMsg}</p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-slate-900/70 dark:bg-slate-900/90 border border-slate-800/90 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl space-y-6"
          >
            {/* Inquiry Type Switcher */}
            <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-slate-950/90 border border-slate-800">
              <button
                type="button"
                onClick={() => setInquiryMode("project")}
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
                onClick={() => setInquiryMode("candidate")}
                className={`flex-1 min-w-[180px] py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-all ${
                  inquiryMode === "candidate"
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>Candidate / Career Direct Contact</span>
              </button>
            </div>
            {/* Row 1: Full Name & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-400" /> Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alexander Vance"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-400" /> Business Email <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="alexander@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm transition-all"
                />
              </div>
            </div>

            {/* Row 2 & 3: Conditional Project vs Candidate Fields */}
            {inquiryMode === "project" ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-blue-400" /> Phone Number <span className="text-slate-500 text-[10px] lowercase font-normal">(optional)</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm transition-all"
                    />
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
                      <Phone className="w-3.5 h-3.5 text-blue-400" /> Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 outline-none text-sm"
                    />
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
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Portfolio / GitHub URL <span className="text-slate-500 text-[10px] lowercase font-normal">(optional)</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://github.com/yourname"
                      value={formData.portfolioUrl}
                      onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 outline-none text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Row 4: Message Overview */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Project Details & Goals <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={5}
                required
                placeholder="Describe your project goals, technical requirements, existing tech stack, and key metrics for success..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm transition-all leading-relaxed"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4 flex items-center justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-xl shadow-blue-600/20 hover:shadow-blue-600/30 transition-all duration-300 disabled:opacity-50 group shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Inquiry...</span>
                  </>
                ) : (
                  <>
                    <span>Send Project Inquiry</span>
                    <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </Container>
    </section>
  );
}