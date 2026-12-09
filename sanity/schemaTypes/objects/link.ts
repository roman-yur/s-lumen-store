import { defineField, defineType } from "sanity";

/** Internal or external link with a label. */
export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Beschriftung",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "href",
      title: "Ziel",
      type: "string",
      description: "Interner Pfad (z. B. /kerzen) oder vollständige URL.",
      validation: (rule) => rule.required(),
    }),
  ],
});
