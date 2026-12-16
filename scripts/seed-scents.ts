/**
 * Seeds demo scent families and scents (createIfNotExists, fixed ids, so Studio
 * edits are never overwritten) and attaches scents to existing demo products via
 * patch(...).setIfMissing({ scents }).
 * Never creates, replaces or deletes products or categories.
 * DEVELOPMENT DATASET ONLY. Idempotent. Refuses to run on "production".
 *
 * Usage: pnpm seed:scents   (needs NEXT_PUBLIC_SANITY_PROJECT_ID,
 * NEXT_PUBLIC_SANITY_DATASET=development and SANITY_WRITE_TOKEN in .env.local)
 */
import { pathToFileURL } from "node:url";
import { createClient } from "next-sanity";

interface SeedFamily {
  key: string;
  name: string;
  description: string;
}

export const FAMILIES: SeedFamily[] = [
  {
    key: "frisch-botanisch",
    name: "Frisch & Botanisch",
    description: "Klare, grüne und luftige Düfte wie Wald, Meer und Wäsche.",
  },
  {
    key: "holzig-wuerzig",
    name: "Holzig & Würzig",
    description: "Warme Hölzer, Leder und Gewürze für gemütliche Abende.",
  },
  {
    key: "suess-fruchtig",
    name: "Süß & Fruchtig",
    description: "Verspielte Düfte nach Früchten, Beeren und Karamell.",
  },
  {
    key: "weich-pudrig",
    name: "Weich & Pudrig",
    description: "Sanfte, cremige Düfte mit Vanille, Moschus und Puder.",
  },
];

interface SeedScent {
  key: string;
  name: string;
  description: string;
  notes: string[];
  family?: string;
  isUnscented?: boolean;
  active?: boolean;
}

export const SCENTS: SeedScent[] = [
  {
    key: "ohne-duft",
    name: "Ohne Duft",
    description: "Neutrale Variante ganz ohne Parfümierung.",
    notes: [],
    isUnscented: true,
  },
  {
    key: "liebesapfel",
    family: "suess-fruchtig",
    name: "Liebesapfel",
    description: "Süßer, karamellisierter Apfel wie auf dem Jahrmarkt.",
    notes: ["Apfel", "Karamell", "Zucker"],
  },
  {
    key: "white-christmas",
    family: "weich-pudrig",
    name: "White Christmas",
    description: "Winterlich-weicher Duft nach Vanille und frischem Schnee.",
    notes: ["Vanille", "Mandel", "Moschus"],
  },
  {
    key: "fresh-cotton",
    family: "frisch-botanisch",
    name: "Fresh Cotton",
    description: "Saubere, luftige Frische wie frisch gewaschene Wäsche.",
    notes: ["Baumwolle", "Weiße Blüten", "Zitrus"],
  },
  {
    key: "himalayan-sea-salt",
    family: "frisch-botanisch",
    name: "Himalayan Sea Salt",
    description: "Mineralisch-frischer Duft mit einer Spur Meeresbrise.",
    notes: ["Meersalz", "Salbei", "Treibholz"],
  },
  {
    key: "ruby-glow",
    family: "suess-fruchtig",
    name: "Ruby Glow",
    description: "Fruchtig-warmer Duft nach dunklen Beeren und Gewürzen.",
    notes: ["Granatapfel", "Himbeere", "Pfeffer"],
  },
  {
    key: "sensual-sandalwood",
    family: "holzig-wuerzig",
    name: "Sensual Sandalwood",
    description: "Cremiges Sandelholz mit einem Hauch Amber.",
    notes: ["Sandelholz", "Amber", "Vanille"],
  },
  {
    key: "white-musk",
    family: "weich-pudrig",
    name: "White Musk",
    description: "Weich, pudrig und sauber: ein zeitloser Klassiker.",
    notes: ["Moschus", "Puder", "Jasmin"],
  },
  {
    key: "evergreen",
    family: "frisch-botanisch",
    name: "Evergreen",
    description: "Würziger Nadelwald mit kühler Frische.",
    notes: ["Fichte", "Zeder", "Eukalyptus"],
  },
  {
    key: "winter-pine",
    family: "frisch-botanisch",
    name: "Winter Pine",
    description: "Klare Tannennadeln an einem frostigen Morgen.",
    notes: ["Tanne", "Kiefer", "Minze"],
  },
  {
    key: "doting-dad",
    family: "holzig-wuerzig",
    name: "Doting Dad",
    description: "Herb-warmer Duft mit Leder, Tabak und Holz.",
    notes: ["Leder", "Tabak", "Zedernholz"],
  },
  {
    key: "rhubarb-strawberry",
    family: "suess-fruchtig",
    name: "Rhubarb & Strawberry",
    description: "Spritzig-süße Erdbeere trifft auf herbe Rhabarber-Frische.",
    notes: ["Rhabarber", "Erdbeere", "Vanille"],
  },
  {
    key: "warm-woods-cashmere",
    family: "holzig-wuerzig",
    name: "Warm Woods & Cashmere",
    description: "Weiche Hölzer in einer kuscheligen Kaschmir-Note.",
    notes: ["Holz", "Kaschmir", "Amber"],
    active: false,
  },
];

