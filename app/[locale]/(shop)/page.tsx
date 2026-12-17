import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  Benefits,
  BrandStory,
  GiftBanner,
  NewsletterPlaceholder,
  ScentGuide,
} from "@/components/home/info-sections";
import { Bestsellers } from "@/components/home/bestsellers";
import { Categories } from "@/components/home/categories";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { TrustBar } from "@/components/home/trust-bar";
import {
  getHomeBestsellers,
  getHomeCategories,
  getHomeFaq,
} from "@/lib/home/data";
import { buildAlternates } from "@/lib/i18n/metadata";
import { routing } from "@/lib/i18n/routing";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "metadata.home" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates("/", locale),
  };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [categories, bestsellers, faq] = await Promise.all([
    getHomeCategories(locale),
    getHomeBestsellers(locale),
    getHomeFaq(locale),
  ]);
  const siteUrl = process.env.SITE_URL;
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Sasha Lumen",
    ...(siteUrl ? { url: siteUrl, logo: `${siteUrl}/images/logo.png` } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <TrustBar />
      <Categories categories={categories} />
      <Bestsellers products={bestsellers} />
      <BrandStory />
      <Benefits />
      <ScentGuide />
      <GiftBanner />
      <Faq items={faq} />
      <NewsletterPlaceholder />
    </>
  );
}
