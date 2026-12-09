import Link from "next/link";
import { CART_HREF } from "@/lib/site/navigation";
import { cn } from "@/lib/utils";

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Placeholder: the real cart store will feed `count` from a client island later. */
export function CartLink({ count = 0 }: { count?: number }) {
  return (
    <Link
      href={CART_HREF}
      aria-label={count > 0 ? `Warenkorb, ${count} Artikel` : "Warenkorb, leer"}
      className={cn(
        focusRing,
        "relative inline-flex h-11 min-w-11 items-center justify-center rounded-md px-2 text-sm font-medium hover:bg-muted",
      )}
    >
      <span aria-hidden="true">Warenkorb</span>
      {count > 0 && (
        <span
          aria-hidden="true"
          data-testid="cart-count"
          className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
