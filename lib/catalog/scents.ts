import {
  mapScentFamilies,
  mapScents,
  type Scent,
  type ScentFamily,
} from "@/lib/catalog/product";
import type { Locale } from "@/lib/i18n/routing";
import { sanityFetch } from "@/lib/sanity/fetch";
import { SCENT_FAMILIES_QUERY, SCENTS_QUERY } from "@/lib/sanity/queries";

/** All scent families ordered by sortOrder, then name. */
export async function getScentFamilies(locale: Locale): Promise<ScentFamily[]> {
  return mapScentFamilies(
    await sanityFetch<unknown>(SCENT_FAMILIES_QUERY),
    locale,
  );
}

/** Active scents ordered by sortOrder, then name; optionally for one family. */
export async function getScents(
  locale: Locale,
  options: { familySlug?: string } = {},
): Promise<Scent[]> {
  return mapScents(
    await sanityFetch<unknown>(SCENTS_QUERY, {
      familySlug: options.familySlug ?? null,
    }),
    locale,
  );
}
