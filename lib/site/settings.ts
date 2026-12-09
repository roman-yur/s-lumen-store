import { z } from "zod";
import { sanityFetch } from "@/lib/sanity/fetch";

const settingsSchema = z.object({
  shopName: z.string().nullish(),
  shopDescription: z.string().nullish(),
  contactEmail: z.string().nullish(),
  announcementText: z.string().nullish(),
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

export function normalizeSiteSettings(raw: unknown): SiteSettings {
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return DEFAULT_SITE_SETTINGS;
  const data = parsed.data;
  return {
    shopName: data.shopName?.trim() || DEFAULT_SITE_SETTINGS.shopName,
    shopDescription:
      data.shopDescription?.trim() || DEFAULT_SITE_SETTINGS.shopDescription,
    contactEmail: data.contactEmail?.trim() || null,
    announcementText: data.announcementText?.trim() || null,
    freeShippingThreshold: data.freeShippingThreshold ?? null,
    socialLinks: (data.socialLinks ?? []).flatMap((link) =>
      link.platform && link.url
        ? [{ platform: link.platform, url: link.url }]
        : [],
    ),
  };
}

/** Never throws: the layout must render even if Sanity is unreachable or unconfigured. */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    return normalizeSiteSettings(await sanityFetch<unknown>(SETTINGS_QUERY));
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
