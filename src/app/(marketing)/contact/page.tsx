import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/config/seo";
import { ContactSection } from "@/components/sections";
import { Container, Section } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { Mail, Clock, ShieldCheck } from "lucide-react";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Us — Contact & Customer Support Policy",
  description:
    "Contact Softverra Technologies in Ahmedabad, Gujarat, India for custom software, web development, mobile apps, AI solutions, and customer support inquiries.",
  path: "/contact",
  keywords: [
    "contact Softverra Technologies",
    "software development inquiry India",
    "IT company Ahmedabad contact",
    "Softverra customer support policy",
  ],
});

export default function ContactPage() {
  return (
    <>
      <ContactSection headingAs="h1" />

      <Section className="py-12 sm:py-16 border-t border-border/60">
        <Container className="max-w-4xl space-y-10">
          {/* Header */}
          <div className="space-y-3 border-b border-border pb-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Contact &amp; Customer Support Policy
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Contact &amp; Customer Support Policy — {siteConfig.name}
            </h2>
            <p className="text-sm text-muted-foreground">
              {siteConfig.name} · {siteConfig.address} · Effective Date: 31 December 2026 · Last
              Updated: 31 December 2026
            </p>
          </div>

          <div className="space-y-8 text-sm sm:text-base leading-relaxed text-muted-foreground">
            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">1. Introduction</h3>
              <p>
                At {siteConfig.name}, we believe that clear communication and reliable customer
                support are essential to building professional relationships.
              </p>
              <p>
                This policy explains how customers, clients, candidates, students and other website
                visitors can contact us, request assistance, submit complaints and receive support.
              </p>
              <p>
                We aim to provide timely, professional and transparent communication across our
                services.
              </p>
            </section>

            <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-600" />
                2. Official Business Contact Information
              </h3>
              <p className="text-sm">
                For all official inquiries, please use the following contact details:
              </p>
              <div className="text-sm text-foreground space-y-1 pt-1">
                <p>
                  <strong>Business Name:</strong> {siteConfig.name}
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
                  <strong>Operating Location:</strong> {siteConfig.address}
                </p>
                <p>
                  <strong>Complete Business Address:</strong> [Insert complete business address]
                </p>
                <p>
                  <strong>Support Hours:</strong> Monday to Saturday, 10:00 AM – 7:00 PM IST
                </p>
                <p>
                  <strong>Regular Support Response Target:</strong> Within 24 business hours.
                </p>
              </div>
              <p className="text-xs text-muted-foreground pt-1">
                Please note that response times are targets and may vary depending on the nature and
                complexity of an inquiry.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-lg font-bold text-foreground">3. Types of Support We Provide</h3>
              <p>We accept inquiries relating to the following categories.</p>

              <div className="space-y-1.5">
                <h4 className="text-base font-semibold text-foreground">A. General Inquiries</h4>
                <p>
                  For questions about {siteConfig.name}, our company, services, website and business
                  operations.
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base font-semibold text-foreground">
                  B. Software Development and IT Services
                </h4>
                <p>For inquiries about:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Website development.</li>
                  <li>Mobile application development.</li>
                  <li>AI and Machine Learning solutions.</li>
                  <li>SaaS development.</li>
                  <li>Custom software.</li>
                  <li>UI/UX design.</li>
                  <li>Cloud and DevOps.</li>
                  <li>Digital marketing.</li>
                  <li>Branding and automation.</li>
                  <li>CRM, ERP and e-commerce solutions.</li>
                </ul>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base font-semibold text-foreground">
                  C. Existing Client Support
                </h4>
                <p>Existing clients may contact us regarding:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Active projects.</li>
                  <li>Project progress.</li>
                  <li>Deliverables and milestones.</li>
                  <li>Technical issues.</li>
                  <li>Required modifications.</li>
                  <li>Invoices and payments.</li>
                  <li>Project communication.</li>
                </ul>
                <p>
                  Where available, clients should use their authorized client portal for
                  project-specific requests.
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base font-semibold text-foreground">
                  D. Careers and Recruitment
                </h4>
                <p>Candidates may contact us regarding:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Job openings.</li>
                  <li>Internship opportunities.</li>
                  <li>Application submissions.</li>
                  <li>Recruitment updates.</li>
                  <li>Application-related questions.</li>
                </ul>
                <p>Submitting an inquiry does not guarantee shortlisting or employment.</p>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base font-semibold text-foreground">
                  E. Career Assistance and Educational Programs
                </h4>
                <p>Participants may contact us regarding:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Registration.</li>
                  <li>Program details.</li>
                  <li>Payment confirmation.</li>
                  <li>Session scheduling.</li>
                  <li>Learning resources.</li>
                  <li>Program-related support.</li>
                </ul>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base font-semibold text-foreground">
                  F. Payment and Refund Support
                </h4>
                <p>For payment-related inquiries, please provide:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Registered email address.</li>
                  <li>Order ID.</li>
                  <li>Payment ID.</li>
                  <li>Transaction date.</li>
                  <li>Amount paid.</li>
                  <li>Description of the issue.</li>
                </ul>
                <p className="font-medium text-foreground">
                  Never share your UPI PIN, card CVV, password or banking OTP with anyone claiming
                  to represent {siteConfig.name}.
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">4. Contact Form Guidelines</h3>
              <p>
                Our website may provide dedicated forms for project inquiries, candidate
                applications, consultations and other services.
              </p>
              <p>Users should:</p>
              <ol className="list-decimal pl-5 space-y-1">
                <li>Select the appropriate inquiry category.</li>
                <li>Provide accurate contact information.</li>
                <li>Explain their requirements clearly.</li>
                <li>Upload only relevant documents.</li>
                <li>Review their submission before sending.</li>
              </ol>
              <p>
                Please do not submit passwords, payment credentials, confidential third-party
                information or unnecessary sensitive personal information through general contact
                forms.
              </p>
              <p>
                By submitting a form, users acknowledge that their information will be handled
                according to our{" "}
                <Link href="/privacy-policy" className="font-semibold text-blue-600 underline">
                  Privacy Policy
                </Link>{" "}
                and applicable legal requirements.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">
                5. Customer Complaint Resolution
              </h3>
              <p>
                We encourage customers to contact us directly if they experience a service issue or
                have concerns about our operations.
              </p>
              <p>Our complaint-resolution process is:</p>
              <div className="space-y-2">
                <p>
                  <strong className="text-foreground">Step 1 — Submit a Complaint</strong>
                </p>
                <p>
                  Send an email to{" "}
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="font-semibold text-blue-600 underline"
                  >
                    {siteConfig.contactEmail}
                  </a>{" "}
                  with the subject: <strong>Customer Complaint – [Order ID / Project Reference]</strong>
                </p>
                <p>
                  <strong className="text-foreground">Step 2 — Acknowledgement</strong>
                </p>
                <p>We aim to acknowledge complaints within 48 business hours.</p>
                <p>
                  <strong className="text-foreground">Step 3 — Investigation</strong>
                </p>
                <p>
                  Our team reviews the complaint, relevant communications, payment details and
                  service records.
                </p>
                <p>
                  <strong className="text-foreground">Step 4 — Resolution</strong>
                </p>
                <p>
                  We communicate the outcome and any appropriate corrective action, subject to
                  applicable law and the relevant agreement.
                </p>
              </div>
              <p>
                We aim to resolve ordinary complaints within 15 business days where reasonably
                possible. More complex matters may require additional time, in which case we will
                provide an update.
              </p>
              <p>
                These target timelines do not replace any mandatory statutory grievance-resolution
                deadlines.
              </p>
            </section>

            <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                6. Grievance and Privacy Complaints
              </h3>
              <p className="text-sm">
                For privacy-related concerns, data protection requests or complaints about the
                handling of personal information, contact:
              </p>
              <div className="text-sm text-foreground space-y-1 pt-1">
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
                  <strong>Business:</strong> {siteConfig.name}
                </p>
                <p>
                  <strong>Address:</strong> [Insert complete business address]
                </p>
              </div>
              <p className="text-xs text-muted-foreground pt-1">
                We aim to acknowledge privacy grievances within 48 business hours and handle them
                within the applicable statutory timelines.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                7. Support Availability
              </h3>
              <p>Our regular support hours are:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong className="text-foreground">Monday – Saturday:</strong> 10:00 AM – 7:00 PM
                  IST
                </li>
                <li>
                  <strong className="text-foreground">Sunday and Public Holidays:</strong> Regular
                  support may be unavailable.
                </li>
              </ul>
              <p>
                Messages received outside support hours will generally be reviewed on the next
                working day.
              </p>
              <p>
                Critical service interruptions may be handled separately depending on the applicable
                service or maintenance agreement.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">8. Communication Channels</h3>
              <p>Customers may contact us through:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Official business email.</li>
                <li>Official phone number.</li>
                <li>WhatsApp contact.</li>
                <li>Website contact form.</li>
                <li>Authorized client or student portal, where available.</li>
              </ul>
              <p>
                Please communicate through official channels to help us verify your identity and
                maintain accurate support records.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">
                9. Communication and Response Expectations
              </h3>
              <p>To help us resolve inquiries efficiently:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Provide correct contact information.</li>
                <li>Include relevant order or project references.</li>
                <li>Explain the issue clearly.</li>
                <li>Avoid submitting duplicate support requests.</li>
                <li>Respond to reasonable verification requests.</li>
              </ul>
              <p>
                We aim to maintain professional and respectful communication with every customer.
              </p>
              <p>We also expect users to communicate respectfully with our support team.</p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">
                10. Privacy and Information Handling
              </h3>
              <p>Information submitted through contact and support channels may be used to:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Respond to inquiries.</li>
                <li>Investigate complaints.</li>
                <li>Provide requested services.</li>
                <li>Verify payments.</li>
                <li>Maintain support records.</li>
                <li>Meet applicable legal obligations.</li>
              </ul>
              <p>
                Personal information will be handled according to our{" "}
                <Link href="/privacy-policy" className="font-semibold text-blue-600 underline">
                  Privacy Policy
                </Link>
                .
              </p>
              <p>
                Privacy Policy:{" "}
                <Link href="/privacy-policy" className="font-semibold text-blue-600 underline">
                  https://www.softverra.tech/privacy-policy
                </Link>
              </p>
              <p>
                Data Deletion:{" "}
                <Link href="/data-deletion" className="font-semibold text-blue-600 underline">
                  https://www.softverra.tech/data-deletion
                </Link>
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">
                11. Payment and Refund Inquiries
              </h3>
              <p>
                For payment confirmation, transaction failures, duplicate charges and refund
                requests, contact:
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
                <strong>Suggested Subject:</strong> Payment Support – [Payment ID]
              </p>
              <p>
                Refund eligibility is determined under our{" "}
                <Link href="/refund-policy" className="font-semibold text-blue-600 underline">
                  Refund &amp; Cancellation Policy
                </Link>{" "}
                and applicable law.
              </p>
              <p>
                Refund Policy:{" "}
                <Link href="/refund-policy" className="font-semibold text-blue-600 underline">
                  https://www.softverra.tech/refund-policy
                </Link>
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">
                12. External Communication and Impersonation
              </h3>
              <p>
                {siteConfig.name} is not responsible for unauthorized individuals impersonating our
                representatives.
              </p>
              <p>
                Customers should verify business communications through our official contact
                channels.
              </p>
              <p>
                We will never ask users to disclose their UPI PIN, banking passwords, card CVV or
                OTP for ordinary support or refund processing.
              </p>
              <p>
                Please report suspected impersonation or fraudulent communications to our official
                email address.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">13. Updates to This Policy</h3>
              <p>
                {siteConfig.name} may revise this policy to reflect changes in business contact
                details, support procedures, services or applicable legal requirements.
              </p>
              <p>
                The latest version will be published on this page with an updated revision date.
              </p>
            </section>

            <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
              <h3 className="text-lg font-bold text-foreground">14. Contact Us</h3>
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
                <p>
                  <strong>Complete Business Address:</strong> [Insert complete business address]
                </p>
                <p>
                  <strong>Support Hours:</strong> Monday – Saturday, 10:00 AM – 7:00 PM IST
                </p>
              </div>
              <div className="pt-2 border-t border-border text-sm space-y-1">
                <p className="font-semibold text-foreground">{siteConfig.name}</p>
                <p className="text-muted-foreground">
                  We are committed to professional communication, transparent support and reliable
                  customer relationships.
                </p>
                <p className="text-muted-foreground">Thank you for connecting with us.</p>
              </div>
            </section>
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap gap-5 text-sm">
            <Link href="/privacy-policy" className="font-semibold text-blue-600 hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="font-semibold text-blue-600 hover:underline">
              Terms &amp; Conditions
            </Link>
            <Link href="/refund-policy" className="font-semibold text-blue-600 hover:underline">
              Refund &amp; Cancellation Policy
            </Link>
            <Link href="/data-deletion" className="font-semibold text-blue-600 hover:underline">
              Data Deletion Request
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
