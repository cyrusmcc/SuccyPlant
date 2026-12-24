import { expect, it, vi } from "vitest";
import { eachPassingOver } from "./each";

vi.spyOn(console, "error").mockImplementation(() => undefined);

const failingOn = (bad: readonly string[], done: string[]) => (name: string) => {
  if (bad.includes(name)) return Promise.reject(new Error("answered 422"));
  done.push(name);
  return Promise.resolve();
};

it("passes over a bad record, does the rest and says which failed", async () => {
  const done: string[] = [];
  expect(await eachPassingOver(["a", "ficus", "b", "hoya", "c"], failingOn(["ficus", "hoya"], done))).toEqual(["ficus", "hoya"]);
  expect(done).toEqual(["a", "b", "c"]);
});

it("stops when several in a row fail, since the source must be down", async () => {
  const done: string[] = [];
  await expect(eachPassingOver(["a", "b", "c", "d", "e"], failingOn(["b", "c", "d"], done))).rejects.toThrow("answered 422");
  expect(done).toEqual(["a"]);
});
