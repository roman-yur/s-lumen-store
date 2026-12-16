import { defineArrayMember, defineField, defineType } from "sanity";
import {
  validateCompareAtPrice,
  validatePrice,
  validateUniqueScents,
} from "../lib/validation";

const priceFormatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
});

export const product = defineType({
  name: "product",
  title: "Produkt",
  type: "document",
  groups: [
    { name: "content", title: "Inhalt", default: true },
    { name: "media", title: "Bilder" },
    { name: "shop", title: "Preis & Verfügbarkeit" },
    { name: "details", title: "Details" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    // --- Inhalt ---
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "URL-Adresse",
      type: "slug",
      group: "content",
      description: "Wird aus dem Namen erzeugt. Muss eindeutig sein.",
      options: { source: "name", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Kategorie",
      type: "reference",
      group: "content",
      to: [{ type: "category" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "shortDescription",
      title: "Kurzbeschreibung",
      type: "text",
      rows: 3,
      group: "content",
      description:
        "Ein Satz für Produktkarten und Suchmaschinen (max. 160 Zeichen).",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "description",
      title: "Beschreibung",
      type: "blockContent",
      group: "content",
    }),
    // --- Bilder ---
    defineField({
      name: "images",
      title: "Produktbilder",
      type: "array",
      group: "media",
      description:
        "Mindestens 1, höchstens 8 Bilder. Das erste Bild ist das Hauptbild.",
      of: [defineArrayMember({ type: "imageWithAlt" })],
      validation: (rule) =>
        rule.min(1).max(8).error("Bitte 1 bis 8 Bilder hinzufügen."),
    }),
    // --- Preis & Verfügbarkeit ---
    defineField({
      name: "price",
      title: "Preis (€)",
      type: "number",
      group: "shop",
      description:
        "Verkaufspreis in Euro inkl. MwSt., z. B. 12,90. Maximal zwei Nachkommastellen.",
      validation: (rule) =>
        rule
          .required()
          .custom((value) => validatePrice(value as number | undefined)),
    }),
    defineField({
      name: "compareAtPrice",
      title: "Streichpreis (€)",
      type: "number",
      group: "shop",
      description:
        "Optional. Alter, höherer Preis, der durchgestrichen angezeigt wird.",
      validation: (rule) =>
        rule.custom((value, context) =>
          validateCompareAtPrice(
            value as number | undefined,
            (context.document?.price as number | undefined) ?? undefined,
          ),
        ),
    }),
    defineField({
      name: "inStock",
      title: "Auf Lager",
      type: "boolean",
      group: "shop",
      description:
        "Nur Produkte „auf Lager“ können gekauft werden. Bei Ausverkauf deaktivieren.",
      initialValue: true,
    }),
    defineField({
      name: "scents",
      title: "Duftauswahl",
      type: "array",
      group: "shop",
      description: "Leer lassen, wenn das Produkt nur eine Variante hat.",
      of: [defineArrayMember({ type: "productScent" })],
      validation: (rule) =>
        rule.custom((value) =>
          validateUniqueScents(
            value as Parameters<typeof validateUniqueScents>[0],
          ),
        ),
    }),
    defineField({
      name: "badge",
      title: "Markierung",
      type: "string",
      group: "shop",
      initialValue: "none",
      options: {
        list: [
          { title: "Keine", value: "none" },
          { title: "Neu", value: "neu" },
          { title: "Bestseller", value: "bestseller" },
          { title: "Limitiert", value: "limitiert" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "sortOrder",
      title: "Reihenfolge",
      type: "number",
      group: "shop",
      description:
        "Kleinere Zahl = weiter vorne in der Kategorie. Standard: 100.",
      initialValue: 100,
    }),
    // --- Details ---
    defineField({
      name: "scentNotes",
      title: "Duftnoten",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      description:
        "Nur für Produkte ohne Duftauswahl. Z. B. Vanille, Zeder, Bergamotte.",
    }),
    defineField({
      name: "burnTimeHours",
      title: "Brenndauer (Stunden)",
      type: "number",
      group: "details",
      validation: (rule) => rule.positive().integer(),
    }),
    defineField({
      name: "weightGrams",
      title: "Gewicht (Gramm)",
      type: "number",
      group: "details",
      validation: (rule) => rule.positive().integer(),
    }),
    defineField({
      name: "dimensions",
      title: "Maße",
      type: "string",
      group: "details",
      description: "Freitext, z. B. „Ø 8 cm, H 9 cm“.",
    }),
    // --- SEO ---
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
    }),
  ],
  orderings: [
    {
      title: "Reihenfolge",
      name: "sortOrderAsc",
      by: [{ field: "sortOrder", direction: "asc" }],
    },
    {
      title: "Name A–Z",
      name: "nameAsc",
      by: [{ field: "name", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "name",
      price: "price",
      inStock: "inStock",
      scents: "scents",
      media: "images.0",
    },
    prepare({ title, price, inStock, scents, media }) {
      const priceText =
        typeof price === "number" ? priceFormatter.format(price) : "–";
      const stockText = inStock === false ? " · nicht auf Lager" : "";
      const scentCount = Array.isArray(scents) ? scents.length : 0;
      const scentText = scentCount > 0 ? ` · ${scentCount} Düfte` : "";
      return {
        title,
        subtitle: `${priceText}${stockText}${scentText}`,
        media,
      };
    },
  },
});
