// DESIGN.md §4.1: each catalogue row is one layer of inherited care.
import type { CareLayer } from "~/care/resolve";
import type { careGroups, taxa, variants } from "./schema";

type GroupRow = typeof careGroups.$inferSelect;
type TaxonRow = typeof taxa.$inferSelect;
type VariantRow = typeof variants.$inferSelect;

export const groupLayer = (g: GroupRow): CareLayer => ({ level: "group", name: g.name, values: g.care, sources: g.careSources });
export const taxonLayer = (t: TaxonRow): CareLayer => ({
  level: "species",
  name: t.scientificName,
  values: t.care,
  sources: t.careSources,
});
export const variantLayer = (v: VariantRow): CareLayer => ({
  level: "variant",
  name: v.name,
  values: v.care,
  sources: v.careSources,
});
