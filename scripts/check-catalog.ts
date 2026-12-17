/**
 * Read-only catalog data check. Fetches published categories and products
 * (plus drafts of products, to spot diverging categories) and prints a report.
 * Never writes to Sanity and needs no token.
 *
 * Usage: pnpm check:catalog   (needs NEXT_PUBLIC_SANITY_PROJECT_ID and
 * NEXT_PUBLIC_SANITY_DATASET in .env.local or the environment)
 * Exit code 1 only for duplicate/unknown typeKeys or products with a
 * missing/dangling category.
 */
import { pathToFileURL } from "node:url";
import { createClient } from "next-sanity";
import {
  isCategoryTypeKey,
  resolveCategoryTypeKey,
} from "../lib/catalog/category-type.ts";

export interface CatalogCategory {
  _id: string;
  title?: string | null;
  slug?: string | null;
  typeKey?: string | null;
}

export interface CatalogProduct {
  /** Draft documents have ids starting with "drafts.". */
  _id: string;
  name?: string | null;
  categoryRef?: string | null;
}

export interface CatalogReport {
  keyed: {
    id: string;
    typeKey: string;
    slug: string | null;
    title: string | null;
    productCount: number;
  }[];
  legacy: {
    id: string;
    derivedTypeKey: string | null;
    slug: string | null;
    title: string | null;
    productCount: number;
  }[];
  duplicateTypeKeys: { typeKey: string; categoryIds: string[] }[];
  unknownTypeKeys: { categoryId: string; typeKey: string | null }[];
  invalidProducts: {
    id: string;
    name: string | null;
    reason: "missing" | "dangling";
  }[];
  draftCategoryMismatches: {
    id: string;
    name: string | null;
    publishedCategoryId: string | null;
    draftCategoryId: string | null;
  }[];
  hasErrors: boolean;
}

const DRAFT_PREFIX = "drafts.";

/** Pure: no I/O. Categories and products are expected from the raw perspective. */
export function buildCatalogReport(
  categories: readonly CatalogCategory[],
  products: readonly CatalogProduct[],
): CatalogReport {
  const publishedCategories = categories.filter(
    (c) => !c._id.startsWith(DRAFT_PREFIX),
  );
  const publishedProducts = products.filter(
    (p) => !p._id.startsWith(DRAFT_PREFIX),
  );
  const categoryIds = new Set(publishedCategories.map((c) => c._id));

  const counts = new Map<string, number>();
  for (const product of publishedProducts) {
    if (product.categoryRef) {
      counts.set(
        product.categoryRef,
        (counts.get(product.categoryRef) ?? 0) + 1,
      );
    }
  }

  const keyed: CatalogReport["keyed"] = [];
  const legacy: CatalogReport["legacy"] = [];
  const unknownTypeKeys: CatalogReport["unknownTypeKeys"] = [];
  const byKey = new Map<string, string[]>();

  for (const category of publishedCategories) {
    const slug = category.slug ?? null;
    const title = category.title ?? null;
    const productCount = counts.get(category._id) ?? 0;
    const rawKey = category.typeKey?.trim() || null;
    const resolved = resolveCategoryTypeKey(rawKey, slug);

    if (rawKey) {
      if (isCategoryTypeKey(rawKey)) {
        keyed.push({
          id: category._id,
          typeKey: rawKey,
          slug,
          title,
          productCount,
        });
      } else {
        unknownTypeKeys.push({ categoryId: category._id, typeKey: rawKey });
        continue;
      }
    } else {
      legacy.push({
        id: category._id,
        derivedTypeKey: resolved?.typeKey ?? null,
        slug,
        title,
        productCount,
      });
      if (!resolved) {
        unknownTypeKeys.push({ categoryId: category._id, typeKey: null });
        continue;
      }
    }
    if (resolved) {
      byKey.set(resolved.typeKey, [
        ...(byKey.get(resolved.typeKey) ?? []),
        category._id,
      ]);
    }
  }

  const duplicateTypeKeys = [...byKey.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([typeKey, ids]) => ({ typeKey, categoryIds: ids }));

  const invalidProducts: CatalogReport["invalidProducts"] = [];
  for (const product of publishedProducts) {
    const name = product.name ?? null;
    if (!product.categoryRef) {
      invalidProducts.push({ id: product._id, name, reason: "missing" });
    } else if (!categoryIds.has(product.categoryRef)) {
      invalidProducts.push({ id: product._id, name, reason: "dangling" });
    }
  }

  const publishedById = new Map(publishedProducts.map((p) => [p._id, p]));
  const draftCategoryMismatches: CatalogReport["draftCategoryMismatches"] = [];
  for (const draft of products) {
    if (!draft._id.startsWith(DRAFT_PREFIX)) continue;
    const id = draft._id.slice(DRAFT_PREFIX.length);
    const published = publishedById.get(id);
    if (!published) continue;
    const publishedCategoryId = published.categoryRef ?? null;
    const draftCategoryId = draft.categoryRef ?? null;
    if (publishedCategoryId !== draftCategoryId) {
      draftCategoryMismatches.push({
        id,
        name: published.name ?? draft.name ?? null,
        publishedCategoryId,
        draftCategoryId,
      });
    }
  }

  return {
    keyed,
    legacy,
    duplicateTypeKeys,
    unknownTypeKeys,
    invalidProducts,
    draftCategoryMismatches,
    hasErrors:
      duplicateTypeKeys.length > 0 ||
      unknownTypeKeys.length > 0 ||
      invalidProducts.length > 0,
  };
}

