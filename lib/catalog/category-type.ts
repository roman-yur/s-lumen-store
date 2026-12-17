/** Stable identifiers for the product types. Slugs are NOT identifiers. */
export const CATEGORY_TYPE_KEYS = ["candles", "sachets", "sets"] as const;

export type CategoryTypeKey = (typeof CATEGORY_TYPE_KEYS)[number];

export function isCategoryTypeKey(value: unknown): value is CategoryTypeKey {
  return (
    typeof value === "string" &&
    (CATEGORY_TYPE_KEYS as readonly string[]).includes(value)
  );
}

/** Rollout fallback: derive the key from the current German slug. */
const SLUG_TO_TYPE_KEY: Readonly<Record<string, CategoryTypeKey>> = {
  kerzen: "candles",
  duftsaeckchen: "sachets",
  geschenksets: "sets",
};

export function typeKeyFromSlug(
  slug: string | null | undefined,
): CategoryTypeKey | null {
  if (!slug) return null;
  return Object.hasOwn(SLUG_TO_TYPE_KEY, slug) ? SLUG_TO_TYPE_KEY[slug] : null;
}

/**
 * Resolves the effective key of a category. `legacyKey` is true when the
 * stored `typeKey` is missing or invalid and the slug fallback was needed.
 * Returns null when neither yields a known key.
 */
export function resolveCategoryTypeKey(
  typeKey: string | null | undefined,
  slug: string | null | undefined,
): { typeKey: CategoryTypeKey; legacyKey: boolean } | null {
  if (isCategoryTypeKey(typeKey)) return { typeKey, legacyKey: false };
  const derived = typeKeyFromSlug(slug);
  return derived ? { typeKey: derived, legacyKey: true } : null;
}
