import { z } from "zod";
import {
  resolveSanityImage,
  sanityImageSchema,
  type ResolvedImage,
} from "@/lib/sanity/image";
import { getSanityPublicEnv } from "@/sanity/env";

const DEFAULT_SORT_ORDER = 100;

export interface ScentFamilyRef {
  id: string;
  name: string;
  slug: string;
}

export interface ProductScent {
  id: string;
  name: string;
  slug: string;
  description?: string;
  notes: string[];
  isUnscented: boolean;
  image?: ResolvedImage;
  family?: ScentFamilyRef;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  inStock: boolean;
  scents: ProductScent[];
}

const familyRefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
});

export const scentRowSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullish(),
  notes: z.array(z.string()).nullish(),
  isUnscented: z.boolean().nullish(),
  image: sanityImageSchema.nullish(),
  family: z.unknown().optional(),
  inStock: z.boolean().nullish(),
  sortOrder: z.number().nullish(),
  active: z.boolean().nullish(),
});

const productRowSchema = z.object({
  _id: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  price: z.number().nonnegative(),
  inStock: z.boolean().nullish(),
  scents: z.array(z.unknown()).nullish(),
});

type ScentRow = z.infer<typeof scentRowSchema>;
export type Scent = Omit<ProductScent, "inStock">;

function mapFamilyRef(raw: unknown): ScentFamilyRef | undefined {
  const parsed = familyRefSchema.safeParse(raw);
  return parsed.success ? parsed.data : undefined;
}

function toScent(row: ScentRow): Scent {
  const env = getSanityPublicEnv();
  const image = resolveSanityImage(
    row.image,
    env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    env.NEXT_PUBLIC_SANITY_DATASET,
    row.name,
  );
  const family = mapFamilyRef(row.family);
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    ...(row.description?.trim() ? { description: row.description.trim() } : {}),
    notes: row.notes ?? [],
    isUnscented: row.isUnscented ?? false,
    ...(image ? { image } : {}),
    ...(family ? { family } : {}),
  };
}

/** Valid, active scent rows sorted by sortOrder, then name. */
function parseScentRows(raw: unknown): ScentRow[] {
  if (!Array.isArray(raw)) return [];
  const rows = raw.flatMap((row) => {
    const parsed = scentRowSchema.safeParse(row);
    return parsed.success && parsed.data.active !== false ? [parsed.data] : [];
  });
  return rows.sort(
    (a, b) =>
      (a.sortOrder ?? DEFAULT_SORT_ORDER) -
        (b.sortOrder ?? DEFAULT_SORT_ORDER) ||
      a.name.localeCompare(b.name, "de"),
  );
}

/**
 * Maps raw scent rows to typed scents. Always returns an array; dangling
 * references (no id/name/slug) and inactive scents are dropped. Sorted by
 * sortOrder, then name. A missing family yields `family: undefined`.
 */
export function mapProductScents(raw: unknown): ProductScent[] {
  return parseScentRows(raw).map((row) => ({
    ...toScent(row),
    inStock: row.inStock ?? true,
  }));
}

/** Maps raw scent rows (catalog list) to scents without per-product stock. */
export function mapScents(raw: unknown): Scent[] {
  return parseScentRows(raw).map(toScent);
}

export interface ScentFamily extends ScentFamilyRef {
  description?: string;
  image?: ResolvedImage;
}

const familyRowSchema = familyRefSchema.extend({
  description: z.string().nullish(),
  image: sanityImageSchema.nullish(),
  sortOrder: z.number().nullish(),
});

/** Maps raw scentFamily rows; invalid rows are dropped, sorted by sortOrder, then name. */
export function mapScentFamilies(raw: unknown): ScentFamily[] {
  if (!Array.isArray(raw)) return [];
  const env = getSanityPublicEnv();
  const rows = raw.flatMap((row) => {
    const parsed = familyRowSchema.safeParse(row);
    return parsed.success ? [parsed.data] : [];
  });
  rows.sort(
    (a, b) =>
      (a.sortOrder ?? DEFAULT_SORT_ORDER) -
        (b.sortOrder ?? DEFAULT_SORT_ORDER) ||
      a.name.localeCompare(b.name, "de"),
  );
  return rows.map((row) => {
    const image = resolveSanityImage(
      row.image,
      env.NEXT_PUBLIC_SANITY_PROJECT_ID,
      env.NEXT_PUBLIC_SANITY_DATASET,
      row.name,
    );
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      ...(row.description?.trim()
        ? { description: row.description.trim() }
        : {}),
      ...(image ? { image } : {}),
    };
  });
}

/** Returns null for rows that are not a valid product. */
export function mapProduct(raw: unknown): Product | null {
  const parsed = productRowSchema.safeParse(raw);
  if (!parsed.success) return null;
  const row = parsed.data;
  return {
    id: row._id,
    name: row.name,
    slug: row.slug,
    price: row.price,
    inStock: row.inStock ?? true,
    scents: mapProductScents(row.scents),
  };
}

/**
 * Effective availability of a scent on a product:
 * product.inStock && scent.active !== false && productScent.inStock !== false.
 * Mapped scents are already active; `active` is accepted for raw documents.
 */
export function isScentSelectable(
  product: { inStock: boolean },
  scent: { active?: boolean | null; inStock?: boolean | null },
): boolean {
  return product.inStock && scent.active !== false && scent.inStock !== false;
}
