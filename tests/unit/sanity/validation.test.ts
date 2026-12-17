import { describe, expect, it } from "vitest";
import {
  hasMaxTwoDecimals,
  validateCompareAtPrice,
  validatePrice,
  validateScentFamily,
  validateUniqueScents,
  validateUniqueTypeKey,
} from "@/sanity/lib/validation";

describe("hasMaxTwoDecimals", () => {
  it.each([12, 12.9, 12.9, 0.5, 19.99, 1.1, 0.07])("accepts %s", (v) => {
    expect(hasMaxTwoDecimals(v)).toBe(true);
  });

  it.each([12.999, 0.001, 12.345, Number.NaN, Infinity])("rejects %s", (v) => {
    expect(hasMaxTwoDecimals(v)).toBe(false);
  });
});

describe("validatePrice", () => {
  it("accepts valid prices", () => {
    expect(validatePrice(12.9)).toBe(true);
    expect(validatePrice(0.5)).toBe(true);
  });

  it("requires a value", () => {
    expect(validatePrice(undefined)).toMatch(/Preis/);
  });

  it("rejects prices below the minimum", () => {
    expect(validatePrice(0.49)).toMatch(/mindestens/);
    expect(validatePrice(0)).toMatch(/mindestens/);
    expect(validatePrice(-5)).toMatch(/mindestens/);
  });

  it("rejects more than two decimals", () => {
    expect(validatePrice(12.999)).toMatch(/Nachkommastellen/);
  });

  it("rejects non-finite numbers", () => {
    expect(validatePrice(Number.NaN)).toMatch(/Zahl/);
  });
});

describe("validateCompareAtPrice", () => {
  it("is optional", () => {
    expect(validateCompareAtPrice(undefined, 10)).toBe(true);
  });

  it("must be higher than the price", () => {
    expect(validateCompareAtPrice(15, 10)).toBe(true);
    expect(validateCompareAtPrice(10, 10)).toMatch(/höher/);
    expect(validateCompareAtPrice(9, 10)).toMatch(/höher/);
  });

  it("applies price rules to itself", () => {
    expect(validateCompareAtPrice(15.999, 10)).toMatch(/Nachkommastellen/);
  });

  it("accepts a valid value when price is not set yet", () => {
    expect(validateCompareAtPrice(15, undefined)).toBe(true);
  });
});

describe("validateUniqueScents", () => {
  it("accepts empty and missing lists", () => {
    expect(validateUniqueScents(undefined)).toBe(true);
    expect(validateUniqueScents([])).toBe(true);
  });

  it("accepts distinct scents", () => {
    expect(
      validateUniqueScents([
        { scent: { _ref: "a" } },
        { scent: { _ref: "b" } },
      ]),
    ).toBe(true);
  });

  it("rejects a scent referenced twice", () => {
    expect(
      validateUniqueScents([
        { scent: { _ref: "a" } },
        { scent: { _ref: "a" } },
      ]),
    ).toMatch(/nur einmal/);
  });

  it("ignores entries without a reference", () => {
    expect(validateUniqueScents([{}, {}, null])).toBe(true);
  });
});

describe("validateScentFamily", () => {
  it("requires a family for regular scents", () => {
    expect(validateScentFamily(undefined, false)).toMatch(/Duftfamilie/);
    expect(validateScentFamily({}, false)).toMatch(/Duftfamilie/);
  });

  it("accepts a family reference", () => {
    expect(validateScentFamily({ _ref: "fam-1" }, false)).toBe(true);
  });

  it("does not require a family for the unscented variant", () => {
    expect(validateScentFamily(undefined, true)).toBe(true);
  });
});

describe("validateUniqueTypeKey", () => {
  it("requires a key", () => {
    expect(validateUniqueTypeKey(undefined, 0)).toMatch(/Typ-Schlüssel/);
  });

  it("accepts a key no other category uses", () => {
    expect(validateUniqueTypeKey("candles", 0)).toBe(true);
  });

  it("rejects a key used by another category", () => {
    expect(validateUniqueTypeKey("candles", 1)).toMatch(/bereits/);
  });
});
