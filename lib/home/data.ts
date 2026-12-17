import { z } from "zod";
import {
  resolveCategoryTypeKey,
  type CategoryTypeKey,
} from "@/lib/catalog/category-type";
import {
  localizedTextSchema,
  pickLocalized,
  requiredLocalizedTextSchema,
} from "@/lib/i18n/localized";
import {
  DEFAULT_LOCALE,
  type Locale,
  type ProductRoute,
  type StaticRoute,
} from "@/lib/i18n/routing";
import { categoryHref } from "@/lib/routes/categories";
import { sanityFetch } from "@/lib/sanity/fetch";
import { resolveSanityImage, sanityImageSchema } from "@/lib/sanity/image";
import { getSanityPublicEnv } from "@/sanity/env";

export const CATEGORIES_QUERY = `*[_type == "category" && defined(slug.current)] | order(sortOrder asc){
  _id, title, "slug": slug.current, typeKey, sortOrder, description, image{asset, alt}
}`;

export const BESTSELLERS_QUERY = `*[_type == "product" && badge == "bestseller" && inStock == true && defined(slug.current)] | order(sortOrder asc)[0...4]{
  _id, name, "slug": slug.current, shortDescription, price, scentNotes,
  "category": category->slug.current, "image": images[0]{asset, alt}
}`;

export const FAQ_QUERY = `*[_type == "faqItem"] | order(sortOrder asc){_id, question, answer}`;

const categoryRowSchema = z.object({
  _id: z.string(),
  title: requiredLocalizedTextSchema,
  slug: z.string().min(1),
  typeKey: z.string().nullish(),
  sortOrder: z.number().nullish(),
  description: localizedTextSchema.nullish(),
  image: sanityImageSchema.nullish(),
});

const productRowSchema = z.object({
  _id: z.string(),
  name: requiredLocalizedTextSchema,
  slug: z.string().min(1),
  shortDescription: localizedTextSchema.nullish(),
  price: z.number().nonnegative(),
  scentNotes: z.array(z.string()).nullish(),
  category: z.string().nullish(),
  image: sanityImageSchema.nullish(),
});

const faqRowSchema = z.object({
  _id: z.string(),
  question: requiredLocalizedTextSchema,
  answer: requiredLocalizedTextSchema,
});

export interface HomeImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface HomeCategory {
  id: string;
  typeKey: CategoryTypeKey;
  /** True when typeKey was derived from the slug (key not set in Studio yet). */
  legacyKey: boolean;
  title: string;
  href: StaticRoute;
  description: string | null;
  image: HomeImage | null;
}

export interface HomeProduct {
  id: string;
  name: string;
  href: ProductRoute;
  shortDescription: string | null;
  price: number;
  scentNotes: string[];
  image: HomeImage | null;
}

export interface HomeFaq {
  id: string;
  question: string;
  answer: string;
}

function parseRows<T>(schema: z.ZodType<T>, raw: unknown): T[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((row) => {
    const parsed = schema.safeParse(row);
    return parsed.success ? [parsed.data] : [];
  });
}

function imageResolver() {
  const env = getSanityPublicEnv();
  return (
    image: z.infer<typeof sanityImageSchema> | null | undefined,
    alt: string,
  ) =>
    resolveSanityImage(
      image,
      env.NEXT_PUBLIC_SANITY_PROJECT_ID,
      env.NEXT_PUBLIC_SANITY_DATASET,
      alt,
    );
}

const DEFAULT_SORT_ORDER = 100;

export function normalizeCategories(
  raw: unknown,
  locale: Locale = DEFAULT_LOCALE,
): HomeCategory[] {
  const resolve = imageResolver();
  return parseRows(categoryRowSchema, raw)
    .flatMap((row) => {
      const title = pickLocalized(row.title, locale);
      const key = resolveCategoryTypeKey(row.typeKey, row.slug);
      if (!key) return [];
      return [
        {
          sortOrder: row.sortOrder ?? DEFAULT_SORT_ORDER,
          category: {
            id: row._id,
            typeKey: key.typeKey,
            legacyKey: key.legacyKey,
            title,
            href: categoryHref(key.typeKey),
            description: pickLocalized(row.description, locale).trim() || null,
            image: resolve(row.image, title),
          },
        },
      ];
    })
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((entry) => entry.category);
}

export function normalizeProducts(
  raw: unknown,
  locale: Locale = DEFAULT_LOCALE,
): HomeProduct[] {
  const resolve = imageResolver();
  return parseRows(productRowSchema, raw)
    .slice(0, 4)
    .map((row) => {
      const name = pickLocalized(row.name, locale);
      return {
        id: row._id,
        name,
        href: { pathname: "/product/[slug]", params: { slug: row.slug } },
        shortDescription:
          pickLocalized(row.shortDescription, locale).trim() || null,
        price: row.price,
        scentNotes: row.scentNotes ?? [],
        image: resolve(row.image, name),
      };
    });
}

export function normalizeFaq(
  raw: unknown,
  locale: Locale = DEFAULT_LOCALE,
): HomeFaq[] {
  return parseRows(faqRowSchema, raw).map((row) => ({
    id: row._id,
    question: pickLocalized(row.question, locale),
    answer: pickLocalized(row.answer, locale),
  }));
}

/** Never throws: the landing page must render even if Sanity is unreachable. */
async function safeFetch<T>(
  query: string,
  normalize: (raw: unknown, locale: Locale) => T[],
  locale: Locale,
) {
  try {
    return normalize(await sanityFetch<unknown>(query), locale);
  } catch {
    return [];
  }
}

export const getHomeCategories = (locale: Locale) =>
  safeFetch(CATEGORIES_QUERY, normalizeCategories, locale);
export const getHomeBestsellers = (locale: Locale) =>
  safeFetch(BESTSELLERS_QUERY, normalizeProducts, locale);
export const getHomeFaq = (locale: Locale) =>
  safeFetch(FAQ_QUERY, normalizeFaq, locale);
