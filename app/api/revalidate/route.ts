import { revalidateTag } from "next/cache";
import { getEnv } from "@/lib/env";
import { SANITY_TAG } from "@/lib/sanity/fetch";
import { revalidateBodySchema, safeEqual } from "@/lib/sanity/revalidate";

export const dynamic = "force-dynamic";

const json = (body: unknown, status: number, headers?: HeadersInit) =>
  Response.json(body, { status, headers });

export async function POST(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const provided =
    req.headers.get("x-revalidate-secret") ?? url.searchParams.get("secret");

  if (!provided || !safeEqual(provided, getEnv().REVALIDATE_SECRET)) {
    return json({ error: "Unauthorized" }, 401);
  }

  let payload: unknown;
  const raw = await req.text();
  if (raw.trim() === "") {
    payload = undefined;
  } else {
    try {
      payload = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid body" }, 400);
    }
  }

  if (!revalidateBodySchema.safeParse(payload).success) {
    return json({ error: "Invalid body" }, 400);
  }

  revalidateTag(SANITY_TAG, { expire: 0 });
  return json({ revalidated: true, now: Date.now() }, 200);
}

const methodNotAllowed = () =>
  json({ error: "Method not allowed" }, 405, { Allow: "POST" });

export {
  methodNotAllowed as GET,
  methodNotAllowed as PUT,
  methodNotAllowed as PATCH,
  methodNotAllowed as DELETE,
};
