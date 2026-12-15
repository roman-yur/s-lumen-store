import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Sasha Lumen – Kerzen und Duftsäckchen",
  description:
    "Handgemachte Kerzen und Duftsäckchen aus Deutschland. Entdecke Bestseller, Duftguide und Geschenksets.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [categories, bestsellers, faq] = await Promise.all([
    getHomeCategories(),
    getHomeBestsellers(),
    getHomeFaq(),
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
