// DESIGN.md §12: a keeper's favourites and the named lists they sort them into.
import { boolean, index, integer, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "~/auth/schema";

/**
 * A favourite points at a page by its path, as page_links does, so it can hold any kind of page and
 * survives the catalogue being reloaded as long as the page keeps its address.
 */
export const favourites = pgTable(
  "favourites",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    keeperId: text("keeper_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    path: text("path").notNull(),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("favourites_keeper_path").on(t.keeperId, t.path), index("favourites_path").on(t.path)],
);

/** Ids are random so a private list's address can't be guessed from a shared one's. */
export const lists = pgTable(
  "lists",
  {
    id: text("id").primaryKey(),
    keeperId: text("keeper_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    shared: boolean("shared").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("lists_keeper").on(t.keeperId)],
);

export const listItems = pgTable(
  "list_items",
  {
    listId: text("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    favouriteId: integer("favourite_id")
      .notNull()
      .references(() => favourites.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.listId, t.favouriteId] })],
);
