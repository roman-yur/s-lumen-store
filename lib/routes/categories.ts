import type { CategoryTypeKey } from "../catalog/category-type";
import type { StaticRoute } from "../i18n/routing";

/** Canonical route per category type; the navigation wrapper localizes it. */
const CATEGORY_ROUTES: Readonly<Record<CategoryTypeKey, StaticRoute>> = {
  candles: "/candles",
  sachets: "/sachets",
  sets: "/gift-sets",
};

export function categoryHref(typeKey: CategoryTypeKey): StaticRoute {
  return CATEGORY_ROUTES[typeKey];
}
