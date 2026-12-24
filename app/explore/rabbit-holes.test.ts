import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { rabbitHoleFor, rabbitHoles } from "./rabbit-holes";

it("stays put all day and moves on the next", () => {
  const morning = rabbitHoleFor(new Date("2026-12-24T00:00:00Z"));
  expect(rabbitHoleFor(new Date("2026-12-24T23:59:59Z"))).toBe(morning);
  expect(rabbitHoleFor(new Date("2026-12-25T00:00:00Z"))).not.toBe(morning);
});

it("comes round to every one of them", () => {
  const seen = new Set(rabbitHoles.map((_, day) => rabbitHoleFor(new Date(Date.UTC(2027, 0, 1 + day)))));
  expect(seen.size).toBe(rabbitHoles.length);
});

it("has a drawing for each", () => {
  for (const h of rabbitHoles) expect(existsSync(`public/doodles/${h.doodle}.svg`), h.doodle).toBe(true);
});
