// DESIGN.md §13: where in the tree each realm's genera (app/realms/sections.ts) sit, and how many species of each to take.
import type { RealmSlug } from "~/realms/schema";
import type { GroupHint } from "./gbif";

export const groupHints: Record<RealmSlug, GroupHint> = {
  shrimp: { kingdom: "Animalia", class: "Malacostraca" },
  fish: { kingdom: "Animalia" },
  plants: { kingdom: "Plantae" },
  reptiles: { kingdom: "Animalia" },
};

/** Species per genus at most, so one sprawling genus can't flood a realm. */
export const SPECIES_PER_GROUP = 300;
