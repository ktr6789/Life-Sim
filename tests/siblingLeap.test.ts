import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { siblingInfo } from "../src/relationships/siblings";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const last = (s: Life) => s.log.map((e) => e.text).join("\n");

// (seed >>> 2) % 6 decides the plan. 0 always works, 3 needs help, 5 always fails.
const always = 0;
const helped = 12;
const never = 20;
function adult(seed: number, change: Partial<Life> = {}): Life {
  const s = act(start(seed, "Jo", 18, "both", "older"), "food");
  s.age = 38;
  s.cash = 60000;
  s.memories = s.memories.filter((key) => !key.startsWith("leap:"));
  return { ...s, ...change };
}
const answer = (s: Life, id: string, reply: string) =>
  act(act(s, id), "reply:" + reply);
const years = (s: Life, n: number) => {
  for (let i = 0; i < n; i++) s = act({ ...s, choice: null }, "age");
  return s;
};

it("a close adult sibling writes once, and a rift or a distant bond keeps them quiet", async () => {
  const s = adult(always);
  expect(actions(s)["mail:leap"]).toContain(s.sibling!.name);
  const letter = await resume(act(s, "mail:leap"));
  expect(letter.choice?.text).toContain("2 in 3");
  expect(act(letter, "reply:later").memories).toEqual(s.memories);
  const replied = act(letter, "reply:no");
  expect(actions(replied)["mail:leap"]).toBeUndefined();
  for (const change of [
    { sibling: { ...s.sibling!, rift: true } },
    { sibling: { ...s.sibling!, bond: 39 } },
    { sibling: undefined },
    { age: 33 },
    { age: 44 },
  ])
    expect(actions({ ...s, ...change })["mail:leap"]).toBeUndefined();
  const stretched = act({ ...s, cash: 100, energy: 30 }, "mail:leap");
  expect(Object.keys(stretched.choice!.options)).toEqual([
    "reply:doubt",
    "reply:no",
    "reply:later",
  ]);
});

it.each(["loan", "hands", "doubt"])(
  "%s turns an even chance into two in three",
  (reply) => {
    const worked = (seed: number, kind: string) =>
      years(answer(adult(seed), "mail:leap", kind), 2).memories.some((key) =>
        key.startsWith("leap:good:"),
      );
    const seeds = [0, 4, 8, 12, 16, 20];
    expect(seeds.filter((seed) => worked(seed, "no"))).toHaveLength(3);
    expect(seeds.filter((seed) => worked(seed, reply))).toHaveLength(4);
    expect(worked(helped, "no")).toBe(false);
    expect(worked(helped, reply)).toBe(true);
  },
);

it("a loan that works comes back once and changes what your sibling does", async () => {
  const s = adult(always);
  const lent = answer(s, "mail:leap", "loan");
  expect(lent.cash).toBe(s.cash - 3000);
  const wait = years(lent, 1);
  const plain = years({ ...lent, memories: s.memories }, 2);
  const done = await resume(years(wait, 1));
  expect(done.cash).toBe(plain.cash + 3000);
  expect(last(done)).toContain("paid back your $3,000 in full");
  expect(siblingInfo(done)!.detail).toContain("runs a puppet theatre");
  expect(storySnapshot(done).text).toContain("puppet theatre sold out");
  expect(actions(done)["mail:leapDebt"]).toBeUndefined();
  expect(years(done, 3).memories.filter((k) => /^leap:/.test(k))).toHaveLength(
    2,
  );
});

it("a failed loan can be forgiven or repaid over exactly three years", async () => {
  const failed = await resume(
    years(answer(adult(never), "mail:leap", "loan"), 2),
  );
  expect(actions(failed)["mail:leapDebt"]).toBeTruthy();
  const letter = act(failed, "mail:leapDebt");
  const forgiven = act(letter, "reply:forgive");
  const repaid = act(letter, "reply:repay");
  expect(forgiven.sibling!.bond).toBe(failed.sibling!.bond + 12);
  expect(repaid.sibling!.bond).toBe(failed.sibling!.bond - 6);
  expect(repaid.cash).toBe(failed.cash);
  const gap = (n: number) => years(repaid, n).cash - years(forgiven, n).cash;
  expect([1, 2, 3, 4].map(gap)).toEqual([1000, 2000, 3000, 3000]);
  expect(storySnapshot(forgiven).text).toContain("You let the debt go");
  expect(actions(repaid)["mail:leapDebt"]).toBeUndefined();
});

it("helping brings you closest, and a hard question stings before it helps", () => {
  const s = adult(always);
  const hands = answer(s, "mail:leap", "hands");
  expect(hands.energy).toBe(s.energy - 40);
  expect(hands.sibling!.bond).toBe(s.sibling!.bond + 12);
  const doubt = answer(s, "mail:leap", "doubt");
  expect(doubt.sibling!.bond).toBe(s.sibling!.bond - 8);
  expect(years(doubt, 2).sibling!.bond).toBe(s.sibling!.bond + 2);
});
