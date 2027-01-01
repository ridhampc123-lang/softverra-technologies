"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text";
import { PortfolioCard } from "./portfolio-card";
import { PortfolioDetailModal } from "./portfolio-detail-modal";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { usePublicPortfolioQuery } from "@/hooks/use-api-queries";
import {
  defaultPortfolioProjects,
  portfolioDeliveryStats,
  type PortfolioPreviewType,
  type PortfolioProject,
} from "@/data/portfolio";

const CATEGORY_COLORS = [
  "from-blue-600 via-indigo-700 to-slate-900",
  "from-emerald-600 via-teal-700 to-slate-900",
  "from-amber-600 via-orange-700 to-slate-900",
  "from-violet-600 via-purple-700 to-slate-900",
  "from-rose-600 via-pink-700 to-slate-900",
  "from-cyan-600 via-sky-700 to-slate-900",
];

function inferPreviewType(category: string): PortfolioPreviewType {
  const c = category.toLowerCase();
  if (c.includes("ai") || c.includes("ml") || c.includes("health")) return "ai";
  if (c.includes("logistic") || c.includes("mobile") || c.includes("fleet")) return "logistics";
  if (c.includes("cloud") || c.includes("devops") || c.includes("infra")) return "cloud";
  if (c.includes("commerce") || c.includes("retail")) return "commerce";
  if (c.includes("saas") || c.includes("edtech") || c.includes("lms")) return "saas";
  return "fintech";
}

interface DbPortfolioRecord {
  _id?: string;
  slug?: string;
  title: string;
  clientName?: string;
  category?: string;
  metric?: string;
  metricLabel?: string;
  summary?: string;
  challenge?: string;
  solution?: string;
  results?: string;
  techStack?: string[];
  coverImage?: string;
  liveUrl?: string;
  isFeatured?: boolean;
  createdAt?: string;
}

export function PortfolioSection({ headingAs = "h2" }: { headingAs?: "h1" | "h2" } = {}) {
  const HeadingTag = headingAs;
  const isFullPage = headingAs === "h1";
  const { data: dbProjects } = usePublicPortfolioQuery();

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const allProjects: PortfolioProject[] = useMemo(() => {
    if (Array.isArray(dbProjects) && dbProjects.length > 0) {
      return (dbProjects as DbPortfolioRecord[]).map((p, idx) => ({
        id: p._id || p.slug || `db-project-${idx}`,
        slug: p.slug || `project-${idx}`,
        title: p.title,
        clientName: p.clientName || "Enterprise Client",
        industry: p.category || "Enterprise",
        category: p.category || "Enterprise Solutions",
        year: p.createdAt ? new Date(p.createdAt).getFullYear().toString() : "2026",
        duration: "12 Weeks",
        metric: p.metric || "99.9%",
        metricLabel: p.metricLabel || "Production SLA",
        secondaryMetrics: [
          { label: "Architecture", value: "Cloud-Native" },
          { label: "Security", value: "SOC2 Ready" },
          { label: "Delivery", value: "On-Schedule" },
        ],
        summary: p.summary || `Custom enterprise engineering solution developed for ${p.clientName}.`,
        challenge: p.challenge || "Modernizing legacy workflows and scaling reliability under peak enterprise load.",
        solution: p.solution || "Architected a modular, high-throughput cloud platform with automated observability.",
        results: p.results || "Delivered measurable gains in system reliability, developer velocity, and operational efficiency.",
        architectureHighlights: [],
        deliverables: ["Production Web Platform", "API & Data Layer", "Automated CI/CD"],
        techStack:
          Array.isArray(p.techStack) && p.techStack.length > 0
            ? p.techStack
            : ["Next.js", "TypeScript", "Node.js", "PostgreSQL"],
        coverImage: p.coverImage || "",
        liveUrl: p.liveUrl || "",
        isFeatured: Boolean(p.isFeatured),
        previewType: inferPreviewType(p.category || ""),
        imageColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }));
    }
    return defaultPortfolioProjects;
  }, [dbProjects]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(allProjects.map((p) => p.category).filter(Boolean)));
    return ["All", ...unique];
  }, [allProjects]);

  const projectsToDisplay = useMemo(() => {
    let list = allProjects;

    if (isFullPage) {
      if (selectedCategory !== "All") {
        list = list.filter((p) => p.category === selectedCategory);
      }
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.clientName.toLowerCase().includes(q) ||
            p.summary.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.techStack.some((t) => t.toLowerCase().includes(q))
        );
      }
      return list;
    }

    const featured = list.filter((p) => p.isFeatured);
    return (featured.length >= 3 ? featured : list).slice(0, 3);
  }, [allProjects, isFullPage, selectedCategory, searchQuery]);

  return (
    <section
      className={`${
        isFullPage ? "pt-20 pb-16 sm:pt-28 sm:pb-20" : "py-8 sm:py-10 lg:py-12 border-y border-slate-200/80 dark:border-slate-800/80"
      } bg-slate-50/60 dark:bg-slate-950/60 relative overflow-hidden`}
    >
      <Container size="2xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-xs font-semibold uppercase tracking-wider border border-blue-200/60 dark:border-blue-800/80">
              <Sparkles className="w-3.5 h-3.5" />
              Featured Portfolio
            </div>
            <HeadingTag className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Featured Enterprise{" "}
              <AnimatedGradientText variant="multicolor">Solutions</AnimatedGradientText>
            </HeadingTag>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
              Explore production platforms, AI copilots, and cloud architectures we have engineered with measurable business impact.
            </p>
          </div>

          {!isFullPage && (
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 text-slate-900 dark:text-slate-100 font-bold text-sm shadow-sm hover:shadow transition-all group shrink-0"
            >
              <span>View All Portfolio Projects</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}
        </div>

        {/* Delivery Stats & Interactive Filter Bar on /portfolio page */}
        {isFullPage && (
          <div className="space-y-8 mb-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {portfolioDeliveryStats.map((stat) => (
                <div
                  key={stat.label}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm"
                >
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      selectedCategory === cat
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                        : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-400"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stack, client, or domain..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>
          </div>
        )}

        {/* Portfolio Cards Grid */}
        {projectsToDisplay.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {projectsToDisplay.map((project, idx) => (
              <PortfolioCard
                key={project.id}
                title={project.title}
                category={project.category}
                metric={project.metric}
                metricLabel={project.metricLabel}
                description={project.summary}
                tags={project.techStack}
                href={`/portfolio`}
                coverImage={project.coverImage}
                imageColor={project.imageColor}
                previewType={project.previewType}
                clientName={project.clientName}
                duration={project.duration}
                index={idx}
                onSelect={() => setActiveProject(project)}
              />
            ))}
          </div>
        ) : (
          <div className="w-full p-12 flex flex-col items-center justify-center bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl text-center">
            <p className="text-slate-600 dark:text-slate-300 font-semibold mb-2">
              No projects match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </Container>

      <PortfolioDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}
