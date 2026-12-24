import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { linksTo } from "~/catalogue/links.server";
import { openTestDb } from "~/db/testing";
import { catalogue } from "../../seed/catalogue";
import { loadCatalogue } from "../../seed/load";
import { genePage, realmGenes } from "./queries.server";

const handle = await openTestDb();
afterAll(() => handle?.close());

describe.runIf(handle)("genes and the morphs built from them", () => {
  if (!handle) return;
  const { db } = handle;

  beforeAll(async () => {
    await loadCatalogue(db, catalogue);
  });

  it("a gene page lists every morph built on it, each with its full recipe", async () => {
    const page = await genePage(db, "reptiles", "python-regius", "piebald");
    expect(page?.speciesName).toBe("ball python");
    expect(page?.built.map((v) => [v.name, v.recipe.map((p) => p.label)])).toEqual([
      ["banana pied", ["banana", "piebald"]],
      ["piebald", ["piebald"]],
    ]);
    expect(page?.pairedWith.map((g) => g.name)).toEqual(["banana"]);
  });

  it("names two copies of a co-dominant gene as its super form", async () => {
    const page = await genePage(db, "reptiles", "eublepharis-macularius", "mack-snow");
    expect(page?.built.find((v) => v.name === "super snow")?.recipe.map((p) => p.label)).toEqual(["super mack snow"]);
  });

  it("finds no gene outside its own species or realm", async () => {
    expect(await genePage(db, "reptiles", "eublepharis-macularius", "piebald")).toBeUndefined();
    expect(await genePage(db, "fish", "python-regius", "piebald")).toBeUndefined();
  });

  it("indexes every gene in the realm by species", async () => {
    const species = await realmGenes(db, "reptiles");
    expect(species.map((s) => [s.name, s.scientificName])).toEqual([
      ["leopard gecko", "eublepharis macularius"],
      ["ball python", "python regius"],
    ]);
    expect(await realmGenes(db, "shrimp")).toEqual([]);
  });

  it("a combination and its species both link to the gene", async () => {
    const links = await linksTo(db, "/reptiles/python-regius/genes/piebald");
    expect(links).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ fromPath: "/reptiles/python-regius/banana-pied", relation: "made of" }),
        expect.objectContaining({ fromPath: "/reptiles/python-regius", relation: "gene" }),
      ]),
    );
  });
});
