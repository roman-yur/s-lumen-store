import { timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** Constant-time string comparison that tolerates different lengths. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export const revalidateBodySchema = z
  .object({
    _type: z.string().optional(),
    slug: z.string().nullish(),
  })
  .optional();
