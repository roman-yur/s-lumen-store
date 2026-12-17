import { useTranslations } from "next-intl";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/lib/i18n/navigation";
import type { HomeCategory } from "@/lib/home/data";

export function Categories({ categories }: { categories: HomeCategory[] }) {
  const t = useTranslations("home.categories");
  if (categories.length === 0) return null;
  return (
    <section
      aria-labelledby="categories-title"
      className="mx-auto w-full max-w-7xl py-12"
    >
      <SectionHeading id="categories-title" title={t("title")} />
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={category.href}
              className="group block overflow-hidden rounded-lg border border-border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="relative aspect-[4/3] bg-muted">
                {category.image ? (
                  <Image
                    src={category.image.src}
                    alt={category.image.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                ) : null}
              </div>
              <div className="p-4">
                <h3 className="font-display text-xl font-semibold">
                  {category.title}
                </h3>
                {category.description ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {category.description}
                  </p>
                ) : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
