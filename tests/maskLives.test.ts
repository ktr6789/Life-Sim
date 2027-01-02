import { describe, expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { kinds, type Kind } from "../src/mask/kinds";
import { stories } from "../src/mask/events";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

// Lives lived by somebody who answers whatever comes, with and without a lie to live.
type Outcome = {
  s: Life;
  keys: string[];
  // Scenes and years while lying, and afterwards.
  on: [number, number];
  after: [number, number];
  // Only what appeared by itself.
  texts: string[];
};
const saves = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
async function live(
  seed: number,
  kind: Kind | null,
  check = 0,
): Promise<Outcome> {
  let s = act(mixStories(start(seed, "Jo", 18)), "food");
  const out: Outcome = { s, keys: [], on: [0, 0], after: [0, 0], texts: [] };
  let mind = seed;
  const roll = () =>
    (mind = (Math.imul(mind, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const reply = () => {
    let seen = 0;
    for (let i = 0; s.choice && i < 10; i++) {
      out.texts.push(s.choice.title, s.choice.text);
      out.texts.push(...Object.values(s.choice.options));
      const ids = Object.keys(s.choice.options);
      if (ids[0]?.startsWith("mask:ev:")) {
        out.keys.push(ids[0].split(":")[2]);
        seen++;
      }
      const next = act(s, ids[Math.floor(roll() * ids.length)]);
      s = next === s ? { ...s, choice: null } : next;
    }
    s.choice = null;
    return seen;
  };
  const go = (...ids: string[]) => {
    for (const id of ids) {
      const next = act(s, id);
      if (next === s) break;
      s = next;
    }
  };
  while (s.age < s.end) {
    if (kind && s.age >= 21) {
      if (!s.con?.on && (s.con?.past.length ?? 0) < 3) {
        if (kind === "double" && !s.dating) {
          // A clean start with the same person, rather than years of asking.
          s.dating = true;
          delete s.exes;
          s.memories = s.memories.filter((k) => k !== "peer:end");
        }
        go("mask:home", "mask:go:lies", "mask:do:lie-" + kind, "mask:go:home");
      } else if (s.con?.on) go("mask:home");
      if (s.con?.on && s.choice) {
        const old = s.age - s.con.on.from;
        const way = roll();
        // The odd honest or greedy way out, once it’s been going for a while.
        if (old >= 6 && way < 0.2)
          go(
            "mask:go:out",
            "mask:do:" +
              ["vanish", "last", "turn", "clean"][Math.floor(way * 20)],
          );
        else
          go(
            "mask:go:push",
            s.con.on.step === 4
              ? "mask:do:work"
              : way < 0.6
                ? "mask:do:push-careful"
                : "mask:do:push-bold",
          );
        reply();
      }
      s.choice = null;
    }
    const was = s.age;
    const lying = !!s.con?.on;
    s.cash = Math.max(s.cash, 0);
    s = act({ ...s, choice: null }, "age");
    if (s.age === was) {
      reply();
      s = act({ ...s, choice: null, cash: 20000 }, "age");
      if (s.age === was) break;
    }
    const seen = reply();
    const tally = lying ? out.on : out.after;
    tally[0] += seen;
    tally[1]++;
    if (check && s.age % check === 0) {
      const back = await saves(s);
      expect(back.con).toEqual(s.con);
      expect(back.log).toEqual(s.log);
    }
  }
  return { ...out, s };
}
const rate = (all: Outcome[], of: "on" | "after") =>
  all.reduce((n, o) => n + o[of][0], 0) / all.reduce((n, o) => n + o[of][1], 0);
const found: Outcome[] = [];

describe("lives spent lying", () => {
  it.each(Object.keys(kinds) as Kind[])(
    "lives as %s from start to finish",
    { timeout: 90000 },
    async (kind) => {
      const all: Outcome[] = [];
      for (let n = 1; n <= 8; n++) all.push(await live(n + 500, kind, 9));
      found.push(...all);
      for (const o of all) {
        for (const text of [...o.texts, ...o.s.log.map((l) => l.text)])
          expect(text).not.toMatch(/undefined|NaN| {2}/);
        expect((await saves(o.s)).con).toEqual(o.s.con);
      }
      // Two short lies can happen to go the same way.
      expect(
        new Set(all.map((o) => o.keys.join())).size,
      ).toBeGreaterThanOrEqual(all.length - 1);
    },
  );
  it("keeps a pace, ends in many ways and shows most of what there is", () => {
    const busy = rate(found, "on");
    const later = rate(found, "after");
    const ends: Record<string, number> = {};
    for (const o of found)
      for (const p of o.s.con!.past) ends[p.how] = (ends[p.how] ?? 0) + 1;
    const seen = new Set(found.flatMap((o) => o.keys));
    // Chosen paths rest on Normal too, after a few full years (D143).
    expect(busy).toBeGreaterThan(0.3);
    expect(busy).toBeLessThan(1.2);
    expect(later).toBeGreaterThan(0.03);
    expect(later).toBeLessThan(0.25);
    expect(Object.keys(ends).length).toBeGreaterThanOrEqual(6);
    expect(seen.size).toBeGreaterThan(Object.keys(stories()).length * 0.7);
  });
  it(
    "hardly ever finds anybody who isn’t looking",
    { timeout: 90000 },
    async () => {
      const all: Outcome[] = [];
      for (let n = 1; n <= 30; n++) all.push(await live(n, null));
      const met = all.filter((o) => o.keys.length);
      expect(met.length).toBeGreaterThan(0);
      expect(met.length).toBeLessThan(15);
      expect(Math.max(...all.map((o) => o.keys.length))).toBeLessThanOrEqual(1);
    },
  );
});
