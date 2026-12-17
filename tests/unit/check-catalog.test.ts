import { describe, expect, it } from "vitest";
import {
  buildCatalogReport,
  formatCatalogReport,
} from "@/scripts/check-catalog";

const cat = (id: string, slug: string, typeKey?: string) => ({
  _id: id,
  title: slug,
  slug,
  typeKey,
});

describe("buildCatalogReport", () => {
  it("lists keyed categories with published product counts", () => {
    const report = buildCatalogReport(
      [cat("c1", "kerzen", "candles"), cat("c2", "duftsaeckchen", "sachets")],
      [
        { _id: "p1", name: "A", categoryRef: "c1" },
        { _id: "p2", name: "B", categoryRef: "c1" },
        { _id: "drafts.p3", name: "C", categoryRef: "c2" },
      ],
    );
    expect(report.keyed).toMatchObject([
      { id: "c1", typeKey: "candles", productCount: 2 },
      { id: "c2", typeKey: "sachets", productCount: 0 },
    ]);
    expect(report.legacy).toEqual([]);
    expect(report.hasErrors).toBe(false);
  });

  it("reports categories without typeKey as legacy, not as an error", () => {
    const report = buildCatalogReport([cat("c1", "kerzen")], []);
    expect(report.legacy).toMatchObject([
      { id: "c1", derivedTypeKey: "candles" },
    ]);
    expect(report.keyed).toEqual([]);
    expect(report.hasErrors).toBe(false);
  });

  it("reports duplicate keys, including legacy fallback collisions", () => {
    const report = buildCatalogReport(
      [cat("c1", "kerzen", "candles"), cat("c2", "kerzen")],
      [],
    );
    expect(report.duplicateTypeKeys).toEqual([
      { typeKey: "candles", categoryIds: ["c1", "c2"] },
    ]);
    expect(report.hasErrors).toBe(true);
  });

  it("reports unknown keys and unresolvable legacy categories", () => {
    const report = buildCatalogReport(
      [cat("c1", "kerzen", "bogus"), cat("c2", "other")],
      [],
    );
    expect(report.unknownTypeKeys).toEqual([
      { categoryId: "c1", typeKey: "bogus" },
      { categoryId: "c2", typeKey: null },
    ]);
    expect(report.hasErrors).toBe(true);
  });

  it("reports published products with missing or dangling category", () => {
    const report = buildCatalogReport(
      [cat("c1", "kerzen", "candles")],
      [
        { _id: "p1", name: "A" },
        { _id: "p2", name: "B", categoryRef: "gone" },
        { _id: "drafts.p3", name: "C" },
      ],
    );
    expect(report.invalidProducts).toEqual([
      { id: "p1", name: "A", reason: "missing" },
      { id: "p2", name: "B", reason: "dangling" },
    ]);
    expect(report.hasErrors).toBe(true);
  });

  it("reports products whose draft and published categories differ without failing", () => {
    const report = buildCatalogReport(
      [cat("c1", "kerzen", "candles"), cat("c2", "geschenksets", "sets")],
      [
        { _id: "p1", name: "A", categoryRef: "c1" },
        { _id: "drafts.p1", name: "A", categoryRef: "c2" },
        { _id: "p2", name: "B", categoryRef: "c1" },
        { _id: "drafts.p2", name: "B", categoryRef: "c1" },
        { _id: "drafts.p3", name: "C", categoryRef: "c2" },
      ],
    );
    expect(report.draftCategoryMismatches).toEqual([
      {
        id: "p1",
        name: "A",
        publishedCategoryId: "c1",
        draftCategoryId: "c2",
      },
    ]);
    expect(report.hasErrors).toBe(false);
  });

  it("formats all sections", () => {
    const text = formatCatalogReport(buildCatalogReport([], []));
    for (const label of ["(a)", "(b)", "(c)", "(d)", "(e)", "Result: OK."]) {
      expect(text).toContain(label);
    }
  });
});
