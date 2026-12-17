import { defineRouting } from "next-intl/routing";

/** Locales the site is planned to support. Only `ENABLED_LOCALES` are served. */
export const PLANNED_LOCALES = ["de", "en"] as const;

/**
 * The single switch for live locales. Adding "en" here requires a complete
 * `pathnames` entry for it (enforced by the type below and by
 * tests/unit/i18n-routing.test.ts) and `messages/en.json`.
 */
export const ENABLED_LOCALES = ["de"] as const;

export const DEFAULT_LOCALE = "de";

export type Locale = (typeof ENABLED_LOCALES)[number];

/**
 * Canonical (internal, English) routes mapped to their public paths per
 * locale. German has no URL prefix; every other locale is prefixed
 * (`/en/candles`). Routes without a page file yet are listed on purpose so
 * later tasks do not revisit this config.
 */
export const routing = defineRouting({
  locales: ENABLED_LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "as-needed",
  localeCookie: false,
  pathnames: {
    "/": { de: "/" },
    "/shop": { de: "/shop" },
    "/candles": { de: "/kerzen" },
    "/sachets": { de: "/duftsaeckchen" },
    "/gift-sets": { de: "/geschenksets" },
    "/scents": { de: "/duefte" },
    "/product/[slug]": { de: "/produkt/[slug]" },
    "/cart": { de: "/warenkorb" },
    "/thank-you": { de: "/danke" },
    "/imprint": { de: "/impressum" },
    "/privacy": { de: "/datenschutz" },
    "/terms": { de: "/agb" },
    "/withdrawal": { de: "/widerruf" },
    "/shipping-payment": { de: "/versand-zahlung" },
  },
});

export type CanonicalRoute = keyof typeof routing.pathnames;
export type StaticRoute = Exclude<CanonicalRoute, `${string}[${string}`>;
export type ProductRoute = {
  pathname: "/product/[slug]";
  params: { slug: string };
};
export type AppHref = StaticRoute | ProductRoute;

export function isLocale(value: string | undefined): value is Locale {
  return (ENABLED_LOCALES as readonly string[]).includes(value ?? "");
}

/**
 * Returns `[route, locale]` pairs that have no public path. Must be empty for
 * every enabled locale.
 */
export function findMissingPathnames(
  pathnames: Record<string, string | Record<string, string | undefined>>,
  locales: readonly string[],
): [string, string][] {
  return Object.entries(pathnames).flatMap(([route, mapping]) =>
    locales.flatMap((locale): [string, string][] => {
      const path = typeof mapping === "string" ? mapping : mapping[locale];
      return typeof path === "string" && path.startsWith("/")
        ? []
        : [[route, locale]];
    }),
  );
}
