import { defineField, defineType } from "sanity";

/** A scent offered on a product, with per-product availability. */
export const productScent = defineType({
  name: "productScent",
  title: "Duft",
  type: "object",
  fields: [
    defineField({
      name: "scent",
      title: "Duft",
      type: "reference",
      to: [{ type: "scent" }],
      description: "Nur verfügbare Düfte werden zur Auswahl angeboten.",
      options: { filter: "active != false" },
      validation: (rule) => rule.required().error("Bitte einen Duft wählen."),
    }),
    defineField({
      name: "inStock",
      title: "Auf Lager",
      type: "boolean",
      description:
        "Ausschalten, wenn dieser Duft bei diesem Produkt gerade nicht lieferbar ist.",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "scent.name",
      media: "scent.image",
      inStock: "inStock",
    },
    prepare({ title, media, inStock }) {
      return {
        title: title ?? "Kein Duft gewählt",
        subtitle: inStock === false ? "nicht auf Lager" : undefined,
        media,
      };
    },
  },
});
