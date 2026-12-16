import { describe, expect, it, vi } from "vitest";
import {
  DEMO_PRODUCTS,
  applyPlan,
  assertSafeDataset,
  buildSeedPlan,
} from "@/scripts/seed-scents";

const allProducts = new Set(DEMO_PRODUCTS.map((p) => p.id));

describe("assertSafeDataset", () => {
  it("refuses production and unknown datasets", () => {
    expect(() => assertSafeDataset("production")).toThrow(/Refusing/);
    expect(() => assertSafeDataset(undefined)).toThrow(/Refusing/);
    expect(() => assertSafeDataset("development")).not.toThrow();
  });
});

describe("buildSeedPlan", () => {
  it("is deterministic (idempotent ids)", () => {
    expect(buildSeedPlan(allProducts)).toEqual(buildSeedPlan(allProducts));
  });

  it("only creates scentFamily and scent documents with unique ids", () => {
    const { documents } = buildSeedPlan(allProducts);
    const types = new Set(documents.map((d) => d._type));
    expect(types).toEqual(new Set(["scentFamily", "scent"]));
    const ids = documents.map((d) => d._id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(documents.filter((d) => d._type === "scentFamily")).toHaveLength(4);
  });

  it("assigns families, keeps Ohne Duft without one, references exist", () => {
    const { documents } = buildSeedPlan(allProducts);
    const ids = new Set(documents.map((d) => d._id));
    const scents = documents.filter((d) => d._type === "scent");
    for (const s of scents) {
      if (s.isUnscented) {
        expect(s.family).toBeUndefined();
      } else {
        expect(ids.has((s.family as { _ref: string })._ref)).toBe(true);
      }
    }
    expect(scents.some((s) => s.active === false)).toBe(true);
  });

  it("patches existing demo products and exercises inStock false", () => {
    const { patches, skipped, documents } = buildSeedPlan(allProducts);
    expect(skipped).toEqual([]);
    expect(patches).toHaveLength(2);
    expect(patches[0].scents.length).toBeGreaterThanOrEqual(8);
    expect(patches[0].scents.some((s) => s.inStock === false)).toBe(true);
    const ids = new Set(documents.map((d) => d._id));
    for (const p of patches) {
      for (const s of p.scents) {
        expect(ids.has((s.scent as { _ref: string })._ref)).toBe(true);
      }
    }
  });

  it("skips missing products instead of creating them", () => {
    const { patches, skipped } = buildSeedPlan(new Set());
    expect(patches).toEqual([]);
    expect(skipped).toHaveLength(2);
  });
});

describe("applyPlan", () => {
  it("only uses createIfNotExists and setIfMissing, never replace or set", () => {
    const tx = {
      createIfNotExists: vi.fn().mockReturnThis(),
      createOrReplace: vi.fn(),
      patch: vi.fn(),
    };
    const plan = buildSeedPlan(allProducts);
    applyPlan(tx, plan);
    expect(tx.createIfNotExists).toHaveBeenCalledTimes(plan.documents.length);
    expect(tx.createOrReplace).not.toHaveBeenCalled();
    expect(tx.patch).toHaveBeenCalledTimes(2);
    for (const [, arg] of tx.patch.mock.calls) {
      expect(Object.keys(arg)).toEqual(["setIfMissing"]);
      expect(Object.keys(arg.setIfMissing)).toEqual(["scents"]);
    }
  });
});
