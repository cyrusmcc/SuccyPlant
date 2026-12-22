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
    genes: [
      { slug: "tremper-albino", name: "tremper albino", inheritance: "recessive", look: "a pale, pink-toned body with brown in place of black, and light eyes." },
      { slug: "mack-snow", name: "mack snow", inheritance: "co-dominant", look: "yellow faded to white or pale yellow behind dark spots.", superForm: "super snow: white and black with no yellow, and solid black eyes." },
      { slug: "tangerine", name: "tangerine", inheritance: "polygenic", look: "a strong orange base, deepened by choosing the most orange animals each generation." },
    ],
    variants: [
      { slug: "tremper-albino", name: "tremper albino", kind: "morph", identification: "pale, pink-toned body, light eyes. recessive.", genes: [{ gene: "tremper-albino", copies: 2 }] },
      { slug: "mack-snow", name: "mack snow", kind: "morph", identification: "white to pale yellow base with dark spots. co-dominant.", genes: [{ gene: "mack-snow", copies: 1 }] },
      { slug: "super-snow", name: "super snow", kind: "morph", identification: "two copies of mack snow: black and white, solid black eyes.", genes: [{ gene: "mack-snow", copies: 2 }] },
      { slug: "tangerine", name: "tangerine", kind: "morph", identification: "strong orange base, bred up over generations.", genes: [{ gene: "tangerine", copies: 1 }] },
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
    genes: [
      { slug: "pastel", name: "pastel", inheritance: "co-dominant", look: "brighter yellow, a lighter belly and cleaner sides.", superForm: "super pastel: paler and brighter again." },
      { slug: "banana", name: "banana", inheritance: "co-dominant", look: "a lavender base with yellow pattern.", superForm: "super banana: paler still, with less pattern." },
      { slug: "piebald", name: "piebald", inheritance: "recessive", look: "patches of plain white breaking up the normal pattern. how much white varies a lot." },
      { slug: "clown", name: "clown", inheritance: "recessive", look: "a dark stripe down the back and a reduced, reshaped pattern." },
    ],
    variants: [
      { slug: "pastel", name: "pastel", kind: "morph", identification: "brighter yellow, lighter belly. co-dominant.", genes: [{ gene: "pastel", copies: 1 }] },
      { slug: "super-pastel", name: "super pastel", kind: "morph", identification: "two copies of pastel: paler and brighter than a pastel.", genes: [{ gene: "pastel", copies: 2 }] },
      { slug: "banana", name: "banana", kind: "morph", identification: "lavender base with yellow pattern. co-dominant.", genes: [{ gene: "banana", copies: 1 }] },
      { slug: "piebald", name: "piebald", kind: "morph", identification: "patches of plain white. recessive.", genes: [{ gene: "piebald", copies: 2 }] },
      { slug: "clown", name: "clown", kind: "morph", identification: "a dark back stripe and reduced pattern. recessive.", genes: [{ gene: "clown", copies: 2 }] },
      {
        slug: "banana-pied",
        name: "banana pied",
        kind: "morph",
        identification: "a piebald with the banana gene: lavender and yellow patches between the white.",
        genes: [{ gene: "banana", copies: 1 }, { gene: "piebald", copies: 2 }],
      },
      {
        slug: "pastel-clown",
        name: "pastel clown",
        kind: "morph",
        identification: "a clown with the pastel gene: the clown pattern in brighter yellow.",
        genes: [{ gene: "pastel", copies: 1 }, { gene: "clown", copies: 2 }],
      },
    ],
  },
];
