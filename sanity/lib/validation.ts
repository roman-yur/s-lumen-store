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
