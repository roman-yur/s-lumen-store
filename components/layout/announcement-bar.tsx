import { useLocale, useTranslations } from "next-intl";
import { formatEuro } from "@/lib/site/format";

export function AnnouncementBar({
  text,
  freeShippingThreshold,
}: {
  text: string | null;
  freeShippingThreshold: number | null;
}) {
  const t = useTranslations("announcement");
  const locale = useLocale();
  if (!text) return null;
  return (
    <div className="bg-primary px-4 py-2 text-center text-sm text-primary-foreground">
      <p>
        {text}
        {freeShippingThreshold !== null && (
          <>
            {" · "}
            {t("freeShipping", {
              amount: formatEuro(freeShippingThreshold, locale),
            })}
          </>
        )}
      </p>
    </div>
  );
}
