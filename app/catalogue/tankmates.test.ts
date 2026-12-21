import { describe, expect, it } from "vitest";
import { tankmateQuestions } from "./tankmates";

describe("tankmateQuestions", () => {
  it("asks one question per pair of realms, from the subject's side", () => {
    const fishWithShrimp = { subject: { realm: "shrimp" as const }, companion: { realm: "fish" as const } };
    expect(tankmateQuestions([fishWithShrimp, fishWithShrimp])).toEqual(["which fish are safe with shrimp?"]);
  });
});
