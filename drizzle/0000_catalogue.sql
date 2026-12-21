CREATE TYPE "public"."rank" AS ENUM('genus', 'species');--> statement-breakpoint
CREATE TYPE "public"."realm" AS ENUM('shrimp', 'fish', 'plants', 'reptiles');--> statement-breakpoint
CREATE TYPE "public"."tankmate_verdict" AS ENUM('safe', 'adults_only', 'eats');--> statement-breakpoint
CREATE TABLE "care_groups" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "care_groups_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"realms" realm[] NOT NULL,
	"care" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"care_sources" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "care_groups_has_realm" CHECK (cardinality("care_groups"."realms") > 0)
);
--> statement-breakpoint
CREATE TABLE "grades" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "grades_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"variant_id" integer NOT NULL,
	"name" text NOT NULL,
	"position" integer NOT NULL,
	"description" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hobby_names" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "hobby_names_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"taxon_id" integer,
	"variant_id" integer,
	CONSTRAINT "hobby_name_points_at_one" CHECK (num_nonnulls("hobby_names"."taxon_id", "hobby_names"."variant_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "tankmates" (
	"subject_id" integer NOT NULL,
	"companion_id" integer NOT NULL,
	"verdict" "tankmate_verdict" NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"source" text,
	CONSTRAINT "tankmates_subject_id_companion_id_pk" PRIMARY KEY("subject_id","companion_id"),
	CONSTRAINT "tankmate_not_self" CHECK ("tankmates"."subject_id" <> "tankmates"."companion_id")
);
--> statement-breakpoint
CREATE TABLE "taxa" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "taxa_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"realm" realm NOT NULL,
	"rank" "rank" NOT NULL,
	"scientific_name" text NOT NULL,
	"slug" text NOT NULL,
	"parent_id" integer,
	"care_group_id" integer,
	"summary" text DEFAULT '' NOT NULL,
	"summary_source" text,
	"care" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"care_sources" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "taxa_not_own_parent" CHECK ("taxa"."parent_id" is distinct from "taxa"."id")
);
--> statement-breakpoint
CREATE TABLE "variant_parents" (
	"variant_id" integer NOT NULL,
	"parent_id" integer NOT NULL,
	CONSTRAINT "variant_parents_variant_id_parent_id_pk" PRIMARY KEY("variant_id","parent_id"),
	CONSTRAINT "variant_not_own_parent" CHECK ("variant_parents"."variant_id" <> "variant_parents"."parent_id")
);
--> statement-breakpoint
CREATE TABLE "variants" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "variants_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"taxon_id" integer NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"identification" text DEFAULT '' NOT NULL,
	"care" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"care_sources" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "grades" ADD CONSTRAINT "grades_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hobby_names" ADD CONSTRAINT "hobby_names_taxon_id_taxa_id_fk" FOREIGN KEY ("taxon_id") REFERENCES "public"."taxa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hobby_names" ADD CONSTRAINT "hobby_names_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tankmates" ADD CONSTRAINT "tankmates_subject_id_taxa_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."taxa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tankmates" ADD CONSTRAINT "tankmates_companion_id_taxa_id_fk" FOREIGN KEY ("companion_id") REFERENCES "public"."taxa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "taxa" ADD CONSTRAINT "taxa_parent_id_taxa_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."taxa"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "taxa" ADD CONSTRAINT "taxa_care_group_id_care_groups_id_fk" FOREIGN KEY ("care_group_id") REFERENCES "public"."care_groups"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_parents" ADD CONSTRAINT "variant_parents_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_parents" ADD CONSTRAINT "variant_parents_parent_id_variants_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variants" ADD CONSTRAINT "variants_taxon_id_taxa_id_fk" FOREIGN KEY ("taxon_id") REFERENCES "public"."taxa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "care_groups_slug" ON "care_groups" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "grades_variant_position" ON "grades" USING btree ("variant_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "hobby_names_unique" ON "hobby_names" USING btree (lower("name"),coalesce("taxon_id", 0),coalesce("variant_id", 0));--> statement-breakpoint
CREATE UNIQUE INDEX "taxa_realm_slug" ON "taxa" USING btree ("realm","slug");--> statement-breakpoint
CREATE UNIQUE INDEX "variants_taxon_slug" ON "variants" USING btree ("taxon_id","slug");