import { defineField, defineType } from "sanity";
import { validateUniqueTypeKey } from "../lib/validation";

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
      name: "typeKey",
      title: "Typ-Schlüssel",
      type: "string",
      description: "Technischer Schlüssel. Bitte nicht ändern.",
      options: {
        list: [
          { title: "Kerzen", value: "candles" },
          { title: "Duftsäckchen", value: "sachets" },
          { title: "Geschenksets", value: "sets" },
        ],
      },
      validation: (rule) =>
        rule.custom(async (value, context) => {
          const id = (context.document?._id ?? "").replace(/^drafts\./, "");
          const others = value
            ? await context
                .getClient({ apiVersion: "2025-01-01" })
                .fetch<number>(
                  `count(*[_type == "category" && typeKey == $typeKey && !(_id in [$id, "drafts." + $id])])`,
                  { typeKey: value, id },
                )
            : 0;
          return validateUniqueTypeKey(value, others);
        }),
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
