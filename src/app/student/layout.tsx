import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/config/seo";
import StudentShell from "./student-shell";

export const metadata: Metadata = createNoIndexMetadata("Student Portal");

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <StudentShell>{children}</StudentShell>;
}
