import type { StructureResolver } from "sanity/structure";
import { SITE_SETTINGS_ID } from "./schemaTypes/siteSettings";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Inhalt")
    .items([
      S.listItem()
        .title("Einstellungen")
        .id(SITE_SETTINGS_ID)
        .child(
          S.document().schemaType("siteSettings").documentId(SITE_SETTINGS_ID),
        ),
      S.divider(),
      S.documentTypeListItem("product").title("Produkte"),
      S.documentTypeListItem("category").title("Kategorien"),
      S.listItem()
        .title("Düfte")
        .id("scent")
        .schemaType("scent")
        .child(
          S.documentTypeList("scent")
            .title("Düfte")
            .defaultOrdering([{ field: "sortOrder", direction: "asc" }]),
        ),
      S.listItem()
        .title("Duftfamilien")
        .id("scentFamily")
        .schemaType("scentFamily")
        .child(
          S.documentTypeList("scentFamily")
            .title("Duftfamilien")
            .defaultOrdering([{ field: "sortOrder", direction: "asc" }]),
        ),
      S.divider(),
      S.documentTypeListItem("faqItem").title("FAQ"),
      S.documentTypeListItem("legalPage").title("Rechtstexte"),
    ]);
