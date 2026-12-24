// DESIGN.md §11: the trail, the last pages a reader came through on this visit.
export type TrailEntry = { path: string; title: string };

export const TRAIL_LENGTH = 8;

/** The trail after visiting a page: a page seen before moves to the end rather than repeating. */
export function visit(trail: readonly TrailEntry[], entry: TrailEntry): TrailEntry[] {
  return [...trail.filter((e) => e.path !== entry.path), entry].slice(-TRAIL_LENGTH);
}

/** Reads a stored trail, keeping only well-formed entries so a stale or hand-edited value can't break a page. */
export function parseTrail(raw: string | null): TrailEntry[] {
  if (raw === null) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value
      .filter((e): e is TrailEntry => typeof e === "object" && e !== null && typeof (e as TrailEntry).path === "string" && typeof (e as TrailEntry).title === "string")
      .slice(-TRAIL_LENGTH);
  } catch {
    return [];
  }
}

/** The first page not yet on the trail, else the first page at all. */
export function pickUnseen<T extends { path: string }>(candidates: readonly T[], trail: readonly TrailEntry[]): T | undefined {
  const seen = new Set(trail.map((e) => e.path));
  return candidates.find((c) => !seen.has(c.path)) ?? candidates[0];
}
