"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Container } from "@/components/ui/container";
import { CTA } from "@/components/sections";
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text";
import {
  Briefcase,
  ArrowRight,
  Search,
  ExternalLink,
  Clock,
  Users,
  Quote,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { usePublicCaseStudiesQuery } from "@/hooks/use-api-queries";
import { mergeCaseStudies, type CaseStudyRecord } from "@/data/case-studies";

interface CaseStudiesListClientProps {
  initialCaseStudies: CaseStudyRecord[];
}

export function CaseStudiesListClient({ initialCaseStudies }: CaseStudiesListClientProps) {
  const { data: dbCaseStudies } = usePublicCaseStudiesQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState<string>("All");

  const caseStudies = useMemo(() => {
    if (Array.isArray(dbCaseStudies) && dbCaseStudies.length > 0) {
      return mergeCaseStudies(dbCaseStudies);
    }
    return initialCaseStudies;
  }, [dbCaseStudies, initialCaseStudies]);

  const industries = useMemo(() => {
    const list = new Set<string>();
    caseStudies.forEach((cs) => {
      if (cs.industry) list.add(cs.industry);
    });
    return ["All", ...Array.from(list)];
  }, [caseStudies]);

  const filteredCaseStudies = useMemo(() => {
    return caseStudies.filter((cs) => {
      const matchesIndustry =
        selectedIndustry === "All" ||
        cs.industry?.toLowerCase() === selectedIndustry.toLowerCase();

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        cs.title?.toLowerCase().includes(q) ||
        cs.client?.toLowerCase().includes(q) ||
        cs.clientMeta?.toLowerCase().includes(q) ||
        cs.summary?.toLowerCase().includes(q) ||
        cs.industry?.toLowerCase().includes(q) ||
        (Array.isArray(cs.technologies) &&
          cs.technologies.some((t) => t.toLowerCase().includes(q)));

      return matchesIndustry && matchesSearch;
    });
  }, [caseStudies, selectedIndustry, searchQuery]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative pt-16 pb-12 sm:pt-24 sm:pb-16 overflow-hidden border-b border-slate-200/60 dark:border-slate-800/60 bg-gradient-to-b from-slate-50/80 via-background to-background dark:from-slate-950/60">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(59,130,246,0.12),transparent)]" />
        <Container size="2xl" className="relative z-10 text-center max-w-4xl mx-auto space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">Case Studies</span>
          </nav>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-xs font-semibold uppercase tracking-wider border border-blue-200/60 dark:border-blue-800/80">
            <Briefcase className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Client Transformations &amp; Proven Impact
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Engineering Outcomes,{" "}
            <AnimatedGradientText variant="multicolor">Not Just Lines of Code.</AnimatedGradientText>
          </h1>

          <p className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-3xl mx-auto">
            Explore documented architectures, legacy modernizations, and measurable business ROI
            delivered across FinTech, Healthcare, E-Commerce, and Logistics.
          </p>

          {/* Trust & Impact Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-3xl mx-auto">
            {[
              { value: `${caseStudies.length}+`, label: "Architecture Studies" },
              { value: "99.9%", label: "Avg Production Uptime" },
              { value: "8–12 Wks", label: "Typical MVP-to-Prod" },
              { value: "100%", label: "Measurable KPI Focus" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="px-4 py-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800/80 shadow-xs"
              >
                <div className="text-lg sm:text-xl font-black text-blue-600 dark:text-blue-400">
                  {stat.value}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Search Bar */}
          <div className="pt-3 max-w-xl mx-auto">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search case studies"
                placeholder="Search by client, technology (e.g. PostgreSQL, Next.js), or domain..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          {/* Industry Filter Pills */}
          {industries.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {industries.map((ind) => (
                <button
                  key={ind}
                  onClick={() => setSelectedIndustry(ind)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedIndustry === ind
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                      : "bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-400"
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Main Content Grid */}
      <section className="py-12 sm:py-16">
        <Container size="2xl">
          {filteredCaseStudies.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
              {filteredCaseStudies.map((cs, idx) => {
                const detailHref = `/case-studies/${cs.slug || cs._id}`;
                const detailedMetrics = Array.isArray(cs.detailedMetrics) ? cs.detailedMetrics : [];
                const metrics = Array.isArray(cs.metrics) ? cs.metrics : [];
                const technologies = Array.isArray(cs.technologies) ? cs.technologies : [];

                return (
                  <motion.article
                    key={cs._id || cs.slug || idx}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                    className="flex flex-col justify-between p-7 sm:p-9 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-card hover:border-blue-500/50 hover:shadow-floating transition-all duration-300 group"
                  >
                    <div className="space-y-5">
                      {/* Top Header: Industry, Client, Timeline */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/60">
                            {cs.industry}
                          </span>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {cs.client}
                          </span>
                          {cs.clientMeta && (
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                              · {cs.clientMeta}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          {cs.timeline && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              {cs.timeline}
                            </span>
                          )}
                          {cs.teamSize && (
                            <span className="hidden xl:inline-flex items-center gap-1">
                              <Users className="w-3.5 h-3.5 text-slate-400" />
                              {cs.teamSize.split("·")[0].trim()}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Title & Summary */}
                      <div className="space-y-2.5">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          <Link href={detailHref}>{cs.title}</Link>
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {cs.summary}
                        </p>
                      </div>

                      {/* ROI Metrics Grid */}
                      {detailedMetrics.length > 0 ? (
                        <div className="grid grid-cols-3 gap-2.5 pt-1">
                          {detailedMetrics.slice(0, 3).map((m) => (
                            <div
                              key={m.label}
                              className="p-3 rounded-2xl bg-gradient-to-br from-blue-50/80 to-indigo-50/40 dark:from-blue-950/40 dark:to-indigo-950/20 border border-blue-100 dark:border-blue-900/60 text-center"
                            >
                              <div className="text-base sm:text-lg font-black text-blue-600 dark:text-blue-400 tracking-tight leading-tight">
                                {m.value}
                              </div>
                              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                                {m.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : metrics.length > 0 ? (
                        <div className="grid grid-cols-3 gap-2.5 pt-1">
                          {metrics.slice(0, 3).map((metric) => (
                            <div
                              key={metric}
                              className="p-3 rounded-2xl bg-gradient-to-br from-blue-50/80 to-indigo-50/40 dark:from-blue-950/40 dark:to-indigo-950/20 border border-blue-100 dark:border-blue-900/60 text-center"
                            >
                              <div className="text-sm sm:text-base font-black text-blue-600 dark:text-blue-400 tracking-tight leading-tight">
                                {metric}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {/* Challenge (Before) vs Solution (After) */}
                      {(cs.challenge || cs.solution) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                          {cs.challenge && (
                            <div className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/40 space-y-1">
                              <span className="font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider text-[10px]">
                                Before / Challenge
                              </span>
                              <p className="text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3">
                                {cs.challenge}
                              </p>
                            </div>
                          )}

                          {cs.solution && (
                            <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-900/40 space-y-1">
                              <span className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider text-[10px]">
                                After / Solution
                              </span>
                              <p className="text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3">
                                {cs.solution}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Client Quote Preview */}
                      {cs.testimonial && (
                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 flex items-start gap-2.5">
                          <Quote className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            <p className="italic line-clamp-2">&ldquo;{cs.testimonial.quote}&rdquo;</p>
                            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">
                              — {cs.testimonial.author}, {cs.testimonial.role}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Tech Stack Pills */}
                      {technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {technologies.map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bottom Footer Actions */}
                    <div className="pt-5 mt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <Link
                        href={detailHref}
                        className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-400 hover:gap-3 transition-all"
                      >
                        <span>Read Full Architecture Study</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>

                      {cs.liveUrl ? (
                        <a
                          href={cs.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                        >
                          <span>Live Site</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Verified Delivery
                        </span>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 px-6 max-w-lg mx-auto bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-3xl space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
                <Briefcase className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                No Matching Case Studies
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                No case studies matched &ldquo;{searchQuery}&rdquo;. Try clearing your search or switching industry filters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedIndustry("All");
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          )}
        </Container>
      </section>

      <CTA />
    </div>
  );
}
