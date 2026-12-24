CREATE TYPE "public"."inheritance" AS ENUM('recessive', 'co-dominant', 'dominant', 'polygenic');--> statement-breakpoint
CREATE TABLE "genes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "genes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"taxon_id" integer NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"inheritance" "inheritance" NOT NULL,
	"look" text DEFAULT '' NOT NULL,
	"super_form" text,
	"health" text,
	"health_source" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "variant_genes" (
	"variant_id" integer NOT NULL,
	"gene_id" integer NOT NULL,
	"copies" integer NOT NULL,
	CONSTRAINT "variant_genes_variant_id_gene_id_pk" PRIMARY KEY("variant_id","gene_id"),
	CONSTRAINT "variant_genes_copies" CHECK ("variant_genes"."copies" in (1, 2))
);
--> statement-breakpoint
ALTER TABLE "genes" ADD CONSTRAINT "genes_taxon_id_taxa_id_fk" FOREIGN KEY ("taxon_id") REFERENCES "public"."taxa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_genes" ADD CONSTRAINT "variant_genes_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_genes" ADD CONSTRAINT "variant_genes_gene_id_genes_id_fk" FOREIGN KEY ("gene_id") REFERENCES "public"."genes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "genes_taxon_slug" ON "genes" USING btree ("taxon_id","slug");