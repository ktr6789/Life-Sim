import { expect, it } from "vitest";
import { act, start } from "../src/life";
import { sandboxCopy } from "../src/sandbox";
import { collect, badges } from "../src/achievements";
it("retains first unlocks across a new life and separates sandbox achievements", () => {
  const s = start(42, "Jo");
  const school = act(act(s, "startSchool"), "map");
  const first = collect([], school);
  expect(first).toContainEqual({ id: "chalk", age: 5, sandbox: false });
  expect(collect(first, act(school, "age"))).toEqual(first);
  const fresh = collect(first, start(1, "Eve"));
  expect(fresh).toEqual(first);
  const copy = collect(fresh, sandboxCopy(school));
  expect(copy).toHaveLength(first.length * 2);
  expect(badges(copy, true).find((b) => b.id === "chalk")?.age).toBe(5);
  expect(
    badges(collect([], sandboxCopy(school)), false).find(
      (b) => b.id === "chalk",
    )?.age,
  ).toBeUndefined();
});
it("does not disclose hidden achievements or mistake the quick start for earning them", () => {
  const quick = act(start(42, "Jo", 18), "food");
  const before = badges(collect([], quick), false);
  expect(before.some((b) => b.id === "double")).toBe(false);
  expect(before.find((b) => b.id === "chalk")?.age).toBeUndefined();
  let artist = act(
    act(act(act(quick, "music"), "song:solo"), "song:indie"),
    "song:back",
  );
  for (let n = 0; n < 3; n++) {
    artist = act(artist, "game");
    if (n < 2) artist = act(artist, "age");
    if (artist.choice?.options.host) artist = act(artist, "host");
  }
  const shelf = badges(collect([], artist), false);
  expect(shelf.find((b) => b.id === "double")?.age).toBe(20);
  expect(shelf.find((b) => b.id === "double")?.tier).toBe("Extraordinary");
});
