import type { Metadata } from "next";
import { LegalDocument } from "@/components/layout/legal-document";

export const metadata: Metadata = { title: "Impressum" };

export default function Page() {
  return <LegalDocument slug="impressum" />;
}
