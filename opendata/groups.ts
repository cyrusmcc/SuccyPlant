// DESIGN.md §13: only groups the hobby keeps are imported. Each is a genus, matched in GBIF by name.
import type { RealmSlug } from "~/realms/schema";
import type { GroupHint } from "./gbif";

export const hobbyGroups: Record<RealmSlug, readonly string[]> = {
  shrimp: ["caridina", "neocaridina", "atyopsis"],
  fish: ["betta", "corydoras", "danio", "otocinclus", "paracheirodon", "poecilia", "trigonostigma", "boraras"],
  plants: [
    "aglaonema", "anthurium", "begonia", "calathea", "dracaena", "ficus", "hoya", "maranta",
    "monstera", "peperomia", "philodendron", "pilea", "syngonium", "tradescantia",
  ],
  reptiles: ["eublepharis", "correlophus", "rhacodactylus", "pogona", "python", "pantherophis"],
};

export const groupHints: Record<RealmSlug, GroupHint> = {
  shrimp: { kingdom: "Animalia", class: "Malacostraca" },
  fish: { kingdom: "Animalia" },
  plants: { kingdom: "Plantae" },
  reptiles: { kingdom: "Animalia" },
};

/** Species per genus at most, so one sprawling genus can't flood a realm. */
export const SPECIES_PER_GROUP = 300;
