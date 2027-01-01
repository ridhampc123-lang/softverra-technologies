export interface CaseStudyMetricItem {
  value: string;
  label: string;
  context?: string;
}

export interface CaseStudyTestimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
}

export interface CaseStudyRecord {
  _id?: string;
  slug: string;
  title: string;
  client: string;
  clientMeta?: string;
  industry: string;
  summary: string;
  challenge: string;
  solution: string;
  architectureHighlights?: string[];
  metrics: string[];
  detailedMetrics?: CaseStudyMetricItem[];
  technologies: string[];
  deliverables: string[];
  timeline: string;
  teamSize?: string;
  coverImage?: string;
  liveUrl?: string;
  testimonial?: CaseStudyTestimonial;
  keywords?: string[];
  publishedAt?: string;
  updatedAt?: string;
  isFeatured?: boolean;
  status?: "published" | "draft";
  order?: number;
}

export const staticCaseStudies: CaseStudyRecord[] = [
  {
    slug: "fintech-automated-reconciliation-ledger-engine",
    title: "Real-Time Payment Reconciliation & Multi-Bank Ledger Engine for a B2B FinTech",
    client: "PaySettle Financial",
    clientMeta: "Series A B2B FinTech · Mumbai & Bengaluru",
    industry: "FinTech",
    summary:
      "Replaced manual end-of-day CSV reconciliation across 14 banking partners with an event-driven settlement engine processing 1.8M+ daily transactions with sub-second discrepancy detection.",
    challenge:
      "PaySettle's operations team spent over 6 hours daily reconciling NEFT, IMPS, UPI, and Razorpay/Cashfree settlement files in Excel. Delayed exception handling caused T+2 merchant payout bottlenecks and 0.4% unattributed ledger drift during peak sale days.",
    solution:
      "We architected a high-throughput, idempotent reconciliation pipeline using Node.js workers, PostgreSQL serializable ledger tables, and Redis Streams. Automated webhook ingestion, fuzzy UTR matching, and an audit-ready exception dashboard cut manual ops by 84%.",
    architectureHighlights: [
      "Idempotent double-entry ledger schema in PostgreSQL with row-level locking and immutable audit trails",
      "Distributed ingestion workers handling 12,000+ webhook events/minute via Redis Streams & BullMQ",
      "Automated UTR & settlement-batch matching engine with deterministic + fuzzy tolerance rules",
      "Role-based finance ops console with one-click dispute export and RBI-compliant audit logs",
    ],
    metrics: [
      "84% Less Manual Ops",
      "99.98% Ledger Accuracy",
      "3.6x Faster Payouts",
    ],
    detailedMetrics: [
      { value: "84%", label: "Ops Time Saved", context: "Down from 6 hrs/day to 55 mins" },
      { value: "99.98%", label: "Auto-Match Rate", context: "Across 1.8M+ daily transactions" },
      { value: "3.6x", label: "Payout Speed", context: "T+2 reduced to same-day T+0" },
    ],
    technologies: ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Redis", "Docker", "AWS"],
    deliverables: [
      "Double-Entry Settlement Ledger & API",
      "Multi-Bank Statement Parser (14 Banks)",
      "Finance Ops Exception & Audit Dashboard",
      "Automated Webhook Ingestion Pipeline",
      "Load Testing & SOC2-Ready Logging",
    ],
    timeline: "10 Weeks",
    teamSize: "4 Senior Engineers · 1 Solutions Architect",
    testimonial: {
      quote:
        "Before Softverra stepped in, month-end closing was a three-day fire drill. Today our finance team opens the dashboard at 9 AM and 99.98% of settlements are already matched with full audit traceability.",
      author: "Rohan Deshmukh",
      role: "VP of Engineering",
      company: "PaySettle Financial",
    },
    keywords: [
      "fintech reconciliation software",
      "payment ledger architecture",
      "b2b fintech engineering case study",
      "high throughput nodejs postgresql",
    ],
    publishedAt: "2026-10-14",
    updatedAt: "2026-12-15",
    isFeatured: true,
    status: "published",
    order: 1,
  },
  {
    slug: "ai-clinical-triage-and-emr-workflow-platform",
    title: "AI-Assisted Clinical Intake & Multi-Clinic EMR Platform for Diagnostic Chains",
    client: "MedAxis Diagnostics",
    clientMeta: "42+ Diagnostic Centers · Gujarat & Maharashtra",
    industry: "Healthcare",
    summary:
      "Built a HIPAA-aligned multi-branch EMR and AI-assisted report summarization portal that reduced patient registration wait times by 52% and automated pathology report delivery.",
    challenge:
      "MedAxis operated disconnected desktop software across 42 labs. Doctors lacked consolidated patient history, front-desk staff re-entered prescription details manually, and patients waited 24+ hours for PDF lab reports via email.",
    solution:
      "Softverra engineered a unified cloud EMR built on Next.js, NestJS, and MongoDB with OCR prescription extraction and structured LLM clinical summaries. Automated WhatsApp/SMS report dispatch and HL7/FHIR-ready lab integrations unified all 42 branches.",
    architectureHighlights: [
      "Multi-tenant clinic isolation with strict RBAC for phlebotomists, pathologists, and branch admins",
      "OCR + LLM pipeline extracting test codes from handwritten prescriptions with human-in-the-loop review",
      "Real-time sample tracking from collection to NABL-certified digital signature",
      "Automated encrypted PDF report delivery via WhatsApp Business API & patient portal",
    ],
    metrics: [
      "52% Faster Check-In",
      "42 Labs Unified",
      "4.2 Hr Report Turnaround",
    ],
    detailedMetrics: [
      { value: "52%", label: "Check-In Time Cut", context: "Average desk wait dropped to 3.5 mins" },
      { value: "42", label: "Branches Synced", context: "Real-time cloud inventory & EMR" },
      { value: "4.2 hrs", label: "Report Delivery", context: "Down from 24+ hours manual dispatch" },
    ],
    technologies: ["Next.js", "TypeScript", "Node.js", "MongoDB", "OpenAI API", "AWS S3", "Tailwind CSS"],
    deliverables: [
      "Multi-Branch Cloud EMR Web App",
      "AI Prescription OCR & Summary Assistant",
      "Pathology Lab Approval & E-Sign Workflow",
      "WhatsApp & Patient Portal Report Delivery",
      "Legacy Data Migration (1.2M+ Patient Records)",
    ],
    timeline: "12 Weeks",
    teamSize: "5 Engineers · 1 Healthcare Product Lead",
    testimonial: {
      quote:
        "Migrating 42 active labs without a single day of downtime seemed impossible. Softverra's phased rollout and OCR intake cut our front-desk queues in half within the first month.",
      author: "Dr. Meera Patel",
      role: "Director of Clinical Operations",
      company: "MedAxis Diagnostics",
    },
    keywords: [
      "healthcare software case study",
      "multi-clinic EMR platform",
      "AI OCR prescription extraction",
      "diagnostic lab software India",
    ],
    publishedAt: "2026-09-20",
    updatedAt: "2026-12-10",
    isFeatured: true,
    status: "published",
    order: 2,
  },
  {
    slug: "d2c-headless-commerce-erp-inventory-sync",
    title: "Headless D2C Storefront & Real-Time Warehouse ERP Sync Scaling to 50K+ Daily Orders",
    client: "VerveHome Living",
    clientMeta: "Omnichannel D2C Brand · Pan-India",
    industry: "E-Commerce",
    summary:
      "Re-platformed a sluggish monolithic storefront onto Next.js App Router with edge caching and bidirectional ERP inventory sync, lifting mobile conversion by 38% during festive sales.",
    challenge:
      "VerveHome's legacy theme-based store suffered 4.8s mobile LCP load times, frequent overselling during flash sales due to delayed warehouse sync, and checkout drop-offs on Tier-2/3 mobile networks.",
    solution:
      "We engineered a custom headless commerce architecture with Next.js SSR/ISR, Razorpay/UPI Express checkout, and an event-driven inventory reservation service synced with Unicommerce & SAP B1.",
    architectureHighlights: [
      "Sub-second storefront rendering with Next.js ISR and edge-cached product catalog",
      "Atomic Redis inventory locks during checkout to eliminate overselling on flash-sale SKUs",
      "One-tap UPI & COD verification flow tailored for Indian mobile shoppers",
      "Bidirectional webhook bridge syncing stock, RTOs, and GST invoices with SAP B1",
    ],
    metrics: [
      "+38% Mobile Conversion",
      "0.9s Page Load (LCP)",
      "0% Oversell Rate",
    ],
    detailedMetrics: [
      { value: "+38%", label: "Mobile Conversion", context: "Verified across 90-day festive cohort" },
      { value: "0.9s", label: "Mobile LCP", context: "Improved from 4.8s on 4G networks" },
      { value: "0%", label: "Flash-Sale Oversell", context: "Atomic Redis stock reservation" },
    ],
    technologies: ["Next.js", "React", "TypeScript", "Node.js", "Redis", "PostgreSQL", "Cloudflare"],
    deliverables: [
      "Headless Next.js Storefront & Design System",
      "UPI-First Express Checkout & RTO Shield",
      "Real-Time ERP & Warehouse Sync Microservice",
      "Core Web Vitals & SEO Schema Overhaul",
    ],
    timeline: "8 Weeks",
    teamSize: "3 Full-Stack Engineers · 1 UI/UX Specialist",
    testimonial: {
      quote:
        "During our Diwali sale we hit 4x normal traffic with zero downtime and zero oversold orders. Our organic search traffic also climbed 46% after the Core Web Vitals overhaul.",
      author: "Kabir Malhotra",
      role: "Co-Founder & Head of Growth",
      company: "VerveHome Living",
    },
    keywords: [
      "headless ecommerce case study",
      "nextjs storefront performance",
      "d2c erp inventory sync",
      "core web vitals optimization",
    ],
    publishedAt: "2026-08-18",
    updatedAt: "2026-12-05",
    isFeatured: true,
    status: "published",
    order: 3,
  },
  {
    slug: "logistics-fleet-dispatch-route-optimization-saas",
    title: "Multi-Tenant Fleet Dispatch & Live Route Optimization SaaS for Cold-Chain Logistics",
    client: "ColdTrack Freight",
    clientMeta: "Enterprise Logistics · West & South India",
    industry: "Logistics",
    summary:
      "Built a real-time GPS & IoT temperature telemetry platform with automated route batching that cut empty-mile fuel waste by 23% across 650+ refrigerated vehicles.",
    challenge:
      "Dispatchers coordinated 650+ reefer trucks over phone calls and spreadsheets. Temperature excursions went unnoticed until delivery, causing spoiled pharma/dairy cargo and costly SLA penalties.",
    solution:
      "We delivered a WebSocket-powered fleet command center ingesting IoT sensor streams every 10 seconds, paired with automated geofence alerts, digital e-POD mobile web views, and route clustering.",
    architectureHighlights: [
      "High-frequency telemetry ingestion via Socket.IO & Timescale/PostgreSQL time-series partitioning",
      "Automated SMS/push breach alerts when cabin temperature drifts outside ±2°C threshold",
      "Driver-friendly mobile PWA for digital proof-of-delivery (e-POD) with photo & signature capture",
      "Route clustering engine reducing deadhead mileage and improving on-time hub arrivals",
    ],
    metrics: [
      "23% Fuel Cost Saved",
      "99.4% On-Time SLA",
      "650+ Live Vehicles",
    ],
    detailedMetrics: [
      { value: "23%", label: "Empty Miles Cut", context: "Automated backhaul & route batching" },
      { value: "99.4%", label: "Cold-Chain SLA", context: "Instant IoT excursion alerting" },
      { value: "650+", label: "Tracked Fleet", context: "10-second live telemetry intervals" },
    ],
    technologies: ["Next.js", "TypeScript", "Socket.IO", "Node.js", "PostgreSQL", "Docker", "Google Maps API"],
    deliverables: [
      "Live Fleet Command & Telemetry Dashboard",
      "IoT Cold-Chain Alerting & Rule Engine",
      "Driver e-POD Mobile Web Application",
      "Client Tracking Portal & SLA Analytics",
    ],
    timeline: "11 Weeks",
    teamSize: "4 Engineers · 1 Cloud DevOps Engineer",
    testimonial: {
      quote:
        "Having live cabin temperature and e-PODs in one place transformed how our enterprise pharma clients trust us. Claims dropped by over 60% in two quarters.",
      author: "Vikramaditya Nair",
      role: "Chief Operating Officer",
      company: "ColdTrack Freight",
    },
    keywords: [
      "fleet management saas case study",
      "cold chain iot telemetry",
      "logistics route optimization software",
      "real-time tracking dashboard",
    ],
    publishedAt: "2026-07-25",
    updatedAt: "2026-11-28",
    isFeatured: false,
    status: "published",
    order: 4,
  },
];

export function getStaticCaseStudyBySlug(slug: string): CaseStudyRecord | undefined {
  return staticCaseStudies.find((cs) => cs.slug === slug);
}

export function mergeCaseStudies(dbItems: unknown): CaseStudyRecord[] {
  const dbList = Array.isArray(dbItems) ? (dbItems as CaseStudyRecord[]) : [];
  const bySlug = new Map<string, CaseStudyRecord>();

  for (const item of staticCaseStudies) {
    bySlug.set(item.slug, item);
  }

  for (const item of dbList) {
    if (!item || !item.slug) continue;
    const existing = bySlug.get(item.slug);
    bySlug.set(item.slug, existing ? { ...existing, ...item } : item);
  }

  return Array.from(bySlug.values()).sort(
    (a, b) => (a.order ?? 99) - (b.order ?? 99)
  );
}