export function formatCatalogReport(report: CatalogReport): string {
  const lines: string[] = [];
  const section = (title: string, rows: string[]) => {
    lines.push("", title);
    lines.push(...(rows.length ? rows.map((r) => `  ${r}`) : ["  (none)"]));
  };

  section(
    "(a) Categories with typeKey",
    report.keyed.map(
      (c) =>
        `${c.typeKey} | slug: ${c.slug ?? "-"} | title: ${c.title ?? "-"} | published products: ${c.productCount} | ${c.id}`,
    ),
  );
  section(
    "(b) Legacy categories without typeKey (set it in Studio)",
    report.legacy.map(
      (c) =>
        `${c.id} | slug: ${c.slug ?? "-"} | title: ${c.title ?? "-"} | derived: ${c.derivedTypeKey ?? "none"} | published products: ${c.productCount}`,
    ),
  );
  section("(c) Duplicate or unknown typeKeys", [
    ...report.duplicateTypeKeys.map(
      (d) => `duplicate "${d.typeKey}": ${d.categoryIds.join(", ")}`,
    ),
    ...report.unknownTypeKeys.map(
      (u) => `unknown ${u.typeKey ? `"${u.typeKey}"` : "key"}: ${u.categoryId}`,
    ),
  ]);
  section(
    "(d) Products with missing or dangling category",
    report.invalidProducts.map(
      (p) => `${p.reason}: ${p.id} | ${p.name ?? "(no name)"}`,
    ),
  );
  section(
    "(e) Products with different category in draft and published",
    report.draftCategoryMismatches.map(
      (p) =>
        `${p.id} | ${p.name ?? "(no name)"} | published: ${p.publishedCategoryId ?? "none"} | draft: ${p.draftCategoryId ?? "none"}`,
    ),
  );
  lines.push("", report.hasErrors ? "Result: ERRORS found." : "Result: OK.");
  return lines.join("\n");
}

async function main() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
  if (!projectId || !dataset) {
    throw new Error(
      "NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET are required.",
    );
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2025-01-01",
    useCdn: false,
    perspective: "raw",
  });

  const [categories, products] = await Promise.all([
    client.fetch<CatalogCategory[]>(
      `*[_type == "category"]{_id, title, "slug": slug.current, typeKey}`,
    ),
    client.fetch<CatalogProduct[]>(
      `*[_type == "product"]{_id, name, "categoryRef": category._ref}`,
    ),
  ]);

  const report = buildCatalogReport(categories, products);
  console.log(`Catalog check for dataset "${dataset}"`);
  console.log(formatCatalogReport(report));
  if (report.hasErrors) process.exitCode = 1;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
