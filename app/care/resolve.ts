// DESIGN.md §4.1: care is written once where it is true and flows down the tree.
import type { CareField } from "~/realms/schema";

export type RangeValue = { kind: "range"; min: number; max: number };
export type ChoiceValue = { kind: "choice"; value: string };
export type CareValue = RangeValue | ChoiceValue;
export type CareValues = Partial<Record<string, CareValue>>;
/** Field key to citation. A value whose key is missing has no source yet. */
export type CareSources = Partial<Record<string, string>>;

export type CareLevel = "group" | "species" | "variant";

export type CareLayer = {
  level: CareLevel;
  name: string;
  values: CareValues;
  sources?: CareSources;
};

export type ResolvedCare = {
  field: CareField;
  value: CareValue | undefined;
  setBy: CareLayer | undefined;
  replaced: CareValue | undefined;
  source: string | undefined;
};

export function sameValue(a: CareValue, b: CareValue): boolean {
  if (a.kind === "range" && b.kind === "range") return a.min === b.min && a.max === b.max;
  if (a.kind === "choice" && b.kind === "choice") return a.value === b.value;
  return false;
}

/** Layers run from the most general (a care group) to the most specific (a variant). */
export function resolveCare(fields: readonly CareField[], layers: readonly CareLayer[]): ResolvedCare[] {
  return fields.map((field) => {
    let value: CareValue | undefined;
    let setBy: CareLayer | undefined;
    let replaced: CareValue | undefined;
    for (const layer of layers) {
      const next = layer.values[field.key];
      if (next === undefined) continue;
      if (value !== undefined && sameValue(value, next)) continue;
      replaced = value;
      value = next;
      setBy = layer;
    }
    return { field, value, setBy, replaced, source: setBy?.sources?.[field.key] };
  });
}

/** The fields where the given level changes what it inherited. */
export function differencesAt(resolved: readonly ResolvedCare[], level: CareLevel): ResolvedCare[] {
  return resolved.filter((r) => r.setBy?.level === level && r.replaced !== undefined);
}

export function validateCareValues(fields: readonly CareField[], values: CareValues): string[] {
  const issues: string[] = [];
  const byKey = new Map(fields.map((f) => [f.key, f]));
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) continue;
    const field = byKey.get(key);
    if (!field) {
      issues.push(`${key}: not a care field in this realm`);
      continue;
    }
    if (field.kind !== value.kind) {
      issues.push(`${key}: expected a ${field.kind} value`);
      continue;
    }
    if (field.kind === "range" && value.kind === "range") {
      const [lo, hi] = field.scale;
      if (value.min > value.max) issues.push(`${key}: min is above max`);
      if (value.min < lo || value.max > hi) issues.push(`${key}: outside the scale ${lo} to ${hi}`);
    }
    if (field.kind === "choice" && value.kind === "choice" && !field.options.some((o) => o.value === value.value)) {
      issues.push(`${key}: ${value.value} is not an option`);
    }
  }
  return issues;
}

export function formatValue(field: CareField, value: CareValue): string {
  if (field.kind === "range" && value.kind === "range") {
    const unit = field.unit ? ` ${field.unit}` : "";
    return value.min === value.max ? `${value.min}${unit}` : `${value.min} to ${value.max}${unit}`;
  }
  if (field.kind === "choice" && value.kind === "choice") {
    return field.options.find((o) => o.value === value.value)?.label ?? value.value;
  }
  return "";
}

/** Where a reading or a range sits on a field's scale, as a fraction from 0 to 1. */
export function scalePosition(field: Extract<CareField, { kind: "range" }>, n: number): number {
  const [lo, hi] = field.scale;
  return Math.min(1, Math.max(0, (n - lo) / (hi - lo)));
}
