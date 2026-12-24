import { describe, expect, it } from "vitest";
import type { Photo } from "~/catalogue/schema";
import { commonsFile, sampleFetch } from "./fixtures/caridina";
import { gatherGenus } from "./gather";
import { genusKey } from "./gbif";
import { photographer } from "./inaturalist";
import { fromUrl, isOpen, isUsable } from "./licence";
import { photoFinder } from "./photos";
import { query } from "./wikidata";
import { plainText } from "./wikimedia";

const sample = { limit: 300, find: photoFinder(sampleFetch) };
const shrimp = { kingdom: "Animalia", class: "Malacostraca" };
describe("gathering a genus from the open sources", () => {
  it("keeps only species with an article, with names, synonyms, intro and credited photos", async () => {
    const genus = await gatherGenus(sampleFetch, "caridina", shrimp, sample);
    expect(genus?.gbifKey).toBe(100);
    expect(genus?.species.map((s) => s.name)).toEqual(["caridina cantonensis", "caridina multidentata"]);
    expect(genus?.species[1]).toEqual({
      name: "caridina multidentata",
      gbifKey: 102,
      wikidataId: "Q2",
      names: ["amano shrimp", "japanese swamp shrimp"],
      synonyms: ["caridina japonica"],
      summary: "Caridina multidentata, the Amano shrimp, eats algae.",
      photos: [
        {
          url: "https://upload.wikimedia.org/amano-800px.jpg",
          page: "https://commons.wikimedia.org/wiki/File:Amano_shrimp.jpg",
          credit: "A. Keeper & friend",
          licence: "cc by-sa 3.0",
          source: "wikimedia commons",
        },
        {
          url: "https://upload.wikimedia.org/Amano_on_moss.jpg",
          page: "https://commons.wikimedia.org/wiki/File:Amano_on_moss.jpg",
          credit: "B. Keeper",
          licence: "cc0",
          source: "wikimedia commons",
        },
        {
          url: "https://inaturalist-open-data.s3.amazonaws.com/photos/1/medium.jpg",
          page: "https://www.inaturalist.org/photos/1",
          credit: "river walker",
          licence: "cc by 4.0",
          source: "inaturalist",
        },
        {
          url: "https://inaturalist-open-data.s3.amazonaws.com/photos/4/medium.jpeg",
          page: "https://www.inaturalist.org/photos/4",
          credit: "stream finder",
          licence: "cc0",
          source: "inaturalist",
        },
      ],
    });
  });

  it("asks wider for a bare page, matching the whole name, with non-commercial photos last", async () => {
    const genus = await gatherGenus(sampleFetch, "caridina", shrimp, sample);
    expect(genus?.species[0]?.photos.map((p) => [p.credit, p.licence, p.source])).toEqual([
      ["H. Open", "cc by 4.0", "gbif"],
      ["J. Flickr", "cc by-sa 2.0", "flickr"],
      ["F. Hobbyist", "cc by-nc 4.0", "gbif"],
    ]);
  });

  it("leaves out species an earlier run finished", async () => {
    const genus = await gatherGenus(sampleFetch, "caridina", shrimp, { ...sample, done: new Set(["caridina cantonensis"]) });
    expect(genus?.species.map((s) => s.name)).toEqual(["caridina multidentata"]);
  });

  it("knows an open licence from a non-commercial one, and refuses the rest", () => {
    expect(["cc0", "public domain", "cc by 4.0", "cc by-sa 3.0 de"].every(isOpen)).toBe(true);
    expect(isOpen("cc by-nc 4.0")).toBe(false);
    expect(isUsable("cc by-nc-sa 4.0")).toBe(true);
    expect(["cc by-nd 4.0", "cc by-nc-nd 4.0", "gfdl", ""].some(isUsable)).toBe(false);
    expect(fromUrl("https://creativecommons.org/licenses/by-nc/4.0/")).toBe("cc by-nc 4.0");
    expect(fromUrl("http://creativecommons.org/publicdomain/zero/1.0/legalcode")).toBe("cc0");
    expect(fromUrl("© someone")).toBeUndefined();
  });

  it("stops at the limit", async () => {
    expect((await gatherGenus(sampleFetch, "caridina", shrimp, { ...sample, limit: 1 }))?.species.map((s) => s.name)).toEqual(["caridina cantonensis"]);
  });

  it("skips a genus GBIF can't match exactly", async () => {
    expect(await genusKey(sampleFetch, "nowhere", shrimp)).toBeUndefined();
    expect(await gatherGenus(sampleFetch, "nowhere", shrimp, sample)).toBeUndefined();
  });

  it("picks the genus in the realm's kingdom and class when the name is shared", async () => {
    expect(await genusKey(sampleFetch, "caridina", shrimp)).toBe(100);
    expect(await genusKey(sampleFetch, "caridina", { kingdom: "Plantae" })).toBe(90);
    expect(await genusKey(sampleFetch, "caridina", { kingdom: "Fungi" })).toBeUndefined();
  });

  it("finds a genus the backbone marks doubtful, which its search leaves out", async () => {
    expect(await genusKey(sampleFetch, "euphorbia", { kingdom: "Plantae" })).toBe(96);
    expect(await genusKey(sampleFetch, "euphorbia", { kingdom: "Plantae", class: "Liliopsida" })).toBeUndefined();
  });

  it("asks Wikidata for a batch of species by GBIF key or name in one query", () => {
    const q = query([{ key: 1, canonical: "Caridina mariae" }, { key: 22, canonical: 'Odd "quoted"' }]);
    expect(q).toContain('VALUES (?gbif ?taxon) { ("1" "Caridina mariae") ("22" "Odd quoted") }');
    expect(q).toContain("UNION { ?item wdt:P225 ?taxon. }");
  });

  it("reads the photographer out of an iNaturalist attribution", () => {
    expect(photographer("(c) Jo, some rights reserved (CC BY), uploaded by Jo Doe")).toBe("Jo");
    expect(photographer("Jo Doe, no rights reserved (CC0)")).toBe("Jo Doe");
    expect(photographer("no rights reserved, uploaded by Jo")).toBe("Jo");
    expect(photographer("no rights reserved")).toBe("");
  });

  it("gives a page no more than its share, and lets iNaturalist in beside a big Commons category", async () => {
    const many = { query: { pages: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i, commonsFile(`x ${i + 10}.jpg`, "a", "CC0")])) } };
    const inat = (id: number): Photo => ({ url: "u", page: `inat/${id}`, credit: "b", licence: "cc0", source: "inaturalist" });
    const find = photoFinder((url) => Promise.resolve(url.includes("categorymembers") ? many : { results: [] }));
    const sources = async (n: number) =>
      (await find({ name: "X y", gbifKey: 1, category: "x" }, Array.from({ length: n }, (_, i) => inat(i)))).map((p) => p.source === "inaturalist" ? "i" : "c").join("");
    expect(await sources(10)).toBe("cccciiii");
    expect(await sources(1)).toBe("cccciccc");
  });

  it("finds a species by name when Wikidata links a taxon iNaturalist has removed", async () => {
    const asked: string[] = [];
    const find = photoFinder((url) => {
      asked.push(url);
      if (url.includes("taxon_id=9")) return Promise.reject(new Error("answered 422"));
      if (url.includes("/taxa?")) return Promise.resolve({ results: [{ id: 5, name: "Ficus x" }] });
      return Promise.resolve({ results: [] });
    });
    await find({ name: "Ficus x", gbifKey: undefined, inatId: 9 });
    expect(asked.some((url) => url.includes("taxon_id=5"))).toBe(true);
  });

  it("turns a Commons credit into plain text", () => {
    expect(plainText('<span class="x">Jo &quot;J&quot; Doe</span>\n &#39;s')).toBe('Jo "J" Doe \'s');
  });
});
