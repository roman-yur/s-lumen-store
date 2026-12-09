import { getCdnClient } from "./client";

export const SANITY_TAG = "sanity";

/** Typed GROQ fetch for pages. Always tagged so the revalidation webhook can purge it. */
export async function sanityFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
): Promise<T> {
  return getCdnClient().fetch<T>(query, params, {
    next: { tags: [SANITY_TAG] },
  });
}
