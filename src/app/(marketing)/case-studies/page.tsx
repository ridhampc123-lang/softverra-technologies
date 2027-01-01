import { CaseStudiesListClient } from "@/components/case-studies/case-studies-list-client";
import { mergeCaseStudies, staticCaseStudies } from "@/data/case-studies";
import { absoluteUrl } from "@/config/seo";
import { siteConfig } from "@/config/site";

async function fetchDbCaseStudies() {
  const backendBase =
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000/api/v1";

  if (!backendBase || backendBase.includes("localhost")) {
    return [];
  }

  const cleanBase = backendBase.endsWith("/api/v1")
    ? backendBase
    : `${backendBase.replace(/\/$/, "")}/api/v1`;

  try {
    const res = await fetch(`${cleanBase}/public/case-studies`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

export default async function CaseStudiesPage() {
  const dbCaseStudies = await fetchDbCaseStudies();
  const initialCaseStudies =
    dbCaseStudies.length > 0 ? mergeCaseStudies(dbCaseStudies) : staticCaseStudies;

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Case Studies & Engineering Outcomes | ${siteConfig.name}`,
    description:
      "Documented software engineering case studies, system architectures, and measurable business ROI delivered by Softverra Technologies.",
    url: absoluteUrl("/case-studies"),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: initialCaseStudies.map((cs, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/case-studies/${cs.slug}`),
        name: cs.title,
      })),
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
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <CaseStudiesListClient initialCaseStudies={initialCaseStudies} />
    </>
  );
}
