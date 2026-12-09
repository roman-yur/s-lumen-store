import { createClient } from "next-sanity";
import { getSanityPublicEnv } from "@/sanity/env";

function buildClient(useCdn: boolean) {
  const env = getSanityPublicEnv();
  return createClient({
    projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: env.NEXT_PUBLIC_SANITY_DATASET,
    apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
    useCdn,
  });
}

/** CDN client for catalog pages. */
export function getCdnClient() {
  return buildClient(true);
}

/** Uncached API client. Reserved for checkout; do not use in pages. */
export function getFreshClient() {
  return buildClient(false);
}
