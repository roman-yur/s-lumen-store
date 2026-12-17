import { describe, expect, it } from "vitest";
import {
  ENABLED_LOCALES,
  findMissingPathnames,
  routing,
} from "@/lib/i18n/routing";
import { buildAlternates, publicPath } from "@/lib/i18n/metadata";
import { buildSitemap } from "@/lib/i18n/sitemap";
import { categoryHref } from "@/lib/routes/categories";

const GERMAN_PATHS: Record<string, string> = {
  "/": "/",
  "/shop": "/shop",
  "/candles": "/kerzen",
  "/sachets": "/duftsaeckchen",
  "/gift-sets": "/geschenksets",
  "/scents": "/duefte",
  "/product/[slug]": "/produkt/[slug]",
  "/cart": "/warenkorb",
  "/thank-you": "/danke",
  "/imprint": "/impressum",
  "/privacy": "/datenschutz",
  "/terms": "/agb",
  "/withdrawal": "/widerruf",
  "/shipping-payment": "/versand-zahlung",
};

describe("routing config", () => {
  it("enables German only, without a prefix", () => {
    expect(ENABLED_LOCALES).toEqual(["de"]);
    expect(routing.defaultLocale).toBe("de");
    expect(routing.localePrefix).toBe("as-needed");
  });

  it("maps every canonical route to its German public path", () => {
    const actual = Object.fromEntries(
      Object.entries(routing.pathnames).map(([route, mapping]) => [
        route,
        (mapping as Record<string, string>).de,
      ]),
    );
    expect(actual).toEqual(GERMAN_PATHS);
  });

  it("has a complete pathname mapping for every enabled locale", () => {
    expect(
      findMissingPathnames(
        routing.pathnames as Record<string, Record<string, string>>,
        ENABLED_LOCALES,
      ),
    ).toEqual([]);
  });

  it("detects a locale that is enabled without a complete mapping", () => {
    const missing = findMissingPathnames(
      routing.pathnames as Record<string, Record<string, string>>,
      [...ENABLED_LOCALES, "en"],
    );
    expect(missing).toHaveLength(Object.keys(GERMAN_PATHS).length);
    expect(missing.every(([, locale]) => locale === "en")).toBe(true);
  });
});

describe("route helpers", () => {
  it("localizes category links from the canonical route", () => {
    expect(categoryHref("candles")).toBe("/candles");
    expect(publicPath(categoryHref("candles"), "de")).toBe("/kerzen");
    expect(publicPath(categoryHref("sachets"), "de")).toBe("/duftsaeckchen");
    expect(publicPath(categoryHref("sets"), "de")).toBe("/geschenksets");
  });

  it("localizes product links", () => {
    expect(
      publicPath(
        { pathname: "/product/[slug]", params: { slug: "vanille" } },
        "de",
      ),
    ).toBe("/produkt/vanille");
  });

  it("builds canonical and alternates for enabled locales only", () => {
    expect(buildAlternates("/imprint", "de")).toEqual({
      canonical: "/impressum",
      languages: { de: "/impressum", "x-default": "/impressum" },
    });
    expect(buildAlternates("/", "de")).toEqual({
      canonical: "/",
      languages: { de: "/", "x-default": "/" },
    });
  });

  it("builds the sitemap from the route config", () => {
    expect(buildSitemap("https://example.com/").map((e) => e.url)).toEqual([
      "https://example.com/",
      "https://example.com/impressum",
      "https://example.com/datenschutz",
      "https://example.com/agb",
      "https://example.com/widerruf",
      "https://example.com/versand-zahlung",
    ]);
    expect(buildSitemap(undefined)).toEqual([]);
  });
});
