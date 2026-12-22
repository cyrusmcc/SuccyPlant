import { describe, expect, it } from "vitest";
import { parseTrail, pickUnseen, TRAIL_LENGTH, visit } from "./trail";

const page = (n: number) => ({ path: `/plants/p${n}`, title: `p${n}` });

describe("the trail", () => {
  it("adds each page to the end", () => {
    expect(visit([page(1)], page(2))).toEqual([page(1), page(2)]);
  });

  it("moves a page seen again to the end instead of repeating it", () => {
    expect(visit([page(1), page(2), page(3)], page(1))).toEqual([page(2), page(3), page(1)]);
  });

  it("keeps only the latest pages", () => {
    let trail = [page(0)];
    for (let n = 1; n <= TRAIL_LENGTH + 2; n++) trail = visit(trail, page(n));
    expect(trail).toHaveLength(TRAIL_LENGTH);
    expect(trail.at(-1)).toEqual(page(TRAIL_LENGTH + 2));
    expect(trail[0]).toEqual(page(3));
  });

  it("reads nothing from a missing or broken value", () => {
    expect(parseTrail(null)).toEqual([]);
    expect(parseTrail("{not json")).toEqual([]);
    expect(parseTrail('{"path":"/x"}')).toEqual([]);
    expect(parseTrail(JSON.stringify([page(1), { path: 3 }, "x"]))).toEqual([page(1)]);
  });
});

describe("keep going", () => {
  it("offers the first page the reader hasn't seen", () => {
    expect(pickUnseen([page(1), page(2), page(3)], [page(1), page(2)])).toEqual(page(3));
  });

  it("falls back to the first page when every one is on the trail", () => {
    expect(pickUnseen([page(1)], [page(1)])).toEqual(page(1));
    expect(pickUnseen<{ path: string }>([], [])).toBeUndefined();
  });
});
