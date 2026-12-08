import { defineField, defineType } from "sanity";

/** Physical dimensions in centimetres. */
export const dimensions = defineType({
  name: "dimensions",
  title: "Maße",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "widthCm",
      title: "Breite (cm)",
      type: "number",
      validation: (rule) => rule.positive(),
    }),
    defineField({
      name: "heightCm",
      title: "Höhe (cm)",
      type: "number",
      validation: (rule) => rule.positive(),
    }),
    defineField({
      name: "depthCm",
      title: "Tiefe (cm)",
      type: "number",
      validation: (rule) => rule.positive(),
    }),
  ],
});
