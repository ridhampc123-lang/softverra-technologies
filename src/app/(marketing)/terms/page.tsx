import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/config/seo";
import { FileCheck2, Code2, Briefcase, Scale, Mail } from "lucide-react";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions",
  description:
    "Terms & Conditions governing access to and use of Softverra Technologies' website, digital platforms, services, programs, and client portals.",
  path: "/terms",
});

const tldrItems = [
  {
    icon: FileCheck2,
    title: "Agreements lead the way",
    text: "For custom software projects, your signed Proposal / SOW / MSA governs deliverables, pricing, and timelines.",
  },
  {
    icon: Code2,
    title: "IP transfers on full payment",
    text: "Commissioned custom deliverables transfer to you after receipt of complete and final payment.",
  },
  {
    icon: Briefcase,
    title: "Guidance ≠ Job Guarantee",
    text: "Career Assistance and educational programs do not guarantee employment, interviews, or placement.",
  },
  {
    icon: Scale,
    title: "Indian law & jurisdiction",
    text: "Governed by the laws of India with courts in Ahmedabad, Gujarat, India.",
  },
];

export default function TermsPage() {
  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-4xl space-y-10">
        {/* Header */}
        <div className="space-y-3 border-b border-border pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
            Terms &amp; Conditions
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Terms &amp; Conditions — {siteConfig.name}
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
            <h2 className="text-lg font-bold text-foreground">
              1. Introduction and Acceptance
            </h2>
            <p>Welcome to {siteConfig.name}.</p>
            <p>
              These Terms &amp; Conditions govern your access to and use of our official website,
              digital platforms, services, programs and client portals.
            </p>
            <p>
              By accessing our website, submitting an inquiry, registering for a program, making a
              payment or engaging our services, you agree to these Terms &amp; Conditions.
            </p>
            <p>
              If you do not agree with these terms, please discontinue using the relevant website or
              service.
            </p>
            <p>
              These terms apply to individuals, customers, businesses, clients, students, applicants
              and other users of our services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              2. About {siteConfig.name}
            </h2>
            <p>
              {siteConfig.name} provides technology and digital business solutions, including:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Website and web application development.</li>
              <li>Mobile application development.</li>
              <li>Artificial Intelligence and Machine Learning solutions.</li>
              <li>SaaS product development.</li>
              <li>UI/UX design.</li>
              <li>Custom software development.</li>
              <li>Cloud and DevOps services.</li>
              <li>Digital marketing and SEO.</li>
              <li>Branding and graphic design.</li>
              <li>E-commerce development.</li>
              <li>CRM and ERP solutions.</li>
              <li>Business automation.</li>
              <li>Career assistance and educational programs.</li>
              <li>Recruitment and internship opportunities.</li>
            </ul>
            <p>
              Specific services, deliverables, pricing and timelines may vary according to the
              individual agreement.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              3. Website Usage and User Responsibilities
            </h2>
            <p>Users agree to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Provide accurate and genuine information.</li>
              <li>Use the website only for lawful purposes.</li>
              <li>Maintain the confidentiality of their account credentials.</li>
              <li>Avoid unauthorized access to our systems and portals.</li>
              <li>Avoid submitting fraudulent, misleading or harmful information.</li>
              <li>Respect intellectual property rights.</li>
              <li>Avoid spam, scraping, malicious code or attempts to disrupt website operations.</li>
            </ul>
            <p>
              We reserve the right to restrict or suspend access where there is reasonable evidence
              of misuse, fraud, security threats or violation of these terms, subject to applicable
              law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              4. Service Agreements and Project Scope
            </h2>
            <p>
              For custom software, website, mobile application, AI and other development projects,
              the scope of work will be defined through an appropriate written agreement.
            </p>
            <p>Depending on the engagement, this may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Project proposal.</li>
              <li>Statement of Work (SOW).</li>
              <li>Master Service Agreement (MSA).</li>
              <li>Project quotation.</li>
              <li>Approved technical specifications.</li>
              <li>Written milestone agreement.</li>
            </ul>
            <p>
              The applicable signed or mutually accepted project agreement will govern
              project-specific deliverables, pricing, deadlines and responsibilities.
            </p>
            <p>
              Any conflict between these website terms and a separately signed project agreement
              will be resolved according to the agreed contractual precedence in that agreement.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">5. Payments and Billing</h2>
            <p>
              Customers must pay the applicable charges according to the agreed pricing and payment
              schedule.
            </p>
            <p>Payment structures may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Full upfront payment.</li>
              <li>Advance payment.</li>
              <li>Milestone-based payments.</li>
              <li>Monthly or recurring service charges.</li>
              <li>Subscription-based payments.</li>
              <li>Other mutually agreed payment arrangements.</li>
            </ul>
            <p>
              Applicable taxes, including GST where legally applicable, will be disclosed in
              invoices or at checkout.
            </p>
            <p>
              Payments may be processed through Razorpay or other authorized payment providers.
            </p>
            <p>
              Customers are responsible for ensuring that payment information and transaction
              details are accurate.
            </p>
            <p>
              We may temporarily suspend further service delivery where an agreed payment remains
              overdue, subject to the applicable agreement and law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              6. Project Milestones and Deliverables
            </h2>
            <p>
              For projects involving multiple development stages, deliverables may be divided into
              milestones.
            </p>
            <p>Each milestone may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Defined features or functionalities.</li>
              <li>Development and testing activities.</li>
              <li>Review and approval stages.</li>
              <li>Delivery timelines.</li>
              <li>Associated payment obligations.</li>
            </ul>
            <p>
              Work on subsequent milestones may depend on completion, approval or payment of
              previous milestones as specified in the project agreement.
            </p>
            <p>
              A milestone is not automatically considered incomplete merely because the client
              requests additional features that were not included in its original scope.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              7. Scope Changes and Additional Requirements
            </h2>
            <p>
              Any feature, modification, integration or additional requirement outside the agreed
              project scope will be treated as a Change Request.
            </p>
            <p>Change Requests may result in:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Additional development charges.</li>
              <li>Revised project timelines.</li>
              <li>Additional testing requirements.</li>
              <li>Changes to previously approved deliverables.</li>
            </ul>
            <p>
              Softverra will provide an updated estimate or written confirmation before proceeding
              with chargeable additional work.
            </p>
            <p>
              We are not obligated to provide unlimited revisions or additional features outside the
              agreed scope.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              8. Client Responsibilities and Dependencies
            </h2>
            <p>Successful project delivery requires reasonable cooperation from the client.</p>
            <p>Clients are responsible for:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Providing accurate project requirements.</li>
              <li>Supplying necessary content, images and documentation.</li>
              <li>Providing required third-party access and credentials securely.</li>
              <li>Reviewing submitted deliverables.</li>
              <li>Providing timely feedback and approvals.</li>
              <li>Making payments according to the agreed schedule.</li>
            </ul>
            <p>
              If a client delays required information, feedback, approvals or access, project
              timelines may be reasonably adjusted.
            </p>
            <p>
              Any material delay or additional cost caused by such dependencies will be communicated
              to the client.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              9. Intellectual Property Rights
            </h2>
            <p>
              Unless otherwise agreed in a written contract, ownership of specifically commissioned
              and custom-developed deliverables transfers to the client only after receipt of the
              complete and final payment for the applicable engagement.
            </p>
            <p>
              Until the required payment is received, applicable ownership and licensing rights
              remain with {siteConfig.name}, subject to applicable law and third-party rights.
            </p>
            <p>
              Softverra retains ownership of its pre-existing intellectual property, including:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Internal frameworks.</li>
              <li>Reusable components.</li>
              <li>Development utilities.</li>
              <li>General-purpose libraries.</li>
              <li>Templates and tools.</li>
              <li>Technical methods and know-how.</li>
            </ul>
            <p>
              Where such materials are incorporated into a delivered project, the client receives the
              licence expressly agreed in the project contract.
            </p>
            <p>
              Third-party software, open-source packages, fonts, images, APIs and other licensed
              materials remain subject to their respective licence terms.
            </p>
            <p>
              Clients must ensure they have appropriate rights to any content, materials or
              intellectual property supplied to Softverra.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              10. Project Delivery, Testing and Acceptance
            </h2>
            <p>
              Project delivery dates are based on the agreed scope, availability of required
              resources and timely client cooperation.
            </p>
            <p>
              We aim to deliver services according to agreed specifications and reasonable
              professional standards.
            </p>
            <p>
              Where applicable, clients will receive an opportunity to review and test submitted
              deliverables.
            </p>
            <p>
              Any acceptance procedure, testing period, defect reporting process and correction
              obligations will be specified in the project agreement.
            </p>
            <p>
              Minor issues that do not materially affect agreed functionality will be handled
              according to the agreed support and maintenance terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              11. Third-Party Services and External Dependencies
            </h2>
            <p>Some projects may require third-party services, including:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Cloud hosting.</li>
              <li>Domain registration.</li>
              <li>Payment gateways.</li>
              <li>External APIs.</li>
              <li>Software subscriptions.</li>
              <li>Messaging and communication platforms.</li>
              <li>App stores and deployment platforms.</li>
            </ul>
            <p>
              These services may have independent pricing, technical restrictions, availability
              policies and terms.
            </p>
            <p>
              Softverra is not responsible for outages, pricing changes, policy changes or failures
              caused by independent third-party providers beyond our reasonable control.
            </p>
            <p>
              Any third-party costs charged to clients will be disclosed or agreed upon before
              commitment wherever reasonably practicable.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">12. Support and Maintenance</h2>
            <p>
              Support, maintenance, bug fixes and future upgrades are governed by the applicable
              service agreement.
            </p>
            <p>
              Unless expressly included in the purchased service, ongoing maintenance, hosting,
              infrastructure charges, feature enhancements and additional development are not
              automatically included.
            </p>
            <p>We may offer separate maintenance packages or support agreements.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              13. Career Assistance and Educational Programs
            </h2>
            <p>
              Softverra may offer career assistance, training, internships, educational resources and
              related programs.
            </p>
            <p>
              Program details, eligibility, fees and included services will be disclosed before
              enrollment.
            </p>
            <p>
              Career assistance may include profile reviews, resume feedback, guidance sessions and
              other specified activities.
            </p>
            <p>Participation does not guarantee:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Employment.</li>
              <li>Job placement.</li>
              <li>Interview selection.</li>
              <li>Internship selection.</li>
              <li>Salary or compensation.</li>
              <li>Admission to another organization.</li>
            </ul>
            <p>Applicants and participants must provide genuine and accurate information.</p>
            <p>Submission of an application does not guarantee acceptance or selection.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              14. Recruitment and Internship Applications
            </h2>
            <p>
              Applications submitted through our website are reviewed according to relevant role
              requirements and organizational needs.
            </p>
            <p>
              Softverra reserves the right to shortlist, reject or discontinue consideration of
              applications based on legitimate recruitment criteria.
            </p>
            <p>Submitting an application does not create an employment relationship.</p>
            <p>
              Any employment or internship engagement will be governed by a separate offer letter,
              internship agreement or applicable written arrangement.
            </p>
            <p>
              We will not request payments as a condition of obtaining an ordinary employment
              opportunity unless a separately disclosed and lawful paid program is involved.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              15. Consultation and Appointment Bookings
            </h2>
            <p>Consultation services may require advance booking or payment.</p>
            <p>Users must provide accurate contact information and attend scheduled appointments.</p>
            <p>
              Rescheduling arrangements, cancellation conditions and consultation scope will be
              communicated during booking.
            </p>
            <p>
              If Softverra cannot provide a confirmed consultation due to an internal issue, we will
              offer an appropriate alternative arrangement or applicable refund.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">16. Refunds and Cancellations</h2>
            <p>Payments are subject to our separate Refund &amp; Cancellation Policy.</p>
            <p>
              Our general principle is that change-of-mind cancellations do not automatically
              qualify for refunds.
            </p>
            <p>
              However, refunds may apply where Softverra fails to provide the promised service due
              to its own inability to deliver, where duplicate payments occur or where applicable
              law requires a remedy.
            </p>
            <p>
              Project-specific cancellation and milestone conditions will be governed by the
              applicable written agreement, subject to statutory rights.
            </p>
            <p>Please read our complete Refund &amp; Cancellation Policy:</p>
            <p>
              <Link href="/refund-policy" className="font-semibold text-blue-600 underline">
                https://www.softverra.tech/refund-policy
              </Link>
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">17. Confidentiality</h2>
            <p>
              Both parties should take reasonable steps to protect confidential business, technical
              and project information received during an engagement.
            </p>
            <p>
              Confidential information must not be disclosed to unauthorized parties except where:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Disclosure is authorized by the relevant party.</li>
              <li>
                Disclosure is necessary to perform agreed services under appropriate safeguards.
              </li>
              <li>Disclosure is required by law.</li>
              <li>
                Information is already publicly available without breach of confidentiality.
              </li>
            </ul>
            <p>
              Specific confidentiality obligations may be established through a separate NDA or
              project agreement.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              18. Account Security and Portal Access
            </h2>
            <p>
              Users accessing client, student, employee or other restricted portals are responsible
              for protecting their login credentials.
            </p>
            <p>
              Users must not share accounts or attempt to access another person&apos;s information
              without authorization.
            </p>
            <p>
              We may suspend access where necessary to investigate security incidents, fraudulent
              activity or unauthorized access, subject to applicable law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">19. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by applicable law, {siteConfig.name} will not be
              liable for indirect, incidental, special or consequential losses arising from the use
              of our website or services.
            </p>
            <p>
              This does not exclude liability that cannot legally be excluded or limited, including
              applicable statutory consumer rights, fraud, wilful misconduct or other
              non-excludable liabilities.
            </p>
            <p>
              For business-to-business engagements, any agreed limitation of liability will be
              specified in the applicable project agreement.
            </p>
            <p>
              Nothing in these terms removes a remedy that a customer is entitled to under
              applicable law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              20. Service Availability and Force Majeure
            </h2>
            <p>We aim to maintain reliable website and service availability.</p>
            <p>
              However, temporary interruptions may occur due to maintenance, infrastructure
              failures, internet disruptions, cybersecurity incidents or circumstances outside our
              reasonable control.
            </p>
            <p>
              Neither party will be treated as automatically in breach for delays caused by genuine
              circumstances beyond reasonable control, subject to applicable law and the relevant
              agreement.
            </p>
            <p>
              The affected party should communicate the situation and take reasonable steps to
              minimize its impact.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              21. Suspension and Termination
            </h2>
            <p>
              We may suspend or terminate access to a service where there is a material breach of
              these terms or an applicable agreement, subject to appropriate notice and applicable
              law.
            </p>
            <p>
              Clients may terminate project engagements according to the cancellation and
              termination provisions of their written agreements.
            </p>
            <p>
              Termination does not automatically remove outstanding payment obligations for work
              properly completed or other amounts lawfully payable.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              22. Privacy and Personal Information
            </h2>
            <p>Personal information is handled according to our Privacy Policy.</p>
            <p>Please review:</p>
            <p>
              <Link href="/privacy-policy" className="font-semibold text-blue-600 underline">
                https://www.softverra.tech/privacy-policy
              </Link>
            </p>
            <p>
              Users may submit applicable privacy requests through our designated privacy contact
              channels.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">23. Dispute Resolution</h2>
            <p>
              We encourage customers and clients to contact us first to resolve complaints or
              disagreements through good-faith communication.
            </p>
            <p>
              Where a dispute cannot be resolved informally, the parties may pursue remedies
              available under applicable Indian law.
            </p>
            <p>
              Nothing in this clause prevents a consumer from approaching a competent consumer forum
              or authority where legally entitled to do so.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              24. Governing Law and Jurisdiction
            </h2>
            <p>These Terms &amp; Conditions are governed by the laws of India.</p>
            <p>
              Subject to mandatory statutory jurisdiction and applicable consumer protection laws,
              courts of competent jurisdiction in Ahmedabad, Gujarat, India, will have jurisdiction
              over disputes arising from these terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">25. Changes to These Terms</h2>
            <p>
              {siteConfig.name} may update these Terms &amp; Conditions to reflect changes in
              services, business operations, technology or applicable legal requirements.
            </p>
            <p>
              Revised terms will be published on this page with an updated effective or revision
              date.
            </p>
            <p>Material changes will be communicated where required by applicable law.</p>
            <p>
              Continued use of services after an effective update will be subject to applicable legal
              requirements concerning notice and acceptance.
            </p>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-600" />
              26. Contact Information
            </h2>
            <p className="text-sm">
              For questions concerning these Terms &amp; Conditions, contact:
            </p>
            <div className="text-sm text-foreground space-y-1 pt-1">
              <p>
                <strong>Business Name:</strong> {siteConfig.name}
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
                <strong>Operating Location:</strong> {siteConfig.address}
              </p>
              <p>
                <strong>Postal Address:</strong> [Insert complete business address]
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
            </div>
            <div className="pt-2 border-t border-border text-sm space-y-1">
              <p className="font-semibold text-foreground">
                Thank you for choosing {siteConfig.name}.
              </p>
              <p className="text-muted-foreground">
                We believe in transparent communication, professional service delivery and fair
                business relationships.
              </p>
            </div>
          </section>
        </div>

        <div className="pt-4 border-t border-border flex flex-wrap gap-5 text-sm">
          <Link href="/refund-policy" className="font-semibold text-blue-600 hover:underline">
            Refund &amp; Cancellation Policy
          </Link>
          <Link href="/privacy-policy" className="font-semibold text-blue-600 hover:underline">
            Privacy Policy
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
