import { describe, expect, it } from "vitest";
import { geneLabel } from "./recipe";

describe("naming a gene by its copies", () => {
  it("calls one copy of a recessive gene het", () => {
    expect(geneLabel("piebald", "recessive", 1)).toBe("het piebald");
    expect(geneLabel("piebald", "recessive", 2)).toBe("piebald");
  });

  it("calls two copies of a co-dominant gene super", () => {
    expect(geneLabel("pastel", "co-dominant", 1)).toBe("pastel");
    expect(geneLabel("pastel", "co-dominant", 2)).toBe("super pastel");
  });

  it("leaves dominant and polygenic names alone", () => {
    expect(geneLabel("spider", "dominant", 2)).toBe("spider");
    expect(geneLabel("tangerine", "polygenic", 1)).toBe("tangerine");
  });
});
