import type { Metadata } from "next";
import { getPathname } from "@/lib/i18n/navigation";
import {
  DEFAULT_LOCALE,
  ENABLED_LOCALES,
  type AppHref,
  type Locale,
} from "@/lib/i18n/routing";

/** Public path of `href` for `locale` (no host). */
export function publicPath(href: AppHref, locale: Locale): string {
  return getPathname({ href, locale } as Parameters<typeof getPathname>[0]);
}

export function getSiteUrl(): URL | undefined {
  const raw = process.env.SITE_URL;
  if (!raw) return undefined;
  try {
    return new URL(raw);
  } catch {
    return undefined;
  }
}

/**
 * Canonical URL and `alternates.languages` for enabled locales only, plus
 * `x-default` (the default locale). Paths are resolved against `metadataBase`.
 */
export function buildAlternates(
  href: AppHref,
  locale: Locale,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: publicPath(href, locale),
    languages: {
      ...Object.fromEntries(
        ENABLED_LOCALES.map((l) => [l, publicPath(href, l)]),
      ),
      "x-default": publicPath(href, DEFAULT_LOCALE),
    },
  };
}
