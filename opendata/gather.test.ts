import { describe, expect, it } from "vitest";
import { sampleFetch } from "./fixtures/caridina";
import { gatherGenus } from "./gather";
import { genusKey } from "./gbif";
import { query } from "./wikidata";
import { plainText } from "./wikimedia";

describe("gathering a genus from the open sources", () => {
  it("keeps only species with an article, with names, synonyms, intro and a credited photo", async () => {
    const genus = await gatherGenus(sampleFetch, "caridina", 300);
    expect(genus?.gbifKey).toBe(100);
    expect(genus?.species.map((s) => s.name)).toEqual(["caridina cantonensis", "caridina multidentata"]);
    expect(genus?.species[1]).toEqual({
      name: "caridina multidentata",
      gbifKey: 102,
      wikidataId: "Q2",
      names: ["amano shrimp", "japanese swamp shrimp"],
      synonyms: ["caridina japonica"],
      summary: "Caridina multidentata, the Amano shrimp, eats algae.",
      photo: {
        url: "https://upload.wikimedia.org/amano-800px.jpg",
        page: "https://commons.wikimedia.org/wiki/File:Amano_shrimp.jpg",
        credit: "A. Keeper & friend",
        licence: "cc by-sa 3.0",
      },
    });
    expect(genus?.species[0]?.photo).toBeUndefined();
  });

  it("stops at the limit", async () => {
    expect((await gatherGenus(sampleFetch, "caridina", 1))?.species.map((s) => s.name)).toEqual(["caridina cantonensis"]);
  });

  it("skips a genus GBIF can't match exactly", async () => {
    expect(await genusKey(sampleFetch, "nowhere")).toBeUndefined();
    expect(await gatherGenus(sampleFetch, "nowhere", 300)).toBeUndefined();
  });

  it("asks Wikidata for a batch of species by GBIF key in one query", () => {
    expect(query([1, 22])).toContain('VALUES ?gbif { "1" "22" }');
  });

  it("turns a Commons credit into plain text", () => {
    expect(plainText('<span class="x">Jo &quot;J&quot; Doe</span>\n &#39;s')).toBe('Jo "J" Doe \'s');
  });
});
