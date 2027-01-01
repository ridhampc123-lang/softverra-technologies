import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Briefcase } from "lucide-react";
import { Container } from "@/components/ui/container";
import { CaseStudyDetailClient } from "@/components/case-studies/case-study-detail-client";
import {
  getStaticCaseStudyBySlug,
  mergeCaseStudies,
  staticCaseStudies,
  type CaseStudyRecord,
} from "@/data/case-studies";
import { buildPageMetadata, createNoIndexMetadata, absoluteUrl } from "@/config/seo";
import { siteConfig } from "@/config/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function fetchDbCaseStudyBySlug(slug: string): Promise<CaseStudyRecord | null> {
  const backendBase =
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000/api/v1";

  if (!backendBase || backendBase.includes("localhost")) {
    return null;
  }

  const cleanBase = backendBase.endsWith("/api/v1")
    ? backendBase
    : `${backendBase.replace(/\/$/, "")}/api/v1`;

  try {
    const res = await fetch(`${cleanBase}/public/case-studies/${encodeURIComponent(slug)}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  return staticCaseStudies.map((cs) => ({ slug: cs.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const staticItem = getStaticCaseStudyBySlug(slug);
  const dbItem = await fetchDbCaseStudyBySlug(slug);
  const resolved = dbItem
    ? staticItem
      ? { ...staticItem, ...dbItem }
      : dbItem
    : staticItem;

  if (!resolved) {
    return createNoIndexMetadata(
      "Case Study Not Found",
      "The requested engineering case study could not be found."
    );
  }

  const keywords = Array.from(
    new Set([
      ...(Array.isArray(resolved.keywords) ? resolved.keywords : []),
      ...(Array.isArray(resolved.technologies) ? resolved.technologies : []),
      resolved.industry,
      `${resolved.industry} case study`,
      siteConfig.name,
    ].filter(Boolean))
  );

  return buildPageMetadata({
    title: `${resolved.title} — ${resolved.client}`,
    description: resolved.summary || siteConfig.description,
    path: `/case-studies/${slug}`,
    keywords,
    type: "article",
    publishedTime: resolved.publishedAt,
    modifiedTime: resolved.updatedAt || resolved.publishedAt,
    authors: [siteConfig.name],
  });
}

export default async function CaseStudyDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const staticItem = getStaticCaseStudyBySlug(slug);
  const dbItem = await fetchDbCaseStudyBySlug(slug);
  const resolved = dbItem
    ? staticItem
      ? { ...staticItem, ...dbItem }
      : dbItem
    : staticItem;

  if (!resolved) {
    return (
      <main className="py-24 bg-background text-foreground min-h-screen flex items-center">
        <Container size="medium" className="text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
            <Briefcase className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Case Study Not Found
          </h1>
          <p className="text-slate-600 dark:text-slate-400 max-w-md mx-auto text-sm leading-relaxed">
            The requested case study could not be located. It may have been archived or moved.
          </p>
          <div>
            <Link
              href="/case-studies"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-md hover:bg-blue-700 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Case Studies</span>
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  const relatedCaseStudies = mergeCaseStudies([])
    .filter((cs) => cs.slug !== resolved.slug)
    .slice(0, 2);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: resolved.title,
    description: resolved.summary,
    datePublished: resolved.publishedAt || "2026-10-01",
    dateModified: resolved.updatedAt || resolved.publishedAt || "2026-12-15",
    about: {
      "@type": "Thing",
      name: resolved.industry,
    },
    author: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/logos/softverra-logo.png"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(`/case-studies/${slug}`),
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteConfig.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Case Studies",
        item: absoluteUrl("/case-studies"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: resolved.title,
        item: absoluteUrl(`/case-studies/${slug}`),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <CaseStudyDetailClient
        initialCaseStudy={resolved}
        relatedCaseStudies={relatedCaseStudies}
      />
    </>
  );
}
