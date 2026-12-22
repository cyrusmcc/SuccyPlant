import { expect, it } from "vitest";
import { realms } from "~/realms/realms";
import { ringAround } from "./ring";

it("walking the ring forward visits every realm once and comes back", () => {
  const start = realms[0]?.slug ?? "";
  const seen: string[] = [];
  let at = start;
  do {
    seen.push(at);
    at = ringAround(at)?.next.slug ?? start;
  } while (at !== start);
  expect(seen.toSorted()).toEqual(realms.map((r) => r.slug).toSorted());
});

it("previous undoes next", () => {
  for (const r of realms) expect(ringAround(ringAround(r.slug)?.next.slug ?? "")?.previous.slug).toBe(r.slug);
});

it("has no place for a realm that doesn't exist", () => {
  expect(ringAround("birds")).toBeUndefined();
});
