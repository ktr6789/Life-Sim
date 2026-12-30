import { expect, test } from "vitest";
import { birthStories } from "../src/birthright/state";
import { actions, start, act, type Life } from "../src/life";
import { mixStories, roll } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const kinds = ["old", "royal", "hard", "famous"] as const;
test.each(kinds)("keeps %s through school and restore", async (kind) => {
  const s = mixStories(start(42, "Jo"), undefined, kind);
  expect(s.birthright?.kind).toBe(kind);
  const grown = act(s, "skipSchool");
  expect((await restore(grown)).birthright).toEqual(s.birthright);
});
type Kind = (typeof kinds)[number];
function adult(kind: Kind, age = 21) {
  const s = act(
    act(mixStories(start(42, "Jo"), undefined, kind), "skipSchool"),
    "food",
  );
  return Object.assign(s, { age, cash: 10000 });
}
function choose(s: Life, key: string) {
  const menu = act(s, "birth:family");
  expect(Object.keys(menu.choice!.options)).toContain("birth:" + key);
  return act(menu, "birth:" + key);
}
test("rare starts need a mix and leave ordinary births alone", () => {
  expect(mixStories(start(42, "Jo")).birthright).toBeUndefined();
  let count = 0;
  for (let seed = 0; seed < 1500; seed++) {
    const s = start(seed, "Jo");
    expect(s.birthright).toBeUndefined();
    if (mixStories(s).birthright) count++;
  }
  expect(count).toBeGreaterThan(15);
  expect(count).toBeLessThan(85);
});
test("cut off, contest, spend or conceal", async () => {
  const s = adult("old");
  s.people.mum.trust = 20;
  const cut = act(choose(s, "tell"), "age");
  expect(cut.birthright?.status).toBe("cut");
  cut.age = cut.people.mum.lostAt;
  cut.choice = null;
  const result = choose(cut, "contest");
  expect(result.cash).toBe(cut.cash - 3500);
  expect((await restore(result)).birthright?.settled).toBe(true);
  expect(choose(adult("old", 18), "spend").birthright?.balance).toBe(0);
  expect(choose(adult("old"), "bury").crime?.heat).toBeGreaterThan(0);
});
test("royal match, succession, abdication and child continuation", async () => {
  const s = adult("royal");
  s.birthright!.standing = 80;
  expect(choose(s, "refuse").dating).toBe(false);
  const partner = await restore(choose(s, "match"));
  expect(partner.dating).toBe(true);
  const heir = adult("royal", 60);
  heir.birthright!.standing = 80;
  heir.age = heir.people.mum.lostAt;
  const crown = choose(heir, "crown");
  expect(
    choose({ ...crown, used: [], age: crown.age + 1 }, "abdicate").birthright
      ?.status,
  ).toBe("left");
  crown.age = crown.end;
  crown.memories.push("child:arrival:" + (crown.end - 30), "will:child");
  const next = await restore(act(crown, "continueChild"));
  expect(next.birthright?.status).toBe("crown");
  expect(next.cash).toBe(2400 + next.lineage!.inheritance);
});
test("loyalty costs cash and leaving costs trust", () => {
  const s = adult("hard");
  const loyal = act(choose(s, "pledge"), "age"),
    independent = act(choose(s, "separate"), "age");
  expect(loyal.cash).toBe(independent.cash - 600);
  expect(choose(adult("hard", 18), "leave").people.mum.trust).toBeLessThan(60);
});
test("selling an exclusive costs trust and cannot be repeated", () => {
  const s = adult("famous"),
    sold = choose(s, "exclusive");
  expect(sold.cash).toBe(s.cash + 6000);
  expect(sold.people.mum.trust).toBeLessThan(
    choose(s, "protect").people.mum.trust,
  );
  expect(actions(sold)["birth:family"]).toBeUndefined();
  const forged = {
    ...sold,
    used: [],
    choice: { title: "", text: "", options: { "birth:exclusive": "Again" } },
  };
  expect(act(forged, "birth:exclusive")).toBe(forged);
});
test("rejects damaged family data", async () => {
  for (const bad of [
    { status: "crown" },
    { balance: 999999 },
    { balance: -1 },
    { settled: true },
    { visits: 2.5 },
    { kind: "constructor" },
    { standing: 101 },
    { child: 1 },
    { extra: 1 },
    { decision: "always" },
  ]) {
    const s = adult("hard");
    Object.assign(s.birthright!, bad);
    await expect(restore(s)).rejects.toThrow();
  }
});
test.each(kinds)(
  "random %s life can reload after every action",
  async (kind) => {
    let s = mixStories(start(513, "Jo"), undefined, kind);
    for (let i = 0; i < 350 && s.age < s.end; i++) {
      const options = Object.keys(s.choice?.options ?? {});
      const random = roll(s.seed, "action" + i);
      const id = options.length
        ? options[Math.floor(random * options.length)]
        : actions(s)["birth:family"] && random < 0.55
          ? "birth:family"
          : "age";
      s = await restore(act(s, id));
    }
    expect(s.age).toBe(s.end);
    expect(s.birthright).toMatchObject({
      child: true,
      teen: true,
      settled: true,
    });
    expect(birthStories(s).length).toBe(1);
  },
);
test("a sibling named in the will takes over the house, and parent savings pay once", async () => {
  const s = adult("old", 60);
  s.sibling = {
    name: "Pat",
    kind: "older",
    bond: 80,
    rift: false,
    creative: false,
  };
  s.age = s.people.mum.lostAt;
  s.birthright!.standing = 95;
  const house = choose(s, "keep");
  expect(house.cash).toBe(s.cash);
  const paid = act(act(house, "mum:arrange"), "family:mum:keep");
  expect(paid.cash).toBe(house.cash + 3000);
  expect(act(paid, "mum:arrange")).toBe(paid);
  paid.age = paid.end;
  paid.memories.push("child:arrival:" + (paid.end - 30), "will:sibling");
  const next = await restore(act(paid, "continueChild"));
  expect(next.birthright).toBeUndefined();
  expect(next.log.at(-1)?.text).toContain("Pat took over");
  expect(next.lineage?.inheritance).toBe(0);
});
test.each([
  ["old", "bury", "fight"],
  ["royal", "refuse", "speak"],
  ["hard", "pledge", "repair"],
  ["famous", "exclusive", "correct"],
] as const)("%s faces a second decision", async (kind, first, later) => {
  const s = choose(adult(kind), first);
  s.age = 32;
  s.used = [];
  const next = await restore(choose(s, later));
  expect(next.birthright?.reckoning).toBe(true);
  expect(actions(next)["birth:family"]).toBeUndefined();
});
