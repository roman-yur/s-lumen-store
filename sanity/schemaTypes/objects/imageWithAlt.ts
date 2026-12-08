import { defineField, defineType } from "sanity";

/** Image with a mandatory alt text and hotspot support. */
export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Bild",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Alternativtext",
      type: "string",
      description:
        "Kurze Beschreibung des Bildes für Screenreader und Suchmaschinen. Pflichtfeld.",
      validation: (rule) =>
        rule.required().error("Bitte einen Alternativtext angeben."),
    }),
    defineField({
      name: "caption",
      title: "Bildunterschrift",
      type: "string",
      description: "Optional. Wird nur angezeigt, wenn das Theme sie nutzt.",
    }),
  ],
});
