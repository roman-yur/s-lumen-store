import { defineArrayMember, defineField, defineType } from "sanity";
import { validatePrice } from "../lib/validation";

export const SITE_SETTINGS_ID = "siteSettings";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Einstellungen",
  type: "document",
  groups: [
    { name: "general", title: "Allgemein", default: true },
    { name: "shop", title: "Shop" },
    { name: "social", title: "Soziale Netzwerke" },
  ],
  fields: [
    defineField({
      name: "shopName",
      title: "Name des Shops",
      type: "string",
      group: "general",
      initialValue: "Sasha Lumen",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tagline",
      title: "Slogan",
      type: "string",
      group: "general",
      initialValue: "Leise warm Licht.",
    }),
    defineField({
      name: "contactEmail",
      title: "Kontakt-E-Mail",
      type: "string",
      group: "general",
      description:
        "Öffentliche E-Mail-Adresse des Shops (z. B. für das Impressum).",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "announcementText",
      title: "Ankündigung",
      type: "string",
      group: "general",
      description:
        "Kurzer Text in der Leiste oben auf der Seite. Leer lassen, um sie auszublenden.",
    }),
    defineField({
      name: "freeShippingThreshold",
      title: "Kostenloser Versand ab (€)",
      type: "number",
      group: "shop",
      description:
        "Bestellwert in Euro, ab dem der Versand kostenlos ist, z. B. 49.",
      validation: (rule) =>
        rule
          .required()
          .custom((value) => validatePrice(value as number | undefined)),
    }),
    defineField({
      name: "socialLinks",
      title: "Profile",
      type: "array",
      group: "social",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          title: "Profil",
          fields: [
            defineField({
              name: "platform",
              title: "Plattform",
              type: "string",
              options: {
                list: [
                  { title: "Instagram", value: "instagram" },
                  { title: "Pinterest", value: "pinterest" },
                  { title: "TikTok", value: "tiktok" },
                  { title: "Facebook", value: "facebook" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "Adresse des Profils",
              type: "url",
              validation: (rule) =>
                rule.required().uri({ scheme: ["http", "https"] }),
            }),
          ],
          preview: {
            select: { title: "platform", subtitle: "url" },
          },
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Einstellungen" }),
  },
});
