import localFont from "next/font/local";

// Self-hosted fonts (no Google Fonts CDN at runtime or build time).
// Licenses: Inter and Cormorant Garamond are both OFL, see app/fonts/*-LICENSE.txt.

export const fontSans = localFont({
  variable: "--font-sans",
  display: "swap",
  src: [
    { path: "./Inter-Regular.woff2", weight: "400", style: "normal" },
    { path: "./Inter-Medium.woff2", weight: "500", style: "normal" },
    { path: "./Inter-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./Inter-Bold.woff2", weight: "700", style: "normal" },
  ],
});

export const fontDisplay = localFont({
  variable: "--font-display",
  display: "swap",
  src: [
    {
      path: "./CormorantGaramond-Variable.ttf",
      weight: "300 700",
      style: "normal",
    },
  ],
});
