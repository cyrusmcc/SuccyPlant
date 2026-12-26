import { describe, expect, it } from "vitest";
import { chosenFrom } from "./chosen";

describe("what an import reads", () => {
  it("is everything when nothing is named, and a whole realm when one is", () => {
    expect(chosenFrom([]).map((c) => c.realm)).toEqual(["shrimp", "fish", "plants", "reptiles"]);
    const [fish] = chosenFrom(["fish"]);
    expect(fish?.whole).toBe(true);
    expect(fish?.genera).toContain("betta");
  });

  it("is one genus alone when it is named with its realm", () => {
    expect(chosenFrom(["plants/delosperma"])).toEqual([{ realm: "plants", genera: ["delosperma"], whole: false }]);
  });

  it("refuses a name it doesn't know rather than reading everything", () => {
    expect(() => chosenFrom(["delosperma"])).toThrow("not a realm");
    expect(() => chosenFrom(["fish/delosperma"])).toThrow("isn't on a shelf of fish");
  });
});
