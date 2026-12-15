import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { HOME_CONTENT } from "@/content/home";

export function Hero() {
  const { eyebrow, title, subtitle, cta, imageAlt } = HOME_CONTENT.hero;

  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto grid w-full max-w-7xl items-center gap-8 py-8 md:grid-cols-2 md:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent-text">
          {eyebrow}
        </p>

        <h1
          id="hero-title"
          className="mt-6 font-display text-5xl font-medium leading-[1.05] tracking-tight text-foreground md:text-7xl"
        >
          {title.before}{" "}
          <em className="font-normal italic text-accent">{title.accent}</em>{" "}
          {title.after}
        </h1>

        <p className="mt-8 max-w-xl text-lg leading-[1.8] text-muted-foreground">
          {subtitle}
        </p>
        <Link
          href={cta.href}
          className={buttonVariants({ size: "lg", className: "mt-8" })}
        >
          {cta.label}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="relative aspect-square w-full overflow-hidden rounded-lg rounded-tr-[110px] bg-muted">
        <Image
          src="/images/hero.png"
          alt={imageAlt}
          fill
          priority
          placeholder="empty"
          sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}
