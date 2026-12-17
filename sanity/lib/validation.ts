/** Minimum allowed product price in EUR (see docs/SPEC.md, product schema). */
export const MIN_PRICE = 0.5;

/** True if the value has at most two decimal places (cent precision). */
export function hasMaxTwoDecimals(value: number): boolean {
  if (!Number.isFinite(value)) return false;
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;
}

/** Returns a German error message, or true when the price is valid. */
export function validatePrice(value: number | undefined): true | string {
  if (value === undefined) return "Bitte einen Preis angeben.";
  if (!Number.isFinite(value)) return "Bitte eine gültige Zahl eingeben.";
  if (value < MIN_PRICE) return "Der Preis muss mindestens 0,50 € betragen.";
  if (!hasMaxTwoDecimals(value)) {
    return "Bitte höchstens zwei Nachkommastellen angeben.";
  }
  return true;
}

/** compareAtPrice is optional; when set it must be a valid price above price. */
export function validateCompareAtPrice(
  value: number | undefined,
  price: number | undefined,
): true | string {
  if (value === undefined) return true;
  const base = validatePrice(value);
  if (base !== true) return base;
  if (price !== undefined && value <= price) {
    return "Der Streichpreis muss höher als der aktuelle Preis sein.";
  }
  return true;
}

/** Each scent may be referenced only once per product. */
export function validateUniqueScents(
  items:
    ReadonlyArray<{ scent?: { _ref?: string } } | null | undefined> | undefined,
): true | string {
  if (!items) return true;
  const seen = new Set<string>();
  for (const item of items) {
    const ref = item?.scent?._ref;
    if (!ref) continue;
    if (seen.has(ref)) return "Jeder Duft darf nur einmal ausgewählt werden.";
    seen.add(ref);
  }
  return true;
}

/** A scent needs a family unless it is the unscented variant. */
export function validateScentFamily(
  family: { _ref?: string } | undefined,
  isUnscented: boolean,
): true | string {
  if (isUnscented || family?._ref) return true;
  return "Bitte eine Duftfamilie wählen (außer bei „Ohne Duft“).";
}

/** typeKey must be set and no other category may use it. */
export function validateUniqueTypeKey(
  typeKey: string | undefined,
  otherCategoriesWithKey: number,
): true | string {
  if (!typeKey) return "Bitte einen Typ-Schlüssel wählen.";
  if (otherCategoriesWithKey > 0) {
    return "Dieser Typ-Schlüssel wird bereits von einer anderen Kategorie verwendet.";
  }
  return true;
}
