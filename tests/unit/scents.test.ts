import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/sanity/fetch", () => ({ sanityFetch: vi.fn() }));

import {
  isScentSelectable,
  mapProduct,
  mapProductScents,
} from "@/lib/catalog/product";
import { getScentFamilies, getScents } from "@/lib/catalog/scents";
import { sanityFetch } from "@/lib/sanity/fetch";
import {
  SCENTS_QUERY,
  SCENT_FAMILIES_QUERY,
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

describe("family handling", () => {
  it("maps the family and tolerates a missing or broken one", () => {
    const [a, b, c] = mapProductScents([
      row({ id: "a", sortOrder: 1, family: { id: "f", name: "F", slug: "f" } }),
      row({ id: "b", name: "B", sortOrder: 2, family: null }),
      row({ id: "c", name: "C", sortOrder: 3, family: { id: null } }),
    ]);
    expect(a.family).toEqual({ id: "f", name: "F", slug: "f" });
    expect(b.family).toBeUndefined();
    expect(c.family).toBeUndefined();
  });

  it("projects the family in product queries", () => {
    expect(PRODUCT_SCENTS_PROJECTION).toContain("scent->family->{");
  });
});

describe("getScentFamilies", () => {
  it("queries families and maps them sorted, dropping invalid rows", async () => {
    vi.mocked(sanityFetch).mockResolvedValueOnce([
      { id: "2", name: "Zeta", slug: "zeta", sortOrder: 20 },
      {
        id: "1",
        name: "Alpha",
        slug: "alpha",
        sortOrder: 20,
        description: " D ",
      },
      { id: "0", name: "Erste", slug: "erste", sortOrder: 5 },
      { id: null, name: null, slug: null },
    ]);
    const result = await getScentFamilies("de");
    expect(sanityFetch).toHaveBeenLastCalledWith(SCENT_FAMILIES_QUERY);
    expect(result.map((f) => f.slug)).toEqual(["erste", "alpha", "zeta"]);
    expect(result[1].description).toBe("D");
  });

  it("returns an empty array for unexpected results", async () => {
    vi.mocked(sanityFetch).mockResolvedValueOnce(null);
    expect(await getScentFamilies("de")).toEqual([]);
  });
});

describe("getScents", () => {
  it("passes a null family filter without familySlug", async () => {
    vi.mocked(sanityFetch).mockResolvedValueOnce([
      row({ id: "b", name: "B", sortOrder: 2 }),
      row({ id: "a", name: "A", sortOrder: 1, active: false }),
      row({ id: "c", name: "C", sortOrder: 1 }),
    ]);
    const result = await getScents("de");
    expect(sanityFetch).toHaveBeenLastCalledWith(SCENTS_QUERY, {
      familySlug: null,
    });
    expect(result.map((s) => s.id)).toEqual(["c", "b"]);
    expect(result[0]).not.toHaveProperty("inStock");
  });

  it("passes the family slug and maps family and image", async () => {
    vi.mocked(sanityFetch).mockResolvedValueOnce([
      row({
        family: { id: "f", name: "Frisch", slug: "frisch" },
        image: { asset: { _ref: "image-abc-200x200-jpg" } },
      }),
    ]);
    const [scent] = await getScents("de", { familySlug: "frisch" });
    expect(sanityFetch).toHaveBeenLastCalledWith(SCENTS_QUERY, {
      familySlug: "frisch",
    });
    expect(scent.family?.slug).toBe("frisch");
    expect(scent.image?.width).toBe(200);
  });

  it("filters active scents and by family in GROQ", () => {
    expect(SCENTS_QUERY).toContain("active != false");
    expect(SCENTS_QUERY).toContain("family->slug.current == $familySlug");
    expect(SCENTS_QUERY).toContain("order(sortOrder asc, name asc)");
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
