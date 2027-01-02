import { describe, expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { farming, kinds, type Kind } from "../src/land/kinds";
import { stories } from "../src/land/events";
import { start as settle, type Way } from "../src/land/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

// Lives lived by somebody who answers whatever comes, with and without a farm.
type Outcome = {
  s: Life;
  keys: string[];
  on: [number, number];
  after: [number, number];
  made: number[];
  texts: string[];
};
const saves = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
async function live(seed: number, kind: Kind | null): Promise<Outcome> {
  let s = act(mixStories(start(seed, "Jo", 18)), "food");
  const out: Outcome = {
    s,
    keys: [],
    on: [0, 0],
    after: [0, 0],
    made: [],
    texts: [],
  };
  let mind = seed;
  const roll = () =>
    (mind = (Math.imul(mind, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const reply = () => {
    let seen = 0;
    for (let i = 0; s.choice && i < 10; i++) {
      out.texts.push(s.choice.title, s.choice.text);
      out.texts.push(...Object.values(s.choice.options));
      const ids = Object.keys(s.choice.options);
      if (ids[0]?.startsWith("land:ev:")) {
        out.keys.push(ids[0].split(":")[2]);
        seen++;
      }
      const next = act(s, ids[Math.floor(roll() * ids.length)]);
      s = next === s ? { ...s, choice: null } : next;
    }
    s.choice = null;
    return seen;
  };
  const people = ["foe", "hand", "beast", "bank", "kids"];
  // Opens a page and does one thing on it, if it’s there.
  const go = (page: string, pick: (id: string) => boolean) => {
    s = act({ ...s, choice: null }, "land:home");
    for (const p of page.split(" ")) s = act(s, "land:go:" + p);
    out.texts.push(...Object.values(s.choice?.options ?? {}));
    if (s.choice) out.texts.push(s.choice.text);
    const ids = Object.keys(s.choice?.options ?? {}).filter(pick);
    if (ids.length) s = act(s, ids[Math.floor(roll() * ids.length)]);
    s.choice = null;
  };
  while (s.age < s.end) {
    if (kind && s.age >= 22 && !s.choice) {
      const l = s.land;
      if (!l?.on && (l?.past.length ?? 0) < 2 && act(s, "land:home") !== s) {
        s = structuredClone(s);
        s.cash = Math.max(s.cash, 40000);
        if (seed % 2 || !farming.includes(kind)) {
          const way: Way = farming.includes(kind) ? "bought" : "none";
          s = act(act(s, "land:home"), "land:go:find");
          if (way !== "none") s = act(s, "land:go:new-" + way);
          s = act(s, `land:do:new-${way}-${kind}`);
          expect(s.land?.on?.kind).toBe(kind);
        } else {
          act(s, "land:home");
          settle(s, kind, seed % 4 ? "squat" : "left", { debt: 0 });
        }
        s.choice = null;
      } else if (l?.on) {
        const way = roll();
        go(
          "year",
          (id) =>
            id === "land:do:build" || (way < 0.4 && id === "land:go:plan"),
        );
        if (way < 0.4) go("year plan", (id) => id.includes("plan-"));
        if (way < 0.3)
          go(
            "people " + people[Math.floor(roll() * people.length)],
            (id) => id.startsWith("land:do:") && !/sack/.test(id),
          );
        if (way > 0.8)
          go(way > 0.9 ? "money debts" : "money", (id) =>
            id.startsWith("land:do:"),
          );
        if (s.age - l.on.from >= 12 && way > 0.9)
          go("out", (id) => id.startsWith("land:do:"));
        reply();
      }
      s.choice = null;
    }
    const was = s.age;
    const on = !!s.land?.on;
    const cash = Math.max(s.cash, 0);
    s = act({ ...s, choice: null, cash }, "age");
    if (s.age === was) {
      reply();
      s = act({ ...s, choice: null, cash: 20000 }, "age");
      if (s.age === was) break;
    }
    const seen = reply();
    const tally = on ? out.on : out.after;
    tally[0] += seen;
    tally[1]++;
    if (s.land && s.age % 9 === 0) {
      const back = await saves(s);
      expect(back.land).toEqual(s.land);
      expect(back.log).toEqual(s.log);
    }
  }
  return { ...out, s };
}
const rate = (all: Outcome[], of: "on" | "after") =>
  all.reduce((n, o) => n + o[of][0], 0) / all.reduce((n, o) => n + o[of][1], 0);
const found: Outcome[] = [];

describe("lives spent on the land", () => {
  it.each(Object.keys(kinds) as Kind[])(
    "lives with %s from start to finish",
    { timeout: 90000 },
    async (kind) => {
      const all: Outcome[] = [];
      for (let n = 1; n <= 8; n++) all.push(await live(n + 700, kind));
      found.push(...all);
      for (const o of all) {
        for (const text of [...o.texts, ...o.s.log.map((l) => l.text)])
          expect(text).not.toMatch(/undefined|NaN|\[object| {2}/);
        expect(await saves(o.s)).toEqual(o.s);
      }
      expect(new Set(all.map((o) => o.keys.join())).size).toBe(all.length);
    },
  );
  it("keeps a pace, ends in many ways and shows most of what there is", () => {
    const busy = rate(found, "on");
    const later = rate(found, "after");
    const ends: Record<string, number> = {};
    for (const o of found)
      for (const p of o.s.land!.past) ends[p.how] = (ends[p.how] ?? 0) + 1;
    const seen = new Set(found.flatMap((o) => o.keys));
    const all = Object.keys(stories());
    const each = Object.keys(kinds).map((k) => {
      const farms = found
        .flatMap((o) => o.s.land!.past)
        .filter((p) => p.kind === k);
      const years = farms.reduce((n, p) => n + p.to - p.from, 0);
      const made = farms.reduce((n, p) => n + p.made, 0);
      return { k, farms: farms.length, years, aYear: Math.round(made / years) };
    });
    console.table(each);
    console.log({ busy, later, ends, seen: seen.size, all: all.length });
    console.log("never:", all.filter((k) => !seen.has(k)).join(" "));
    // Chosen paths rest on Normal too, after a few full years (D143).
    expect(busy).toBeGreaterThan(0.3);
    expect(busy).toBeLessThan(1.1);
    expect(later).toBeGreaterThan(0.02);
    expect(later).toBeLessThan(0.3);
    expect(Object.keys(ends).length).toBeGreaterThanOrEqual(6);
    expect(seen.size).toBeGreaterThan(all.length * 0.6);
    // A living, with luck. Never a fortune.
    for (const x of each) expect(x.aYear).toBeLessThan(20000);
  });
  it(
    "hardly ever finds anybody who isn’t looking",
    { timeout: 90000 },
    async () => {
      const all: Outcome[] = [];
      for (let n = 1; n <= 30; n++) all.push(await live(n, null));
      const met = all.filter((o) => o.keys.length);
      console.log("brushes", met.length, rate(all, "after"));
      expect(met.length).toBeLessThan(15);
      for (const o of all)
        if (!o.s.land?.past.length && !o.s.land?.on)
          expect(o.keys.length).toBeLessThanOrEqual(1);
    },
  );
});
