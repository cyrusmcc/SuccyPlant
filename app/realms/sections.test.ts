import { expect, it } from "vitest";
import { generaOf, sections } from "./sections";
import { realms } from "./realms";

it("files each genus on one shelf of its realm, so it shows once", () => {
  for (const { slug } of realms) expect(new Set(generaOf(slug)).size, slug).toBe(generaOf(slug).length);
});

it("gives cacti and succulents shelves of their own", () => {
  expect(sections.plants.map((s) => s.name)).toEqual(expect.arrayContaining(["cacti", "succulents"]));
});
