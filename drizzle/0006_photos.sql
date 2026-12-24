CREATE TABLE "photos" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "photos_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"taxon_id" integer,
	"variant_id" integer,
	"position" integer NOT NULL,
	"url" text NOT NULL,
	"page" text NOT NULL,
	"credit" text NOT NULL,
	"licence" text NOT NULL,
	"source" text NOT NULL,
	CONSTRAINT "photo_points_at_one" CHECK (num_nonnulls("photos"."taxon_id", "photos"."variant_id") = 1)
);
--> statement-breakpoint
ALTER TABLE "photos" ADD CONSTRAINT "photos_taxon_id_taxa_id_fk" FOREIGN KEY ("taxon_id") REFERENCES "public"."taxa"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photos" ADD CONSTRAINT "photos_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "photos_taxon_page" ON "photos" USING btree ("taxon_id","page");--> statement-breakpoint
CREATE UNIQUE INDEX "photos_variant_page" ON "photos" USING btree ("variant_id","page");--> statement-breakpoint
INSERT INTO "photos" ("taxon_id", "position", "url", "page", "credit", "licence", "source")
SELECT "id", 0, "photo"->>'url', "photo"->>'page', "photo"->>'credit', "photo"->>'licence', 'wikimedia commons' FROM "taxa" WHERE "photo" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "taxa" DROP COLUMN "photo";