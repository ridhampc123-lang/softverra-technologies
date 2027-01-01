"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Container, Section } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/config/site";
import {
  getCareerAssistanceErrorMessage,
  submitCareerAssistanceDataDeletionRequest,
} from "@/lib/api/career-assistance-api";
import { CheckCircle2, Loader2, ShieldAlert, Trash2, FileCheck, Mail } from "lucide-react";
import { toast } from "sonner";

type RequestType = "career_assistance" | "general";

export default function DataDeletionPage() {
  const [requestType, setRequestType] = useState<RequestType>("career_assistance");
  const [registrationReference, setRegistrationReference] = useState("");
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requestType === "career_assistance" && !registrationReference.trim()) {
      toast.error("Please enter your Career Assistance registration reference.");
      return;
    }
    if (!email.trim() || reason.trim().length < 5) {
      toast.error("Please enter your email and a brief reason (at least 5 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const refToSend =
        requestType === "career_assistance"
          ? registrationReference.trim()
          : registrationReference.trim() || "GENERAL-REQUEST";

      const res = await submitCareerAssistanceDataDeletionRequest({
        registrationReference: refToSend,
        email: email.trim(),
        reason: `[${requestType === "career_assistance" ? "Career Assistance" : "General Account/Inquiry"}] ${reason.trim()}`,
      });
      setSubmittedMsg(
        res?.message ||
          "Your data deletion request has been logged. Our privacy team will verify your identity and process it within 15–30 days."
      );
      toast.success("Data deletion request submitted.");
    } catch (err) {
      toast.error(getCareerAssistanceErrorMessage(err, "Unable to submit request."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-4xl space-y-10">
        <div className="space-y-3 border-b border-border pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
            Data Deletion Policy
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Data Deletion Policy — {siteConfig.name}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {siteConfig.name} · {siteConfig.address} · Effective Date: 31 December 2026 · Last
            Updated: 31 December 2026
          </p>
        </div>

        {/* 5-Step Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-border bg-card p-4 space-y-1">
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Step 1</p>
            <p className="text-sm font-bold text-foreground">Request Submission</p>
            <p className="text-xs text-muted-foreground">
              Submit a deletion request through the form below or our official email.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 space-y-1">
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Step 2</p>
            <p className="text-sm font-bold text-foreground">Identity Verification</p>
            <p className="text-xs text-muted-foreground">
              We aim to complete initial verification within 3 business days.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 space-y-1">
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Steps 3–5</p>
            <p className="text-sm font-bold text-foreground">Deletion &amp; Confirmation</p>
            <p className="text-xs text-muted-foreground">
              Eligible data is deleted or anonymized within 15–30 days after verification.
            </p>
          </div>
        </div>

        {/* What Gets Deleted vs Retained */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Trash2 className="w-4 h-4 text-blue-600" />
              <span>What Can Be Deleted</span>
            </div>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
              <li>Personal contact &amp; profile information</li>
              <li>Uploaded resumes/CVs, career &amp; student records</li>
              <li>Contact form submissions &amp; non-essential inquiry data</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <FileCheck className="w-4 h-4 text-amber-600" />
              <span>What May Need to Be Retained</span>
            </div>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
              <li>Payment references, order &amp; invoice records</li>
              <li>GST, tax &amp; accounting compliance records</li>
              <li>Records for disputes, security &amp; fraud prevention</li>
            </ul>
          </div>
        </div>

        {/* Interactive Data Deletion Request Form */}
        {submittedMsg ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 dark:border-emerald-900 p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400 font-bold">
              <CheckCircle2 className="w-5 h-5" />
              <span>Request Logged</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {submittedMsg}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-5 shadow-xs"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-foreground">
                Submit a Data Deletion Request
              </h2>
              <p className="text-xs text-muted-foreground">
                Use this official form or email{" "}
                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=Data%20Deletion%20Request`}
                  className="text-blue-600 underline font-semibold"
                >
                  {siteConfig.contactEmail}
                </a>
                .
              </p>
            </div>

            {/* Request Type Toggle */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground">
                Request Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRequestType("career_assistance")}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                    requestType === "career_assistance"
                      ? "border-blue-600 bg-blue-600/10 text-blue-600"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Career Assistance Program
                </button>
                <button
                  type="button"
                  onClick={() => setRequestType("general")}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                    requestType === "general"
                      ? "border-blue-600 bg-blue-600/10 text-blue-600"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Contact / Job / Student / Client Data
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground">
                {requestType === "career_assistance"
                  ? "Registration Reference *"
                  : "Reference ID (Optional)"}
              </label>
              <Input
                value={registrationReference}
                onChange={(e) => setRegistrationReference(e.target.value)}
                placeholder={
                  requestType === "career_assistance"
                    ? "e.g. NX-CAP-20261215-A1B2C3"
                    : "Application ID, Invoice ID, or leave blank"
                }
                required={requestType === "career_assistance"}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground">
                Registered Email Address *
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground">
                Reason / Details *
              </label>
              <Textarea
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please confirm which data (resume, profile, inquiry) you would like deleted or anonymized."
                required
              />
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-border p-3.5 flex items-start gap-2.5 text-xs text-muted-foreground">
              <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                For faster verification, you can also email{" "}
                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=Data%20Deletion%20Request`}
                  className="text-blue-600 underline font-semibold inline-flex items-center gap-1"
                >
                  <Mail className="w-3 h-3" />
                  {siteConfig.contactEmail}
                </a>{" "}
                directly from your registered email address.
              </span>
            </div>

            <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting Request...
                </>
              ) : (
                "Submit Data Deletion Request"
              )}
            </Button>
          </form>
        )}

        {/* Full 15-Section Data Deletion Policy */}
        <div className="space-y-8 text-sm sm:text-base leading-relaxed text-muted-foreground pt-4 border-t border-border">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">1. Introduction</h2>
            <p>
              At {siteConfig.name}, we respect your privacy and understand that you may want your
              personal information removed from our systems.
            </p>
            <p>
              This Data Deletion Policy explains how you can request deletion of your personal
              information, how we verify requests and how we handle information that must legally be
              retained.
            </p>
            <p>This policy applies to users of:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Our official website.</li>
              <li>Career Assistance Programs.</li>
              <li>Recruitment and internship applications.</li>
              <li>Student and educational programs.</li>
              <li>Client portals.</li>
              <li>Employee portals.</li>
              <li>Consultation and contact forms.</li>
              <li>Other services operated by {siteConfig.name}.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-foreground">
              2. What Information Can Be Deleted?
            </h2>
            <p>
              Subject to applicable law and legitimate retention requirements, you may request
              deletion of:
            </p>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">A. Personal Information</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Full name.</li>
                <li>Personal email address.</li>
                <li>Mobile and WhatsApp number.</li>
                <li>Profile information.</li>
                <li>Personal contact details.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">
                B. Career and Recruitment Information
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Uploaded resumes and CVs.</li>
                <li>Educational qualifications.</li>
                <li>Professional experience.</li>
                <li>Skills and portfolio information.</li>
                <li>GitHub and LinkedIn links.</li>
                <li>Job and internship application information.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">C. Student Information</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Student profiles.</li>
                <li>Course-related personal information.</li>
                <li>Uploaded assignments and documents.</li>
                <li>Educational profile information.</li>
                <li>Parent or guardian contact information.</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-foreground">
                D. Client and Contact Information
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Contact form submissions.</li>
                <li>Project inquiry information.</li>
                <li>Uploaded project documents.</li>
                <li>Non-essential communication records.</li>
                <li>Other personal information no longer required for the relevant purpose.</li>
              </ul>
            </div>

            <p>
              The deletion of project or account information may affect access to certain services or
              records.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              3. Information That May Need to Be Retained
            </h2>
            <p>
              Certain records may need to be retained for legal, financial, security or contractual
              purposes.
            </p>
            <p>These may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Payment transaction references.</li>
              <li>Order and invoice records.</li>
              <li>Applicable GST and accounting documents.</li>
              <li>Records required for tax compliance.</li>
              <li>Records necessary for ongoing disputes or legal claims.</li>
              <li>Security and fraud-prevention records where legally justified.</li>
            </ul>
            <p>
              We will retain only the information reasonably necessary for the applicable purpose and
              retention period.
            </p>
            <p>
              Where possible, retained records will be restricted or separated from unnecessary
              personal profile information.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              4. Who Can Submit a Deletion Request?
            </h2>
            <p>A request may be submitted by:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>A registered customer.</li>
              <li>A Career Assistance participant.</li>
              <li>A job or internship applicant.</li>
              <li>A student.</li>
              <li>A client.</li>
              <li>An authorized representative.</li>
              <li>A parent or lawful guardian where legally appropriate.</li>
            </ul>
            <p>
              We may request additional verification to confirm the requester&apos;s identity or
              authority.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              5. How to Request Data Deletion
            </h2>
            <p>You can request deletion using our official Data Deletion Request form.</p>
            <p>
              <strong>Website:</strong>{" "}
              <Link href="/data-deletion" className="font-semibold text-blue-600 underline">
                https://www.softverra.tech/data-deletion
              </Link>
            </p>
            <p>
              Alternatively, email:{" "}
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=Data%20Deletion%20Request`}
                className="font-semibold text-blue-600 underline"
              >
                {siteConfig.contactEmail}
              </a>
            </p>
            <p>
              <strong>Suggested Email Subject:</strong> Data Deletion Request - [Registered Email /
              Reference]
            </p>
            <p>Please provide:</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Full name.</li>
              <li>Registered email address.</li>
              <li>Registered mobile number, if applicable.</li>
              <li>Service or account type.</li>
              <li>Registration or account reference, if available.</li>
              <li>Information you want deleted.</li>
              <li>Reason for the request, if you wish to provide one.</li>
            </ol>
            <p>
              A registration reference is not mandatory where we can verify your identity through
              other reasonable information.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">6. Verification Process</h2>
            <p>
              To protect users from unauthorized deletion requests, we may verify account ownership
              before proceeding.
            </p>
            <p>Verification may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Confirmation through the registered email address.</li>
              <li>Confirmation through the registered mobile number.</li>
              <li>Account ownership verification.</li>
              <li>Additional reasonable information where necessary.</li>
            </ul>
            <p>
              We will not request passwords, UPI PINs, card CVV numbers or banking credentials for
              deletion verification.
            </p>
            <p>
              Requests involving minors may require verification of a parent or lawful guardian
              where applicable.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              7. Data Deletion Processing Timeline
            </h2>
            <p>We aim to handle requests through the following process:</p>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">
                Step 1 — Request Submission
              </h3>
              <p>The user submits a deletion request through the website or official email.</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">
                Step 2 — Identity Verification
              </h3>
              <p>We verify the requester&apos;s identity and relevant account ownership.</p>
              <p>We aim to complete the initial verification within 3 business days.</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">
                Step 3 — Review and Processing
              </h3>
              <p>
                Our team identifies the relevant personal information and checks whether any
                information must be retained under applicable law.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">
                Step 4 — Deletion or Anonymization
              </h3>
              <p>
                Eligible information will be deleted or anonymized within 15–30 days after
                successful verification, where reasonably possible and subject to applicable legal
                requirements.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">Step 5 — Confirmation</h3>
              <p>
                We will communicate the outcome through the registered email address or another
                verified communication channel.
              </p>
            </div>
            <p>
              These are our target processing timelines, not a replacement for any shorter statutory
              deadline that may apply.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              8. What Happens After Deletion?
            </h2>
            <p>After a valid deletion request is processed:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Eligible personal profile information will be removed.</li>
              <li>Uploaded resumes and personal documents will be deleted from active storage.</li>
              <li>Eligible account information will be deleted or anonymized.</li>
              <li>Access to the relevant account or service may be discontinued.</li>
              <li>
                Information required for legal compliance may remain restricted in accordance with
                applicable retention obligations.
              </li>
            </ul>
            <p>
              Some information in encrypted backups or system logs may take additional time to
              expire under established retention procedures.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">9. Third-Party Services</h2>
            <p>
              Some information may have been processed by third-party providers involved in
              delivering our services.
            </p>
            <p>These may include:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Payment gateways.</li>
              <li>Cloud storage providers.</li>
              <li>Hosting providers.</li>
              <li>Email providers.</li>
              <li>Authentication platforms.</li>
              <li>Other authorized service providers.</li>
            </ul>
            <p>
              Where appropriate, we will take reasonable steps to communicate applicable deletion
              instructions to relevant processors, subject to their contractual obligations and
              legal requirements.
            </p>
            <p>
              Independent third parties may retain certain information under their own legal
              obligations and privacy policies.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              10. When a Deletion Request May Be Delayed or Restricted
            </h2>
            <p>A request may require additional review where:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Identity verification is incomplete.</li>
              <li>The account cannot be identified.</li>
              <li>Information is required for a pending transaction.</li>
              <li>Records must be retained under applicable law.</li>
              <li>A legal dispute or investigation requires preservation.</li>
              <li>The request concerns another person&apos;s information without authorization.</li>
            </ul>
            <p>
              If we cannot fully comply with a request, we will communicate the reason to the extent
              legally permitted.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              11. Data Deletion Does Not Automatically Cancel Services
            </h2>
            <p>Deleting personal information or closing an account does not automatically:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Cancel an existing project agreement.</li>
              <li>Remove outstanding payment obligations.</li>
              <li>Cancel a subscription.</li>
              <li>Reverse a completed transaction.</li>
              <li>Generate a refund.</li>
            </ul>
            <p>
              Customers who want to cancel a paid service or request a refund must follow the
              applicable service agreement and{" "}
              <Link href="/refund-policy" className="font-semibold text-blue-600 underline">
                Refund &amp; Cancellation Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">
              12. Request Status and Support
            </h2>
            <p>
              For questions about an existing deletion request, contact:{" "}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-semibold text-blue-600 underline"
              >
                {siteConfig.contactEmail}
              </a>
            </p>
            <p>Please include your request reference number, if available.</p>
            <p>We aim to acknowledge requests and status inquiries within 2 business days.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">13. Privacy and Security</h2>
            <p>
              We use reasonable organizational and technical safeguards to protect personal
              information during the deletion process.
            </p>
            <p>
              Access to deletion requests is restricted to authorized personnel who need the
              information to verify and process the request.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">14. Policy Updates</h2>
            <p>
              We may update this Data Deletion Policy to reflect changes in our services, systems,
              retention procedures or legal obligations.
            </p>
            <p>Revised versions will be published on this page with an updated revision date.</p>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-600" />
              15. Contact Information
            </h2>
            <div className="text-sm text-foreground space-y-1">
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
                Your information matters. We are committed to handling deletion requests
                responsibly, securely and transparently.
              </p>
            </div>
          </section>
        </div>

        <div className="pt-2 flex flex-wrap gap-5 text-sm">
          <Link href="/privacy-policy" className="font-semibold text-blue-600 hover:underline">
            Privacy Policy
          </Link>
          <Link href="/refund-policy" className="font-semibold text-blue-600 hover:underline">
            Refund &amp; Cancellation Policy
          </Link>
          <Link href="/terms" className="font-semibold text-blue-600 hover:underline">
            Terms &amp; Conditions
          </Link>
          <Link href="/contact" className="font-semibold text-muted-foreground hover:text-foreground">
            Contact Us
          </Link>
        </div>
      </Container>
    </Section>
  );
}
