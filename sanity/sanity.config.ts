import { defineConfig, defineSingleton } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { getSanityPublicEnv } from "./env";
import { schemaTypes } from "./schemaTypes";
import { SITE_SETTINGS_ID } from "./schemaTypes/siteSettings";
import { structure } from "./structure";

const { NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET } =
  getSanityPublicEnv();

const siteSettingsSingleton = defineSingleton({
  documentId: SITE_SETTINGS_ID,
  schemaType: "siteSettings",
  title: "Einstellungen",
});

export default defineConfig({
  name: "default",
  title: "Sasha Lumen",
  basePath: "/studio",
  projectId: NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: NEXT_PUBLIC_SANITY_DATASET,
  schema: { types: schemaTypes },
  document: {
    singletons: [siteSettingsSingleton],
  },
  plugins: [structureTool({ structure }), visionTool()],
});
