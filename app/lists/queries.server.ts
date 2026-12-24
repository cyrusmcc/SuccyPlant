// DESIGN.md §12: favourites and lists. Every change is scoped to the keeper who owns it.
import { and, asc, count, eq, inArray } from "drizzle-orm";
import { user } from "~/auth/schema";
import { pageLinks } from "~/catalogue/schema";
import type { Db } from "~/db/client.server";
import type { ListsForm } from "./forms";
import { favourites, listItems, lists } from "./schema";

/** A page's title, or undefined when nothing on nichepedia lives at that path. */
export async function pageTitle(db: Db, path: string): Promise<string | undefined> {
  const [row] = await db.select({ title: pageLinks.fromTitle }).from(pageLinks).where(eq(pageLinks.fromPath, path)).limit(1);
  return row?.title;
}

async function titles(db: Db, paths: string[]): Promise<Map<string, string>> {
  if (paths.length === 0) return new Map();
  const rows = await db
    .selectDistinctOn([pageLinks.fromPath], { path: pageLinks.fromPath, title: pageLinks.fromTitle })
    .from(pageLinks)
    .where(inArray(pageLinks.fromPath, paths));
  return new Map(rows.map((r) => [r.path, r.title]));
}

export async function setFavourite(db: Db, keeperId: string, path: string, on: boolean) {
  if (on) await db.insert(favourites).values({ keeperId, path }).onConflictDoNothing();
  else await db.delete(favourites).where(and(eq(favourites.keeperId, keeperId), eq(favourites.path, path)));
}

/** What a page shows about favourites: whether the reader has it, how many keepers do, and the shared lists holding it. */
export async function favouriteState(db: Db, keeperId: string | null, path: string) {
  const [counted] = await db.select({ n: count() }).from(favourites).where(eq(favourites.path, path));
  const [mine] = keeperId === null ? [] : await db.select({ id: favourites.id }).from(favourites).where(and(eq(favourites.keeperId, keeperId), eq(favourites.path, path)));
  const sharedLists = await db
    .select({ id: lists.id, name: lists.name })
    .from(lists)
    .innerJoin(listItems, eq(listItems.listId, lists.id))
    .innerJoin(favourites, eq(favourites.id, listItems.favouriteId))
    .where(and(eq(favourites.path, path), eq(lists.shared, true)))
    .orderBy(asc(lists.name))
    .limit(10);
  return { signedIn: keeperId !== null, mine: mine !== undefined, keepers: counted?.n ?? 0, sharedLists };
}

async function ownedList(db: Db, keeperId: string, id: string) {
  const [list] = await db.select().from(lists).where(and(eq(lists.id, id), eq(lists.keeperId, keeperId)));
  return list;
}

async function ownedFavourite(db: Db, keeperId: string, path: string) {
  const [fav] = await db.select().from(favourites).where(and(eq(favourites.keeperId, keeperId), eq(favourites.path, path)));
  return fav;
}

/** Applies one change from the lists page. Returns false when it names something the keeper doesn't own. */
export async function changeLists(db: Db, keeperId: string, form: ListsForm): Promise<boolean> {
  switch (form.intent) {
    case "create":
      await db.insert(lists).values({ id: crypto.randomUUID(), keeperId, name: form.name });
      return true;
    case "note": {
      const fav = await ownedFavourite(db, keeperId, form.path);
      if (!fav) return false;
      await db.update(favourites).set({ note: form.note }).where(eq(favourites.id, fav.id));
      return true;
    }
    default: {
      const list = await ownedList(db, keeperId, form.id);
      if (!list) return false;
      if (form.intent === "put" || form.intent === "take") {
        const fav = await ownedFavourite(db, keeperId, form.path);
        if (!fav) return false;
        if (form.intent === "put") await db.insert(listItems).values({ listId: list.id, favouriteId: fav.id }).onConflictDoNothing();
        else await db.delete(listItems).where(and(eq(listItems.listId, list.id), eq(listItems.favouriteId, fav.id)));
      } else if (form.intent === "rename") await db.update(lists).set({ name: form.name }).where(eq(lists.id, list.id));
      else if (form.intent === "delete") await db.delete(lists).where(eq(lists.id, list.id));
      else await db.update(lists).set({ shared: form.intent === "share" }).where(eq(lists.id, list.id));
      return true;
    }
  }
}

/** Everything on a keeper's own lists page. */
export async function myLists(db: Db, keeperId: string) {
  const favs = await db.select().from(favourites).where(eq(favourites.keeperId, keeperId)).orderBy(asc(favourites.createdAt), asc(favourites.id));
  const listRows = await db.select().from(lists).where(eq(lists.keeperId, keeperId)).orderBy(asc(lists.createdAt), asc(lists.name));
  const items =
    listRows.length === 0 ? [] : await db.select().from(listItems).where(inArray(listItems.listId, listRows.map((l) => l.id)));
  const named = await titles(db, favs.map((f) => f.path));
  return {
    favourites: favs.map((f) => ({
      path: f.path,
      title: named.get(f.path) ?? f.path,
      note: f.note,
      lists: items.filter((i) => i.favouriteId === f.id).map((i) => i.listId),
    })),
    lists: listRows.map((l) => ({ id: l.id, name: l.name, shared: l.shared, size: items.filter((i) => i.listId === l.id).length })),
  };
}

/** A list as its page shows it: to anyone when shared, otherwise only to its keeper. Notes stay private. */
export async function listPage(db: Db, id: string, viewerId: string | null) {
  const [list] = await db.select().from(lists).where(eq(lists.id, id));
  if (!list || (!list.shared && list.keeperId !== viewerId)) return undefined;
  const rows = await db
    .select({ path: favourites.path })
    .from(listItems)
    .innerJoin(favourites, eq(favourites.id, listItems.favouriteId))
    .where(eq(listItems.listId, id))
    .orderBy(asc(favourites.createdAt));
  const named = await titles(db, rows.map((r) => r.path));
  const [owner] = await db.select({ name: user.name }).from(user).where(eq(user.id, list.keeperId));
  return {
    list: { id: list.id, name: list.name, shared: list.shared },
    keeper: owner?.name ?? "a keeper",
    mine: list.keeperId === viewerId,
    items: rows.map((r) => ({ path: r.path, title: named.get(r.path) ?? r.path })),
  };
}
