import type { StaticRoute } from "@/lib/i18n/routing";

/**
 * Structure of the landing page. All user-facing text lives in
 * `messages/<locale>.json` under `home.*`; this file only holds keys,
 * icons and canonical routes.
 */
export const HOME_CONTENT = {
  hero: { cta: { href: "/candles" } },
  trust: [
    { icon: "droplet", key: "handcast" },
    { icon: "leaf", key: "scents" },
    { icon: "truck", key: "shipping" },
    { icon: "lock", key: "payment" },
  ],
  story: { paragraphs: ["origin", "craft"] },
  benefits: { items: ["handcast", "scents", "packaging"] },
  scentGuide: { items: ["warm", "fresh", "floral", "woody"] },
  gift: { cta: { href: "/gift-sets" } },
} as const satisfies {
  hero: { cta: { href: StaticRoute } };
  gift: { cta: { href: StaticRoute } };
  [key: string]: unknown;
};
