import { describe, expect, it } from "vitest";
import {
  localizedTextSchema,
  pickLocalized,
  requiredLocalizedTextSchema,
} from "@/lib/i18n/localized";

describe("pickLocalized", () => {
  it("returns a plain string unchanged for every locale", () => {
    expect(pickLocalized("Kerzen", "de")).toBe("Kerzen");
    expect(pickLocalized("Kerzen", "en")).toBe("Kerzen");
  });

  it("picks the entry for the requested locale from a localized array", () => {
    const value = [
      { _key: "de", value: "Kerzen" },
      { _key: "en", value: "Candles" },
    ];
    expect(pickLocalized(value, "en")).toBe("Candles");
    expect(pickLocalized(value, "de")).toBe("Kerzen");
  });

  it("falls back to German when the locale is missing or blank", () => {
    const value = [
      { _key: "de", value: "Kerzen" },
      { _key: "en", value: "" },
    ];
    expect(pickLocalized(value, "fr")).toBe("Kerzen");
    expect(pickLocalized(value, "en")).toBe("Kerzen");
  });

  it("returns an empty string for empty values", () => {
    expect(pickLocalized("", "de")).toBe("");
    expect(pickLocalized([], "de")).toBe("");
    expect(pickLocalized(null, "de")).toBe("");
    expect(pickLocalized(undefined, "en")).toBe("");
    expect(pickLocalized([{ _key: "en", value: "Candles" }], "de")).toBe("");
  });
});

describe("localized schemas", () => {
  it("accepts strings and localized arrays", () => {
    expect(localizedTextSchema.safeParse("a").success).toBe(true);
    expect(
      localizedTextSchema.safeParse([{ _key: "de", value: "a" }]).success,
    ).toBe(true);
    expect(localizedTextSchema.safeParse(5).success).toBe(false);
  });

  it("requires a non-empty German value", () => {
    expect(requiredLocalizedTextSchema.safeParse("").success).toBe(false);
    expect(
      requiredLocalizedTextSchema.safeParse([{ _key: "en", value: "x" }])
        .success,
    ).toBe(false);
    expect(
      requiredLocalizedTextSchema.safeParse([{ _key: "de", value: "x" }])
        .success,
    ).toBe(true);
  });
});
