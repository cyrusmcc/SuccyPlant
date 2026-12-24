// DESIGN.md §11: the trail lives in this tab for this visit only; nothing is stored on the server or sent.
import { useSyncExternalStore } from "react";
import { parseTrail, visit, type TrailEntry } from "./trail";

const KEY = "nichepedia:trail";
const listeners = new Set<() => void>();
const none: TrailEntry[] = [];
let cached: { raw: string | null; trail: TrailEntry[] } = { raw: null, trail: none };

function snapshot(): TrailEntry[] {
  const raw = sessionStorage.getItem(KEY);
  if (raw !== cached.raw) cached = { raw, trail: parseTrail(raw) };
  return cached.trail;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function recordVisit(entry: TrailEntry) {
  sessionStorage.setItem(KEY, JSON.stringify(visit(snapshot(), entry)));
  for (const listener of listeners) listener();
}

/** The server and the first client render both see an empty trail, so hydration always matches. */
export function useTrail(): TrailEntry[] {
  return useSyncExternalStore(subscribe, snapshot, () => none);
}
