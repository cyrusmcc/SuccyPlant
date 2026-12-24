ALTER TABLE "taxa" ADD COLUMN "synonyms" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "taxa" ADD COLUMN "photo" jsonb;--> statement-breakpoint
ALTER TABLE "taxa" ADD COLUMN "gbif_key" integer;--> statement-breakpoint
ALTER TABLE "taxa" ADD COLUMN "wikidata_id" text;