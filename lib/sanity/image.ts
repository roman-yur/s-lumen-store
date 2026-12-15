import { z } from "zod";

export const sanityImageSchema = z.object({
  alt: z.string().nullish(),
  asset: z.object({ _ref: z.string() }),
});

export type SanityImage = z.infer<typeof sanityImageSchema>;

const REF_PATTERN = /^image-([a-zA-Z0-9]+)-(\d+)x(\d+)-([a-z0-9]+)$/;

export interface ResolvedImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/** Resolves an image reference to a Sanity CDN URL. Returns null for malformed references. */
export function resolveSanityImage(
  image: SanityImage | null | undefined,
  projectId: string,
  dataset: string,
  fallbackAlt = "",
): ResolvedImage | null {
  if (!image) return null;
  const match = REF_PATTERN.exec(image.asset._ref);
  if (!match) return null;
  const [, id, width, height, ext] = match;
  return {
    src: `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${width}x${height}.${ext}`,
    width: Number(width),
    height: Number(height),
    alt: image.alt?.trim() || fallbackAlt,
  };
}
