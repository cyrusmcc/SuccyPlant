import { describe, expect, it } from "vitest";
import { described, excerpt } from "./titled";

describe("excerpt", () => {
  it("keeps a short text whole and on one line", () => {
    expect(excerpt("a small\n  shrimp")).toBe("a small shrimp");
  });

  it("cuts a long text between words", () => {
    const cut = excerpt("caridina ".repeat(40));
    expect(cut.length).toBeLessThanOrEqual(158);
    expect(cut.endsWith("caridina...")).toBe(true);
  });
});

it("a page without a photo offers no picture", () => {
  expect(described({ title: ["hoya"], description: "a vine" }).some((m) => "property" in m && m.property === "og:image")).toBe(false);
});
