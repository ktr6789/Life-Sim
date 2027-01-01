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
    const next = act(s, "odd:" + key);
    expect(next !== s, key + " " + s.choice?.title).toBe(true);
    s = next;
  }
  return s;
}
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("takes a late apprentice and charges before offering the shift", async () => {
  const s = life(7, 60);
  expect(actions(s)["odd:home"]).toBe("Odd trades");
  const a = pick({ ...s, energy: 25 }, "home", "join:auction", "home", "shift");
  expect(a.energy).toBe(0);
  expect(a.cash).toBe(11400);
  expect(await restore(a)).toEqual(a);
});
import { oddAction, oddBirthday } from "../src/odd";
import {
  trades,
  oddYear,
  validOdd,
  ends,
  oddStories,
  oddNotice,
  failures,
  type Trade,
  type End,
} from "../src/odd/state";
import { scenes, echoes, memories } from "../src/odd/scenes";
const jobs = Object.keys(trades) as Trade[];
const hire = (t: Trade) => pick(life(), "home", "join:" + t);
it("offers every scene, resumes the choice and plays both answers", async () => {
  const found = new Set<string>();
  async function play(s: Life) {
    const choice = oddBirthday(s);
    if (!choice) return;
    const key = Object.keys(choice.options)[0].slice(10, -2);
    if (found.has(key)) return;
    found.add(key);
    const pending = { ...s, choice };
    expect(await restore(pending), key).toEqual(pending);
    for (const id of Object.keys(choice.options)) {
      const after = act(pending, id);
      expect(after.odd?.seen.at(-1)?.key, key).toBe(key);
      expect(after.choice).toBeNull();
      expect(validOdd(after)).toBe(true);
      if (echoes[key])
        await play({ ...after, age: after.age + echoes[key][0] });
    }
  }
  for (const t of jobs) {
    const a = hire(t),
      b = pick(a, "home", "leave");
    for (let seed = 1; seed < 800; seed++) {
      await play({ ...a, age: 20, seed });
      await play({ ...b, age: 20, seed });
    }
  }
  expect(found).toEqual(
    new Set([
      ...Object.keys(scenes),
      ...Object.keys(echoes).map((k) => "again:" + k),
      ...Object.keys(memories),
    ]),
  );
}, 30000);
it("records every exit in the story and notice and keeps other jobs open", async () => {
  const found = new Set<End>();
  async function check(s: Life) {
    const e = s.odd!.exits.at(-1)!;
    found.add(e);
    expect(oddStories(s).join(" ")).toContain(ends[e]);
    expect(oddNotice(s)?.toLowerCase()).toContain(ends[e].toLowerCase());
    expect(await restore(s)).toEqual(s);
  }
  for (const t of jobs) {
    const a = hire(t);
    await check(pick(a, "home", "leave"));
    const b = { ...a, age: 21, odd: { ...a.odd!, years: 3, risk: 99 } };
    if (t === "firm") await check(pick(b, "home", "sell"));
    if (t === "light") {
      const old = structuredClone({
        ...a,
        age: 30,
        odd: { ...a.odd!, years: 11 },
      });
      oddYear(old);
      await check(old);
    }
    let failed = false;
    for (let seed = 1; seed < 40 && !failed; seed++) {
      const c = pick({ ...b, seed }, "home", "shift", "do:1");
      if (c.odd!.trade) continue;
      expect(c.odd!.exits).toEqual([failures[t]]);
      expect(c.pay).toBe(0);
      await check(c);
      const menu = pick(c, "home");
      expect(menu.choice!.options["odd:join:" + t]).toBeUndefined();
      const next = pick(menu, "join:" + (t === "firm" ? "auction" : "firm"));
      expect(next.odd!.skill).toBe(4);
      expect(await restore(next)).toEqual(next);
      failed = true;
    }
    expect(failed).toBe(true);
  }
  expect(found).toEqual(new Set(Object.keys(ends)));
});
it("rejects bad saves and keeps fixed lives quiet", () => {
  const s = hire("cards");
  for (const patch of [
    { risk: 101 },
    { extra: 1 },
    { seen: [null] },
    { trade: "constructor" },
    { exits: ["timer"] },
    { seen: [{ key: "again:cards_north", age: 18, answer: 0 }] },
  ])
    expect(
      validOdd({ ...s, odd: { ...s.odd!, ...patch } as Life["odd"] }),
    ).toBe(false);
  for (let age = 19; age < 60; age++) {
    expect(oddBirthday({ ...s, age, seed: 42 })).toBeNull();
    expect(oddBirthday({ ...s, age, missing: undefined })).toBeNull();
  }
});
it("measures normal and quiet offers across 1000 careers", () => {
  for (const pace of ["normal", "quiet"] as const) {
    let work = 0,
      late = 0,
      years = 0;
    for (const t of jobs) {
      const a = hire(t);
      for (let seed = 1; seed <= 200; seed++) {
        const s = structuredClone(a);
        s.seed = seed;
        if (pace === "quiet") s.pace = pace;
        const stop = t === "light" ? 30 : 48;
        for (s.age = 19; s.age < stop + 25; s.age++) {
          if (s.age === stop && t !== "light") oddAction(s, "odd:leave");
          oddYear(s);
          const working = !!s.odd!.trade;
          if (working) years++;
          const c = oddBirthday(s);
          if (!c) continue;
          if (working) work++;
          else late++;
          oddAction(s, Object.keys(c.options)[0]);
        }
      }
    }

    expect(late / 25000).toBeLessThan(0.08);
    if (pace === "normal") {
      expect(work / years).toBeGreaterThan(0.25);
      expect(work / years).toBeLessThan(0.28);
      expect(late / 25000).toBeGreaterThan(0.04);
    } else expect(work / years).toBeLessThan(0.17);
  }
});

it("plays real birthdays to death and keeps pending visits playable after changing pace", async () => {
  let visits = 0;
  for (const [i, t] of jobs.entries()) {
    let s = pick(life(1009 * (i + 1)), "home", "join:" + t);
    let steps = 0;
    while (s.age < s.end && steps++ < 800) {
      if (s.choice) {
        const id = Object.keys(s.choice.options)[0];
        if (id.startsWith("odd:event:")) {
          visits++;
          s = await restore(act(s, "pace:quiet"));
          s = act(s, id);
          expect(s.choice).toBeNull();
          s = act(s, "pace:normal");
        } else s = act(s, id);
      } else s = act(s, "age");
      expect(validOdd(s), t + " " + s.age).toBe(true);
    }
    expect(s.age).toBe(s.end);
    expect(s.odd!.exits.length).toBeGreaterThan(0);
  }
  expect(visits).toBeGreaterThan(5);
}, 60000);
