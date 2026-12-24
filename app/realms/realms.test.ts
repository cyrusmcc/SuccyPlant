import { describe, expect, it } from "vitest";
import { realms } from "./realms";
import { realmSchema } from "./schema";

describe("realm configs", () => {
  it("launches the four agreed realms, each with its own brand", () => {
    expect(realms.map((r) => r.slug)).toEqual(["shrimp", "fish", "plants", "reptiles"]);
    expect(realms.map((r) => r.brand)).toEqual(["succyshrimp", "succyfish", "succyplant", "succyreptile"]);
  });

  it("rejects a range field whose ticks fall off its scale", () => {
    const result = realmSchema.safeParse({
      slug: "shrimp",
      name: "shrimp",
      brand: "succyshrimp",
      tagline: "",
      variantKinds: ["line"],
      careFields: [{ kind: "range", key: "ph", label: "ph", scale: [5, 9], ticks: [4, 9] }],
    });
    expect(result.success).toBe(false);
  });
});
