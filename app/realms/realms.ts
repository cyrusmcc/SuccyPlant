import { realmSchema, type Realm, type RealmSlug } from "./schema";

const water = {
  ph: { kind: "range", key: "ph", label: "ph", scale: [5, 9], ticks: [5, 6, 7, 8, 9] },
  gh: { kind: "range", key: "gh", label: "gh", unit: "dGH", scale: [0, 20], ticks: [0, 5, 10, 15, 20] },
  kh: { kind: "range", key: "kh", label: "kh", unit: "dKH", scale: [0, 15], ticks: [0, 5, 10, 15] },
  tds: { kind: "range", key: "tds", label: "tds", unit: "ppm", scale: [0, 500], ticks: [0, 100, 200, 300, 400, 500] },
  temp: { kind: "range", key: "temp", label: "temp", unit: "°c", scale: [10, 32], ticks: [10, 15, 20, 25, 30] },
} as const;

const definitions = [
  {
    slug: "shrimp",
    name: "shrimp",
    brand: "succyshrimp",
    tagline: "neos, bees, tigers and every colour line in between",
    variantKinds: ["line"],
    careFields: [water.ph, water.gh, water.kh, water.tds, water.temp],
  },
  {
    slug: "fish",
    name: "fish",
    brand: "succyfish",
    tagline: "including which ones are safe with your shrimp",
    variantKinds: ["strain", "locality", "colour form"],
    careFields: [
      water.ph,
      water.gh,
      water.temp,
      { kind: "range", key: "tank_litres", label: "tank size", unit: "litres", scale: [0, 400], ticks: [0, 100, 200, 300, 400] },
      { kind: "range", key: "group_size", label: "group size", scale: [1, 20], ticks: [1, 5, 10, 15, 20] },
    ],
  },
  {
    slug: "plants",
    name: "plants",
    brand: "succyplant",
    tagline: "houseplants, succulents and aquarium plants",
    variantKinds: ["cultivar"],
    careFields: [
      {
        kind: "choice",
        key: "light",
        label: "light",
        options: [
          { value: "low", label: "copes with low light" },
          { value: "shade", label: "indirect, copes with some shade" },
          { value: "indirect", label: "bright, indirect" },
          { value: "partial_sun", label: "bright, some direct sun" },
          { value: "full_sun", label: "full sun" },
        ],
      },
      {
        kind: "choice",
        key: "water",
        label: "watering",
        options: [
          { value: "dry_out", label: "let it dry out fully" },
          { value: "top_dry", label: "when the top few cm are dry" },
          { value: "moist", label: "keep slightly moist" },
        ],
      },
      {
        kind: "choice",
        key: "pets",
        label: "pets",
        options: [
          { value: "safe", label: "not known to be toxic to pets" },
          { value: "toxic", label: "toxic to pets" },
        ],
      },
      {
        kind: "choice",
        key: "size",
        label: "size indoors",
        options: [
          { value: "small", label: "small, under about 60 cm" },
          { value: "medium", label: "medium, about 60 cm to 1.5 m" },
          { value: "large", label: "large, over 1.5 m" },
        ],
      },
      {
        kind: "choice",
        key: "difficulty",
        label: "difficulty",
        options: [
          { value: "easy", label: "easy" },
          { value: "moderate", label: "moderate" },
          { value: "advanced", label: "advanced" },
        ],
      },
    ],
  },
  {
    slug: "reptiles",
    name: "reptiles",
    brand: "succyreptile",
    tagline: "care, morphs and what each gene does",
    variantKinds: ["morph", "locality"],
    careFields: [
      { kind: "range", key: "warm_side", label: "warm side", unit: "°c", scale: [20, 45], ticks: [20, 25, 30, 35, 40, 45] },
      { kind: "range", key: "cool_side", label: "cool side", unit: "°c", scale: [15, 35], ticks: [15, 20, 25, 30, 35] },
      { kind: "range", key: "humidity", label: "humidity", unit: "%", scale: [0, 100], ticks: [0, 25, 50, 75, 100] },
    ],
  },
] as const;

export const realms: readonly Realm[] = definitions.map((d) => realmSchema.parse(d));

export function getRealm(slug: string): Realm | undefined {
  return realms.find((r) => r.slug === slug);
}

export function isRealmSlug(slug: string): slug is RealmSlug {
  return realms.some((r) => r.slug === slug);
}
