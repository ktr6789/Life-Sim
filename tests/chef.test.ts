import { it, expect } from "vitest";
import { start, act, actions, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
const life = (seed = 7, age = 18): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  age,
  end: 99,
  energy: 85,
  cash: 12000,
  choice: null,
});
function pick(s: Life, ...keys: string[]) {
  for (const key of keys) {
    const next = act(s, "chef:" + key);
    expect(next !== s, key + " " + s.choice?.title).toBe(true);
    s = next;
  }
  return s;
}
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("learns on pots and can back out without spending", async () => {
  const s = pick(
    life(),
    "home",
    "join:pots",
    "home",
    "style",
    "back",
    "style",
    "style:0",
    "home",
    "dish",
    "dish:1",
  );
  expect(s.energy).toBe(65);
  expect(s.chef?.dish).toBe(1);
  expect(await restore(s)).toEqual(s);
});
import { chefBirthday, chefAction } from "../src/chef";
import {
  validChef,
  canChef,
  chefYear,
  ends,
  appoint,
  rooms,
  type End,
} from "../src/chef/state";
import { scenes, echoes } from "../src/chef/scenes";
import { begin as prison } from "../src/crime/state";
import { begin as late } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";
import { storyDetails } from "../src/story";

function head() {
  const s = pick(
    life(),
    "home",
    "join:pots",
    "home",
    "style",
    "style:3",
    "home",
    "dish",
    "dish:2",
  );
  s.age = 30;
  Object.assign(s.chef!, { rank: 3, skill: 75, pupil: 90, regulars: 90 });
  appoint(s);
  return s;
}
function open(i: number) {
  return pick(head(), "home", "open", "room:" + i);
}
it("takes all routes, spends the prison routine and stays ashore", async () => {
  for (const k of ["lie", "army", "school", "stall", "pots"]) {
    const s = pick({ ...life(), cash: 500 }, "home", "join:" + k);
    expect(s.chef?.active).toBe(true);
    if (k === "school") expect(s.cash).toBe(-7500);
    expect(await restore(s)).toEqual(s);
  }
  const s = life();
  prison(s).inside = { from: 18, until: 22, kind: "fraud", conduct: 40 };
  const a = pick(s, "home", "join:prison");
  expect(a.chef?.skill).toBe(15);
  expect(actions(a)["chef:home"]).toBeUndefined();
  expect(await restore(a)).toEqual(a);
  for (const patch of [
    { sea: { away: 18 } },
    { orbit: { trips: [{ age: 18, kind: "orbit" }] } },
    { abroad: [{}] },
    { age: 17 },
    { age: 65 },
  ])
    expect(canChef({ ...life(), ...patch } as Life)).toBe(false);
});
it("returns from every menu and resolves every shift after taking energy", async () => {
  const a = pick(
    life(),
    "home",
    "join:army",
    "home",
    "style",
    "style:0",
    "home",
    "dish",
    "back",
    "close",
  );
  expect(a.choice).toBeNull();
  const b = pick({ ...head(), energy: 10 }, "home", "open", "back", "shift");
  expect(b.energy).toBe(0);
  expect(await restore(b)).toEqual(b);
  for (const id of Object.keys(b.choice!.options)) {
    const c = act(b, id);
    expect(c.choice).toBeNull();
    expect(validChef(c)).toBe(true);
    expect(pick(c, "home").choice!.options["chef:shift"]).toBeUndefined();
  }
});
it("promotes on birthdays and keeps the chosen dish across jobs", () => {
  let s = pick(life(42), "home", "join:pots");
  const jobs = new Set([s.job]);
  for (let i = 0; i < 10; i++) {
    s = pick(s, "home", "shift", "do:train");
    s = act(s, "age");
    jobs.add(s.job);
    while (s.choice) s = act(s, Object.keys(s.choice.options)[0]);
    expect(validChef(s)).toBe(true);
  }
  expect([...jobs]).toEqual([
    "Pot washer",
    "Station cook",
    "Sous-chef",
    "Head chef",
  ]);
  const a = pick(head(), "home", "leave");
  expect(pick(a, "home", "join:pots").chef?.dish).toBe(2);
});
it("offers every scene, restores it, plays both answers and follows each history", async () => {
  const found = new Set<string>();
  async function play(s: Life) {
    const choice = chefBirthday(s);
    if (!choice) return;
    const key = Object.keys(choice.options)[0].slice(11, -2);
    if (found.has(key) && !key.startsWith("again:")) return;
    found.add(key);
    expect(choice.text).not.toMatch(/DISH|  /);
    const pending = { ...s, choice };
    expect(await restore(pending), key).toEqual(pending);
    for (const id of Object.keys(choice.options)) {
      const after = act(pending, id);
      expect(after.chef?.seen.at(-1)?.key, key).toBe(key);
      expect(after.choice).toBeNull();
      expect(validChef(after), key).toBe(true);
      expect(await restore(after), key).toEqual(after);
      if (echoes[key]) {
        after.age += echoes[key][0];
        if (after.age >= 65) chefYear(after);
        await play(after);
      }
    }
  }
  const bases = rooms.map((_, i) => pick(open(i), "home", "insure"));
  bases.push(open(1));
  bases.push(pick(head(), "home", "leave"), pick(life(), "home", "join:lie"));
  for (const [i, s] of bases.entries()) {
    s.age = 32;
    s.dating = true;
    s.chef!.crew = 25;
    if (i < 4) s.chef!.star = true;
    if (i === 0) s.memories.push("vows:hall");
    for (let seed = 1; seed <= 3500; seed++) await play({ ...s, seed });
  }
  expect(found).toEqual(
    new Set([
      ...Object.keys(scenes),
      ...Object.keys(echoes).map((k) => "again:" + k),
    ]),
  );
});
it("records each ending in both accounts", async () => {
  const found = new Set<End>();
  async function check(s: Life) {
    for (const e of s.chef!.exits) {
      if (found.has(e)) continue;
      found.add(e);
      expect(await restore(s)).toEqual(s);
      expect(storyDetails(s).work.join(" ")).toContain(ends[e]);
      late(s);
      expect(obituary(s).toLowerCase()).toContain(ends[e].toLowerCase());
    }
  }
  for (const key of ["leave", "regulars", "pupil"])
    await check(pick(open(0), "home", key));
  const top = head();
  top.chef!.star = true;
  await check(pick(top, "home", "leave"));
  await check(pick(top, "home", "shift", "do:cut"));
  for (const changes of [{ heat: 100 }, { crew: 0 }]) {
    const s = head();
    Object.assign(s.chef!, changes);
    chefYear(s);
    await check(s);
  }
  const broke = open(0);
  broke.cash = 0;
  chefYear(broke);
  await check(broke);
  for (const base of [pick(life(), "home", "join:lie"), open(2), open(3)]) {
    for (let seed = 1; seed < 200; seed++) {
      const s = structuredClone(base);
      s.age++;
      s.seed = seed;
      s.cash = 100000;
      chefYear(s);
      if (!s.chef!.active) {
        await check(s);
        break;
      }
    }
  }
  const insured = pick(open(1), "home", "insure");
  for (let seed = 1; seed < 4000; seed++) {
    const s = { ...insured, seed, age: 31 };
    const choice = chefBirthday(s);
    if (choice?.options["chef:event:fire:1"]) {
      await check(act({ ...s, choice }, "chef:event:fire:1"));
      break;
    }
  }
  expect(found).toEqual(new Set(Object.keys(ends)));
});
it("rejects malformed saves and suppresses scripted lives", () => {
  const s = head();
  for (const patch of [
    { crew: 101 },
    { room: 4 },
    { style: undefined },
    { extra: 1 },
    { exits: ["constructor"] },
    { seen: [{ key: "again:pan", age: 24, answer: 0 }] },
  ])
    expect(validChef({ ...s, chef: { ...s.chef!, ...patch } } as Life)).toBe(
      false,
    );
  for (let age = 30; age < 65; age++) {
    expect(chefBirthday({ ...s, age, seed: 42 })).toBeNull();
    expect(chefBirthday({ ...s, age, missing: undefined })).toBeNull();
  }
});
it("measures kitchen decisions on working and retired birthdays", () => {
  let working = 0,
    retired = 0;
  for (let seed = 100; seed < 400; seed++) {
    const s = pick(life(seed), "home", "join:pots");
    for (s.age = 19; s.age <= 94; s.age++) {
      chefYear(s);
      const c = chefBirthday(s);
      if (!c) continue;
      if (s.age < 65) working++;
      else retired++;
      chefAction(s, Object.keys(c.options)[0]);
    }
  }
  const work = working / 13800,
    after = retired / 9000;
  console.log({ work, after });
  expect(work).toBeGreaterThanOrEqual(0.2);
  expect(work).toBeLessThan(0.27);
  expect(after).toBeLessThan(0.08);
});
