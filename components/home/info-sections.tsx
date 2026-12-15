import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { HOME_CONTENT } from "@/content/home";

export function BrandStory() {
  const { title, paragraphs } = HOME_CONTENT.story;
  return (
    <section
      aria-labelledby="story-title"
      className="mx-auto w-full max-w-3xl py-12 text-center"
    >
      <SectionHeading id="story-title" title={title} align="center" />
      <div className="mt-6 space-y-4 text-muted-foreground">
        {paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
    </section>
  );
}

export function Benefits() {
  const { title, items } = HOME_CONTENT.benefits;
  return (
    <section
      aria-labelledby="benefits-title"
      className="mx-auto w-full max-w-7xl py-12"
    >
      <SectionHeading id="benefits-title" title={title} align="center" />
      <ul className="mt-8 grid gap-6 md:grid-cols-3">
        {items.map((item) => (
          <li
            key={item.title}
            className="rounded-lg border border-border bg-card p-6"
          >
            <h3 className="font-display text-xl font-semibold">{item.title}</h3>
            <p className="mt-2 text-muted-foreground">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ScentGuide() {
  const { title, subtitle, items } = HOME_CONTENT.scentGuide;
  return (
    <section
      aria-labelledby="scent-title"
      className="mx-auto w-full max-w-7xl py-12"
    >
      <SectionHeading
        id="scent-title"
        title={title}
        subtitle={subtitle}
        align="center"
      />
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.title} className="rounded-lg bg-muted p-6">
            <h3 className="font-display text-xl font-semibold">{item.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{item.notes}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function GiftBanner() {
  const { title, text, cta } = HOME_CONTENT.gift;
  return (
    <section
      aria-labelledby="gift-title"
      className="mx-auto my-12 w-full max-w-7xl rounded-lg bg-muted px-6 py-12 text-center"
    >
      <SectionHeading
        id="gift-title"
        title={title}
        subtitle={text}
        align="center"
      />
      <Link
        href={cta.href}
        className={buttonVariants({ size: "lg", className: "mt-6" })}
      >
        {cta.label}
      </Link>
    </section>
  );
}

export function NewsletterPlaceholder() {
  const { title, text } = HOME_CONTENT.newsletter;
  return (
    <section
      aria-labelledby="newsletter-title"
      className="mx-auto w-full max-w-3xl py-12 text-center"
    >
      <SectionHeading
        id="newsletter-title"
        title={title}
        subtitle={text}
        align="center"
      />
    </section>
  );
}
