import { expect, test } from "vitest";
import { act, actions, start } from "../src/life";
import { mixStories } from "../src/storyMix";
import { begin } from "../src/crime/state";
import { discoveries, rebate, traitStory, validTraits } from "../src/traits";
import { exportBackup, readBackup } from "../src/save";
import type { Life } from "../src/life";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));

const fresh = (seed = 71) => act(mixStories(start(seed, "Sam", 18)), "food");

test("only newly mixed lives develop details", () => {
  expect(fresh(42).traits).toBeUndefined();
  const old = fresh();
  delete old.traits;
  expect(act(old, "run").traits).toBeUndefined();
  const s = fresh();
  expect(s.traits).toBeDefined();
  expect(s.traits).toEqual(fresh().traits);
  expect(s.traits).not.toEqual(fresh(72).traits);
  expect(act(s, "run").traits!.values.endurance).toBeGreaterThan(
    s.traits!.values.endurance,
  );
});

test("practice slows, caps and lasts through the next birthday", () => {
  const s = fresh();
  const v = s.traits!.values;
  v.endurance = 99;
  v.software = v.swimming = 70;
  v.sadness = 80;
  const run = act(s, "run");
  expect(run.traits!.values.endurance).toBe(100);
  expect(run.traits!.values.coordination - v.coordination).toBeGreaterThan(1);
  const age = act(run, "age");
  expect(age.age).toBe(19);
  expect(age.traits!.values).toMatchObject({
    endurance: 100,
    software: 69,
    swimming: 67,
  });
  expect(age.traits!.values.sadness).toBeLessThan(80);
  expect(act(s, "health").traits).toEqual(s.traits);
  const member = act(act(s, "health"), "well:pool");
  expect(act(member, "age").traits!.values.swimming).toBeGreaterThan(70);
});

test("a hidden talent comes out once and stays in your story", async () => {
  for (let seed = 1; seed < 100; seed++) {
    const s = fresh(seed);
    const after = act(s, "game");
    if (!discoveries(after.traits!).length) continue;
    expect(discoveries(s.traits!)).toEqual([]);
    expect(traitStory(after).join(" ")).toContain("knack");
    expect((await resume(after)).traits).toEqual(after.traits);
    return;
  }
  throw Error("No software or creativity talent");
});

test("the advertised rebate is based on skill before practising", () => {
  for (const id of ["practice", "visit"]) {
    const s = fresh();
    const key = id === "practice" ? "memory" : "listening";
    expect(actions(s)[id]).toBeTruthy();
    s.traits!.values[key] = 39;
    expect(rebate(s, id)).toBeUndefined();
    expect(act(s, id).energy).toBe(s.energy - 20);
    s.traits!.values[key] = 40;
    expect(rebate(s, id)?.text).toContain("4 energy back");
    expect(act(s, id).energy).toBe(s.energy - 16);
  }
});

test("debt, a death and a sentence have different effects", () => {
  const s = fresh();
  s.age = 30;
  s.home = "Studio";
  s.skill = 50;
  const loan = ["university", "uni:law", "uni:borrow"].reduce(act, s);
  expect(loan.traits!.values.stress).toBeGreaterThan(s.traits!.values.stress);
  expect(loan.traits!.values.law).toBeGreaterThan(s.traits!.values.law);
  s.people.dad.lostAt = 31;
  expect(act(s, "age").traits!.values.sadness).toBeGreaterThan(40);
  begin(s).case = { kind: "robbery", evidence: 95 };
  s.choice = {
    title: "Court",
    text: "",
    options: { "crime:law:plead": "Plead" },
  };
  const prison = act(s, "crime:law:plead");
  expect(prison.crime?.inside).toBeDefined();
  expect(prison.traits!.values.stress).toBeGreaterThan(40);
});

test("a wedding lifts happiness, solitude and overtime take a toll", () => {
  const s = fresh();
  s.age = 26;
  s.dating = true;
  s.memories.push("vows:engaged");
  const vows = act(act(s, "wedding"), "vows:quiet");
  expect(vows.traits!.values.happiness).toBeGreaterThan(
    s.traits!.values.happiness,
  );
  const alone = fresh();
  alone.people.friend.closeness = 10;
  const tired = act(act(alone, "hours"), "hours:50");
  const year = act(tired, "age");
  expect(year.traits!.values.loneliness).toBeGreaterThan(15);
  expect(year.traits!.values.stress).toBeGreaterThan(20);
});

test("random play survives backups, malformed details do not", async () => {
  for (const seed of [11, 71, 93, 42]) {
    let s = fresh(seed);
    let draw = seed;
    for (let i = 0; i < 45; i++) {
      draw = (Math.imul(draw, 1664525) + 1013904223) >>> 0;
      const ids = s.choice
        ? Object.keys(s.choice.options)
        : [...Object.keys(actions(s)), "age"];
      s = act(s, !s.choice && i % 4 === 0 ? "age" : ids[draw % ids.length]);
      expect(validTraits(s)).toBe(true);
      if (i % 5 === 4) expect((await resume(s)).traits).toEqual(s.traits);
    }
  }
  const s = fresh();
  s.traits!.values.focus = 101;
  await expect(resume(s)).rejects.toThrow();
  delete s.traits;
  expect((await resume(s)).traits).toBeUndefined();
});
