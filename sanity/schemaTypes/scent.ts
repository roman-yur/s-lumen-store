import { defineArrayMember, defineField, defineType } from "sanity";
import { validateScentFamily } from "../lib/validation";

export const scent = defineType({
  name: "scent",
  title: "Duft",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description: "Name des Dufts, z. B. „Winter Pine“.",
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
      name: "family",
      title: "Duftfamilie",
      type: "reference",
      to: [{ type: "scentFamily" }],
      description:
        "Zu welcher Duftfamilie gehört der Duft? Nicht nötig bei „Ohne Duft“.",
      validation: (rule) =>
        rule.custom((value, context) =>
          validateScentFamily(
            value as { _ref?: string } | undefined,
            context.document?.isUnscented === true,
          ),
        ),
    }),
    defineField({
      name: "image",
      title: "Vorschaubild",
      type: "imageWithAlt",
      description:
        "Quadratisches Bild, das in der Duftauswahl als Farbfeld angezeigt wird.",
      validation: (rule) =>
        rule.custom((value, context) =>
          !(value as { asset?: unknown } | undefined)?.asset &&
          context.document?.isUnscented !== true
            ? {
                message:
                  "Ohne Vorschaubild wird der Duft in der Auswahl ohne Bild angezeigt.",
                level: "warning",
              }
            : true,
        ),
    }),
    defineField({
      name: "description",
      title: "Kurzbeschreibung des Dufts",
      type: "text",
      rows: 2,
      description: "Ein bis zwei Sätze (max. 200 Zeichen).",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "notes",
      title: "Duftnoten",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      description: "Z. B. Tanne, Zeder, Vanille.",
    }),
    defineField({
      name: "isUnscented",
      title: "Ohne Duft (neutrale Variante)",
      type: "boolean",
      description: "Einschalten für die unparfümierte Variante.",
      initialValue: false,
    }),
    defineField({
      name: "active",
      title: "Verfügbar",
      type: "boolean",
      description:
        "Wenn ausgeschaltet, verschwindet der Duft bei allen Produkten.",
      initialValue: true,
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
    select: {
      title: "name",
      family: "family.name",
      isUnscented: "isUnscented",
      active: "active",
      media: "image",
    },
    prepare({ title, family, isUnscented, active, media }) {
      const subtitle =
        active === false
          ? "inaktiv"
          : isUnscented
            ? "Ohne Duft"
            : family || undefined;
      return { title, subtitle, media };
    },
  },
});
