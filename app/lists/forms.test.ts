import { describe, expect, it } from "vitest";
import { favouriteForm, listsForm } from "./forms";

describe("favourite and list forms", () => {
  it("accepts a page path and refuses anything else", () => {
    expect(favouriteForm.safeParse({ intent: "add", path: "/reptiles/python-regius/genes/piebald" }).success).toBe(true);
    expect(favouriteForm.safeParse({ intent: "add", path: "https://elsewhere.example/x" }).success).toBe(false);
    expect(favouriteForm.safeParse({ intent: "add", path: "/plants/<script>" }).success).toBe(false);
  });

  it("keeps notes to one line's worth and lists named", () => {
    expect(listsForm.safeParse({ intent: "note", path: "/plants/ficus", note: "x".repeat(121) }).success).toBe(false);
    expect(listsForm.safeParse({ intent: "create", name: "   " }).success).toBe(false);
    expect(listsForm.safeParse({ intent: "create", name: "wishlist" })).toMatchObject({ success: true, data: { name: "wishlist" } });
  });

  it("only acts on a list by its full id", () => {
    expect(listsForm.safeParse({ intent: "share", id: "1" }).success).toBe(false);
    expect(listsForm.safeParse({ intent: "share", id: crypto.randomUUID() }).success).toBe(true);
  });
});
