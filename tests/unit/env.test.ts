import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

const valid = {
  SITE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SANITY_PROJECT_ID: "dummy",
  NEXT_PUBLIC_SANITY_DATASET: "development",
  NEXT_PUBLIC_SANITY_API_VERSION: "2025-01-01",
  STRIPE_SECRET_KEY: "sk_test_dummy",
  STRIPE_WEBHOOK_SECRET: "whsec_dummy",
  STRIPE_SHIPPING_RATE_STANDARD: "shr_dummy",
  STRIPE_SHIPPING_RATE_FREE: "shr_dummy",
  REVALIDATE_SECRET: "dummy",
  TAX_MODE: "kleinunternehmer",
};

describe("parseEnv", () => {
  it("accepts a valid environment", () => {
    expect(parseEnv(valid).TAX_MODE).toBe("kleinunternehmer");
  });

  it("fails fast with a clear message on missing variables", () => {
    expect(() => parseEnv({ ...valid, STRIPE_SECRET_KEY: undefined })).toThrow(
      /Invalid environment variables: STRIPE_SECRET_KEY/,
    );
  });

  it("rejects an unknown Sanity dataset", () => {
    expect(() =>
      parseEnv({ ...valid, NEXT_PUBLIC_SANITY_DATASET: "staging" }),
    ).toThrow(/NEXT_PUBLIC_SANITY_DATASET/);
  });

  it("rejects a malformed Sanity API version", () => {
    expect(() =>
      parseEnv({ ...valid, NEXT_PUBLIC_SANITY_API_VERSION: "v2025" }),
    ).toThrow(/NEXT_PUBLIC_SANITY_API_VERSION/);
  });
});
