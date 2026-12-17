import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { HOME_CONTENT } from "@/content/home";
import { Link } from "@/lib/i18n/navigation";

export function BrandStory() {
  const t = useTranslations("home.story");
  return (
    <section
      aria-labelledby="story-title"
      className="mx-auto w-full max-w-3xl py-12 text-center"
    >
      <SectionHeading id="story-title" title={t("title")} align="center" />
      <div className="mt-6 space-y-4 text-muted-foreground">
        {HOME_CONTENT.story.paragraphs.map((key) => (
          <p key={key}>{t(`paragraphs.${key}`)}</p>
        ))}
      </div>
    </section>
  );
}

export function Benefits() {
  const t = useTranslations("home.benefits");
  return (
    <section
      aria-labelledby="benefits-title"
      className="mx-auto w-full max-w-7xl py-12"
    >
      <SectionHeading id="benefits-title" title={t("title")} align="center" />
      <ul className="mt-8 grid gap-6 md:grid-cols-3">
        {HOME_CONTENT.benefits.items.map((key) => (
          <li key={key} className="rounded-lg border border-border bg-card p-6">
            <h3 className="font-display text-xl font-semibold">
              {t(`items.${key}.title`)}
            </h3>
            <p className="mt-2 text-muted-foreground">
              {t(`items.${key}.text`)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ScentGuide() {
  const t = useTranslations("home.scentGuide");
  return (
    <section
      aria-labelledby="scent-title"
      className="mx-auto w-full max-w-7xl py-12"
    >
      <SectionHeading
        id="scent-title"
        title={t("title")}
        subtitle={t("subtitle")}
        align="center"
      />
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HOME_CONTENT.scentGuide.items.map((key) => (
          <li key={key} className="rounded-lg bg-muted p-6">
            <h3 className="font-display text-xl font-semibold">
              {t(`items.${key}.title`)}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {t(`items.${key}.notes`)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function GiftBanner() {
  const t = useTranslations("home.gift");
  return (
    <section
      aria-labelledby="gift-title"
      className="mx-auto my-12 w-full max-w-7xl rounded-lg bg-muted px-6 py-12 text-center"
    >
      <SectionHeading
        id="gift-title"
        title={t("title")}
        subtitle={t("text")}
        align="center"
      />
      <Link
        href={HOME_CONTENT.gift.cta.href}
        className={buttonVariants({ size: "lg", className: "mt-6" })}
      >
        {t("cta")}
      </Link>
    </section>
  );
}

export function NewsletterPlaceholder() {
  const t = useTranslations("home.newsletter");
  return (
    <section
      aria-labelledby="newsletter-title"
      className="mx-auto w-full max-w-3xl py-12 text-center"
    >
      <SectionHeading
        id="newsletter-title"
        title={t("title")}
        subtitle={t("text")}
        align="center"
      />
    </section>
  );
}
