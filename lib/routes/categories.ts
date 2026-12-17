import type { CategoryTypeKey } from "../catalog/category-type";

/**
 * Temporary single place for category links (current German paths).
 * I18N-1 will replace this implementation with localized routes.
 */
const CATEGORY_PATHS: Readonly<Record<CategoryTypeKey, string>> = {
  candles: "/kerzen",
  sachets: "/duftsaeckchen",
  sets: "/geschenksets",
};

export function categoryHref(typeKey: CategoryTypeKey): string {
  return CATEGORY_PATHS[typeKey];
}
