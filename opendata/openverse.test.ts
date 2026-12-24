import { expect, it } from "vitest";
import { SourceSpent } from "./fetch";
import { openverseUntilSpent } from "./openverse";

const answer = {
  results: [
    { title: "Lithops lesliei", url: "https://photos.example/1.jpg", foreign_landing_url: "https://photos.example/1", creator: "a keeper", license: "by", license_version: "2.0", source: "flickr", tags: [] },
  ],
};

it("finds photos until openverse runs out, then stops asking", async () => {
  const openverse = openverseUntilSpent();
  let asked = 0;
  const get = () => {
    asked += 1;
    return asked === 1 ? Promise.resolve(answer) : Promise.reject(new SourceSpent("answered 429"));
  };
  expect(await openverse(get, "lithops lesliei")).toHaveLength(1);
  expect(await openverse(get, "lithops lesliei")).toEqual([]);
  expect(await openverse(get, "lithops lesliei")).toEqual([]);
  expect(asked).toBe(2);
});

it("still fails loudly on anything else", async () => {
  await expect(openverseUntilSpent()(() => Promise.reject(new Error("answered 500")), "lithops")).rejects.toThrow("answered 500");
});
