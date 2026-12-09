import { defineField, defineType } from "sanity";

/** Reusable SEO overrides. Everything is optional; pages fall back to content fields. */
export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "metaTitle",
      title: "Meta-Titel",
      type: "string",
      description:
        "Titel für Suchmaschinen und Browser-Tab. Leer lassen, um den Standard zu verwenden.",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "metaDescription",
      title: "Meta-Beschreibung",
      type: "text",
      rows: 3,
      description: "Beschreibung für Suchmaschinen (max. 160 Zeichen).",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "ogImage",
      title: "Social-Media-Bild",
      type: "image",
      description:
        "Bild für Vorschauen beim Teilen (z. B. in Messengern). Leer lassen für den Standard.",
    }),
    defineField({
      name: "noIndex",
      title: "Von Suchmaschinen ausschließen",
      type: "boolean",
      initialValue: false,
    }),
  ],
});
