import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/config/seo";
import EmployeeShell from "./employee-shell";

export const metadata: Metadata = createNoIndexMetadata("Employee Workspace");

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  return <EmployeeShell>{children}</EmployeeShell>;
}
