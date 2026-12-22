import { describe, expect, it } from "vitest";
import { catalogue } from "./catalogue";
import { range, type SeedCatalogue } from "./types";
import { checkCatalogue } from "./validate";

describe("the seed catalogue", () => {
  it("has no issues", () => {
    expect(checkCatalogue(catalogue)).toEqual([]);
  });

  it("carries all 50 plant profiles from 2021", () => {
    const plants = catalogue.taxa.filter((t) => t.realm === "plants" && t.careGroup !== undefined);
    expect(plants).toHaveLength(50);
  });
});

describe("checkCatalogue", () => {
  const broken: SeedCatalogue = {
    careGroups: [{ slug: "g", name: "g", summary: "", realms: ["shrimp"], care: { ph: range(4, 6), light: range(1, 2) } }],
    taxa: [
      { realm: "shrimp", rank: "species", scientificName: "a b", slug: "a-b", parent: "nope", careGroup: "g" },
      {
        realm: "fish",
        rank: "species",
        scientificName: "c d",
        slug: "c-d",
        careGroup: "g",
        variants: [{ slug: "x", name: "x", kind: "morph", parents: ["x", "y"] }],
      },
    ],
    tankmates: [{ subject: "shrimp/a-b", companion: "fish/missing", verdict: "safe", note: "" }],
  };

  it("names each problem", () => {
    expect(checkCatalogue(broken)).toEqual([
      "care group g: ph: outside the scale 5 to 9",
      "care group g: light is not a care field in shrimp",
      "shrimp/a-b: parent nope does not exist",
      "fish/c-d: care group g is not in fish",
      "fish/c-d/x: morph is not a variant kind in fish",
      "fish/c-d/x: listed as its own parent",
      "fish/c-d/x: parent y is not a variant of c-d",
      "tankmate shrimp/a-b with fish/missing: fish/missing does not exist",
    ]);
  });
});

it("refuses a taxon whose address is already one of the realm's own pages", () => {
  const clash: SeedCatalogue = {
    careGroups: [],
    taxa: [{ realm: "plants", rank: "genus", scientificName: "random", slug: "random" }],
    tankmates: [],
  };
  expect(checkCatalogue(clash)).toEqual(["plants/random: that address is already a page of the realm"]);
});
