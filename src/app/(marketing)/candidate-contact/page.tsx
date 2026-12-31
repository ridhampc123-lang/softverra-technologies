import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { CandidateContactForm } from "@/components/sections/candidate-contact-form";

export const metadata: Metadata = buildPageMetadata({
  title: "Candidate Direct Contact — Softverra Technologies",
  description:
    "Connect directly with the Softverra Technologies talent and hiring team from LinkedIn or other platforms.",
  path: "/candidate-contact",
  keywords: [
    "Softverra candidate contact",
    "Softverra hiring",
    "Softverra LinkedIn contact",
  ],
});

export default function CandidateContactPage() {
  return <CandidateContactForm />;
}
