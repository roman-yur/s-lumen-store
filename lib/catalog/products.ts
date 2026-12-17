import { mapProduct, type Product } from "@/lib/catalog/product";
import type { Locale } from "@/lib/i18n/routing";
import { sanityFetch } from "@/lib/sanity/fetch";
import {
  PRODUCT_BY_SLUG_QUERY,
  PRODUCT_LIST_QUERY,
} from "@/lib/sanity/queries";

/**
 * Display data only (CDN, cached). Checkout must never use these prices; it
 * re-reads from Sanity with `useCdn: false`.
 */
export async function getProducts(locale: Locale): Promise<Product[]> {
  const raw = await sanityFetch<unknown>(PRODUCT_LIST_QUERY);
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((row) => {
    const product = mapProduct(row, locale);
    return product ? [product] : [];
  });
}

export async function getProduct(
  slug: string,
  locale: Locale,
): Promise<Product | null> {
  return mapProduct(
    await sanityFetch<unknown>(PRODUCT_BY_SLUG_QUERY, { slug }),
    locale,
  );
}
