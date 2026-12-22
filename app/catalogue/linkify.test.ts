import { describe, expect, it } from "vitest";
import { linkify } from "./linkify";

const terms = [
  { phrase: "crystal black", to: "/shrimp/bee/crystal-black" },
  { phrase: "crystal red", to: "/shrimp/bee/crystal-red" },
  { phrase: "bee shrimp", to: "/shrimp/bee" },
  { phrase: "bee", to: "/shrimp/bee" },
];

describe("linkify", () => {
  it("links names in running text, plurals included, and leaves the rest plain", () => {
    expect(linkify("a red mutation in crystal blacks, sold as bee shrimp.", terms)).toEqual([
      { text: "a red mutation in " },
      { text: "crystal blacks", to: "/shrimp/bee/crystal-black" },
      { text: ", sold as " },
      { text: "bee shrimp", to: "/shrimp/bee" },
      { text: "." },
    ]);
  });

  it("prefers the longest name and links each page once", () => {
    const segments = linkify("bee shrimp are bees. bee shrimp again.", terms);
    expect(segments.filter((s) => s.to)).toEqual([{ text: "bee shrimp", to: "/shrimp/bee" }]);
  });

  it("matches whole words only, in any case", () => {
    expect(linkify("Beekeeping and Crystal Red", terms).filter((s) => s.to)).toEqual([
      { text: "Crystal Red", to: "/shrimp/bee/crystal-red" },
    ]);
  });

  it("never links a page to itself", () => {
    expect(linkify("crystal red", terms, "/shrimp/bee/crystal-red")).toEqual([{ text: "crystal red" }]);
  });
});

describe("linkify with names that overlap", () => {
  const plants = [
    { phrase: "monstera", to: "/plants/monstera" },
    { phrase: "monstera deliciosa", to: "/plants/monstera-deliciosa" },
    { phrase: "monstera adansonii", to: "/plants/monstera-adansonii" },
    { phrase: "swiss cheese plant", to: "/plants/monstera-adansonii" },
    { phrase: "swiss cheese plant", to: "/plants/monstera-deliciosa" },
  ];

  it("does not link the genus out of the page's own name", () => {
    const linked = linkify("Monstera deliciosa is a monstera.", plants, "/plants/monstera-deliciosa").filter((s) => s.to);
    expect(linked).toEqual([{ text: "monstera", to: "/plants/monstera" }]);
  });

  it("leaves a name that means two pages unlinked", () => {
    const linked = linkify("the Swiss cheese plant, like Monstera adansonii", plants, "/plants/monstera-deliciosa");
    expect(linked.filter((s) => s.to)).toEqual([{ text: "Monstera adansonii", to: "/plants/monstera-adansonii" }]);
  });
});
