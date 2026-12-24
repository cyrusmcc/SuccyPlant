import { expect, it } from "vitest";
import { pacer, retryDelay } from "./fetch";

it("waits as long as a busy source asks", () => {
  expect(retryDelay(429, "30", 1)).toBe(30_000);
});

it("doubles its own pause when the source doesn't say, up to a limit", () => {
  expect([1, 2, 3, 4, 5].map((a) => retryDelay(503, null, a))).toEqual([5000, 10_000, 20_000, 40_000, 80_000]);
  expect(retryDelay(429, "600", 1)).toBe(120_000);
  expect(retryDelay(429, "a date it can't read", 2)).toBe(10_000);
});

it("doesn't wait for a source that has used up its quota", () => {
  expect(retryDelay(429, "35263", 1)).toBeUndefined();
});

it("gives up on a real failure, and after enough tries", () => {
  expect(retryDelay(400, null, 1)).toBeUndefined();
  expect(retryDelay(500, null, 1)).toBeUndefined();
  expect(retryDelay(429, "1", 6)).toBeUndefined();
});

it("spaces requests to one source apart, slower for iNaturalist, without holding up the others", () => {
  const wait = pacer(() => 1000);
  expect([1, 2, 3].map(() => wait("https://api.gbif.org/a"))).toEqual([0, 250, 500]);
  expect([1, 2].map(() => wait("https://api.inaturalist.org/a"))).toEqual([0, 1100]);
});

it("never asks for a negative wait when the clock ticks while it is working one out", () => {
  let clock = 1000;
  expect(pacer(() => clock++)("https://api.gbif.org/a")).toBe(0);
});
