import { RootDocument } from "@/components/layout/root-document";
import { DEFAULT_LOCALE } from "@/lib/i18n/routing";
import "../globals.css";

// Studio and dev pages sit outside the locale segment.
export default function ToolsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument lang={DEFAULT_LOCALE}>{children}</RootDocument>;
}
