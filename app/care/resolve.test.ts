import { describe, expect, it } from "vitest";
import { getRealm } from "~/realms/realms";
import { differencesAt, formatValue, resolveCare, scalePosition, validateCareValues, type CareLayer } from "./resolve";

const shrimp = getRealm("shrimp");
if (!shrimp) throw new Error("shrimp realm missing");
const fields = shrimp.careFields;

const group: CareLayer = {
  level: "group",
  name: "soft water caridina",
  values: { ph: { kind: "range", min: 5.8, max: 6.8 }, tds: { kind: "range", min: 100, max: 200 } },
};

describe("resolveCare", () => {
  it("lets a variant inherit everything when it sets nothing", () => {
    const resolved = resolveCare(fields, [group, { level: "variant", name: "crystal red", values: {} }]);
    const ph = resolved.find((r) => r.field.key === "ph");
    expect(ph?.value).toEqual({ kind: "range", min: 5.8, max: 6.8 });
    expect(ph?.setBy?.name).toBe("soft water caridina");
    expect(differencesAt(resolved, "variant")).toHaveLength(0);
  });

  it("records a variant's override and what it replaced", () => {
    const boltPh = { kind: "range", min: 6, max: 7 } as const;
    const resolved = resolveCare(fields, [group, { level: "variant", name: "blue bolt", values: { ph: boltPh } }]);
    const diffs = differencesAt(resolved, "variant");
    expect(diffs.map((d) => d.field.key)).toEqual(["ph"]);
    expect(diffs[0]?.replaced).toEqual({ kind: "range", min: 5.8, max: 6.8 });
  });

  it("does not count a variant repeating the inherited value as a difference", () => {
    const resolved = resolveCare(fields, [
      group,
      { level: "variant", name: "crystal black", values: { ph: { kind: "range", min: 5.8, max: 6.8 } } },
    ]);
    expect(differencesAt(resolved, "variant")).toHaveLength(0);
    expect(resolved.find((r) => r.field.key === "ph")?.setBy?.level).toBe("group");
  });

  it("leaves a field unset when no layer sets it", () => {
    const resolved = resolveCare(fields, [group]);
    expect(resolved.find((r) => r.field.key === "kh")?.value).toBeUndefined();
  });

  it("lets a set value be first introduced at the variant without calling it a difference", () => {
    const resolved = resolveCare(fields, [group, { level: "variant", name: "x", values: { kh: { kind: "range", min: 0, max: 2 } } }]);
    expect(differencesAt(resolved, "variant")).toHaveLength(0);
  });
});

describe("validateCareValues", () => {
  it("accepts values inside the realm's scales", () => {
    expect(validateCareValues(fields, group.values)).toEqual([]);
  });

  it("rejects unknown fields, inverted ranges, off-scale values and wrong kinds", () => {
    const issues = validateCareValues(fields, {
      salinity: { kind: "range", min: 1, max: 2 },
      ph: { kind: "range", min: 7, max: 6 },
      tds: { kind: "range", min: 0, max: 900 },
      gh: { kind: "choice", value: "soft" },
    });
    expect(issues).toEqual([
      "salinity: not a care field in this realm",
      "ph: min is above max",
      "tds: outside the scale 0 to 500",
      "gh: expected a range value",
    ]);
  });
});

describe("formatting", () => {
  const ph = fields.find((f) => f.key === "ph");
  const tds = fields.find((f) => f.key === "tds");
  it("writes ranges in words with units", () => {
    if (!ph || !tds) throw new Error("fields missing");
    expect(formatValue(ph, { kind: "range", min: 5.8, max: 6.8 })).toBe("5.8 to 6.8");
    expect(formatValue(tds, { kind: "range", min: 100, max: 200 })).toBe("100 to 200 ppm");
  });
  it("places readings on the scale and clamps outliers", () => {
    if (ph?.kind !== "range") throw new Error("ph is a range");
    expect(scalePosition(ph, 7)).toBeCloseTo(0.5);
    expect(scalePosition(ph, 12)).toBe(1);
  });
});

describe("sources", () => {
  it("reports the citation of the layer that set each value", () => {
    const cited: CareLayer = { ...group, sources: { ph: "a keeper's survey" } };
    const resolved = resolveCare(fields, [cited, { level: "variant", name: "crystal red", values: {} }]);
    expect(resolved.find((r) => r.field.key === "ph")?.source).toBe("a keeper's survey");
    expect(resolved.find((r) => r.field.key === "tds")?.source).toBeUndefined();
  });
});