const scentId = (key: string) => `seed-scent-${key}`;
const familyId = (key: string) => `seed-scent-family-${key}`;

/** Ids of demo products from the earlier demo content. Skipped if missing. */
export const DEMO_PRODUCTS = [
  {
    id: "seed-product-duftkerze-classic",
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
    scents: [
      "ohne-duft",
      "evergreen",
      "winter-pine",
      "doting-dad",
      "white-musk",
    ].map((key) => ({ key, inStock: true })),
  },
];

export function assertSafeDataset(dataset: string | undefined): void {
  if (dataset !== "development") {
    throw new Error(
      `Refusing to seed dataset "${dataset ?? ""}": only "development" is allowed.`,
    );
  }
}

export interface SeedPlan {
  /** createIfNotExists documents; only scentFamily and scent types. */
  documents: Record<string, unknown>[];
  /** patch(...).setIfMissing({ scents }) for existing demo products. */
  patches: { id: string; scents: Record<string, unknown>[] }[];
  skipped: string[];
}

/** Pure planner so the seed can be unit tested without a Sanity client. */
export function buildSeedPlan(
  existingProductIds: ReadonlySet<string>,
): SeedPlan {
  const documents: Record<string, unknown>[] = [
    ...FAMILIES.map((f, index) => ({
      _id: familyId(f.key),
      _type: "scentFamily",
      name: f.name,
      slug: { _type: "slug", current: f.key },
      description: f.description,
      sortOrder: (index + 1) * 10,
    })),
    ...SCENTS.map((s, index) => ({
      _id: scentId(s.key),
      _type: "scent",
      name: s.name,
      slug: { _type: "slug", current: s.key },
      ...(s.family
        ? { family: { _type: "reference", _ref: familyId(s.family) } }
        : {}),
      description: s.description,
      notes: s.notes,
      isUnscented: s.isUnscented ?? false,
      active: s.active ?? true,
      sortOrder: s.isUnscented ? 0 : (index + 1) * 10,
    })),
  ];
  const patches: SeedPlan["patches"] = [];
  const skipped: string[] = [];
  for (const p of DEMO_PRODUCTS) {
    if (!existingProductIds.has(p.id)) {
      skipped.push(p.id);
      continue;
    }
    patches.push({
      id: p.id,
      scents: p.scents.map((s) => ({
        _type: "productScent",
        _key: s.key,
        scent: { _type: "reference", _ref: scentId(s.key) },
        inStock: s.inStock,
      })),
    });
  }
  return { documents, patches, skipped };
}

interface SeedTransaction {
  createIfNotExists(doc: { _id: string; _type: string }): SeedTransaction;
  patch(id: string, patch: { setIfMissing: Record<string, unknown> }): unknown;
}

/** Applies the plan non-destructively: never replaces or overwrites existing data. */
export function applyPlan<T extends SeedTransaction>(tx: T, plan: SeedPlan): T {
  plan.documents.forEach((doc) =>
    tx.createIfNotExists(doc as { _id: string; _type: string }),
  );
  plan.patches.forEach((p) =>
    tx.patch(p.id, { setIfMissing: { scents: p.scents } }),
  );
  return tx;
}

async function main() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
  const token = process.env.SANITY_WRITE_TOKEN;
  assertSafeDataset(process.env.SANITY_DATASET ?? dataset);
  assertSafeDataset(dataset);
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

  const existing = await client.fetch<string[]>(
    `*[_type == "product" && _id in $ids]._id`,
    { ids: DEMO_PRODUCTS.map((p) => p.id) },
  );
  const plan = buildSeedPlan(new Set(existing));

  await applyPlan(client.transaction(), plan).commit();

  plan.skipped.forEach((id) =>
    console.log(`Skipped scents for ${id}: product does not exist.`),
  );
  console.log(
    `Seeded ${FAMILIES.length} families, ${SCENTS.length} scents and patched ${plan.patches.length} products in "${dataset}".`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
