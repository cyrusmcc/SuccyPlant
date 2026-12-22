// DESIGN.md §5.5 and §5.6: genes and traits of a species, and the genes a variant is made of.
import { sql } from "drizzle-orm";
import { check, integer, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { taxa, variants } from "~/catalogue/schema";

export const inheritanceEnum = pgEnum("inheritance", ["recessive", "co-dominant", "dominant", "polygenic"]);

export const genes = pgTable(
  "genes",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    taxonId: integer("taxon_id")
      .notNull()
      .references(() => taxa.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    inheritance: inheritanceEnum("inheritance").notNull(),
    look: text("look").notNull().default(""),
    superForm: text("super_form"),
    health: text("health"),
    healthSource: text("health_source"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [uniqueIndex("genes_taxon_slug").on(t.taxonId, t.slug)],
);

export const variantGenes = pgTable(
  "variant_genes",
  {
    variantId: integer("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    geneId: integer("gene_id")
      .notNull()
      .references(() => genes.id, { onDelete: "cascade" }),
    copies: integer("copies").notNull(),
  },
  (t) => [primaryKey({ columns: [t.variantId, t.geneId] }), check("variant_genes_copies", sql`${t.copies} in (1, 2)`)],
);
