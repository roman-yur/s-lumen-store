import type { Locale } from "@/lib/i18n/routing";

/** The only place that maps app locales to Intl locale tags. */
const INTL_LOCALES: Record<Locale, string> = {
  de: "de-DE",
};

export function formatEuro(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function formatDate(
  date: Date | string | number,
  locale: Locale,
): string {
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], {
    dateStyle: "long",
  }).format(new Date(date));
}

/** Locale-aware string comparison for catalog sorting. */
export function compareText(a: string, b: string, locale: Locale): number {
  return a.localeCompare(b, INTL_LOCALES[locale]);
}
