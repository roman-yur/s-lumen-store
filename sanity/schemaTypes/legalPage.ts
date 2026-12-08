import { defineField, defineType } from "sanity";

/**
 * Legal pages (Impressum, Datenschutz, AGB, Widerruf, Versand & Zahlung).
 * One document per page, created with a fixed id by the developer.
 * The owner edits the text; the slug must not change.
 */
export const legalPage = defineType({
  name: "legalPage",
  title: "Rechtstext",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Titel",
      type: "string",
      description: "Z. B. „Impressum“ oder „Datenschutzerklärung“.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "URL-Adresse",
      type: "slug",
      description:
        "Fester Bestandteil der Seitenadresse. Bitte nicht ändern, sonst funktionieren die Links im Footer nicht mehr.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "body",
      title: "Text",
      type: "blockContent",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current" },
  },
});
