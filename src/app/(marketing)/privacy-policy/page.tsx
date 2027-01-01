import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/config/seo";
import { ShieldCheck, Lock, EyeOff, Trash2, Mail } from "lucide-react";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Softverra Technologies collects, uses, stores, processes, shares, and protects personal information across our website, services, and portals.",
  path: "/privacy-policy",
});

const tldrItems = [
  {
    icon: EyeOff,
    title: "We never sell your data",
    text: "Not to recruiters, not to advertisers, not to third-party data brokers.",
  },
  {
    icon: Lock,
    title: "Zero card or UPI storage",
    text: "Razorpay processes payments. We retain only transaction IDs for receipts, accounting, and verification.",
  },
  {
    icon: ShieldCheck,
    title: "Private resume & file storage",
    text: "Resumes and application documents are restricted to authorized personnel — never publicly accessible.",
  },
  {
    icon: Trash2,
    title: "You stay in control",
    text: "Request profile or personal data deletion anytime via our Data Deletion page.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-4xl space-y-10">
        {/* Header */}
        <div className="space-y-3 border-b border-border pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
            Privacy Policy
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Privacy Policy — {siteConfig.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {siteConfig.name} · {siteConfig.address} · Effective Date: 31 December 2026 · Last
            Updated: 31 December 2026
          </p>
        </div>

        {/* Plain-English TL;DR */}
        <div className="rounded-2xl border border-blue-200/70 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              In Plain English (TL;DR)
            </h2>
            <span className="text-xs text-muted-foreground">30-second summary</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tldrItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-xl bg-background/80 border border-border/60 p-3.5"
                >
                  <Icon className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-8 text-sm sm:text-base leading-relaxed text-muted-foreground">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">1. Introduction</h2>
            <p>Welcome to {siteConfig.name}.</p>
            <p>
              Your privacy matters to us. This Privacy Policy explains how {siteConfig.name}{" "}
              collects, uses, stores, processes, shares and protects personal information when you
              visit our website, use our services, submit forms, make payments or access our online
              portals.
            </p>
            <p>This policy applies to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Our official website,{" "}
                <a
                  href="https://www.softverra.tech"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  https://www.softverra.tech
                </a>
              </li>
              <li>Software development and IT services.</li>
              <li>AI, SaaS and digital solutions.</li>
              <li>Career Assistance Programs.</li>
              <li>Internship and recruitment applications.</li>
              <li>Training and educational programs.</li>
              <li>Certificate applications and verification.</li>
              <li>Consultation bookings.</li>
              <li>Client, student and employee portals.</li>
            </ul>
            <p>
              By using our website or services, you acknowledge this Privacy Policy. Where consent
              is legally required, we will obtain it through an appropriate affirmative action.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-foreground">2. Information We Collect</h2>
            <p>Depending on the service you use, we may collect the following information.</p>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">A. Personal Information</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Full name.</li>
                <li>Email address.</li>
                <li>Mobile number and WhatsApp number.</li>
                <li>City, state and country.</li>
                <li>Professional or educational details.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">
                B. Client and Business Information
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Company or organization name.</li>
                <li>Business contact information.</li>
                <li>Project requirements and specifications.</li>
                <li>Technical documentation and uploaded files.</li>
                <li>Project-related communications.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">
                C. Career and Recruitment Information
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Resume and CV.</li>
                <li>Educational qualifications.</li>
                <li>Work experience.</li>
                <li>Technical and professional skills.</li>
                <li>Portfolio, GitHub and LinkedIn links.</li>
                <li>Internship and job application details.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">
                D. Student and Educational Information
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Student name and contact information.</li>
                <li>Educational background.</li>
                <li>Course and enrollment details.</li>
                <li>Student identification and certificate information.</li>
                <li>Parent or guardian contact information, where applicable.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">E. Technical Information</h3>
              <p>
                When you access our website, certain technical information may be collected
                automatically, including:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>IP address.</li>
                <li>Browser type and version.</li>
                <li>Device and operating system information.</li>
                <li>Website usage and interaction data.</li>
                <li>Authentication and session information.</li>
                <li>Security and system logs.</li>
              </ul>
            </div>

            <p>We collect only information reasonably necessary for the relevant purpose.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">3. How We Use Your Information</h2>
            <p>
              We use collected information for legitimate business and service-related purposes,
              including:
            </p>
            <ol className="list-decimal pl-5 space-y-1.5">
              <li>Responding to inquiries and service requests.</li>
              <li>Providing software development and IT services.</li>
              <li>Managing client projects and communication.</li>
              <li>Reviewing job and internship applications.</li>
              <li>Delivering Career Assistance Programs.</li>
              <li>Managing student registrations and educational services.</li>
              <li>Issuing and verifying certificates.</li>
              <li>Scheduling consultations and appointments.</li>
              <li>Processing payments and generating invoices.</li>
              <li>Maintaining account security and preventing fraudulent activity.</li>
              <li>Improving website performance and user experience.</li>
              <li>Meeting applicable legal, regulatory and accounting obligations.</li>
            </ol>
            <p>
              We do not use personal information for unrelated purposes without an appropriate legal
              basis.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              4. Payment Information and Security
            </h2>
            <p>
              Payments made through our website may be processed using Razorpay or another payment
              provider disclosed at checkout.
            </p>
            <p>
              {siteConfig.name} does not intend to collect or store customers&apos; complete card
              numbers, CVV codes, UPI PINs or net-banking passwords.
            </p>
            <p>
              Payment authentication and sensitive payment processing are handled by the applicable
              payment provider.
            </p>
            <p>We may retain transaction-related information such as:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Payment ID.</li>
              <li>Order ID.</li>
              <li>Transaction amount.</li>
              <li>Payment status.</li>
              <li>Invoice and receipt information.</li>
              <li>Refund reference, where applicable.</li>
            </ul>
            <p>
              Such information may be retained for accounting, transaction verification, customer
              support and legal compliance.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              5. Data Sharing and Third-Party Services
            </h2>
            <p>We do not sell personal information to third parties.</p>
            <p>
              We may share relevant information with trusted service providers when necessary to
              operate our business and deliver services.
            </p>
            <p>These may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Payment processors such as Razorpay.</li>
              <li>Website hosting and infrastructure providers.</li>
              <li>Cloud storage providers.</li>
              <li>Email and communication providers.</li>
              <li>Authentication and security providers.</li>
              <li>Project management and operational tools.</li>
            </ul>
            <p>
              Information is shared only to the extent reasonably necessary for the relevant
              purpose, subject to applicable contractual and legal safeguards.
            </p>
            <p>
              We may also disclose information when required by applicable law, a valid legal
              process or a competent authority.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              6. Resume and Application Privacy
            </h2>
            <p>
              We understand that resumes and professional documents contain personal information.
            </p>
            <p>
              Information submitted through recruitment, internship and Career Assistance forms is
              used for the relevant application or service.
            </p>
            <p>
              Access should be restricted to authorized personnel who need the information to review
              applications or deliver the requested service.
            </p>
            <p>We do not authorize public access to private resumes or application documents.</p>
            <p>
              We do not guarantee employment, interview selection or recruitment outcomes through the
              submission of an application.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              7. Cookies and Session Technologies
            </h2>
            <p>Our website may use essential cookies and similar technologies for:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Authentication.</li>
              <li>Maintaining secure login sessions.</li>
              <li>Remembering user preferences.</li>
              <li>Protecting accounts.</li>
              <li>Preventing unauthorized access.</li>
            </ul>
            <p>
              If non-essential analytics or marketing cookies are introduced, we will provide
              appropriate information and consent controls where required by applicable law.
            </p>
            <p>
              You may also manage cookies through your browser settings. Disabling essential cookies
              may affect certain website features.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">8. Data Storage and Retention</h2>
            <p>We retain personal information only for as long as reasonably necessary to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Deliver the requested service.</li>
              <li>Maintain active accounts.</li>
              <li>Fulfil contractual obligations.</li>
              <li>Resolve disputes and complaints.</li>
              <li>Meet applicable tax, accounting and legal requirements.</li>
              <li>Maintain security and fraud-prevention records.</li>
            </ul>
            <p>
              When information is no longer required, we will take appropriate steps to delete or
              anonymize it, subject to applicable legal retention requirements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">9. Data Security</h2>
            <p>
              We take reasonable technical and organizational measures to protect personal
              information against unauthorized access, disclosure, alteration, loss or misuse.
            </p>
            <p>Depending on the systems involved, these measures may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Access restrictions.</li>
              <li>Authentication controls.</li>
              <li>Secure communication protocols.</li>
              <li>Restricted document access.</li>
              <li>Security monitoring.</li>
              <li>Appropriate data backup and recovery measures.</li>
            </ul>
            <p>
              No online system can guarantee absolute security. We continually aim to improve our
              security practices.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              10. Children&apos;s and Students&apos; Privacy
            </h2>
            <p>Some Softverra services may be used by students under the age of 18.</p>
            <p>
              Where personal data of children is processed, we will follow applicable legal
              requirements, including obtaining verifiable parental or lawful guardian consent where
              required.
            </p>
            <p>
              We do not knowingly seek to process children&apos;s personal information for unrelated
              advertising or tracking purposes.
            </p>
            <p>
              Parents or lawful guardians may contact us regarding their child&apos;s personal
              information or account.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">11. Your Privacy Rights</h2>
            <p>Subject to applicable law, you may have the right to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Request information about personal data we process.</li>
              <li>Request correction of inaccurate information.</li>
              <li>Request deletion of personal information.</li>
              <li>Withdraw consent where processing is based on consent.</li>
              <li>Raise a privacy-related grievance.</li>
              <li>Nominate another person to exercise applicable rights on your behalf.</li>
            </ul>
            <p>
              Requests can be submitted through our{" "}
              <Link href="/data-deletion" className="font-semibold text-blue-600 underline">
                Data Deletion
              </Link>{" "}
              page or official contact email.
            </p>
            <p>We may request reasonable verification before processing a request.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">12. Data Deletion Requests</h2>
            <p>You may request deletion of your personal information through:</p>
            <p>
              <Link href="/data-deletion" className="font-semibold text-blue-600 underline">
                https://www.softverra.tech/data-deletion
              </Link>
            </p>
            <p>
              After verifying your identity, we will review and process your request according to
              applicable law and our retention obligations.
            </p>
            <p>
              Certain transaction, invoice, accounting, security or legally required records may
              need to be retained even when other personal information is deleted.
            </p>
            <p>
              Please refer to our{" "}
              <Link href="/data-deletion" className="font-semibold text-blue-600 underline">
                Data Deletion Policy
              </Link>{" "}
              for further information.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              13. Data Breaches and Security Incidents
            </h2>
            <p>
              If a personal data breach occurs, we will assess the incident and take appropriate
              containment, investigation and remediation measures.
            </p>
            <p>
              Notifications to affected individuals and relevant authorities will be made in
              accordance with applicable legal requirements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              14. External Websites and Third-Party Links
            </h2>
            <p>Our website may contain links to third-party websites, platforms or services.</p>
            <p>
              These external services operate under their own privacy policies and practices.
            </p>
            <p>
              {siteConfig.name} is not responsible for the privacy practices of independent
              third-party websites.
            </p>
            <p>
              We encourage users to review their policies before sharing personal information.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              15. Changes to This Privacy Policy
            </h2>
            <p>
              We may update this Privacy Policy when our services, technology, business operations
              or legal obligations change.
            </p>
            <p>
              Updated versions will be published on this page with a revised Last Updated date.
            </p>
            <p>We encourage users to review this page periodically.</p>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-600" />
              16. Grievance Officer and Privacy Contact
            </h2>
            <p className="text-sm">
              For privacy-related questions, complaints or requests, contact:
            </p>
            <div className="text-sm text-foreground space-y-1 pt-1">
              <p>
                <strong>Business Name:</strong> {siteConfig.name}
              </p>
              <p>
                <strong>Grievance Officer:</strong> [Insert designated officer&apos;s actual name]
              </p>
              <p>
                <strong>Designation:</strong> [Insert actual designation]
              </p>
              <p>
                <strong>Email:</strong>{" "}
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="font-semibold text-blue-600 underline"
                >
                  {siteConfig.contactEmail}
                </a>
              </p>
              <p>
                <strong>Operating Location:</strong> {siteConfig.address}
              </p>
              <p>
                <strong>Postal Address:</strong> [Insert complete business address]
              </p>
              <p className="text-xs text-muted-foreground pt-2">
                We aim to acknowledge privacy complaints within 48 business hours and work towards
                resolution within applicable statutory timelines.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">17. Contact Us</h2>
            <p>For any questions about this Privacy Policy or our data practices:</p>
            <div className="text-sm text-foreground space-y-1">
              <p>
                <strong>{siteConfig.name}</strong>
              </p>
              <p>
                <strong>Website:</strong>{" "}
                <a
                  href="https://www.softverra.tech"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  https://www.softverra.tech
                </a>
              </p>
              <p>
                <strong>Email:</strong>{" "}
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="font-semibold text-blue-600 underline"
                >
                  {siteConfig.contactEmail}
                </a>
              </p>
              <p>
                <strong>Phone / WhatsApp:</strong>{" "}
                <a
                  href={`tel:${siteConfig.contactPhone.replace(/[^\d+]/g, "")}`}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  {siteConfig.contactPhone}
                </a>
              </p>
              <p>
                <strong>Location:</strong> {siteConfig.address}
              </p>
            </div>
            <p className="font-semibold text-foreground pt-1">
              Your trust matters. We are committed to handling your information responsibly and
              transparently.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-border flex flex-wrap gap-5 text-sm">
          <Link href="/terms" className="font-semibold text-blue-600 hover:underline">
            Terms &amp; Conditions
          </Link>
          <Link href="/refund-policy" className="font-semibold text-blue-600 hover:underline">
            Refund &amp; Cancellation Policy
          </Link>
          <Link href="/data-deletion" className="font-semibold text-blue-600 hover:underline">
            Data Deletion Request
          </Link>
          <Link href="/contact" className="font-semibold text-muted-foreground hover:text-foreground">
            Contact Us
          </Link>
        </div>
      </Container>
    </Section>
  );
}
