"use client";

import { Link, usePathname } from "@/lib/i18n/navigation";
import type { StaticRoute } from "@/lib/i18n/routing";
import { cn } from "@/lib/utils";
import { isActivePath } from "@/lib/site/navigation";

export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function NavLink({
  href,
  className,
  activeClassName = "text-accent-text underline underline-offset-4",
  children,
}: {
  href: StaticRoute;
  className?: string;
  activeClassName?: string;
  children: React.ReactNode;
}) {
  const active = isActivePath(usePathname(), href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        focusRing,
        "rounded-sm",
        className,
        active && activeClassName,
      )}
    >
      {children}
    </Link>
  );
}
