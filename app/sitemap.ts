import type { MetadataRoute } from "next";
import { buildSitemap } from "@/lib/i18n/sitemap";

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(process.env.SITE_URL);
}
