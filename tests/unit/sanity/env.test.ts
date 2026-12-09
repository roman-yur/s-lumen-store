import { describe, expect, it } from "vitest";
import { parseSanityPublicEnv } from "@/sanity/env";

const valid = {
  NEXT_PUBLIC_SANITY_PROJECT_ID: "aijh68on",
  NEXT_PUBLIC_SANITY_DATASET: "development",
  NEXT_PUBLIC_SANITY_API_VERSION: "2025-01-01",
};

describe("parseSanityPublicEnv", () => {
  it("accepts valid public settings without any server variables", () => {
    expect(parseSanityPublicEnv(valid).NEXT_PUBLIC_SANITY_DATASET).toBe(
      "development",
    );
  });

  it("fails with a clear message when the project id is missing", () => {
    expect(() =>
      parseSanityPublicEnv({ ...valid, NEXT_PUBLIC_SANITY_PROJECT_ID: "" }),
    ).toThrow(/Invalid Sanity environment variables: .*PROJECT_ID/);
  });

  it("rejects an unknown dataset", () => {
    expect(() =>
      parseSanityPublicEnv({ ...valid, NEXT_PUBLIC_SANITY_DATASET: "staging" }),
    ).toThrow(/NEXT_PUBLIC_SANITY_DATASET/);
  });

  it("rejects a malformed API version", () => {
    expect(() =>
      parseSanityPublicEnv({ ...valid, NEXT_PUBLIC_SANITY_API_VERSION: "v1" }),
    ).toThrow(/NEXT_PUBLIC_SANITY_API_VERSION/);
  });
});
