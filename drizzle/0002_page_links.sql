CREATE TABLE "page_links" (
	"from_path" text NOT NULL,
	"from_title" text NOT NULL,
	"to_path" text NOT NULL,
	"relation" text NOT NULL,
	CONSTRAINT "page_links_from_path_to_path_relation_pk" PRIMARY KEY("from_path","to_path","relation")
);
--> statement-breakpoint
CREATE INDEX "page_links_to" ON "page_links" USING btree ("to_path");