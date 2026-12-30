import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { sharedMemories } from "../src/contactHistory";
import { storySnapshot } from "../src/story";
const reload = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
// Seed 42 is invited at 33 and has until 38 to reply.
function friendOf(memories: string[] = []) {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 33;
  s.home = "Studio";
  s.people.friend.trust = 60;
  s.memories.push(...memories);
  return s;
}
const age = (s: Life, to: number) => {
  while (s.age < to) s = { ...act({ ...s, choice: null }, "age") };
  return { ...s, choice: null };
};
it("offers a speech built from real shared history and thanks you the next year", async () => {
  const s = friendOf(["friend:release", "playground:sprint"]);
  const open = await reload(act(s, "mail:wedding"));
  expect(act(open, "reply:later")).toEqual(s);
  const options = open.choice!.options;
  expect(options["reply:speech:game"]).toBeTruthy();
  expect(options["reply:speech:tree"]).toBeTruthy();
  expect(options["reply:speech:key"]).toBeUndefined();
  const told = act(open, "reply:speech:game");
  const short = act(open, "reply:speech:short");
  for (const done of [told, short]) {
    expect(done.energy).toBe(s.energy - 20);
    expect(done.cash).toBe(s.cash);
    expect(actions(done)["mail:wedding"]).toBeUndefined();
  }
  expect(told.people.friend.closeness).toBeGreaterThan(
    short.people.friend.closeness,
  );
  expect(act(open, "reply:speech:key")).toBe(open);
  const next = await reload(age(told, 34));
  expect(next.log.filter((e) => e.text.includes("album"))).toHaveLength(1);
  expect(
    age(next, 36).log.filter((e) => e.text.includes("album")),
  ).toHaveLength(1);
  expect(storySnapshot(told).text).toContain("speech");
});
it("lets you send a gift or decline without losing trust, and accepts being broke or tired", () => {
  const s = friendOf();
  const open = act(s, "mail:wedding");
  const gift = act(open, "reply:gift");
  expect(gift.cash).toBe(s.cash - 200);
  expect(gift.energy).toBe(s.energy);
  const no = act(open, "reply:no");
  expect(no.people.friend).toEqual(s.people.friend);
  const drained = act({ ...s, energy: 0, cash: 0 }, "mail:wedding");
  expect(Object.keys(drained.choice!.options)).toEqual([
    "reply:later",
    "reply:no",
  ]);
});
it("only invites trusted friends and records a wedding you never answered", () => {
  const distant = friendOf();
  distant.people.friend.trust = 34;
  expect(actions(distant)["mail:wedding"]).toBeUndefined();
  const s = friendOf();
  expect(actions({ ...s, age: 32 })["mail:wedding"]).toBeUndefined();
  s.people.friend.trust = 100;
  const late = age(s, 38);
  expect(actions(late)["mail:wedding"]).toBeTruthy();
  const missed = age(late, 39);
  expect(actions(missed)["mail:wedding"]).toBeUndefined();
  expect(sharedMemories(missed, "friend").join()).toContain("photos");
  // A save already past the window isn't given a wedding it never saw.
  const older = age({ ...s, age: 45 }, 47);
  expect(sharedMemories(older, "friend").join()).not.toContain("wedding");
});
it("asks guests to be a godparent and follows up ten years later about their work", async () => {
  const s = act(act(friendOf(), "mail:wedding"), "reply:speech:short");
  expect(actions(s)["mail:godparent"]).toBeUndefined();
  const asked = age(s, 35);
  asked.energy = 20;
  const yes = act(await reload(act(asked, "mail:godparent")), "reply:yes");
  expect(yes.energy).toBe(0);
  expect(yes.people.friend.trust).toBeGreaterThan(asked.people.friend.trust);
  const later = age(yes, 45);
  const letters = later.log.filter((e) => e.text.includes("school project"));
  expect(letters).toHaveLength(1);
  expect(letters[0].text).toContain(later.job.toLowerCase());
  const no = act(act(asked, "mail:godparent"), "reply:no");
  expect(no.people.friend).toEqual(asked.people.friend);
  expect(age(no, 45).log.some((e) => e.text.includes("school project"))).toBe(
    false,
  );
  const absent = act(act(friendOf(), "mail:wedding"), "reply:no");
  expect(actions(age(absent, 35))["mail:godparent"]).toBeUndefined();
});
