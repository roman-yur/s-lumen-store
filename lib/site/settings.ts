import { z } from "zod";
import { localizedTextSchema, pickLocalized } from "@/lib/i18n/localized";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/routing";
import { sanityFetch } from "@/lib/sanity/fetch";

const settingsSchema = z.object({
  shopName: localizedTextSchema.nullish(),
  shopDescription: localizedTextSchema.nullish(),
  contactEmail: z.string().nullish(),
  announcementText: localizedTextSchema.nullish(),
  freeShippingThreshold: z.number().nullish(),
  socialLinks: z
    .array(
      z.object({
        platform: z.string().nullish(),
        url: z.url().nullish(),
      }),
    )
    .nullish(),
});

export interface SiteSettings {
  shopName: string;
  shopDescription: string;
  contactEmail: string | null;
  announcementText: string | null;
  freeShippingThreshold: number | null;
  socialLinks: { platform: string; url: string }[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  shopName: "SashaLumen",
  shopDescription: "HANDMADE MIT LIEBE",
  contactEmail: null,
  announcementText: null,
  freeShippingThreshold: null,
  socialLinks: [],
};

const SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  shopName, contactEmail, announcementText, freeShippingThreshold,
  socialLinks[]{platform, url}
}`;

export function normalizeSiteSettings(
  raw: unknown,
  locale: Locale = DEFAULT_LOCALE,
): SiteSettings {
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return DEFAULT_SITE_SETTINGS;
  const data = parsed.data;
  return {
    shopName:
      pickLocalized(data.shopName, locale).trim() ||
      DEFAULT_SITE_SETTINGS.shopName,
    shopDescription:
      pickLocalized(data.shopDescription, locale).trim() ||
      DEFAULT_SITE_SETTINGS.shopDescription,
    contactEmail: data.contactEmail?.trim() || null,
    announcementText:
      pickLocalized(data.announcementText, locale).trim() || null,
    freeShippingThreshold: data.freeShippingThreshold ?? null,
    socialLinks: (data.socialLinks ?? []).flatMap((link) =>
      link.platform && link.url
        ? [{ platform: link.platform, url: link.url }]
        : [],
    ),
  };
}

/** Never throws: the layout must render even if Sanity is unreachable or unconfigured. */
export async function getSiteSettings(locale: Locale): Promise<SiteSettings> {
  try {
    return normalizeSiteSettings(
      await sanityFetch<unknown>(SETTINGS_QUERY),
      locale,
    );
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
