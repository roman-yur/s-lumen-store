import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

const valid = {
  SITE_URL: "http://localhost:3000",
  SANITY_PROJECT_ID: "dummy",
  SANITY_DATASET: "development",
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
});
