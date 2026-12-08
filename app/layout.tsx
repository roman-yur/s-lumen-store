import type { Metadata } from "next";
import { fontDisplay, fontSans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sasha Lumen",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" className={`${fontSans.variable} ${fontDisplay.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
