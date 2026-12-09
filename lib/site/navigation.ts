export interface NavItem {
  label: string;
  href: string;
}

export const MAIN_NAV: readonly NavItem[] = [
  { label: "Kerzen", href: "/kerzen" },
  { label: "Duftsäckchen", href: "/duftsaeckchen" },
  { label: "Geschenksets", href: "/geschenksets" },
];

export const CART_HREF = "/warenkorb";

export const LEGAL_NAV: readonly NavItem[] = [
  { label: "Impressum", href: "/impressum" },
  { label: "Datenschutz", href: "/datenschutz" },
  { label: "AGB", href: "/agb" },
  { label: "Widerruf", href: "/widerruf" },
  { label: "Versand & Zahlung", href: "/versand-zahlung" },
];

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
