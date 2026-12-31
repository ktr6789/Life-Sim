import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { readBackup, exportBackup } from "../src/save";
import { mixStories, yearRoll } from "../src/storyMix";
import { goodBirthday } from "../src/good";
import { begin, brood } from "../src/raising/state";
import { scenes } from "../src/good/scenes";
import { goodNotice, kinds, type Kind, type End } from "../src/good/state";
const life = (seed = 7) =>
  Object.assign(act(mixStories(start(seed, "Jo", 18)), "food"), {
    cash: 500000,
    end: 88,
    energy: 95,
    choice: null,
    used: [],
  }) as Life;
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((l, id) => act(l, "good:" + id), s);
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));
it("opens at sixteen, charges for one shift and resumes", async () => {
  const s = life();
  expect(actions({ ...s, age: 15 })["good:home"]).toBeUndefined();
  expect(actions({ ...s, age: 16 })["good:home"]).toBe("Doing good");
  const next = pick(
    s,
    "home",
    "start:kitchen",
    "why:kitchen:love",
    "home",
    "work",
  );
  expect(next.cash).toBe(s.cash - 120);
  expect(await restore(next)).toEqual(next);
  expect(pick(next, "home").choice?.options["good:work"]).toBeUndefined();
});
function join(kind: Kind = "mask", seed = 7, why = "love") {
  return pick(life(seed), "home", "start:" + kind, "why:" + kind + ":" + why);
}
it("starts at school and keeps the cause through graduation", async () => {
  let s = mixStories(start(12, "Jo"));
  const step = () =>
    (s = act(s, Object.keys(s.choice?.options ?? {})[0] ?? "age"));
  for (let i = 0; i < 150 && (s.age < 16 || s.choice); i++) step();
  expect(s.age).toBe(16);
  s = pick(s, "home", "start:mask", "why:mask:love", "home", "work");
  expect(s.good?.worked).toBe(16);
  expect(await restore(s)).toEqual(s);
  for (let i = 0; i < 30 && s.age < 18; i++) step();
  expect(s.age).toBe(18);
  expect(s.good?.worked).toBe(16);
  expect(await restore(s)).toEqual(s);
});
it("puts a night shift ahead of two children and a partner, and a march ahead of wages", async () => {
  const s = Object.assign(life(), { age: 35, dating: true });
  s.people.peer.trust = 80;
  s.memories.push("child:arrival:28", "second:arrival:31");
  begin(s);
  const next = pick(s, "home", "start:march", "why:march:love", "home", "push");
  expect(next.job).toBe("Unemployed");
  expect(next.people.peer.trust).toBe(64);
  expect(brood(next).map((c) => c.kid.trust)).toEqual(
    brood(s).map((c) => c.kid.trust - 8),
  );
  expect(await restore(next)).toEqual(next);
});
it("keeps old lives quiet and rejects damage", async () => {
  const original = life();
  expect(await restore(original)).toEqual(original);
  expect(goodBirthday(original)).toBeNull();
  const s = pick(join(), "home", "work");
  s.age++;
  expect(goodBirthday({ ...s, missing: undefined })).toBeNull();
  expect(goodBirthday({ ...s, seed: 42 })).toBeNull();
  for (const patch of [
    { why: "bad" },
    { reach: 101 },
    { seen: [{ key: "eggs", age: s.age, answer: 0 }] },
    { kind: "constructor" },
    { until: 19 },
    { last: 1 },
    { charged: 1 },
  ]) {
    await expect(
      restore({ ...s, good: { ...s.good!, ...patch } } as Life),
    ).rejects.toThrow(/damaged/);
  }
});
it("resolves a charge through the ordinary court and keeps the ending if the books came out first", async () => {
  let seed = 1;
  while (yearRoll(life(seed), "good:law") >= 0.35) seed++;
  for (const dirt of [0, 80]) {
    const s = join("mask", seed);
    s.good!.dirt = dirt;
    const charged = pick(s, "home", "wrong");
    expect(charged.crime?.case?.kind).toBe("assault");
    const sentenced = act(await restore(charged), "crime:law:plead");
    expect(sentenced.good?.end).toBe(dirt ? "exposed" : "prison");
    expect(await restore(sentenced)).toEqual(sentenced);
  }
});
it("links motives to money, trust, strain and recognition", () => {
  const work = (why: string) => pick(join("kitchen", 7, why), "home", "work");
  expect(work("tax").cash).toBe(500000 - 96);
  expect(work("love").good!.trust).toBeGreaterThan(work("tax").good!.trust);
  expect(work("guilt").good!.strain).toBeGreaterThan(work("love").good!.strain);
  expect(work("applause").good!.dirt).toBeGreaterThan(0);
});
it("can hand over, retire, burn out, take control or lose the cause through neglect", async () => {
  for (const [move, end] of [
    ["hand", "handed"],
    ["statue", "saint"],
    ["boss", "boss"],
    ["push", "burnt"],
    ["rest", "forgotten"],
  ]) {
    let s = join("kitchen");
    for (let i = 0; i < 3; i++) {
      s = pick(s, "home", "work");
      s.age++;
      s.energy = 95;
    }
    const g = s.good!;
    if (move === "statue") {
      g.reach = 80;
      expect(pick(s, "home").choice?.options["good:statue"]).toBeUndefined();
      for (let i = 0; i < 2; i++) {
        s = pick(s, "home", "work");
        s.age++;
        s.energy = 95;
      }
    }
    if (move === "boss") g.dirt = 55;
    if (move === "push") g.strain = 85;
    if (move === "rest") g.reach = 5;
    s = pick(s, "home", move);
    expect(s.good?.end, move).toBe(end);
    expect(actions(s)["good:home"]).toBeUndefined();
    expect(await restore(s)).toEqual(s);
  }
});
it("keeps the unsigned envelopes out of the public record", () => {
  const s = pick(join("secret"), "home", "work");
  s.good!.reach = 95;
  expect(pick(s, "home").choice?.options["good:statue"]).toBeUndefined();
  expect(goodNotice(s)).toContain("unsigned envelope");
});
it("opens a different way to help after two shifts on every route", async () => {
  const labels = new Set<string>();
  for (const kind of kinds) {
    let s = join(kind);
    for (let i = 0; i < 2; i++) {
      s = pick(s, "home", "work");
      s.age++;
      s.energy = 95;
    }
    const menu = pick(s, "home");
    expect(menu.choice?.options["good:special"], kind).toBeTruthy();
    labels.add(menu.choice!.options["good:special"]);
    const next = pick(menu, "special");
    expect(next.good?.last).toBe(s.age);
    expect(await restore(next)).toEqual(next);
  }
  expect(labels.size).toBe(7);
});
it("saves each answer and every twenty-year return", async () => {
  expect(Object.keys(scenes)).toHaveLength(70);
  for (const [key, scene] of Object.entries(scenes)) {
    const kind = kinds.includes(scene.group as Kind)
      ? (scene.group as Kind)
      : "kitchen";
    const s = pick(join(kind), "home", "work");
    const g = s.good!;
    s.age++;
    if (["miss", "appeal", "handed"].includes(key)) {
      g.years = 3;
      g.worked = g.last += 2;
      s.age += 2;
    }
    if (scene.group === "later") {
      g.end = key as End;
      g.until = s.age;
      g.trust = 60;
      g.reach = 85;
      g.dirt = key === "exposed" ? 100 : 60;
      g.strain = key === "burnt" ? 100 : 20;
      expect(goodNotice(s)).toBeTruthy();
      s.age += 19;
      expect(goodBirthday(s)).toBeNull();
      s.age++;
      expect(goodBirthday(s)?.options["good:ev:" + key + ":0"]).toBeTruthy();
    }
    for (const answer of [0, 1]) {
      const id = "good:ev:" + key + ":" + answer;
      const next = act(
        {
          ...s,
          choice: {
            title: "Doing good",
            text: scene.text,
            options: { [id]: scene.answers[answer][0] },
          },
        },
        id,
      );
      expect(next.good?.seen.at(-1), id).toEqual({ key, age: s.age, answer });
      expect(await restore(next), id).toEqual(next);
      expect(goodBirthday(next)).toBeNull();
    }
  }
}, 60000);
