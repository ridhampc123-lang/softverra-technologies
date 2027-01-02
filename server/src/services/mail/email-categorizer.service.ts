import { EmailCategory } from "../../models/email-category.model.js";
import { EmailTemplate } from "../../models/email-template.model.js";

export interface CategorizationResult {
  category: string;
  ruleMatched: string;
}

const DEFAULT_CATEGORIES = [
  {
    name: "Student Inquiry",
    slug: "student-inquiry",
    description: "Course, internship, training, workshop, and student registration inquiries.",
    color: "blue",
    keywords: [
      "internship",
      "course",
      "training",
      "student",
      "bootcamp",
      "enrollment",
      "certificate",
      "syllabus",
      "fee",
      "admission",
      "campus",
      "workshop",
      "college",
    ],
    senderPatterns: [".edu", "student"],
    priority: 1,
    isSystem: true,
  },
  {
    name: "Job Application",
    slug: "job-application",
    description: "Resumes, CVs, job applications, and recruitment correspondence.",
    color: "purple",
    keywords: [
      "resume",
      "cv",
      "application",
      "applying for",
      "job",
      "position",
      "role",
      "interview",
      "hiring",
      "candidate",
      "portfolio",
      "developer",
      "engineer",
    ],
    senderPatterns: ["careers", "jobs", "recruit", "naukri", "linkedin", "indeed"],
    priority: 2,
    isSystem: true,
  },
  {
    name: "Client Inquiry",
    slug: "client-inquiry",
    description: "Project proposals, software development quotes, and consultation requests.",
    color: "emerald",
    keywords: [
      "project",
      "quote",
      "quotation",
      "proposal",
      "website",
      "web app",
      "mobile app",
      "software",
      "development",
      "consultation",
      "budget",
      "pricing",
      "hire",
      "build",
    ],
    senderPatterns: [],
    priority: 3,
    isSystem: true,
  },
  {
    name: "Support",
    slug: "support",
    description: "Technical support, bug reports, account help, and issue resolution.",
    color: "amber",
    keywords: [
      "support",
      "issue",
      "bug",
      "error",
      "help",
      "problem",
      "ticket",
      "not working",
      "login",
      "password",
      "reset",
      "downtime",
      "urgent",
    ],
    senderPatterns: ["support", "helpdesk"],
    priority: 4,
    isSystem: true,
  },
  {
    name: "Business Partnership",
    slug: "business-partnership",
    description: "B2B collaborations, vendor proposals, sponsorships, and strategic alliances.",
    color: "indigo",
    keywords: [
      "partnership",
      "collaborate",
      "collaboration",
      "mou",
      "alliance",
      "b2b",
      "sponsor",
      "vendor",
      "tie-up",
      "franchise",
      "reseller",
      "agency",
    ],
    senderPatterns: ["partner", "bd@"],
    priority: 5,
    isSystem: true,
  },
  {
    name: "General",
    slug: "general",
    description: "General business communication and uncategorized messages.",
    color: "slate",
    keywords: [],
    senderPatterns: [],
    priority: 99,
    isSystem: true,
  },
];

