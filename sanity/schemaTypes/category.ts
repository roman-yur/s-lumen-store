import { defineField, defineType } from "sanity";

export const category = defineType({
  name: "category",
  title: "Kategorie",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Name",
      type: "string",
      description: "Name der Kategorie, z. B. „Kerzen“.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "URL-Adresse",
      type: "slug",
      description:
        "Wird aus dem Namen erzeugt. Bestimmt die Adresse der Seite.",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Beschreibung",
      type: "text",
      rows: 3,
      description: "Kurzer Text über der Produktliste der Kategorie.",
    }),
    defineField({
      name: "image",
      title: "Bild",
      type: "imageWithAlt",
    }),
    defineField({
      name: "sortOrder",
      title: "Reihenfolge",
      type: "number",
      description: "Kleinere Zahl = weiter vorne. Standard: 100.",
      initialValue: 100,
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
    }),
  ],
  orderings: [
    {
      title: "Reihenfolge",
      name: "sortOrderAsc",
      by: [{ field: "sortOrder", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", media: "image" },
  },
});
