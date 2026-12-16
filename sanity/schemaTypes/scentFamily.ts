import { defineField, defineType } from "sanity";

export const scentFamily = defineType({
  name: "scentFamily",
  title: "Duftfamilie",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description: "Name der Duftfamilie, z. B. „Frisch & Botanisch“.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "URL-Adresse",
      type: "slug",
      description: "Wird aus dem Namen erzeugt. Muss eindeutig sein.",
      options: { source: "name", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Kurzbeschreibung der Duftfamilie",
      type: "text",
      rows: 3,
      description: "Ein bis zwei Sätze (max. 240 Zeichen).",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "image",
      title: "Titelbild",
      type: "imageWithAlt",
    }),
    defineField({
      name: "sortOrder",
      title: "Reihenfolge",
      type: "number",
      description: "Kleinere Zahl = weiter vorne. Standard: 100.",
      initialValue: 100,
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
    select: { title: "name", media: "image" },
  },
});
