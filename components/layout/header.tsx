import Link from "next/link";
import { CartLink } from "@/components/layout/cart-link";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NavLink, focusRing } from "@/components/layout/nav-link";
import { MAIN_NAV } from "@/lib/site/navigation";
import { cn } from "@/lib/utils";

export function Header({
  shopName,
  cartCount = 0,
}: {
  shopName: string;
  cartCount?: number;
}) {
  return (
    <header className="relative border-b border-border bg-background">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={cn(
            focusRing,
            "rounded-sm font-display text-2xl font-semibold",
          )}
        >
          {shopName}
        </Link>
        <nav aria-label="Hauptnavigation" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className="py-2 text-sm font-medium">
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <CartLink count={cartCount} />
          <MobileMenu items={MAIN_NAV} />
        </div>
      </div>
    </header>
  );
}
