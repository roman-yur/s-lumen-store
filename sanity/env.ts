import { z } from "zod";

/**
 * Public Sanity settings. Safe for the browser: the dataset is public and holds
 * no personal data. Kept separate from `lib/env.ts` so client code (Studio)
 * never needs the server-only variables.
 */
export const sanityPublicEnvSchema = z.object({
  NEXT_PUBLIC_SANITY_PROJECT_ID: z.string().regex(/^[a-z0-9-]+$/),
  NEXT_PUBLIC_SANITY_DATASET: z.enum(["production", "development"]),
  NEXT_PUBLIC_SANITY_API_VERSION: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type SanityPublicEnv = z.infer<typeof sanityPublicEnvSchema>;

export function parseSanityPublicEnv(
  source: Record<string, string | undefined>,
): SanityPublicEnv {
  const result = sanityPublicEnvSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid Sanity environment variables: ${details}`);
  }
  return result.data;
}

/**
 * Next.js only inlines `process.env.NEXT_PUBLIC_*` when accessed statically,
 * so each variable is listed explicitly instead of passing `process.env`.
 */
export function getSanityPublicEnv(): SanityPublicEnv {
  return parseSanityPublicEnv({
    NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
    NEXT_PUBLIC_SANITY_API_VERSION: process.env.NEXT_PUBLIC_SANITY_API_VERSION,
  });
}
