import type { StaticRoute } from "@/lib/i18n/routing";

/** `labelKey` is a key of the `nav` namespace in `messages/<locale>.json`. */
export interface NavItem {
  labelKey: "candles" | "sachets" | "giftSets" | LegalNavKey;
  href: StaticRoute;
}

type LegalNavKey =
  "imprint" | "privacy" | "terms" | "withdrawal" | "shippingPayment";

export const MAIN_NAV: readonly NavItem[] = [
  { labelKey: "candles", href: "/candles" },
  { labelKey: "sachets", href: "/sachets" },
  { labelKey: "giftSets", href: "/gift-sets" },
];

export const CART_HREF = "/cart" satisfies StaticRoute;

export const LEGAL_NAV: readonly NavItem[] = [
  { labelKey: "imprint", href: "/imprint" },
  { labelKey: "privacy", href: "/privacy" },
  { labelKey: "terms", href: "/terms" },
  { labelKey: "withdrawal", href: "/withdrawal" },
  { labelKey: "shippingPayment", href: "/shipping-payment" },
];

/** Both arguments are canonical routes (what `usePathname` of the wrapper returns). */
export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
