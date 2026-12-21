import { range, type SeedTaxon } from "./types";

export const reptileTaxa: SeedTaxon[] = [
  {
    realm: "reptiles",
    rank: "species",
    scientificName: "eublepharis macularius",
    slug: "eublepharis-macularius",
    summary: "the leopard gecko. ground-dwelling, from dry scrubland, active at dusk.",
    names: ["leopard gecko", "leo"],
    care: { warm_side: range(30, 35), cool_side: range(24, 27), humidity: range(30, 40) },
    variants: [
      { slug: "tremper-albino", name: "tremper albino", kind: "morph", identification: "pale, pink-toned body, light eyes. recessive." },
      { slug: "mack-snow", name: "mack snow", kind: "morph", identification: "white to pale yellow base with dark spots. co-dominant." },
      { slug: "tangerine", name: "tangerine", kind: "morph", identification: "strong orange base, bred up over generations." },
    ],
  },
  {
    realm: "reptiles",
    rank: "species",
    scientificName: "correlophus ciliatus",
    slug: "correlophus-ciliatus",
    summary: "the crested gecko. climbing, from new caledonia, happy at room temperature.",
    names: ["crested gecko", "crestie"],
    care: { warm_side: range(24, 27), cool_side: range(21, 24), humidity: range(50, 80) },
    variants: [
      { slug: "harlequin", name: "harlequin", kind: "morph", identification: "pattern climbs from the sides up onto the back." },
      { slug: "dalmatian", name: "dalmatian", kind: "morph", identification: "dark or coloured spots over the body." },
      { slug: "flame", name: "flame", kind: "morph", identification: "a pale back stripe over a darker base." },
    ],
  },
  {
    realm: "reptiles",
    rank: "species",
    scientificName: "python regius",
    slug: "python-regius",
    summary: "the ball python. a calm, heavy-bodied snake from west africa.",
    names: ["ball python", "royal python"],
    care: { warm_side: range(30, 33), cool_side: range(24, 27), humidity: range(50, 60) },
    variants: [
      { slug: "pastel", name: "pastel", kind: "morph", identification: "brighter yellow, lighter belly. co-dominant." },
      { slug: "banana", name: "banana", kind: "morph", identification: "lavender base with yellow pattern. co-dominant." },
      { slug: "piebald", name: "piebald", kind: "morph", identification: "patches of plain white. recessive." },
      { slug: "clown", name: "clown", kind: "morph", identification: "a dark back stripe and reduced pattern. recessive." },
    ],
  },
];
