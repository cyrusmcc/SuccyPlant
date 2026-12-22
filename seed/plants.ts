import { z } from "zod";
import legacy from "./data/plants-2021.json";
import { choice, type SeedCareGroup, type SeedTaxon } from "./types";

// The 50 profiles from the 2021 succyplant, carried over with their care mapped onto the plants
// realm's fields. Their summaries are Wikipedia text, attributed through summarySource.
const legacyPlant = z.object({
  scientificName: z.string(),
  rank: z.enum(["genus", "species"]),
  genus: z.string(),
  commonName: z.string(),
  careGroup: z.enum(["houseplants", "succulents", "cacti"]),
  care: z.record(z.string(), z.string()),
  summary: z.string(),
  summarySource: z.string().nullable(),
});

// Names keepers use that the 2021 data, with one common name per plant, did not carry.
const moreNames: Partial<Record<string, string[]>> = {
  "monstera deliciosa": ["swiss cheese plant"],
};

const slugify = (name: string) => name.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const plantCareGroups: SeedCareGroup[] = [
  { slug: "houseplants", name: "houseplants", summary: "leafy plants grown indoors in pots.", realms: ["plants"], care: {} },
  { slug: "succulents", name: "succulents", summary: "plants that store water in thick leaves or stems.", realms: ["plants"], care: {} },
  { slug: "cacti", name: "cacti", summary: "succulents of the cactus family, most of them spined.", realms: ["plants"], care: {} },
];

function toTaxa(): SeedTaxon[] {
  const plants = z.array(legacyPlant).parse(legacy);
  const species: SeedTaxon[] = plants.map((p) => ({
    realm: "plants",
    rank: p.rank,
    scientificName: p.scientificName,
    slug: slugify(p.scientificName),
    ...(p.rank === "species" ? { parent: slugify(p.genus) } : {}),
    careGroup: p.careGroup,
    summary: p.summary,
    ...(p.summarySource ? { summarySource: p.summarySource } : {}),
    care: Object.fromEntries(Object.entries(p.care).map(([key, value]) => [key, choice(value)])),
    names: [p.commonName, ...(moreNames[p.scientificName] ?? [])],
  }));
  const listed = new Set(species.map((t) => t.slug));
  const genera = [...new Set(plants.filter((p) => p.rank === "species").map((p) => p.genus))]
    .filter((genus) => !listed.has(slugify(genus)))
    .map((genus): SeedTaxon => ({ realm: "plants", rank: "genus", scientificName: genus, slug: slugify(genus) }));
  return [...genera, ...species];
}

export const plantTaxa = toTaxa();
