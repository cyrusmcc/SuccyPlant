// DESIGN.md §4, §5 and §6: care groups, the taxonomic tree, variants, hobby names and tankmates.
import { sql } from "drizzle-orm";
import { type AnyPgColumn, check, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import type { CareSources, CareValues } from "~/care/resolve";

export const realmEnum = pgEnum("realm", ["shrimp", "fish", "plants", "reptiles"]);
export const rankEnum = pgEnum("rank", ["genus", "species"]);
export const tankmateVerdictEnum = pgEnum("tankmate_verdict", ["safe", "adults_only", "eats"]);

const care = {
  care: jsonb("care").$type<CareValues>().notNull().default({}),
  careSources: jsonb("care_sources").$type<CareSources>().notNull().default({}),
};

const stamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const careGroups = pgTable(
  "care_groups",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    summary: text("summary").notNull().default(""),
    realms: realmEnum("realms").array().notNull(),
    ...care,
    ...stamps,
  },
  (t) => [uniqueIndex("care_groups_slug").on(t.slug), check("care_groups_has_realm", sql`cardinality(${t.realms}) > 0`)],
);

export const taxa = pgTable(
  "taxa",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    realm: realmEnum("realm").notNull(),
    rank: rankEnum("rank").notNull(),
    scientificName: text("scientific_name").notNull(),
    slug: text("slug").notNull(),
    parentId: integer("parent_id").references((): AnyPgColumn => taxa.id, { onDelete: "restrict" }),
    careGroupId: integer("care_group_id").references(() => careGroups.id, { onDelete: "restrict" }),
    summary: text("summary").notNull().default(""),
    summarySource: text("summary_source"),
    synonyms: text("synonyms").array().notNull().default(sql`'{}'::text[]`),
    gbifKey: integer("gbif_key"),
    wikidataId: text("wikidata_id"),
    ...care,
    ...stamps,
  },
  (t) => [
    uniqueIndex("taxa_realm_slug").on(t.realm, t.slug),
    check("taxa_not_own_parent", sql`${t.parentId} is distinct from ${t.id}`),
  ],
);

export const variants = pgTable(
  "variants",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    taxonId: integer("taxon_id")
      .notNull()
      .references(() => taxa.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    identification: text("identification").notNull().default(""),
    ...care,
    ...stamps,
  },
  (t) => [uniqueIndex("variants_taxon_slug").on(t.taxonId, t.slug)],
);

export const variantParents = pgTable(
  "variant_parents",
  {
    variantId: integer("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    parentId: integer("parent_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.variantId, t.parentId] }), check("variant_not_own_parent", sql`${t.variantId} <> ${t.parentId}`)],
);

export const grades = pgTable(
  "grades",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    variantId: integer("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    position: integer("position").notNull(),
    description: text("description").notNull().default(""),
  },
  (t) => [uniqueIndex("grades_variant_position").on(t.variantId, t.position)],
);

export const hobbyNames = pgTable(
  "hobby_names",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    name: text("name").notNull(),
    taxonId: integer("taxon_id").references(() => taxa.id, { onDelete: "cascade" }),
    variantId: integer("variant_id").references(() => variants.id, { onDelete: "cascade" }),
  },
  (t) => [
    check("hobby_name_points_at_one", sql`num_nonnulls(${t.taxonId}, ${t.variantId}) = 1`),
    uniqueIndex("hobby_names_unique").on(
      sql`lower(${t.name})`,
      sql`coalesce(${t.taxonId}, 0)`,
      sql`coalesce(${t.variantId}, 0)`,
    ),
  ],
);

/** DESIGN.md §13: photos hosted elsewhere, each with the credit its licence asks for. The first is the page's cover. */
export const photos = pgTable(
  "photos",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    taxonId: integer("taxon_id").references(() => taxa.id, { onDelete: "cascade" }),
    variantId: integer("variant_id").references(() => variants.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    url: text("url").notNull(),
    page: text("page").notNull(),
    credit: text("credit").notNull(),
    licence: text("licence").notNull(),
    source: text("source").notNull(),
  },
  (t) => [
    check("photo_points_at_one", sql`num_nonnulls(${t.taxonId}, ${t.variantId}) = 1`),
    uniqueIndex("photos_taxon_page").on(t.taxonId, t.page),
    uniqueIndex("photos_variant_page").on(t.variantId, t.page),
  ],
);
export type Photo = Pick<typeof photos.$inferSelect, "url" | "page" | "credit" | "licence" | "source">;

/** What `companionId` does to `subjectId` when they share a tank: the verdict is read from the subject's side. */
export const tankmates = pgTable(
  "tankmates",
  {
    subjectId: integer("subject_id")
      .notNull()
      .references(() => taxa.id, { onDelete: "cascade" }),
    companionId: integer("companion_id")
      .notNull()
      .references(() => taxa.id, { onDelete: "cascade" }),
    verdict: tankmateVerdictEnum("verdict").notNull(),
    note: text("note").notNull().default(""),
    source: text("source"),
  },
  (t) => [primaryKey({ columns: [t.subjectId, t.companionId] }), check("tankmate_not_self", sql`${t.subjectId} <> ${t.companionId}`)],
);

/**
 * DESIGN.md §11: every link a catalogue page shows, so "what links here" is one lookup. Derived
 * from the rest of the catalogue and rebuilt whole by `rebuildLinks`; never edited directly.
 */
export const pageLinks = pgTable(
  "page_links",
  {
    fromPath: text("from_path").notNull(),
    fromTitle: text("from_title").notNull(),
    toPath: text("to_path").notNull(),
    relation: text("relation").notNull(),
  },
  (t) => [primaryKey({ columns: [t.fromPath, t.toPath, t.relation] }), index("page_links_to").on(t.toPath)],
);
