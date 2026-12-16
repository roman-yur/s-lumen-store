import type { SchemaTypeDefinition } from "sanity";
import { blockContent } from "./objects/blockContent";
import { dimensions } from "./objects/dimensions";
import { imageWithAlt } from "./objects/imageWithAlt";
import { link } from "./objects/link";
import { productScent } from "./objects/productScent";
import { seo } from "./objects/seo";
import { category } from "./category";
import { faqItem } from "./faqItem";
import { legalPage } from "./legalPage";
import { product } from "./product";
import { scent } from "./scent";
import { scentFamily } from "./scentFamily";
import { siteSettings } from "./siteSettings";

export const schemaTypes: SchemaTypeDefinition[] = [
  // Objects
  blockContent,
  dimensions,
  imageWithAlt,
  link,
  productScent,
  seo,
  // Documents
  category,
  product,
  scent,
  scentFamily,
  faqItem,
  legalPage,
  siteSettings,
];
