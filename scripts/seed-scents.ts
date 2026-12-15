/**
 * Seeds demo scents and two demo products with a scent selection.
 * DEVELOPMENT DATASET ONLY. Idempotent: fixed document ids + createOrReplace.
 *
 * Usage: pnpm seed:scents   (needs NEXT_PUBLIC_SANITY_PROJECT_ID,
 * NEXT_PUBLIC_SANITY_DATASET=development and SANITY_WRITE_TOKEN in .env.local)
 */
import { createClient } from "next-sanity";

interface SeedScent {
  key: string;
  name: string;
  description: string;
  notes: string[];
  isUnscented?: boolean;
  active?: boolean;
}

const SCENTS: SeedScent[] = [
  {
    key: "ohne-duft",
    name: "Ohne Duft",
    description: "Neutrale Variante ganz ohne Parfümierung.",
    notes: [],
    isUnscented: true,
  },
  {
    key: "liebesapfel",
    name: "Liebesapfel",
    description: "Süßer, karamellisierter Apfel wie auf dem Jahrmarkt.",
    notes: ["Apfel", "Karamell", "Zucker"],
  },
  {
    key: "white-christmas",
    name: "White Christmas",
    description: "Winterlich-weicher Duft nach Vanille und frischem Schnee.",
    notes: ["Vanille", "Mandel", "Moschus"],
  },
  {
    key: "fresh-cotton",
    name: "Fresh Cotton",
    description: "Saubere, luftige Frische wie frisch gewaschene Wäsche.",
    notes: ["Baumwolle", "Weiße Blüten", "Zitrus"],
  },
  {
    key: "himalayan-sea-salt",
    name: "Himalayan Sea Salt",
    description: "Mineralisch-frischer Duft mit einer Spur Meeresbrise.",
    notes: ["Meersalz", "Salbei", "Treibholz"],
  },
  {
    key: "ruby-glow",
    name: "Ruby Glow",
    description: "Fruchtig-warmer Duft nach dunklen Beeren und Gewürzen.",
    notes: ["Granatapfel", "Himbeere", "Pfeffer"],
  },
  {
    key: "sensual-sandalwood",
    name: "Sensual Sandalwood",
    description: "Cremiges Sandelholz mit einem Hauch Amber.",
    notes: ["Sandelholz", "Amber", "Vanille"],
  },
  {
    key: "white-musk",
    name: "White Musk",
    description: "Weich, pudrig und sauber: ein zeitloser Klassiker.",
    notes: ["Moschus", "Puder", "Jasmin"],
  },
  {
    key: "evergreen",
    name: "Evergreen",
    description: "Würziger Nadelwald mit kühler Frische.",
    notes: ["Fichte", "Zeder", "Eukalyptus"],
  },
  {
    key: "winter-pine",
    name: "Winter Pine",
    description: "Klare Tannennadeln an einem frostigen Morgen.",
    notes: ["Tanne", "Kiefer", "Minze"],
  },
  {
    key: "doting-dad",
    name: "Doting Dad",
    description: "Herb-warmer Duft mit Leder, Tabak und Holz.",
    notes: ["Leder", "Tabak", "Zedernholz"],
  },
  {
    key: "rhubarb-strawberry",
    name: "Rhubarb & Strawberry",
    description: "Spritzig-süße Erdbeere trifft auf herbe Rhabarber-Frische.",
    notes: ["Rhabarber", "Erdbeere", "Vanille"],
  },
  {
    key: "warm-woods-cashmere",
    name: "Warm Woods & Cashmere",
    description: "Weiche Hölzer in einer kuscheligen Kaschmir-Note.",
    notes: ["Holz", "Kaschmir", "Amber"],
    active: false,
  },
];

const scentId = (key: string) => `seed-scent-${key}`;
const ref = (key: string) => scentId(key);

const PRODUCTS = [
  {
    id: "seed-product-duftkerze-classic",
    name: "Duftkerze Classic",
    slug: "duftkerze-classic",
    price: 14.9,
    scents: [
      "ohne-duft",
      "liebesapfel",
      "white-christmas",
      "fresh-cotton",
      "himalayan-sea-salt",
      "ruby-glow",
      "sensual-sandalwood",
      "white-musk",
      "warm-woods-cashmere",
    ].map((key) => ({ key, inStock: key !== "ruby-glow" })),
  },
  {
    id: "seed-product-duftkerze-wald",
    name: "Duftkerze Wald",
    slug: "duftkerze-wald",
    price: 16.9,
    scents: [
      "ohne-duft",
      "evergreen",
      "winter-pine",
      "doting-dad",
      "white-musk",
    ].map((key) => ({ key, inStock: true })),
  },
];

async function main() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
  const token = process.env.SANITY_WRITE_TOKEN;
  if (dataset !== "development") {
    throw new Error(
      `Refusing to seed dataset "${dataset ?? ""}": only "development" is allowed.`,
    );
  }
  if (!projectId || !token) {
    throw new Error(
      "NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_WRITE_TOKEN are required.",
    );
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2025-01-01",
    token,
    useCdn: false,
  });

  const tx = client.transaction();
  SCENTS.forEach((s, index) => {
    tx.createOrReplace({
      _id: scentId(s.key),
      _type: "scent",
      name: s.name,
      slug: { _type: "slug", current: s.key },
      description: s.description,
      notes: s.notes,
      isUnscented: s.isUnscented ?? false,
      active: s.active ?? true,
      sortOrder: s.isUnscented ? 0 : (index + 1) * 10,
    });
  });

  tx.createOrReplace({
    _id: "seed-category-kerzen",
    _type: "category",
    title: "Kerzen",
    slug: { _type: "slug", current: "kerzen" },
    sortOrder: 10,
  });
  PRODUCTS.forEach((p, index) => {
    tx.createOrReplace({
      _id: p.id,
      _type: "product",
      name: p.name,
      slug: { _type: "slug", current: p.slug },
      category: { _type: "reference", _ref: "seed-category-kerzen" },
      price: p.price,
      inStock: true,
      badge: "none",
      sortOrder: (index + 1) * 10,
      scents: p.scents.map((s) => ({
        _type: "productScent",
        _key: s.key,
        scent: { _type: "reference", _ref: ref(s.key) },
        inStock: s.inStock,
      })),
    });
  });

  await tx.commit();
  console.log(
    `Seeded ${SCENTS.length} scents and ${PRODUCTS.length} products into "${dataset}".`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
