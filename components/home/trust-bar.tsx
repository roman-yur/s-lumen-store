import { Droplet, Leaf, Lock, Truck, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { HOME_CONTENT } from "@/content/home";

const ICONS: Record<(typeof HOME_CONTENT.trust)[number]["icon"], LucideIcon> = {
  droplet: Droplet,
  leaf: Leaf,
  truck: Truck,
  lock: Lock,
};

export function TrustBar() {
  const t = useTranslations("home.trust");
  return (
    <section
      aria-label={t("label")}
      className="border-y border-border bg-muted"
    >
      <ul className="mx-auto grid max-w-7xl grid-cols-2 px-4 md:grid-cols-4 md:px-8">
        {HOME_CONTENT.trust.map((item, index) => {
          const Icon = ICONS[item.icon];

          return (
            <li key={item.key} className="py-5 md:py-8">
              <div
                className={cn(
                  "flex h-full items-center gap-4 px-4 py-2 md:px-8",
                  index >= 2 && "border-t border-border md:border-t-0",
                  index > 0 && "md:border-l md:border-border",
                )}
              >
                <Icon
                  className="size-7 shrink-0 text-accent"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <div>
                  <p className="font-display text-lg font-medium leading-tight text-foreground md:text-2xl">
                    {t(`${item.key}.title`)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground md:text-base">
                    {t(`${item.key}.text`)}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
