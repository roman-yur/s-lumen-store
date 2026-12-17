import { cleanup, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Categories } from "@/components/home/categories";
import { Faq } from "@/components/home/faq";
import {
  BESTSELLERS_QUERY,
  CATEGORIES_QUERY,
  normalizeCategories,
  normalizeFaq,
  normalizeProducts,
} from "@/lib/home/data";
import { resolveSanityImage } from "@/lib/sanity/image";
import { renderWithIntl as render } from "./helpers/intl";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "abc123");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "production");
  vi.stubEnv("NEXT_PUBLIC_SANITY_API_VERSION", "2025-01-01");
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("queries", () => {
  it("sorts categories by sortOrder", () => {
    expect(CATEGORIES_QUERY).toContain("order(sortOrder asc)");
    expect(CATEGORIES_QUERY).toContain("typeKey");
  });

  it("selects only in-stock bestsellers, max 4, sorted", () => {
    expect(BESTSELLERS_QUERY).toContain('badge == "bestseller"');
    expect(BESTSELLERS_QUERY).toContain("inStock == true");
    expect(BESTSELLERS_QUERY).toContain("order(sortOrder asc)[0...4]");
  });
});

describe("resolveSanityImage", () => {
  it("builds a CDN url from the asset reference", () => {
    const image = resolveSanityImage(
      { alt: "Kerze", asset: { _ref: "image-a1b2-800x600-jpg" } },
      "abc123",
      "production",
    );
    expect(image).toEqual({
      src: "https://cdn.sanity.io/images/abc123/production/a1b2-800x600.jpg",
      width: 800,
      height: 600,
      alt: "Kerze",
    });
  });

  it("returns null for malformed references", () => {
    expect(
      resolveSanityImage({ asset: { _ref: "nope" } }, "abc123", "production"),
    ).toBeNull();
  });
});

describe("normalizers", () => {
  it("skips invalid rows and non-array input", () => {
    expect(normalizeCategories(null)).toEqual([]);
    expect(
      normalizeCategories([
        { _id: "1" },
        { _id: "2", title: "Kerzen", slug: "kerzen" },
      ]),
    ).toMatchObject([
      { id: "2", typeKey: "candles", legacyKey: true, href: "/candles" },
    ]);
  });

  it("uses typeKey for the link, orders by sortOrder and handles zero categories", () => {
    const result = normalizeCategories([
      { _id: "b", title: "Sets", slug: "x", typeKey: "sets", sortOrder: 30 },
      {
        _id: "a",
        title: "Kerzen",
        slug: "kerzen-neu",
        typeKey: "candles",
        sortOrder: 10,
      },
      { _id: "c", title: "Säckchen", slug: "duftsaeckchen", sortOrder: 20 },
      { _id: "d", title: "Unbekannt", slug: "unbekannt" },
    ]);
    expect(result.map((c) => [c.id, c.typeKey, c.legacyKey, c.href])).toEqual([
      ["a", "candles", false, "/candles"],
      ["c", "sachets", true, "/sachets"],
      ["b", "sets", false, "/gift-sets"],
    ]);
    expect(normalizeCategories([])).toEqual([]);
  });

  it("caps products at four", () => {
    const rows = Array.from({ length: 6 }, (_, i) => ({
      _id: String(i),
      name: `P${i}`,
      slug: `p${i}`,
      price: 10,
    }));
    expect(normalizeProducts(rows)).toHaveLength(4);
  });

  it("drops products with invalid prices", () => {
    expect(
      normalizeProducts([{ _id: "1", name: "A", slug: "a", price: "x" }]),
    ).toEqual([]);
  });
});

describe("Categories", () => {
  it("renders tiles without description or image and links via categoryHref", () => {
    render(
      <Categories
        categories={normalizeCategories([
          { _id: "1", title: "Kerzen", slug: "kerzen" },
          { _id: "2", title: "Sets", slug: "s", typeKey: "sets" },
        ])}
      />,
    );
    expect(
      screen.getByRole("link", { name: /Kerzen/ }).getAttribute("href"),
    ).toBe("/kerzen");
    expect(
      screen.getByRole("link", { name: /Sets/ }).getAttribute("href"),
    ).toBe("/geschenksets");
  });

  it("renders nothing without categories", () => {
    const { container } = render(<Categories categories={[]} />);
    expect(container.firstChild).toBeNull();
  });
});

describe("Faq", () => {
  it("renders native details elements", () => {
    const items = normalizeFaq([
      { _id: "1", question: "Wie lange brennt sie?", answer: "40 Stunden." },
    ]);
    const { container } = render(<Faq items={items} />);
    expect(container.querySelectorAll("details")).toHaveLength(1);
    expect(screen.getByText("Wie lange brennt sie?")).toBeTruthy();
  });

  it("renders nothing without items", () => {
    const { container } = render(<Faq items={[]} />);
    expect(container.firstChild).toBeNull();
  });
});
