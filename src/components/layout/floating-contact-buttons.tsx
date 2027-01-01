"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  PhoneIcon,
  MailIcon,
  MessageCircleIcon,
  GraduationCap,
  X,
  Send,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Sparkles,
  Upload,
  FileText,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { navigationConfig } from "@/config/navigation"
import { siteConfig } from "@/config/site"
import { usePublicSiteSettingsQuery } from "@/hooks/use-api-queries"
import { submitLeadInquiry } from "@/lib/api/public-api"
import { CelebrationModal } from "@/components/common/celebration-modal"
import { cn } from "@/lib/utils"

type ModalFieldErrors = Partial<Record<"fullName" | "email" | "phone" | "resume", string>>

function FloatingContactButtons() {
  const { data: siteSettings } = usePublicSiteSettingsQuery()
  const showDirectOfferPortalLink = Boolean(
    siteSettings?.showDirectOfferPortalLink ?? siteSettings?.showInternshipOfferButton
  )
  const showPostSubmitOfferButton = Boolean(
    siteSettings?.showPostSubmitOfferButton ?? siteSettings?.showInternshipOfferButton
  )
  const contactPhone = siteSettings?.contactPhone || navigationConfig.contact.phone
  const contactEmail = siteSettings?.contactEmail || navigationConfig.contact.email
  const whatsappMessage = siteSettings?.whatsappMessage || siteConfig.whatsappMessage

  const [openForm, setOpenForm] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    const params = new URLSearchParams(window.location.search)
    if (params.get("apply") === "internship" || window.location.hash === "#apply-internship") {
      setOpenForm(true)
    }
  }, [])

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [fieldErrors, setFieldErrors] = useState<ModalFieldErrors>({})
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    roleInterest: "Full-Stack Developer",
    experienceLevel: "Fresher / Student",
    linkedinUrl: "",
    portfolioUrl: "",
    message: "",
  })

  const phoneHref = useMemo(() => `tel:${contactPhone.replace(/[^\d+]/g, "")}`, [contactPhone])
  const waHref = useMemo(() => {
    const digits = contactPhone.replace(/[^\d]/g, "")
    const text = encodeURIComponent(whatsappMessage)
    return `https://wa.me/${digits}?text=${text}`
  }, [contactPhone, whatsappMessage])

  const validateModal = (): boolean => {
    const errors: ModalFieldErrors = {}
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errors.fullName = "Full Name is required (at least 2 characters, e.g. Aarav Sharma)."
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address with '@' (e.g. aarav@gmail.com)."
    }
    const digits = formData.phone.replace(/\D/g, "")
    if (!formData.phone.trim()) {
      errors.phone = "Phone / WhatsApp number is mandatory (10 digits, e.g. +91 98765 43210)."
    } else if (/[a-zA-Z]/.test(formData.phone)) {
      errors.phone = "Phone number cannot contain letters. Enter digits only."
    } else if (digits.length < 10 || digits.length > 15) {
      errors.phone = `Entered ${digits.length} digit(s). Please enter a valid 10 to 15 digit number.`
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const lower = file.name.toLowerCase()
    if (![".pdf", ".doc", ".docx"].some((ext) => lower.endsWith(ext))) {
      setFieldErrors((p) => ({ ...p, resume: "Unsupported format — upload PDF, DOC, or DOCX only." }))
      e.target.value = ""
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((p) => ({ ...p, resume: "File too large — please keep resume under 5 MB." }))
      e.target.value = ""
      return
    }
    setFieldErrors((p) => ({ ...p, resume: undefined }))
    setResumeFile(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccess(false)

    if (!validateModal()) {
      setErrorMsg("Please check the highlighted warnings below and fix the details.")
      return
    }

    setLoading(true)
    try {
      await submitLeadInquiry({
        ...formData,
        inquiryType: "candidate",
        serviceCategory: `Internship (${formData.roleInterest})`,
        budgetRange: formData.experienceLevel,
        timeline: "Immediate",
        sourcePlatform: "Website Floating Internship Tab",
        resumeFileName: resumeFile?.name || "",
        message: formData.message.trim(),
      })
      setSuccess(true)
      setOpenForm(false)
      setResumeFile(null)
      setFieldErrors({})
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        company: "",
        roleInterest: "Full-Stack Developer",
        experienceLevel: "Fresher / Student",
        linkedinUrl: "",
        portfolioUrl: "",
        message: "",
      })
    } catch (err: any) {
      const serverMsg = err?.response?.data?.message
      setErrorMsg(
        serverMsg
          ? `Submission issue: ${serverMsg}. Please correct it and try again.`
          : "Unable to reach server. Please check your connection and try again."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Fixed Right Edge-to-Edge Vertical "Apply for Internship" Button */}
      <button
        type="button"
        onClick={() => {
          setSuccess(false)
          setErrorMsg("")
          setFieldErrors({})
          setOpenForm(true)
        }}
        aria-label="Apply for Internship"
        className="fixed right-0 top-1/2 -translate-y-1/2 z-[65] flex flex-col items-center justify-center gap-1 sm:gap-1.5 py-2 px-1.5 sm:py-3 sm:px-2 rounded-l-lg sm:rounded-l-xl bg-gradient-to-b from-blue-600 via-indigo-600 to-violet-600 text-white shadow-[0_6px_20px_rgba(37,99,235,0.4)] hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500 hover:pr-2 sm:hover:pr-2.5 transition-all duration-200 border-y border-l border-white/25 cursor-pointer group"
        style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
      >
        <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-85" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-amber-400" />
        </span>
        <span className="text-[9px] sm:text-[10px] font-bold sm:font-extrabold uppercase tracking-wider sm:tracking-widest rotate-180 select-none flex items-center gap-1">
          <span className="sm:hidden">Internship</span>
          <span className="hidden sm:inline">Apply for Internship</span>
        </span>
        <GraduationCap className="w-3 h-3 sm:w-3.5 sm:h-3.5 rotate-90 shrink-0 text-amber-300" aria-hidden="true" />
      </button>

      {/* Existing 3 Floating Contact Icons */}
      <div className="fixed right-4 bottom-20 z-[64] hidden flex-col gap-2 lg:flex">
        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.24 }}>
          <Link href={waHref} target="_blank" rel="noreferrer" aria-label="Open WhatsApp chat" className={cn(buttonVariants({ variant: "secondary", size: "icon" }), "shadow-floating")}>
            <MessageCircleIcon className="size-4" aria-hidden="true" />
          </Link>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <a href={phoneHref} aria-label="Call Softverra Technologies" className={cn(buttonVariants({ variant: "outline", size: "icon" }), "shadow-soft")}>
            <PhoneIcon className="size-4" aria-hidden="true" />
          </a>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.36 }}>
          <a href={`mailto:${contactEmail}`} aria-label="Email Softverra Technologies" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "bg-card dark:bg-slate-900 border border-border shadow-soft")}>
            <MailIcon className="size-4" aria-hidden="true" />
          </a>
        </motion.div>
      </div>

      {/* Internship / Contact Application Modal */}
      <AnimatePresence>
        {openForm && (
          <div className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950 text-white p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    Start Your Future with Softverra
                  </span>
                  <h2 className="text-xl font-bold mt-1.5">Apply for Internship</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Hands-on live projects, 1-on-1 mentorship, and verified certification.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenForm(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {success ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <h3 className="text-base font-bold text-emerald-300">
                    Application Submitted Successfully!
                  </h3>
                  <p className="text-xs text-slate-300">
                    Thank you for applying. Our mentorship team will contact you via WhatsApp/Email shortly.
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    {showPostSubmitOfferButton && (
                      <Link
                        href="/internship-apply"
                        onClick={() => setOpenForm(false)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                      >
                        Get Instant Offer Letter <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpenForm(false)}
                      className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="space-y-3.5">
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Full Name *
                      </label>
                      <input
                        value={formData.fullName}
                        onChange={(e) => {
                          setFormData({ ...formData, fullName: e.target.value })
                          if (fieldErrors.fullName) setFieldErrors({ ...fieldErrors, fullName: undefined })
                        }}
                        placeholder="e.g. Aarav Sharma"
                        className={`w-full px-3 py-2 rounded-xl border bg-slate-900 text-sm text-white focus:outline-none ${
                          fieldErrors.fullName ? "border-amber-500" : "border-slate-800 focus:ring-2 focus:ring-blue-500"
                        }`}
                      />
                      {fieldErrors.fullName && (
                        <p className="mt-1 text-[11px] text-amber-300">{fieldErrors.fullName}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value })
                          if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: undefined })
                        }}
                        placeholder="you@gmail.com"
                        className={`w-full px-3 py-2 rounded-xl border bg-slate-900 text-sm text-white focus:outline-none ${
                          fieldErrors.email ? "border-amber-500" : "border-slate-800 focus:ring-2 focus:ring-blue-500"
                        }`}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-[11px] text-amber-300">{fieldErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Phone / WhatsApp *
                      </label>
                      <input
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value })
                          if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: undefined })
                        }}
                        placeholder="+91 98765 43210"
                        className={`w-full px-3 py-2 rounded-xl border bg-slate-900 text-sm text-white focus:outline-none ${
                          fieldErrors.phone ? "border-amber-500" : "border-slate-800 focus:ring-2 focus:ring-blue-500"
                        }`}
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-[11px] text-amber-300">{fieldErrors.phone}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        College / University
                      </label>
                      <input
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="Your college name"
                        className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Domain / Role Interest
                      </label>
                      <select
                        value={formData.roleInterest}
                        onChange={(e) => setFormData({ ...formData, roleInterest: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Full-Stack Developer">Full-Stack Developer</option>
                        <option value="Frontend / React / Next.js">Frontend / React / Next.js</option>
                        <option value="Backend / Node.js">Backend / Node.js</option>
                        <option value="AI / Machine Learning">AI / Machine Learning</option>
                        <option value="UI/UX Design">UI/UX Design</option>
                        <option value="Digital Marketing">Digital Marketing</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Current Status
                      </label>
                      <select
                        value={formData.experienceLevel}
                        onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Fresher / Student">Fresher / Student</option>
                        <option value="Final Year Student">Final Year Student</option>
                        <option value="Recent Graduate">Recent Graduate</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5 text-blue-400" /> Resume / CV{" "}
                      <span className="text-slate-500 font-normal">(optional — PDF/DOC/DOCX, max 5 MB)</span>
                    </label>
                    {resumeFile ? (
                      <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-blue-500/40 bg-blue-950/30 text-xs">
                        <span className="inline-flex items-center gap-2 text-blue-200">
                          <FileText className="w-3.5 h-3.5" />
                          {resumeFile.name}
                        </span>
                        <button type="button" onClick={() => setResumeFile(null)} className="text-slate-400 hover:text-white">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleResumeChange}
                        className="w-full px-3 py-2 rounded-xl border border-dashed border-slate-700 bg-slate-900 text-xs text-slate-300 file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white"
                      />
                    )}
                    {fieldErrors.resume && (
                      <p className="mt-1 text-[11px] text-amber-300">{fieldErrors.resume}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Career Goals &amp; Skills <span className="text-slate-500 font-normal">(optional)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us about your skills or preferred duration (optional)..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className={cn("flex flex-wrap items-center gap-3 pt-2", showDirectOfferPortalLink ? "justify-between" : "justify-end")}>
                    {showDirectOfferPortalLink && (
                      <Link
                        href="/internship-apply"
                        onClick={() => setOpenForm(false)}
                        className="text-xs text-blue-400 hover:underline inline-flex items-center gap-1"
                      >
                        Direct Offer Letter Portal <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setOpenForm(false)}
                        className="px-4 py-2 rounded-xl border border-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-900"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
                      >
                        {loading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Submit Application
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <CelebrationModal
        open={success}
        onClose={() => setSuccess(false)}
        title="Application Submitted Successfully!"
        subtitle="Thank you for applying to Softverra! Our mentorship & hiring team will reach out to you via WhatsApp & Email within 24 hours."
        ctaHref={showPostSubmitOfferButton ? "/internship-apply" : undefined}
        ctaLabel={showPostSubmitOfferButton ? "Get Instant Offer Letter" : undefined}
      />
    </>
  )
}

export { FloatingContactButtons }
