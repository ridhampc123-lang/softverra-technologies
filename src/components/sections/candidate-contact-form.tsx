"use client";

import React, { useState } from "react";
import { Container } from "@/components/ui/container";
import { SectionTitle } from "@/components/common/section-title";
import { submitLeadInquiry } from "@/lib/api/public-api";
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  User,
  Phone,
  Briefcase,
  Globe,
  Sparkles,
} from "lucide-react";

export function CandidateContactForm() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    sourcePlatform: "LinkedIn",
    roleInterest: "Full-Stack Developer",
    experienceLevel: "Fresher / Student",
    linkedinUrl: "",
    portfolioUrl: "",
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
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        inquiryType: "candidate",
        serviceCategory: `Candidate (${formData.roleInterest})`,
        budgetRange: formData.experienceLevel,
        sourcePlatform: formData.sourcePlatform,
        roleInterest: formData.roleInterest,
        experienceLevel: formData.experienceLevel,
        linkedinUrl: formData.linkedinUrl,
        portfolioUrl: formData.portfolioUrl,
        message: formData.message,
      });
      setSuccess(true);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        sourcePlatform: "LinkedIn",
        roleInterest: "Full-Stack Developer",
        experienceLevel: "Fresher / Student",
        linkedinUrl: "",
        portfolioUrl: "",
        message: "",
      });
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || "Failed to submit your details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-slate-950 text-white relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-blue-600/15 blur-[120px] rounded-full pointer-events-none" />

      <Container size="2xl" className="relative z-10">
        <SectionTitle
          as="h1"
          eyebrow="Candidate Direct Contact"
          title="Connect Directly With Our Talent Team."
          description="Found us on LinkedIn or another platform? Share your profile and interest directly with our hiring team."
          titleClassName="text-white font-extrabold"
          descriptionClassName="text-slate-400"
        />

        <div className="mt-10 sm:mt-12 max-w-4xl mx-auto">
          {success && (
            <div className="mb-8 p-6 rounded-2xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 flex items-start gap-4 shadow-xl">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-lg text-white mb-1">
                  Details Submitted Successfully!
                </h4>
                <p className="text-sm text-emerald-300/90 leading-relaxed">
                  Thank you for connecting with Softverra Technologies. Our talent &amp; HR team
                  has received your profile and will reach out if there is a matching opportunity.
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
            className="bg-slate-900/80 border border-slate-800/90 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-400" /> Full Name{" "}
                  <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-400" /> Email Address{" "}
                  <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 outline-none text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-blue-400" /> Phone / WhatsApp{" "}
                  <span className="text-rose-400">*</span>
                </label>
                <input
                  type="tel"
                  required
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
                  <Briefcase className="w-3.5 h-3.5 text-blue-400" /> Role / Interest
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
                  LinkedIn Profile URL{" "}
                  <span className="text-slate-500 text-[10px] lowercase font-normal">(optional)</span>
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
                  Portfolio / GitHub URL{" "}
                  <span className="text-slate-500 text-[10px] lowercase font-normal">(optional)</span>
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

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Introduction &amp; Message{" "}
                <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={5}
                required
                placeholder="Tell us about your skills, projects, availability, or what opportunity you are looking for..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-950/80 text-white placeholder-slate-500 focus:border-blue-500 outline-none text-sm leading-relaxed"
              />
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-xl shadow-blue-600/20 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Candidate Contact</span>
                    <Send className="w-4 h-4" />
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
