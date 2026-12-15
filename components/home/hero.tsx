import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { HOME_CONTENT } from "@/content/home";

export function Hero() {
  const { title, subtitle, cta, imageAlt } = HOME_CONTENT.hero;
  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto grid w-full max-w-7xl items-center gap-8 py-8 md:grid-cols-2 md:py-16"
    >
      <div>
        <h1
          id="hero-title"
          className="font-display text-4xl font-semibold text-foreground md:text-6xl"
        >
          {title}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          {subtitle}
        </p>
        <Link
          href={cta.href}
          className={buttonVariants({ size: "lg", className: "mt-8" })}
        >
          {cta.label}
        </Link>
      </div>
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted">
        <Image
          src="/images/logo.png"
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
