import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/config/seo";
import { CheckCircle2, XCircle, ShieldAlert, Clock, Mail } from "lucide-react";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund & Cancellation Policy",
  description:
    "Clear, transparent Refund & Cancellation Policy for Softverra Technologies services, software projects, training, consultations, and the Career Assistance Program.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-4xl space-y-10">
        {/* Header */}
        <div className="space-y-3 border-b border-border pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
            Refund &amp; Cancellation Policy
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Refund &amp; Cancellation Policy — {siteConfig.name}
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
              The Short Version (TL;DR)
            </h2>
            <span className="text-xs text-muted-foreground">100% transparent</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 rounded-xl bg-background/80 border border-emerald-200/70 dark:border-emerald-900/50 p-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-foreground">When refunds apply</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Internal delivery failure from our side, duplicate charges, verified technical
                  payment failures, or where required by applicable law.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-background/80 border border-border/60 p-4">
              <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-foreground">When payments are final</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  No change-of-mind refunds once confirmed and resources are allocated, no refunds
                  for unavailability/no-show, or completed/commenced work.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-8 text-sm sm:text-base leading-relaxed text-muted-foreground">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">1. Introduction</h2>
            <p>
              At {siteConfig.name}, we aim to provide transparent pricing, professional services and
              clear payment conditions.
            </p>
            <p>
              This Refund &amp; Cancellation Policy explains when customers may request
              cancellations, when refunds are available, and how refund requests are reviewed and
              processed.
            </p>
            <p>This policy applies to payments made for:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Career Assistance Programs.</li>
              <li>Training and educational programs.</li>
              <li>Software development projects.</li>
              <li>Website and mobile application development.</li>
              <li>AI and SaaS development services.</li>
              <li>Consultation and professional services.</li>
              <li>Digital marketing and branding services.</li>
              <li>Other paid services offered by {siteConfig.name}.</li>
            </ul>
            <p>
              By making a payment, customers acknowledge that they have reviewed the relevant service
              description, pricing and applicable cancellation conditions.
            </p>
            <p>
              Nothing in this policy limits any mandatory consumer rights or other remedies available
              under applicable law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">2. Our Core Refund Principle</h2>
            <p>
              Payments made to {siteConfig.name} are generally final once a service has been
              confirmed and resources have been allocated.
            </p>
            <p>
              We do not provide refunds merely because a customer changes their mind, becomes
              unavailable, no longer requires the service or decides not to continue.
            </p>
            <p>
              However, we take responsibility when we are unable to fulfil our own confirmed service
              commitments.
            </p>
            <p className="font-semibold text-foreground">A refund may be approved when:</p>
            <ol className="list-decimal pl-5 space-y-1.5">
              <li>
                Softverra fails to provide the promised service due to an internal operational
                failure.
              </li>
              <li>
                Softverra cannot fulfil an agreed service and cannot offer an acceptable alternative.
              </li>
              <li>A customer is charged more than once for the same transaction.</li>
              <li>
                A verified technical payment failure results in a debit without a corresponding
                confirmed order or service.
              </li>
              <li>
                A refund or other remedy is required under applicable law or the relevant written
                agreement.
              </li>
            </ol>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-foreground">
              3. Situations Eligible for Refunds
            </h2>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">
                A. Failure to Deliver from Softverra&apos;s Side
              </h3>
              <p>
                If {siteConfig.name} cannot initiate or provide a confirmed service within the
                agreed commencement or delivery timeline due to its own internal failure, the
                customer may request a refund for the affected undelivered service.
              </p>
              <p>
                Where no specific commencement timeline was agreed, the customer must be informed of
                a reasonable service commencement timeline before payment.
              </p>
              <p>
                If we cannot fulfil the service within the applicable commitment, we will offer an
                appropriate resolution, which may include:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>A revised delivery arrangement accepted by the customer.</li>
                <li>An alternative service accepted by the customer.</li>
                <li>A full refund for the affected undelivered service.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">B. Duplicate Payments</h3>
              <p>
                If a customer accidentally makes multiple payments for the same order or service,
                the duplicate amount will be refunded after transaction verification.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">
                C. Failed or Unconfirmed Transactions
              </h3>
              <p>
                If money is debited from a customer&apos;s account but the corresponding order or
                service is not confirmed because of a verified payment-processing error, we will
                investigate the transaction.
              </p>
              <p>
                Any amount confirmed as payable back to the customer will be refunded or otherwise
                resolved in accordance with applicable payment-system requirements.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">
                D. Service Adjustments &amp; Non-Refundable Variations
              </h3>
              <p>
                Refunds are strictly limited to cases where {siteConfig.name} is completely unable to
                deliver the confirmed service from our side (or in verified duplicate/failed
                payment cases).
              </p>
              <p>
                If a delivered service requires revisions, differs from expectations, or needs
                adjustments within the agreed scope, no refund will be issued; instead, we will
                provide appropriate correction, completion, or replacement of the work, subject only
                to mandatory requirements under applicable law.
              </p>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-foreground">
              4. Situations Not Eligible for Change-of-Mind Refunds
            </h2>
            <p>
              Subject to applicable law, refunds are not provided merely for the following reasons:
            </p>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">A. Change of Mind</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>The customer no longer wishes to use the service.</li>
                <li>The customer changes their career or business plans.</li>
                <li>The customer decides to purchase a different service.</li>
                <li>The customer changes personal preferences after purchasing.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">B. Customer Unavailability</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>The customer becomes busy.</li>
                <li>The customer is unavailable for a scheduled session.</li>
                <li>The customer does not respond to reasonable communication attempts.</li>
                <li>The customer misses a confirmed consultation or appointment.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">C. Incorrect Information</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Incorrect email address or mobile number.</li>
                <li>Invalid or incomplete registration information.</li>
                <li>Incorrect project requirements supplied by the customer.</li>
                <li>Failure to provide required documents or access.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">
                D. Completed or Commenced Services
              </h3>
              <p>A change-of-mind refund is not available simply because:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>A consultation has already been provided.</li>
                <li>A Career Assistance review has been completed.</li>
                <li>Training sessions or course content have already been delivered.</li>
                <li>Development work has commenced.</li>
                <li>A milestone has been completed and delivered.</li>
              </ul>
              <p>
                Any remaining undelivered portion will be assessed according to the applicable
                agreement and law.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              5. Career Assistance Program Refund Policy
            </h2>
            <p>Career Assistance Programs may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Resume and profile review.</li>
              <li>Career guidance.</li>
              <li>Professional feedback.</li>
              <li>Skill-gap identification.</li>
              <li>Personalized recommendations.</li>
              <li>Other services expressly described during registration.</li>
            </ul>
            <p>The program fee and included deliverables will be disclosed before payment.</p>
            <p>
              Once registration is confirmed and the service has commenced, a change-of-mind refund
              is generally unavailable.
            </p>
            <p>
              However, if Softverra cannot provide the confirmed Career Assistance service due to
              its own internal failure, the customer may qualify for a full refund where the service
              remains entirely undelivered.
            </p>
            <p>
              If only part of the agreed service has been delivered, the appropriate remedy will be
              assessed based on the undelivered portion, the agreement and applicable law.
            </p>
            <p>
              Payment for Career Assistance does not guarantee a job, interview, internship,
              placement or employment outcome.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-foreground">
              6. Software Development and Client Project Refund Policy
            </h2>
            <p>
              Software development projects operate under individually agreed project scopes,
              quotations and milestone arrangements.
            </p>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">A. Advance Payments</h3>
              <p>
                Advance payments may be used to reserve engineering resources, begin planning,
                conduct research and initiate project activities.
              </p>
              <p>
                Once work has commenced, an advance payment is not automatically refundable merely
                because the client decides to cancel.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">B. Milestone Payments</h3>
              <p>
                Payments are associated with the deliverables and work specified in the relevant
                milestone.
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Completed milestones remain payable according to the agreement.</li>
                <li>Work already performed may be accounted for according to the agreed commercial terms.</li>
                <li>Work on unstarted milestones will be assessed according to the applicable cancellation agreement.</li>
                <li>
                  Any refundable balance will be determined after accounting for amounts properly
                  payable.
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">C. Additional Development</h3>
              <p>
                Features, integrations or modifications outside the original scope may require
                separate estimates and approvals.
              </p>
              <p>
                The customer cannot demand a refund merely because additional features were not
                included in the original agreement.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">D. Client-Side Delays</h3>
              <p>
                If project delivery is delayed because the client does not provide required content,
                approvals, access or feedback, the project timeline may be adjusted accordingly.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">E. Softverra-Side Failure</h3>
              <p>
                If Softverra fails to deliver an agreed milestone due to its own inability to
                perform, the parties will assess completion, correction or an appropriate refund for
                the affected undelivered work.
              </p>
              <p>
                Project-specific signed agreements will govern where they provide more detailed
                cancellation and refund arrangements, subject to applicable law.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              7. Training, Courses and Educational Programs
            </h2>
            <p>
              Training and educational services may include live sessions, recorded content,
              learning materials, assignments and instructor support.
            </p>
            <p>
              Before payment, customers should review the program description, duration, fees and
              included facilities.
            </p>
            <p>
              A change of mind, missed session or personal scheduling issue does not automatically
              qualify for a refund.
            </p>
            <p>
              If Softverra cancels a paid program or cannot deliver the promised educational
              service, an appropriate refund or alternative arrangement will be offered.
            </p>
            <p>
              Any refund assessment for partially delivered programs will consider the undelivered
              portion and applicable legal obligations.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              8. Consultation and Appointment Cancellation
            </h2>
            <p>Consultations may require advance payment and confirmed appointment slots.</p>
            <p>
              Customers are expected to attend their scheduled appointments and provide accurate
              contact details.
            </p>
            <p>
              Missing an appointment or becoming unavailable does not automatically qualify for a
              refund.
            </p>
            <p>
              If Softverra cancels a confirmed appointment and cannot provide a mutually acceptable
              replacement, the customer may request a refund for the affected consultation.
            </p>
            <p>Any rescheduling options will be communicated at the time of booking.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              9. Third-Party Services and External Costs
            </h2>
            <p>Some projects may involve third-party services, including:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Domain registrations.</li>
              <li>Cloud hosting.</li>
              <li>API subscriptions.</li>
              <li>Software licences.</li>
              <li>External platform subscriptions.</li>
              <li>Third-party development tools.</li>
            </ul>
            <p>
              Where these costs have already been incurred or committed on behalf of a customer,
              their treatment will follow the applicable agreement and the provider&apos;s refund
              conditions.
            </p>
            <p>
              Any non-refundable third-party costs must be disclosed or agreed upon before
              commitment wherever reasonably practicable.
            </p>
            <p>
              This section does not remove any refund rights that cannot legally be excluded.
            </p>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              10. How to Request a Refund
            </h2>
            <p>
              Customers who believe they qualify for a refund can submit a request through our
              official email address.
            </p>
            <div className="text-sm text-foreground space-y-1">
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
                <strong>Suggested Email Subject:</strong> Refund Request - [Order ID / Payment ID]
              </p>
            </div>
            <p>Please include:</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Full name.</li>
              <li>Registered email address.</li>
              <li>Registered mobile number.</li>
              <li>Service or program purchased.</li>
              <li>Order ID or reference number.</li>
              <li>Razorpay Payment ID, if applicable.</li>
              <li>Payment date and amount.</li>
              <li>Reason for requesting the refund.</li>
              <li>Supporting transaction details or documents, if relevant.</li>
            </ol>
            <p>
              Our team may request additional information to verify the payment and assess the
              request.
            </p>
            <p>
              Submitting a refund request does not automatically mean the request has been approved.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              11. Refund Review and Processing Timeline
            </h2>
            <p>
              Refund requests will be reviewed after the required information and transaction
              details have been received.
            </p>
            <p>We aim to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Acknowledge refund requests within 2 business days.</li>
              <li>Complete the initial review within 5 business days where reasonably possible.</li>
              <li>Communicate the decision and any additional requirements.</li>
              <li>Initiate approved refunds promptly.</li>
            </ul>
            <div className="flex items-start gap-2.5 text-sm text-muted-foreground rounded-xl border border-border/70 bg-muted/40 p-4">
              <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                For approved refunds, we generally aim to initiate processing within{" "}
                <strong className="text-foreground">5–7 business days</strong>, subject to
                verification and payment-provider procedures.
              </span>
            </div>
            <p>
              The actual time taken for the refunded amount to appear in the customer&apos;s account
              may depend on the bank, card issuer, UPI provider or payment gateway.
            </p>
            <p>
              If a transaction is subject to a mandatory payment-system refund timeline, that
              timeline will take precedence.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">12. Refund Method</h2>
            <p>
              Approved refunds will generally be processed through the original payment method
              wherever supported.
            </p>
            <p>Customers may be asked to provide transaction verification information.</p>
            <p>
              We do not ask customers to disclose their UPI PIN, card CVV, banking password or OTP
              to process a refund.
            </p>
            <p>
              Refund confirmation or reference information may be shared through the registered
              communication channel.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              13. Cancellation by {siteConfig.name}
            </h2>
            <p>
              In exceptional situations, Softverra may be unable to continue a confirmed service
              because of operational, technical or other legitimate circumstances.
            </p>
            <p>
              In such cases, we will communicate with the customer and determine an appropriate
              resolution.
            </p>
            <p>
              Depending on the nature of the service and work already completed, this may include:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Rescheduling.</li>
              <li>An alternative service accepted by the customer.</li>
              <li>Completion through an agreed alternative arrangement.</li>
              <li>A full or proportionate refund for the affected undelivered service.</li>
            </ul>
            <p>
              We will not charge customers for services that were not provided where a refund or
              other remedy is legally required.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              14. Chargebacks and Payment Disputes
            </h2>
            <p>
              Customers are encouraged to contact {siteConfig.name} first if they experience a
              payment issue.
            </p>
            <p>
              We will investigate genuine payment concerns and provide relevant transaction
              information.
            </p>
            <p>
              Customers retain the right to raise a dispute through their bank, payment provider or
              applicable consumer authority.
            </p>
            <p>
              We will cooperate with legitimate payment investigations and provide supporting records
              where required.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              15. Policy Exceptions and Legal Rights
            </h2>
            <p>
              This policy is subject to applicable Indian laws and regulations, including relevant
              consumer protection and payment-system requirements.
            </p>
            <p>Nothing in this policy is intended to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Exclude mandatory statutory refund rights.</li>
              <li>Remove legal remedies for deficient services or unfair trade practices.</li>
              <li>Prevent a customer from approaching a competent authority.</li>
              <li>Override a more favourable mandatory legal entitlement.</li>
            </ul>
            <p>
              Each request will be evaluated according to its facts, the agreed service terms and
              applicable law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">16. Changes to This Policy</h2>
            <p>
              {siteConfig.name} may revise this policy when our services, payment arrangements or
              legal requirements change.
            </p>
            <p>
              The updated policy will be published on this page with a revised Last Updated date.
            </p>
            <p>Material changes will be communicated where required by law.</p>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-600" />
              17. Contact Information
            </h2>
            <p className="text-sm">For refund, cancellation and payment-related inquiries:</p>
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
              <p className="font-semibold text-foreground">{siteConfig.name}</p>
              <p className="text-muted-foreground">
                We believe in transparent payments, clearly defined services and fair business
                practices.
              </p>
              <p className="text-muted-foreground">Thank you for choosing {siteConfig.name}.</p>
            </div>
          </section>
        </div>

        <div className="pt-4 border-t border-border flex flex-wrap gap-5 text-sm">
          <Link href="/career-assistance" className="font-semibold text-blue-600 hover:underline">
            ← Career Assistance Program
          </Link>
          <Link href="/terms" className="font-semibold text-blue-600 hover:underline">
            Terms &amp; Conditions
          </Link>
          <Link href="/privacy-policy" className="font-semibold text-blue-600 hover:underline">
            Privacy Policy
          </Link>
          <Link href="/data-deletion" className="font-semibold text-muted-foreground hover:text-foreground">
            Data Deletion Request
          </Link>
        </div>
      </Container>
    </Section>
  );
}
