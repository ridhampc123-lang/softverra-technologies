"use client";

import React from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Share2,
  Building2,
  Users,
  Layers,
  Quote,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { usePublicCaseStudyQuery } from "@/hooks/use-api-queries";
import type { CaseStudyRecord } from "@/data/case-studies";
import { toast } from "sonner";

interface CaseStudyDetailClientProps {
  initialCaseStudy: CaseStudyRecord;
  relatedCaseStudies: CaseStudyRecord[];
}

export function CaseStudyDetailClient({
  initialCaseStudy,
  relatedCaseStudies,
}: CaseStudyDetailClientProps) {
  const { data: liveCaseStudy } = usePublicCaseStudyQuery(initialCaseStudy.slug);
  const caseStudy: CaseStudyRecord = liveCaseStudy
    ? { ...initialCaseStudy, ...liveCaseStudy }
    : initialCaseStudy;

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Case study link copied to clipboard!");
    }
  };

  const detailedMetrics = Array.isArray(caseStudy.detailedMetrics)
    ? caseStudy.detailedMetrics
    : [];
  const metrics = Array.isArray(caseStudy.metrics) ? caseStudy.metrics : [];
  const technologies = Array.isArray(caseStudy.technologies) ? caseStudy.technologies : [];
  const deliverables = Array.isArray(caseStudy.deliverables) ? caseStudy.deliverables : [];
  const architectureHighlights = Array.isArray(caseStudy.architectureHighlights)
    ? caseStudy.architectureHighlights
    : [];

  return (
    <main className="py-12 sm:py-16 lg:py-20 bg-background text-foreground min-h-screen relative overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-600/10 dark:bg-blue-600/15 blur-[160px] pointer-events-none" />

      <Container size="medium" className="relative z-10 space-y-12">
        {/* Breadcrumb Navigation & Share */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href="/case-studies"
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Case Studies
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[200px] sm:max-w-xs">
              {caseStudy.client}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/case-studies"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Studies</span>
            </Link>
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Case Study Header */}
        <header className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/60 text-xs font-bold uppercase tracking-wider">
              {caseStudy.industry}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200/60 dark:border-emerald-900/60">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Production Case Study
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {caseStudy.title}
          </h1>

          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg lg:text-xl leading-relaxed">
            {caseStudy.summary}
          </p>

          {/* Structured Project Metadata Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Building2 className="w-3.5 h-3.5 text-blue-500" />
                Client
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {caseStudy.client}
              </div>
              {caseStudy.clientMeta && (
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {caseStudy.clientMeta}
                </div>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Layers className="w-3.5 h-3.5 text-blue-500" />
                Industry
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {caseStudy.industry}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Production Deployment
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                Timeline
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {caseStudy.timeline || "8 Weeks"}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Kickoff to Go-Live
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Users className="w-3.5 h-3.5 text-blue-500" />
                Delivery Squad
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {caseStudy.teamSize || "Dedicated Pod"}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Agile Sprint Cadence
              </div>
            </div>
          </div>

          {caseStudy.liveUrl && (
            <div className="pt-1">
              <a
                href={caseStudy.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-xs font-bold transition-all border border-slate-200/60 dark:border-slate-700"
              >
                <span>Visit Live Implementation</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </header>

        {/* Cover Image if available */}
        {caseStudy.coverImage && (
          <div className="relative w-full h-[320px] sm:h-[460px] rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl">
            <img
              src={caseStudy.coverImage}
              alt={`${caseStudy.title} — ${caseStudy.client}`}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Key Metrics Grid */}
        {detailedMetrics.length > 0 ? (
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
              Verified Business &amp; Technical Benchmarks
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {detailedMetrics.map((m) => (
                <div
                  key={m.label}
                  className="p-6 rounded-3xl bg-gradient-to-br from-blue-50/80 via-white to-slate-50 dark:from-blue-950/30 dark:via-slate-900 dark:to-slate-950 border border-blue-100 dark:border-blue-900/50 shadow-sm text-center space-y-1.5"
                >
                  <div className="text-3xl sm:text-4xl font-black text-blue-600 dark:text-blue-400 tracking-tight">
                    {m.value}
                  </div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {m.label}
                  </div>
                  {m.context && (
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {m.context}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ) : metrics.length > 0 ? (
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
              Verified Business &amp; Technical Benchmarks
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {metrics.map((m) => (
                <div
                  key={m}
                  className="p-6 rounded-3xl bg-gradient-to-br from-blue-50/80 via-white to-slate-50 dark:from-blue-950/30 dark:via-slate-900 dark:to-slate-950 border border-blue-100 dark:border-blue-900/50 shadow-sm text-center space-y-1"
                >
                  <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400 tracking-tight">
                    {m}
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Documented Outcome
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Challenge & Solution Sections */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
          {caseStudy.challenge && (
            <div className="p-8 rounded-3xl bg-rose-50/40 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-bold uppercase tracking-wider">
                The Challenge
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Legacy Bottlenecks &amp; Operational Friction
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {caseStudy.challenge}
              </p>
            </div>
          )}

          {caseStudy.solution && (
            <div className="p-8 rounded-3xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider">
                Engineering Solution
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Modern Architecture &amp; Scalable Infrastructure
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {caseStudy.solution}
              </p>
            </div>
          )}
        </section>

        {/* Architecture & Key Engineering Decisions */}
        {architectureHighlights.length > 0 && (
          <section className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Technical Blueprint
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                Key Architecture &amp; Engineering Decisions
              </h2>
            </div>
            <ul className="space-y-3">
              {architectureHighlights.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-blue-200/60 dark:border-blue-900/60">
                    {idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Client Testimonial */}
        {caseStudy.testimonial && (
          <section className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white border border-slate-800 shadow-xl space-y-5">
            <Quote className="w-8 h-8 text-blue-400" />
            <blockquote className="text-lg sm:text-xl font-medium leading-relaxed text-slate-100">
              &ldquo;{caseStudy.testimonial.quote}&rdquo;
            </blockquote>
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-white">{caseStudy.testimonial.author}</div>
                <div className="text-xs text-slate-400">
                  {caseStudy.testimonial.role}, {caseStudy.testimonial.company}
                </div>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                Client Stakeholder
              </span>
            </div>
          </section>
        )}

        {/* Deliverables Section */}
        {deliverables.length > 0 && (
          <section className="p-8 rounded-3xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Core Project Deliverables
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {deliverables.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Technologies Stack */}
        {technologies.length > 0 && (
          <section className="space-y-4 pt-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
              Production Technology Stack Deployed
            </h2>
            <div className="flex flex-wrap gap-2">
              {technologies.map((tech) => (
                <div
                  key={tech}
                  className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 shadow-sm"
                >
                  {tech}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Case Studies (Internal Linking for SEO) */}
        {relatedCaseStudies.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-slate-200/70 dark:border-slate-800/70">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                More Engineering Case Studies
              </h2>
              <Link
                href="/case-studies"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {relatedCaseStudies.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/case-studies/${rel.slug}`}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/50 transition-all space-y-2.5 group"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-blue-600 dark:text-blue-400">
                      {rel.industry}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">{rel.client}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {rel.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Bottom CTA Block */}
        <div className="pt-4">
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900 text-white shadow-xl space-y-6 text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Architect Your Enterprise Success Story?
            </h2>
            <p className="text-blue-100 max-w-xl mx-auto text-sm sm:text-base">
              Schedule a technical strategy session with our systems architect to review scope,
              milestone timelines, and squad allocation.
            </p>
            <div className="pt-2">
              <Link
                href="/book-consultation"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-white text-slate-900 font-extrabold text-sm hover:bg-blue-50 transition-all shadow-md"
              >
                <span>Book a Strategy Session</span>
                <Sparkles className="w-4 h-4 text-blue-600" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
