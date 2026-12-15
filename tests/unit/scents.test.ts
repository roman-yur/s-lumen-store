import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isScentSelectable,
  mapProduct,
  mapProductScents,
} from "@/lib/catalog/product";
import {
  PRODUCT_BY_SLUG_QUERY,
  PRODUCT_LIST_QUERY,
  PRODUCT_SCENTS_PROJECTION,
} from "@/lib/sanity/queries";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "abc123");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "production");
  vi.stubEnv("NEXT_PUBLIC_SANITY_API_VERSION", "2025-01-01");
});
afterEach(() => vi.unstubAllEnvs());

const row = (over: Record<string, unknown> = {}) => ({
  id: "scent-a",
  name: "Alpha",
  slug: "alpha",
  ...over,
});

describe("scent queries", () => {
  it("drops inactive scents and sorts in GROQ for list and single queries", () => {
    expect(PRODUCT_SCENTS_PROJECTION).toContain("scent->active != false");
    expect(PRODUCT_SCENTS_PROJECTION).toContain(
      "order(sortOrder asc, name asc)",
    );
    expect(PRODUCT_LIST_QUERY).toContain(PRODUCT_SCENTS_PROJECTION);
    expect(PRODUCT_BY_SLUG_QUERY).toContain(PRODUCT_SCENTS_PROJECTION);
  });
});

describe("mapProductScents", () => {
  it("returns an empty array when the field is missing", () => {
    expect(mapProductScents(undefined)).toEqual([]);
    expect(mapProductScents(null)).toEqual([]);
    expect(
      mapProduct({ _id: "p", name: "K", slug: "k", price: 5 })?.scents,
    ).toEqual([]);
  });

  it("sorts by sortOrder, then name", () => {
    const result = mapProductScents([
      row({ id: "c", name: "Charlie", slug: "c", sortOrder: 10 }),
      row({ id: "b", name: "Bravo", slug: "b", sortOrder: 100 }),
      row({ id: "a", name: "Alpha", slug: "a", sortOrder: 100 }),
    ]);
    expect(result.map((s) => s.id)).toEqual(["c", "a", "b"]);
  });

  it("drops dangling references", () => {
    const result = mapProductScents([
      { id: null, name: null, slug: null, inStock: true },
      row(),
    ]);
    expect(result.map((s) => s.id)).toEqual(["scent-a"]);
  });

  it("drops inactive scents", () => {
    expect(mapProductScents([row({ active: false })])).toEqual([]);
  });

  it("defaults inStock to true and applies other defaults", () => {
    const [scent] = mapProductScents([row({ inStock: null })]);
    expect(scent).toEqual({
      id: "scent-a",
      name: "Alpha",
      slug: "alpha",
      notes: [],
      isUnscented: false,
      inStock: true,
    });
  });

  it("keeps inStock false, notes, description and resolves the image", () => {
    const [scent] = mapProductScents([
      row({
        inStock: false,
        notes: ["Tanne"],
        description: " Frisch ",
        isUnscented: true,
        image: { asset: { _ref: "image-abc-200x200-jpg" }, alt: "Bild" },
      }),
    ]);
    expect(scent.inStock).toBe(false);
    expect(scent.notes).toEqual(["Tanne"]);
    expect(scent.description).toBe("Frisch");
    expect(scent.isUnscented).toBe(true);
    expect(scent.image?.src).toBe(
      "https://cdn.sanity.io/images/abc123/production/abc-200x200.jpg",
    );
  });
});

describe("isScentSelectable", () => {
  it.each([true, false])("product.inStock=%s", (productInStock) => {
    for (const active of [true, false]) {
      for (const inStock of [true, false]) {
        expect(
          isScentSelectable({ inStock: productInStock }, { active, inStock }),
        ).toBe(productInStock && active && inStock);
      }
    }
  });

  it("treats missing active/inStock as available", () => {
    expect(isScentSelectable({ inStock: true }, {})).toBe(true);
  });
});
