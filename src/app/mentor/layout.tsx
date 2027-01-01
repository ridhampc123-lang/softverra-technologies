import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/config/seo";
import MentorShell from "./mentor-shell";

export const metadata: Metadata = createNoIndexMetadata("Mentor Workspace");

export default function MentorLayout({ children }: { children: React.ReactNode }) {
  return <MentorShell>{children}</MentorShell>;
}
