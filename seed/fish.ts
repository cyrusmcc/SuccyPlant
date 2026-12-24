import type { CareValues } from "~/care/resolve";
import { range, type SeedTankmate, type SeedTaxon } from "./types";

const fish = (scientificName: string, slug: string, summary: string, names: string[], care: CareValues): SeedTaxon => ({
  realm: "fish",
  rank: "species",
  scientificName,
  slug,
  parent: scientificName.split(" ")[0] ?? "",
  summary,
  names,
  care,
});

const genera = ["otocinclus", "boraras", "danio", "paracheirodon", "betta", "pterophyllum"];

export const fishTaxa: SeedTaxon[] = [
  ...genera.map((genus): SeedTaxon => ({ realm: "fish", rank: "genus", scientificName: genus, slug: genus })),
  fish("otocinclus vittatus", "otocinclus-vittatus", "a small algae-grazing catfish that ignores shrimp.", ["oto", "otocinclus"], {
    ph: range(6, 7.5),
    gh: range(2, 12),
    temp: range(21, 26),
    tank_litres: range(60, 400),
    group_size: range(6, 12),
  }),
  fish("boraras brigittae", "boraras-brigittae", "a tiny red rasbora for planted nano tanks.", ["chili rasbora", "mosquito rasbora"], {
    ph: range(5, 7),
    gh: range(1, 10),
    temp: range(22, 28),
    tank_litres: range(20, 200),
    group_size: range(8, 20),
  }),
  fish("danio margaritatus", "danio-margaritatus", "a spotted nano danio that likes cooler, planted tanks.", ["celestial pearl danio", "cpd"], {
    ph: range(6.5, 7.5),
    gh: range(5, 15),
    temp: range(20, 25),
    tank_litres: range(40, 200),
    group_size: range(6, 20),
  }),
  fish("paracheirodon innesi", "paracheirodon-innesi", "the neon tetra. a shoaling fish for soft water.", ["neon tetra"], {
    ph: range(5.5, 7.5),
    gh: range(1, 10),
    temp: range(21, 26),
    tank_litres: range(60, 400),
    group_size: range(8, 20),
  }),
  fish("betta splendens", "betta-splendens", "a single show fish. temperament varies a lot from fish to fish.", ["betta", "siamese fighting fish"], {
    ph: range(6, 7.5),
    gh: range(3, 12),
    temp: range(24, 28),
    tank_litres: range(20, 100),
    group_size: range(1, 1),
  }),
  fish("pterophyllum scalare", "pterophyllum-scalare", "a tall cichlid for larger tanks.", ["angelfish", "angel"], {
    ph: range(6, 7.5),
    gh: range(3, 12),
    temp: range(24, 29),
    tank_litres: range(150, 400),
    group_size: range(4, 8),
  }),
];

const shrimpSpecies = ["shrimp/caridina-cantonensis", "shrimp/caridina-mariae", "shrimp/neocaridina-davidi"] as const;

const verdicts: [companion: string, verdict: SeedTankmate["verdict"], note: string][] = [
  ["otocinclus-vittatus", "safe", "grazes algae and leaves shrimp alone, babies included."],
  ["boraras-brigittae", "adults_only", "will pick off newborn shrimp; adults are safe. heavy moss keeps more babies alive."],
  ["danio-margaritatus", "adults_only", "hunts newborn shrimp; adults are safe."],
  ["paracheirodon-innesi", "adults_only", "eats babies that come into open water."],
  ["betta-splendens", "eats", "some leave adult shrimp alone, many hunt them. not a pairing to count on."],
  ["pterophyllum-scalare", "eats", "large enough to eat adult shrimp."],
];

export const fishTankmates: SeedTankmate[] = shrimpSpecies.flatMap((subject) =>
  verdicts.map(([companion, verdict, note]) => ({ subject, companion: `fish/${companion}` as const, verdict, note })),
);
