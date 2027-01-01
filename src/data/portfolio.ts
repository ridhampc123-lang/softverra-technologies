export type PortfolioPreviewType =
  | "fintech"
  | "ai"
  | "logistics"
  | "saas"
  | "commerce"
  | "cloud";

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  industry: string;
  category: string;
  year: string;
  duration: string;
  metric: string;
  metricLabel: string;
  secondaryMetrics: { label: string; value: string }[];
  summary: string;
  challenge: string;
  solution: string;
  results: string;
  architectureHighlights: string[];
  deliverables: string[];
  techStack: string[];
  coverImage?: string;
  liveUrl?: string;
  isFeatured: boolean;
  previewType: PortfolioPreviewType;
  imageColor: string;
}

export const portfolioDeliveryStats = [
  { label: "Production Systems Shipped", value: "45+" },
  { label: "Average Production Uptime", value: "99.96%" },
  { label: "API Latency Reduction", value: "62%" },
  { label: "Client Retention Rate", value: "94%" },
] as const;

export const defaultPortfolioProjects: PortfolioProject[] = [
  {
    id: "finpulse-treasury",
    slug: "finpulse-treasury-settlement-engine",
    title: "FinPulse — Real-Time Treasury & Settlement Engine",
    clientName: "PayLedger Financial Services",
    industry: "FinTech",
    category: "FinTech & Payments",
    year: "2026",
    duration: "16 Weeks",
    metric: "99.98%",
    metricLabel: "Settlement Uptime SLA",
    secondaryMetrics: [
      { label: "API p95 Latency", value: "38 ms" },
      { label: "Daily Volume", value: "1.4M+ Txns" },
      { label: "Reconciliation Speed", value: "12x Faster" },
    ],
    summary:
      "Architected a high-throughput multi-bank treasury settlement platform with idempotent ledgering, automated reconciliation, and real-time anomaly alerts.",
    challenge:
      "Legacy batch-processing scripts caused 6-hour settlement delays, frequent duplicate webhook retries, and manual spreadsheet reconciliation across 14 banking partners.",
    solution:
      "Engineered an event-driven settlement pipeline with Redis-backed idempotency keys, double-entry PostgreSQL ledgering, and a Next.js operations cockpit with live WebSocket telemetry.",
    results:
      "Eliminated manual reconciliation errors by 99.4%, cut end-of-day close from 6 hours to under 18 minutes, and passed external PCI-DSS & SOC2 readiness audits.",
    architectureHighlights: [
      "Idempotent webhook ingestion with Redis distributed locks",
      "Immutable double-entry ledger with row-level audit trails",
      "Automated dead-letter queue replay & circuit breakers",
    ],
    deliverables: [
      "Treasury Ops Web Console",
      "Event-Driven Settlement API",
      "Automated Recon Engine",
      "CI/CD & Observability Stack",
    ],
    techStack: ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Redis", "AWS"],
    isFeatured: true,
    previewType: "fintech",
    imageColor: "from-blue-600 via-indigo-700 to-slate-900",
  },
  {
    id: "medsync-ai-copilot",
    slug: "medsync-ai-clinical-triage-copilot",
    title: "MedSync AI — Clinical Triage & EHR Copilot",
    clientName: "AarogyaCare Health Network",
    industry: "Healthcare",
    category: "AI & Automation",
    year: "2026",
    duration: "14 Weeks",
    metric: "3.4x",
    metricLabel: "Faster Patient Triage",
    secondaryMetrics: [
      { label: "Clinician Time Saved", value: "11 hrs/wk" },
      { label: "Extraction Accuracy", value: "97.2%" },
      { label: "Active Clinics", value: "85+" },
    ],
    summary:
      "Built an AI-assisted clinical intake and structured EHR summarization platform that converts patient voice notes and lab PDFs into HL7/FHIR-ready records.",
    challenge:
      "Doctors spent over 35% of consultation time manually entering intake symptoms and parsing multi-page diagnostic PDFs across fragmented clinic portals.",
    solution:
      "Designed a privacy-first RAG pipeline with PII redaction middleware, structured JSON schema extraction, and a clinician-in-the-loop review interface.",
    results:
      "Reduced intake-to-diagnosis turnaround by 3.4x across 85+ outpatient clinics while maintaining 100% clinician sign-off control and full auditability.",
    architectureHighlights: [
      "Zero-retention PII masking before LLM inference",
      "Hybrid vector + BM25 medical terminology retrieval",
      "HL7/FHIR-compliant structured JSON export",
    ],
    deliverables: [
      "Clinician Review Workspace",
      "Document & Lab OCR Pipeline",
      "FHIR Integration Gateway",
      "Role-Based Audit Portal",
    ],
    techStack: ["Next.js", "Python", "FastAPI", "PostgreSQL", "OpenAI", "Docker"],
    isFeatured: true,
    previewType: "ai",
    imageColor: "from-emerald-600 via-teal-700 to-slate-900",
  },
  {
    id: "logitrack-fleet-telemetry",
    slug: "logitrack-pro-fleet-telemetry-optimizer",
    title: "LogiTrack Pro — Fleet Telemetry & Route Optimizer",
    clientName: "SwiftHaul Supply Chain",
    industry: "Logistics",
    category: "Mobile & Logistics",
    year: "2025",
    duration: "12 Weeks",
    metric: "-28%",
    metricLabel: "Empty-Mile Fuel Waste",
    secondaryMetrics: [
      { label: "Tracked Vehicles", value: "4,800+" },
      { label: "On-Time Delivery", value: "96.8%" },
      { label: "Sync Reliability", value: "99.9%" },
    ],
    summary:
      "Delivered a real-time GPS fleet dispatch platform and offline-capable driver mobile app with dynamic multi-stop route optimization and proof-of-delivery.",
    challenge:
      "Dispatchers lacked live visibility into cold-chain truck temperatures and route deviations, leading to delayed SLA penalties and high fuel overhead.",
    solution:
      "Implemented an MQTT/WebSocket telemetry ingestion service paired with a React Native offline-first driver app and a live geospatial dispatch command center.",
    results:
      "Cut empty-mile fuel costs by 28%, improved on-time SLA compliance from 81% to 96.8%, and digitized 100% of proof-of-delivery signatures.",
    architectureHighlights: [
      "High-frequency GPS & IoT sensor ingestion via WebSockets",
      "Offline-first SQLite queue on driver mobile devices",
      "Geofenced SLA alerts & automated customer ETA links",
    ],
    deliverables: [
      "Live Dispatch Web Portal",
      "Driver Mobile App (iOS/Android)",
      "IoT Telemetry Ingestor",
      "Customer Tracking Portal",
    ],
    techStack: ["React Native", "Next.js", "Node.js", "MongoDB", "Socket.io", "AWS"],
    isFeatured: true,
    previewType: "logistics",
    imageColor: "from-amber-600 via-orange-700 to-slate-900",
  },
  {
    id: "educore-multi-tenant-lms",
    slug: "educore-lms-cohort-assessment-suite",
    title: "EduCore LMS — Multi-Tenant Cohort & Assessment Suite",
    clientName: "SkillForge Academy",
    industry: "EdTech",
    category: "SaaS Platforms",
    year: "2026",
    duration: "18 Weeks",
    metric: "120K+",
    metricLabel: "Active Concurrent Learners",
    secondaryMetrics: [
      { label: "Completion Lift", value: "+44%" },
      { label: "Auto-Graded Labs", value: "850K+" },
      { label: "Cert Verification", value: "< 1 sec" },
    ],
    summary:
      "Engineered a white-label SaaS learning management system featuring live cohort classrooms, sandboxed code assessments, and cryptographically verifiable certificates.",
    challenge:
      "Off-the-shelf LMS tools failed to support custom coding labs, enterprise tenant isolation, and automated placement-readiness tracking at scale.",
    solution:
      "Built a multi-tenant Next.js + Node.js platform with isolated container grading runners, adaptive progress analytics, and QR-verifiable digital credentials.",
    results:
      "Scaled smoothly to 120K+ learners across 40 enterprise training partners, boosting course completion rates by 44%.",
    architectureHighlights: [
      "Tenant-scoped RBAC with custom domain & branding support",
      "Sandboxed code execution & automated rubric grading",
      "QR-signed certificate issuance & public verification API",
    ],
    deliverables: [
      "Student & Mentor Portals",
      "Admin Tenant Control Plane",
      "Code Assessment Runner",
      "Certificate Verification Engine",
    ],
    techStack: ["Next.js", "TypeScript", "Express", "MongoDB", "Tailwind CSS", "Docker"],
    isFeatured: false,
    previewType: "saas",
    imageColor: "from-violet-600 via-purple-700 to-slate-900",
  },
  {
    id: "cartscale-b2b-commerce",
    slug: "cartscale-headless-b2b-commerce-hub",
    title: "CartScale — Headless B2B Commerce & Inventory Hub",
    clientName: "Vanguard Wholesale Group",
    industry: "Retail & B2B",
    category: "SaaS Platforms",
    year: "2025",
    duration: "15 Weeks",
    metric: "+64%",
    metricLabel: "B2B Reorder Velocity",
    secondaryMetrics: [
      { label: "Page Load (LCP)", value: "0.9 sec" },
      { label: "SKU Catalog", value: "240K+" },
      { label: "ERP Sync Lag", value: "< 5 sec" },
    ],
    summary:
      "Modernized a legacy wholesale ordering portal into a sub-second headless B2B storefront with tiered contract pricing, bulk CSV ordering, and real-time ERP inventory sync.",
    challenge:
      "Wholesale buyers abandoned carts due to 8-second catalog searches, outdated stock counts, and lack of role-based purchase order approvals.",
    solution:
      "Implemented a Next.js App Router storefront backed by edge-cached catalog search, real-time warehouse stock webhooks, and multi-step PO approval workflows.",
    results:
      "Increased B2B digital reorder velocity by 64% within 90 days of launch and reduced phone-based order entry overhead by 52%.",
    architectureHighlights: [
      "Sub-second faceted search across 240K+ dynamic SKUs",
      "Customer-specific contract pricing & credit-limit rules",
      "Bi-directional SAP/ERP inventory & invoice webhook sync",
    ],
    deliverables: [
      "Headless B2B Storefront",
      "Buyer Approval Portal",
      "ERP Sync Middleware",
      "Analytics & Margin Dashboard",
    ],
    techStack: ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Redis", "Stripe"],
    isFeatured: false,
    previewType: "commerce",
    imageColor: "from-rose-600 via-pink-700 to-slate-900",
  },
  {
    id: "cloudops-sentinel-finops",
    slug: "cloudops-sentinel-finops-drift-monitor",
    title: "CloudOps Sentinel — Multi-Cloud FinOps & Drift Monitor",
    clientName: "ApexScale Technologies",
    industry: "Cloud & DevOps",
    category: "Enterprise Cloud",
    year: "2026",
    duration: "11 Weeks",
    metric: "-38%",
    metricLabel: "Monthly Cloud Spend",
    secondaryMetrics: [
      { label: "Clusters Monitored", value: "140+" },
      { label: "Drift Detection", value: "Real-Time" },
      { label: "Annual Savings", value: "$420K+" },
    ],
    summary:
      "Created a unified Kubernetes cost-attribution and Terraform drift-detection control plane for engineering leaders managing multi-region AWS and GCP workloads.",
    challenge:
      "Unbounded dev environments, idle GPU nodes, and untracked IAM changes inflated monthly cloud bills by 40% with zero team-level cost attribution.",
    solution:
      "Built an agentless cloud telemetry collector that correlates billing exports with Kubernetes namespace labels and alerts Slack on infrastructure drift.",
    results:
      "Reduced monthly cloud spend by 38% ($420K+ annualized savings) and cut mean-time-to-detect misconfigurations from days to under 3 minutes.",
    architectureHighlights: [
      "Read-only cross-account IAM telemetry & billing ingestion",
      "Automated idle-pod & orphaned-volume rightsizing engine",
      "Slack & PagerDuty drift-alerting with Terraform diff links",
    ],
    deliverables: [
      "FinOps Executive Dashboard",
      "Kubernetes Cost Collector",
      "IaC Drift Alerting Engine",
      "Automated Policy Guardrails",
    ],
    techStack: ["React", "Go", "TypeScript", "PostgreSQL", "Kubernetes", "AWS"],
    isFeatured: false,
    previewType: "cloud",
    imageColor: "from-cyan-600 via-sky-700 to-slate-900",
  },
];
