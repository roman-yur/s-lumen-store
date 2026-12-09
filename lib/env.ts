import { z } from "zod";
import { sanityPublicEnvSchema } from "@/sanity/env";

export const envSchema = z.object({
  ...sanityPublicEnvSchema.shape,
  SITE_URL: z.url(),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  STRIPE_SHIPPING_RATE_STANDARD: z.string().min(1),
  STRIPE_SHIPPING_RATE_FREE: z.string().min(1),
  REVALIDATE_SECRET: z.string().min(1),
  TAX_MODE: z.enum(["kleinunternehmer", "standard"]),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment variables: ${details}`);
  }
  return result.data;
}

let cached: Env | undefined;

/** Server-only. Never import this module from client components. */
export function getEnv(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
