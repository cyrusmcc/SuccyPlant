import type { CareSources, CareValues, ChoiceValue, RangeValue } from "~/care/resolve";
import type { Copies, Inheritance } from "~/genes/recipe";
import type { RealmSlug } from "~/realms/schema";

export type SeedCareGroup = {
  slug: string;
  name: string;
  summary: string;
  realms: RealmSlug[];
  care: CareValues;
  careSources?: CareSources;
};

export type SeedGene = {
  slug: string;
  name: string;
  inheritance: Inheritance;
  look: string;
  superForm?: string;
  health?: string;
  healthSource?: string;
};

/** A gene of the same species, by slug, and how many copies the variant carries. */
export type SeedVariantGene = { gene: string; copies: Copies };

export type SeedGrade = { name: string; description: string };

export type SeedVariant = {
  slug: string;
  name: string;
  kind: string;
  identification?: string;
  care?: CareValues;
  /** Slugs of variants of the same species this one was bred from. */
  parents?: string[];
  grades?: SeedGrade[];
  names?: string[];
  genes?: SeedVariantGene[];
};

export type SeedTaxon = {
  realm: RealmSlug;
  rank: "genus" | "species";
  scientificName: string;
  slug: string;
  parent?: string;
  careGroup?: string;
  summary?: string;
  summarySource?: string;
  care?: CareValues;
  careSources?: CareSources;
  names?: string[];
  genes?: SeedGene[];
  variants?: SeedVariant[];
};

/** `realm/slug` of a taxon. */
export type TaxonRef = `${RealmSlug}/${string}`;

export type SeedTankmate = {
  subject: TaxonRef;
  companion: TaxonRef;
  verdict: "safe" | "adults_only" | "eats";
  note: string;
};

export type SeedCatalogue = {
  careGroups: SeedCareGroup[];
  taxa: SeedTaxon[];
  tankmates: SeedTankmate[];
};

export const range = (min: number, max: number): RangeValue => ({ kind: "range", min, max });
export const choice = (value: string): ChoiceValue => ({ kind: "choice", value });