const DEFAULT_TEMPLATES = [
  {
    name: "Internship Application Acknowledgement",
    slug: "internship-application-acknowledgement",
    category: "Student Inquiry",
    subject: "Internship Application Received — Softverra Technologies",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Dear {{name}},</p>
<p>Thank you for applying for an internship opportunity at <strong>Softverra Technologies</strong>. We have received your application and our team is reviewing your profile.</p>
<p>If your background matches our current cohort requirements, we will reach out to you with the next steps.</p>
<p>Best regards,<br/>Softverra Recruitment &amp; Training Team</p>`,
  },
  {
    name: "Job Application Received",
    slug: "job-application-received",
    category: "Job Application",
    subject: "Application Received — Softverra Technologies Careers",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Dear {{name}},</p>
<p>Thank you for your interest in joining <strong>Softverra Technologies</strong>. We confirm that we have received your job application.</p>
<p>Our hiring team carefully reviews every submission and will contact shortlisted candidates for the next round.</p>
<p>Warm regards,<br/>Softverra Talent Acquisition Team</p>`,
  },
  {
    name: "Interview Invitation",
    slug: "interview-invitation",
    category: "Job Application",
    subject: "Interview Invitation — Softverra Technologies",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Dear {{name}},</p>
<p>Congratulations! Following our review of your application, we would like to invite you for an interview with the <strong>Softverra Technologies</strong> team.</p>
<p>Please reply to this email with your availability over the next 2–3 business days so we can finalize the schedule and share the meeting link.</p>
<p>Best regards,<br/>Softverra HR Team</p>`,
  },
  {
    name: "Application Rejection",
    slug: "application-rejection",
    category: "Job Application",
    subject: "Update on Your Application — Softverra Technologies",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Dear {{name}},</p>
<p>Thank you for taking the time to apply with <strong>Softverra Technologies</strong> and for your interest in our team.</p>
<p>After careful consideration, we will not be moving forward with your application at this time. We will keep your profile on file for future openings that match your skills.</p>
<p>We wish you the very best in your career ahead.</p>
<p>Sincerely,<br/>Softverra Talent Acquisition Team</p>`,
  },
  {
    name: "Student Registration Confirmation",
    slug: "student-registration-confirmation",
    category: "Student Inquiry",
    subject: "Student Registration Confirmed — Softverra Technologies",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Dear {{name}},</p>
<p>Welcome to <strong>Softverra Technologies</strong>! Your student registration has been confirmed.</p>
<p>You will receive your batch schedule, portal credentials, and onboarding guidelines shortly. Please reply if you have any questions.</p>
<p>Best regards,<br/>Softverra Academic &amp; Mentorship Team</p>`,
  },
  {
    name: "Course Inquiry Response",
    slug: "course-inquiry-response",
    category: "Student Inquiry",
    subject: "Course &amp; Training Details — Softverra Technologies",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Dear {{name}},</p>
<p>Thank you for reaching out to <strong>Softverra Technologies</strong> regarding our training programs.</p>
<p>Our programs combine hands-on engineering projects, live mentorship, and career readiness support. Please let us know your preferred track or availability for a quick counseling call.</p>
<p>Best regards,<br/>Softverra Admissions Team</p>`,
  },
  {
    name: "Client Inquiry Response",
    slug: "client-inquiry-response",
    category: "Client Inquiry",
    subject: "Re: Your Project Inquiry — Softverra Technologies",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Hello {{name}},</p>
<p>Thank you for contacting <strong>Softverra Technologies</strong> regarding your project requirements for {{company}}.</p>
<p>We would love to understand your goals, timeline, and technical scope in detail. Please let us know a convenient time for a discovery call this week.</p>
<p>Best regards,<br/>Softverra Solutions Team</p>`,
  },
  {
    name: "Project Update",
    slug: "project-update",
    category: "Client Inquiry",
    subject: "Project Progress Update — Softverra Technologies",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Dear {{name}},</p>
<p>Here is the latest progress update on your ongoing project with <strong>Softverra Technologies</strong>.</p>
<p>Our engineering team has completed the current sprint deliverables and is proceeding with testing and review. Please let us know if you would like to schedule a walkthrough.</p>
<p>Best regards,<br/>Softverra Delivery Team</p>`,
  },
  {
    name: "Payment Confirmation",
    slug: "payment-confirmation",
    category: "Client Inquiry",
    subject: "Payment Confirmation &amp; Receipt — Softverra Technologies",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Dear {{name}},</p>
<p>We confirm receipt of your payment to <strong>Softverra Technologies</strong>. Thank you for your prompt settlement.</p>
<p>Your official invoice/receipt record has been updated. Please reach out if you need any additional billing documentation.</p>
<p>Best regards,<br/>Softverra Finance &amp; Billing Team</p>`,
  },
  {
    name: "General Business Communication",
    slug: "general-business-communication",
    category: "General",
    subject: "Connecting with You — Softverra Technologies",
    placeholders: ["name", "email", "company"],
    bodyHtml: `<p>Dear {{name}},</p>
<p>Thank you for connecting with <strong>Softverra Technologies</strong>.</p>
<p>Please let us know how we can assist you further.</p>
<p>Best regards,<br/>Softverra Technologies</p>`,
  },
];

let seededDefaults = false;

export async function ensureMailDefaultsSeeded(): Promise<void> {
  if (seededDefaults) return;

  for (const cat of DEFAULT_CATEGORIES) {
    await EmailCategory.updateOne(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true }
    );
  }

  for (const tpl of DEFAULT_TEMPLATES) {
    await EmailTemplate.updateOne(
      { slug: tpl.slug },
      {
        $setOnInsert: {
          ...tpl,
          isSystem: true,
          bodyText: tpl.bodyHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
        },
      },
      { upsert: true }
    );
  }

  seededDefaults = true;
}

/**
 * Transparent rule-based email categorization.
 * Evaluates configured EmailCategory rules sorted by priority.
 */
export async function categorizeEmail(input: {
  subject: string;
  snippet: string;
  fromEmail: string;
  fromName?: string;
}): Promise<CategorizationResult> {
  await ensureMailDefaultsSeeded();
  const categories = await EmailCategory.find({}).sort({ priority: 1 }).lean();

  const haystack = `${input.subject || ""} ${input.snippet || ""} ${input.fromName || ""}`.toLowerCase();
  const sender = (input.fromEmail || "").toLowerCase();

  for (const cat of categories) {
    if (cat.slug === "general") continue;

    for (const pattern of cat.senderPatterns || []) {
      if (pattern && sender.includes(pattern.toLowerCase())) {
        return {
          category: cat.name,
          ruleMatched: `sender:${pattern}`,
        };
      }
    }

    for (const kw of cat.keywords || []) {
      if (kw && haystack.includes(kw.toLowerCase())) {
        return {
          category: cat.name,
          ruleMatched: `keyword:${kw}`,
        };
      }
    }
  }

  return {
    category: "General",
    ruleMatched: "default:general",
  };
}
