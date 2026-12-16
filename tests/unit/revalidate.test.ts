import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));
vi.mock("@/lib/env", () => ({
  getEnv: () => ({ REVALIDATE_SECRET: "s3cret" }),
}));

import { revalidateTag } from "next/cache";
import { DELETE, GET, POST } from "@/app/api/revalidate/route";
import { safeEqual } from "@/lib/sanity/revalidate";

const URL_BASE = "http://localhost/api/revalidate";
const post = (body?: string, headers: Record<string, string> = {}, qs = "") =>
  POST(new Request(URL_BASE + qs, { method: "POST", body, headers }));

describe("safeEqual", () => {
  it("compares equal and different strings", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });
});

describe("POST /api/revalidate", () => {
  beforeEach(() => vi.mocked(revalidateTag).mockClear());

  it("returns 401 without a secret", async () => {
    expect((await post("{}")).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("returns 401 with a wrong secret", async () => {
    const res = await post("{}", { "x-revalidate-secret": "nope" });
    expect(res.status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("returns 400 for an invalid body", async () => {
    const h = { "x-revalidate-secret": "s3cret" };
    expect((await post("not json", h)).status).toBe(400);
    expect((await post('{"_type":5}', h)).status).toBe(400);
    expect((await post('"str"', h)).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("revalidates once with header secret", async () => {
    const res = await post('{"_type":"product","slug":"kerze"}', {
      "x-revalidate-secret": "s3cret",
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.revalidated).toBe(true);
    expect(typeof body.now).toBe("number");
    expect(revalidateTag).toHaveBeenCalledTimes(1);
    expect(vi.mocked(revalidateTag).mock.calls[0][0]).toBe("sanity");
  });

  it.each(["scent", "scentFamily", "category", "faqItem"])(
    "revalidates for %s documents",
    async (type) => {
      const res = await post(JSON.stringify({ _type: type, slug: "x" }), {
        "x-revalidate-secret": "s3cret",
      });
      expect(res.status).toBe(200);
      expect(revalidateTag).toHaveBeenCalledTimes(1);
      expect(vi.mocked(revalidateTag).mock.calls[0][0]).toBe("sanity");
    },
  );

  it("revalidates for deleted scent payloads without a slug", async () => {
    const res = await post('{"_type":"scent","slug":null}', {
      "x-revalidate-secret": "s3cret",
    });
    expect(res.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledTimes(1);
  });

  it("revalidates for deleted scentFamily payloads without a slug", async () => {
    const res = await post('{"_type":"scentFamily","slug":null}', {
      "x-revalidate-secret": "s3cret",
    });
    expect(res.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledTimes(1);
  });

  it("accepts the query secret fallback and empty body", async () => {
    const res = await post(undefined, {}, "?secret=s3cret");
    expect(res.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledTimes(1);
  });

  it("returns 405 for other methods", async () => {
    expect(GET().status).toBe(405);
    expect(DELETE().status).toBe(405);
  });
});
