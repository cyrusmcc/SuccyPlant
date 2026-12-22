import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { user } from "~/auth/schema";
import { openTestDb } from "~/db/testing";
import { catalogue } from "../../seed/catalogue";
import { loadCatalogue } from "../../seed/load";
import { changeLists, favouriteState, listPage, myLists, pageTitle, setFavourite } from "./queries.server";
import { lists } from "./schema";

const handle = await openTestDb();
afterAll(() => handle?.close());

describe.runIf(handle)("favourites and lists", () => {
  if (!handle) return;
  const { db } = handle;
  const pied = "/reptiles/python-regius/genes/piebald";
  const ficus = "/plants/ficus";

  beforeAll(async () => {
    await loadCatalogue(db, catalogue);
  });

  beforeEach(async () => {
    await db.delete(user);
    await db.insert(user).values([
      { id: "ana", name: "ana", email: "ana@example.com" },
      { id: "bo", name: "bo", email: "bo@example.com" },
    ]);
  });

  async function listOf(keeperId: string, name: string) {
    await changeLists(db, keeperId, { intent: "create", name });
    const [row] = await db.select().from(lists).where(eq(lists.name, name));
    if (!row) throw new Error("expected a list");
    return row.id;
  }

  it("only knows titles for real pages", async () => {
    expect(await pageTitle(db, pied)).toBe("piebald");
    expect(await pageTitle(db, "/reptiles/nothing-here")).toBeUndefined();
  });

  it("counts keepers once each, and shows a reader their own heart", async () => {
    await setFavourite(db, "ana", pied, true);
    await setFavourite(db, "ana", pied, true);
    await setFavourite(db, "bo", pied, true);
    expect(await favouriteState(db, "ana", pied)).toMatchObject({ mine: true, keepers: 2 });
    await setFavourite(db, "ana", pied, false);
    expect(await favouriteState(db, "ana", pied)).toMatchObject({ mine: false, keepers: 1 });
    expect(await favouriteState(db, null, pied)).toMatchObject({ signedIn: false, mine: false });
  });

  it("mixes realms in one list, private until shared", async () => {
    const id = await listOf("ana", "wishlist");
    await setFavourite(db, "ana", pied, true);
    await setFavourite(db, "ana", ficus, true);
    expect(await changeLists(db, "ana", { intent: "put", id, path: pied })).toBe(true);
    expect(await changeLists(db, "ana", { intent: "put", id, path: ficus })).toBe(true);

    expect(await listPage(db, id, "bo")).toBeUndefined();
    expect(await listPage(db, id, null)).toBeUndefined();
    expect((await listPage(db, id, "ana"))?.items.map((i) => i.title)).toEqual(["piebald", "ficus"]);
    expect((await favouriteState(db, "bo", pied)).sharedLists).toEqual([]);

    await changeLists(db, "ana", { intent: "share", id });
    expect((await listPage(db, id, null))?.keeper).toBe("ana");
    expect((await favouriteState(db, "bo", pied)).sharedLists).toEqual([{ id, name: "wishlist" }]);
  });

  it("keeps notes private and refuses changes to someone else's lists", async () => {
    const id = await listOf("ana", "mine");
    await setFavourite(db, "ana", pied, true);
    await changeLists(db, "ana", { intent: "note", path: pied, note: "the one with the most white" });
    await changeLists(db, "ana", { intent: "put", id, path: pied });
    await changeLists(db, "ana", { intent: "share", id });
    expect((await myLists(db, "ana")).favourites[0]?.note).toBe("the one with the most white");
    expect(JSON.stringify(await listPage(db, id, "bo"))).not.toContain("most white");

    await setFavourite(db, "bo", ficus, true);
    expect(await changeLists(db, "bo", { intent: "delete", id })).toBe(false);
    expect(await changeLists(db, "bo", { intent: "put", id, path: ficus })).toBe(false);
    expect(await changeLists(db, "bo", { intent: "note", path: pied, note: "mine now" })).toBe(false);
    expect((await myLists(db, "ana")).lists).toHaveLength(1);
  });

  it("forgets a keeper's favourites and lists with their account", async () => {
    await listOf("ana", "gone");
    await setFavourite(db, "ana", pied, true);
    await db.delete(user).where(eq(user.id, "ana"));
    expect(await favouriteState(db, null, pied)).toMatchObject({ keepers: 0, sharedLists: [] });
    expect(await db.select().from(lists)).toEqual([]);
  });
});
