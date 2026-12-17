import { useTranslations } from "next-intl";
import { SectionHeading } from "@/components/ui/section-heading";
import type { HomeFaq } from "@/lib/home/data";

export function Faq({ items }: { items: HomeFaq[] }) {
  const t = useTranslations("home.faq");
  if (items.length === 0) return null;
  return (
    <section
      aria-labelledby="faq-title"
      className="mx-auto w-full max-w-3xl py-12"
    >
      <SectionHeading id="faq-title" title={t("title")} align="center" />
      <div className="mt-8 divide-y divide-border rounded-lg border border-border bg-card">
        {items.map((item) => (
          <details key={item.id} className="group p-4">
            <summary className="cursor-pointer list-none font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {item.question}
            </summary>
            <p className="mt-3 whitespace-pre-line text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
