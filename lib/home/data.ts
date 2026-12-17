import { z } from "zod";
import {
  resolveCategoryTypeKey,
  type CategoryTypeKey,
} from "@/lib/catalog/category-type";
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
  title: z.string().min(1),
  slug: z.string().min(1),
  typeKey: z.string().nullish(),
  sortOrder: z.number().nullish(),
  description: z.string().nullish(),
  image: sanityImageSchema.nullish(),
});

const productRowSchema = z.object({
  _id: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  shortDescription: z.string().nullish(),
  price: z.number().nonnegative(),
  scentNotes: z.array(z.string()).nullish(),
  category: z.string().nullish(),
  image: sanityImageSchema.nullish(),
});

const faqRowSchema = z.object({
  _id: z.string(),
  question: z.string().min(1),
  answer: z.string().min(1),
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
  href: string;
  description: string | null;
  image: HomeImage | null;
}

export interface HomeProduct {
  id: string;
  name: string;
  href: string;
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

export function normalizeCategories(raw: unknown): HomeCategory[] {
  const resolve = imageResolver();
  return parseRows(categoryRowSchema, raw)
    .flatMap((row) => {
      const key = resolveCategoryTypeKey(row.typeKey, row.slug);
      if (!key) return [];
      return [
        {
          sortOrder: row.sortOrder ?? DEFAULT_SORT_ORDER,
          category: {
            id: row._id,
            typeKey: key.typeKey,
            legacyKey: key.legacyKey,
            title: row.title,
            href: categoryHref(key.typeKey),
            description: row.description?.trim() || null,
            image: resolve(row.image, row.title),
          },
        },
      ];
    })
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((entry) => entry.category);
}

export function normalizeProducts(raw: unknown): HomeProduct[] {
  const resolve = imageResolver();
  return parseRows(productRowSchema, raw)
    .slice(0, 4)
    .map((row) => ({
      id: row._id,
      name: row.name,
      href: `/produkte/${row.slug}`,
      shortDescription: row.shortDescription?.trim() || null,
      price: row.price,
      scentNotes: row.scentNotes ?? [],
      image: resolve(row.image, row.name),
    }));
}

export function normalizeFaq(raw: unknown): HomeFaq[] {
  return parseRows(faqRowSchema, raw).map((row) => ({
    id: row._id,
    question: row.question,
    answer: row.answer,
  }));
}

/** Never throws: the landing page must render even if Sanity is unreachable. */
async function safeFetch<T>(query: string, normalize: (raw: unknown) => T[]) {
  try {
    return normalize(await sanityFetch<unknown>(query));
  } catch {
    return [];
  }
}

export const getHomeCategories = () =>
  safeFetch(CATEGORIES_QUERY, normalizeCategories);
export const getHomeBestsellers = () =>
  safeFetch(BESTSELLERS_QUERY, normalizeProducts);
export const getHomeFaq = () => safeFetch(FAQ_QUERY, normalizeFaq);
