"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, TrendingUp, Building2, Clock } from "lucide-react";
import type { PortfolioPreviewType } from "@/data/portfolio";
import { PortfolioPreviewMockup } from "./portfolio-preview-mockup";

export interface PortfolioCardProps {
  title: string;
  category: string;
  metric: string;
  metricLabel: string;
  description: string;
  tags: string[];
  href?: string;
  coverImage?: string;
  imageColor?: string;
  previewType?: PortfolioPreviewType;
  clientName?: string;
  duration?: string;
  index?: number;
  onSelect?: () => void;
}

export function PortfolioCard({
  title,
  category,
  metric,
  metricLabel,
  description,
  tags,
  href = "/portfolio",
  coverImage,
  imageColor = "from-blue-600 to-indigo-700",
  previewType = "fintech",
  clientName,
  duration,
  index = 0,
  onSelect,
}: PortfolioCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      onClick={onSelect}
      className={`group relative glass-card-surface border border-slate-200/90 dark:border-slate-800 hover:border-blue-400/70 dark:hover:border-blue-600 hover:-translate-y-1.5 rounded-3xl overflow-hidden shadow-[0_8px_28px_-10px_rgba(15,23,42,0.07)] hover:shadow-[0_24px_48px_-16px_rgba(37,99,235,0.22)] transition-[transform,border-color,box-shadow] duration-300 flex flex-col justify-between ${
        onSelect ? "cursor-pointer" : ""
      }`}
    >
      {/* Top Banner Visual Representation */}
      <div className={`h-52 sm:h-56 bg-gradient-to-tr ${imageColor} p-5 flex flex-col justify-between relative overflow-hidden`}>
        {coverImage ? (
          <img
            src={coverImage}
            alt={title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <PortfolioPreviewMockup type={previewType} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent pointer-events-none" />

        <div className="flex items-center justify-between relative z-10">
          <span className="px-3 py-1 rounded-full bg-slate-950/60 backdrop-blur-sm text-white text-xs font-semibold tracking-wide border border-white/25">
            {category}
          </span>
          <div className="w-8 h-8 rounded-full bg-slate-950/60 backdrop-blur-sm text-white flex items-center justify-center border border-white/20 group-hover:bg-white group-hover:text-blue-600 transition-colors">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* Metric Badge */}
        <div className="relative z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl px-3.5 py-2.5 max-w-fit shadow-lg border border-white/60 dark:border-slate-800">
          <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white font-sans flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>{metric}</span>
          </div>
          <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
            {metricLabel}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
        <div>
          {(clientName || duration) && (
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-medium mb-2.5">
              {clientName && (
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  {clientName}
                </span>
              )}
              {duration && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {duration}
                </span>
              )}
            </div>
          )}

          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
            {title}
          </h3>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-5 line-clamp-3">
            {description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {tags.slice(0, 5).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          {onSelect ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
            >
              <span>Explore Case Study</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          ) : (
            <Link
              href={href}
              className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
            >
              <span>View Project Details</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
