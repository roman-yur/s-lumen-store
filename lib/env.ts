import { z } from "zod";

export const envSchema = z.object({
  SITE_URL: z.url(),
  SANITY_PROJECT_ID: z.string().min(1),
  SANITY_DATASET: z.string().min(1),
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
