import { range, type SeedCareGroup, type SeedTaxon } from "./types";

export const shrimpCareGroups: SeedCareGroup[] = [
  {
    slug: "soft-water-caridina",
    name: "soft water caridina",
    summary:
      "bee and tiger shrimp kept in soft, slightly acidic water, usually over an active soil that holds the ph down. they want stable water more than perfect water.",
    realms: ["shrimp"],
    care: { ph: range(5.8, 6.8), gh: range(4, 6), kh: range(0, 2), tds: range(100, 200), temp: range(20, 24) },
  },
  {
    slug: "neocaridina",
    name: "neocaridina",
    summary:
      "cherry shrimp and all their colour lines. hardy, happy in most tap water once it is dechlorinated, and the usual first shrimp.",
    realms: ["shrimp"],
    care: { ph: range(6.5, 8), gh: range(6, 12), kh: range(2, 8), tds: range(150, 300), temp: range(18, 26) },
  },
];

const crystalGrades = [
  { name: "c", description: "mostly red or black, thin white bands." },
  { name: "b", description: "wider white bands, colour still dominant." },
  { name: "a", description: "white and colour about even." },
  { name: "s", description: "mostly white, colour on the head and a band or two." },
  { name: "s+", description: "mostly white with a small colour patch on the head." },
  { name: "ss", description: "almost all white, small head patch and a thin band." },
  { name: "sss", description: "solid white with only a small head marking." },
];

export const shrimpTaxa: SeedTaxon[] = [
  { realm: "shrimp", rank: "genus", scientificName: "caridina", slug: "caridina" },
  {
    realm: "shrimp",
    rank: "species",
    scientificName: "caridina cantonensis",
    slug: "caridina-cantonensis",
    parent: "caridina",
    careGroup: "soft-water-caridina",
    summary: "the bee shrimp, and the start of the crystal and taiwan bee lines.",
    names: ["bee shrimp"],
    variants: [
      {
        slug: "crystal-black",
        name: "crystal black",
        kind: "line",
        identification: "black and white bands. graded by how much white there is.",
        grades: crystalGrades,
        names: ["cbs"],
      },
      {
        slug: "crystal-red",
        name: "crystal red",
        kind: "line",
        identification: "red and white bands. graded by how much white there is.",
        parents: ["crystal-black"],
        grades: crystalGrades,
        names: ["crs"],
      },
    ],
  },
  {
    realm: "shrimp",
    rank: "species",
    scientificName: "caridina mariae",
    slug: "caridina-mariae",
    parent: "caridina",
    careGroup: "soft-water-caridina",
    summary: "tiger shrimp. stripes along the body, and more forgiving of harder water than bees.",
    names: ["tiger shrimp"],
    care: { ph: range(6, 7.5) },
  },
  { realm: "shrimp", rank: "genus", scientificName: "neocaridina", slug: "neocaridina" },
  {
    realm: "shrimp",
    rank: "species",
    scientificName: "neocaridina davidi",
    slug: "neocaridina-davidi",
    parent: "neocaridina",
    careGroup: "neocaridina",
    summary: "the cherry shrimp. every colour line below is the same species and they interbreed.",
    names: ["cherry shrimp", "neos"],
    variants: [
      {
        slug: "red-cherry",
        name: "red cherry",
        kind: "line",
        identification: "red body. graded by how deep and even the red is.",
        grades: [
          { name: "cherry", description: "pale red, see-through patches." },
          { name: "sakura", description: "solid red body, some clear patches on the legs." },
          { name: "fire red", description: "deep, even red, legs included." },
          { name: "painted fire red", description: "fully opaque, painted-looking red." },
        ],
      },
      { slug: "blue-dream", name: "blue dream", kind: "line", identification: "deep, even blue." },
      { slug: "yellow", name: "yellow", kind: "line", identification: "bright yellow, often with a darker saddle." },
      { slug: "orange-sakura", name: "orange sakura", kind: "line", identification: "solid orange." },
      { slug: "green-jade", name: "green jade", kind: "line", identification: "green, from pale to deep jade." },
    ],
  },
];
