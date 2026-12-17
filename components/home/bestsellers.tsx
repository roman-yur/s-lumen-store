import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/lib/i18n/navigation";
import type { HomeProduct } from "@/lib/home/data";
import { formatEuro } from "@/lib/site/format";

export function Bestsellers({ products }: { products: HomeProduct[] }) {
  const t = useTranslations("home.bestsellers");
  const locale = useLocale();
  if (products.length === 0) return null;
  return (
    <section
      aria-labelledby="bestsellers-title"
      className="mx-auto w-full max-w-7xl py-12"
    >
      <SectionHeading id="bestsellers-title" title={t("title")} />
      <ul className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <Link
              href={product.href}
              className="group block overflow-hidden rounded-lg border border-border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="relative aspect-square bg-muted">
                {product.image ? (
                  <Image
                    src={product.image.src}
                    alt={product.image.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover"
                  />
                ) : null}
                <Badge variant="bestseller" className="absolute top-2 left-2">
                  {t("badge")}
                </Badge>
              </div>
              <div className="p-4">
                <h3 className="font-display text-lg font-semibold">
                  {product.name}
                </h3>
                {product.scentNotes.length > 0 ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {product.scentNotes.join(", ")}
                  </p>
                ) : null}
                <p className="mt-2 font-medium">
                  {formatEuro(product.price, locale)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    {t("vatNote")}
                  </span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
