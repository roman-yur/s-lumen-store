import type { MetadataRoute } from "next";
import { publicPath } from "@/lib/i18n/metadata";
import { ENABLED_LOCALES, type StaticRoute } from "@/lib/i18n/routing";

/** Indexable canonical routes that have a page today. Extend as pages are added. */
export const SITEMAP_ROUTES: readonly StaticRoute[] = [
  "/",
  "/imprint",
  "/privacy",
  "/terms",
  "/withdrawal",
  "/shipping-payment",
];

/** One entry per route and enabled locale, built from the same route config as the links. */
export function buildSitemap(
  siteUrl: string | undefined,
  routes: readonly StaticRoute[] = SITEMAP_ROUTES,
): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  const base = siteUrl.replace(/\/+$/, "");
  return routes.flatMap((route) =>
    ENABLED_LOCALES.map((locale) => {
      const path = publicPath(route, locale);
      return {
        url: `${base}${path}`,
        ...(ENABLED_LOCALES.length > 1
          ? {
              alternates: {
                languages: Object.fromEntries(
                  ENABLED_LOCALES.map((l) => [
                    l,
                    `${base}${publicPath(route, l)}`,
                  ]),
                ),
              },
            }
          : {}),
      };
    }),
  );
}
