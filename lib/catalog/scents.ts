import {
  mapScentFamilies,
  mapScents,
  type Scent,
  type ScentFamily,
} from "@/lib/catalog/product";
import { sanityFetch } from "@/lib/sanity/fetch";
import { SCENT_FAMILIES_QUERY, SCENTS_QUERY } from "@/lib/sanity/queries";

/** All scent families ordered by sortOrder, then name. */
export async function getScentFamilies(): Promise<ScentFamily[]> {
  return mapScentFamilies(await sanityFetch<unknown>(SCENT_FAMILIES_QUERY));
}

/** Active scents ordered by sortOrder, then name; optionally for one family. */
export async function getScents(
  options: { familySlug?: string } = {},
): Promise<Scent[]> {
  return mapScents(
    await sanityFetch<unknown>(SCENTS_QUERY, {
      familySlug: options.familySlug ?? null,
    }),
  );
}
