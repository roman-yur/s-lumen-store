import { useTranslations } from "next-intl";
import Image from "next/image";
import { CartLink } from "@/components/layout/cart-link";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NavLink, focusRing } from "@/components/layout/nav-link";
import { Link } from "@/lib/i18n/navigation";
import { MAIN_NAV } from "@/lib/site/navigation";
import { cn } from "@/lib/utils";

export function Header({
  shopName,
  shopDescription,
  cartCount = 0,
}: {
  shopName: string;
  shopDescription: string;
  cartCount?: number;
}) {
  const t = useTranslations("nav");
  return (
    <header className="relative border-b border-border bg-card">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={cn(focusRing, "flex items-center gap-2 rounded-sm")}
        >
          <Image
            src="/images/logo.png"
            alt={shopName}
            width={40}
            height={40}
            priority
            className="h-10 w-10 object-contain rounded-md"
          />
          <span className="hidden flex-col md:flex">
            <span
              aria-hidden="true"
              className="font-display text-2xl font-semibold"
            >
              {shopName}
            </span>
            <span className="self-center text-[10px] text-muted-foreground">
              {shopDescription}
            </span>
          </span>
        </Link>

        <nav aria-label={t("main")} className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className="py-2 text-sm font-medium">
                  {t(item.labelKey)}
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
