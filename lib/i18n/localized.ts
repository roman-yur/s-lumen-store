import { z } from "zod";
import { DEFAULT_LOCALE } from "@/lib/i18n/routing";

/**
 * A text field as stored in Sanity: today a plain string, later an array of
 * `{ _key: <locale>, value }` entries.
 */
export const localizedTextSchema = z.union([
  z.string(),
  z.array(
    z.object({
      _key: z.string(),
      value: z.string().nullish(),
    }),
  ),
]);

export type LocalizedText = z.infer<typeof localizedTextSchema>;

/** Like `localizedTextSchema`, but the default locale must not be empty. */
export const requiredLocalizedTextSchema = localizedTextSchema.refine(
  (value) => pickLocalized(value, DEFAULT_LOCALE).length > 0,
);

function entryValue(
  entries: Exclude<LocalizedText, string>,
  locale: string,
): string {
  return entries.find((entry) => entry._key === locale)?.value ?? "";
}

/**
 * The only way to read a localized text field. Returns the value for
 * `locale`, falls back to German, and returns "" when nothing is available.
 */
export function pickLocalized(
  value: LocalizedText | null | undefined,
  locale: string,
): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return entryValue(value, locale) || entryValue(value, DEFAULT_LOCALE);
}
