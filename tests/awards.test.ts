import { describe, expect, it } from "vitest";
import {
  badges,
  collect,
  earnedBadges,
  newlyEarned,
  shelf,
  type Unlock,
} from "../src/achievements";
import { awardGroups } from "../src/awards";
import { act, actions, start, type Life } from "../src/life";
import { drawn } from "../src/look/Glyph";
import { mixStories, roll } from "../src/storyMix";

const all = awardGroups.flatMap((g) => g.awards);
const ids = (s: Life) => collect([], s).map((u) => u.id);
// Any life at all: whatever it’s offered, it takes something.
function wander(seed: number, age: 0 | 18, step: (s: Life) => void) {
  let s = mixStories(start(seed, "Jo", age, "random"));
  let stuck = 0;
  for (let n = 0; s.age < s.end && n < 900; n++) {
    const keys = Object.keys(s.choice?.options ?? actions(s)).filter(
      (k) => !["toggle", "frank", "sandbox", "skipYears"].includes(k),
    );
    const pick = keys[Math.floor(roll(seed, "wander:" + n) * keys.length)];
    const ready = !s.choice && (roll(seed, "birthday:" + n) < 0.35 || !pick);
    let next = act(s, ready ? "age" : pick);
    if (next === s) next = act(s, keys[stuck++ % keys.length] ?? "age");
    else stuck = 0;
    if (next === s) next = act(s, "age");
    s = next;
    step(s);
  }
  return s;
}

// Part of a life, and only the parts a check should look at.
const made = (rest: object) =>
  Object.assign(start(42, "Jo", 18), { age: 60, end: 88, cash: 5000 }, rest);
const list = (n: number, x: object = {}) => Array.from({ length: n }, () => x);
// At least one from every group: a life that falls just short, and one that doesn’t.
const examples: Record<string, [nearly: object, earned: object]> = {
  quietroom: [
    { youth: list(3, { age: 9, key: "plan", pick: 1 }) },
    { youth: list(3, { age: 9, key: "plan", pick: 0 }) },
  ],
  ladder: [
    { track: "law", rank: 2 },
    { pastJobs: [{ track: "law", rank: 3 }] },
  ],
  command: [
    { track: "fire", rank: 4 },
    { track: "fire", rank: 5 },
  ],
  star: [
    { chef: { star: false, exits: ["lost"] } },
    { chef: { star: true, exits: [] } },
  ],
  goodhands: [
    { medic: { cases: list(10, { result: "miss" }) } },
    { medic: { cases: list(10, { result: "right" }) } },
  ],
  million: [{ cash: 999999 }, { cash: 1000000 }],
  riseagain: [
    { rich: { peak: 1, own: {}, deeds: [{ key: "law", age: 50 }] } },
    { rich: { peak: 1, own: {}, deeds: [{ key: "back", age: 50 }] } },
  ],
  lastpayment: [{ mortgage: 90000 }, { mortgage: 0 }],
  harvests: [
    { land: { on: { from: 51 }, past: [], deeds: [] } },
    { land: { past: [{ from: 30, to: 40 }], deeds: [] } },
  ],
  silver: [
    {
      loveLife: {
        matches: [{ since: 30, to: 54 }],
        tally: {},
        deeds: [],
        ways: {},
      },
    },
    { loveLife: { matches: [{ since: 35 }], tally: {}, deeds: [], ways: {} } },
  ],
  sworn: [
    { friends: { mates: [], deeds: [], foes: [{ since: 50 }] } },
    {
      friends: {
        mates: [],
        deeds: [],
        foes: [{ since: 50, over: { age: 55, how: "friends" } }],
      },
    },
  ],
  tenyears: [
    { crime: { jobs: 1, seen: [], record: [{ years: 9 }] } },
    { crime: { jobs: 1, seen: [], record: [{ years: 9 }, { years: 1 }] } },
  ],
  leader: [
    { politics: { best: 3, laws: [], results: [] } },
    { politics: { best: 4, laws: [], results: [] } },
  ],
  silence: [
    { belief: { road: "cloister", since: 51, rank: 1, past: [], deeds: [] } },
    { belief: { road: "cloister", since: 50, rank: 1, past: [], deeds: [] } },
  ],
  captain: [{ sea: { rank: 2, trips: 9 } }, { sea: { rank: 3, trips: 9 } }],
  orbit: [
    { orbit: { trips: [{ kind: "ice" }], deeds: [] } },
    { orbit: { trips: [{ kind: "orbit" }], deeds: [] } },
  ],
  longlamp: [
    { pen: { books: list(2), ghosts: 0, deeds: [] } },
    { pen: { books: [{ prize: true }], ghosts: 0, deeds: [] } },
  ],
  ninety: [
    { age: 89, end: 92 },
    { age: 90, end: 92 },
  ],
  pardon: [
    {
      politics: { best: 4, laws: [], results: [] },
      crime: { seen: [], record: [{ years: 0 }] },
    },
    {
      politics: { best: 4, laws: [], results: [] },
      crime: { seen: [], record: [{ years: 2 }] },
    },
  ],
};

describe("the collection", () => {
  it("has unique ids and titles, short goals and a picture for each", () => {
    expect(all.length).toBeGreaterThanOrEqual(120);
    expect(new Set(all.map((a) => a.id)).size).toBe(all.length);
    expect(new Set(all.map((a) => a.title)).size).toBe(all.length);
    for (const a of all) {
      expect(a.goal.split(" ").length, a.goal).toBeLessThan(15);
      expect(a.goal + a.title, a.id).not.toMatch(/['"]/);
      expect(drawn(a.art), a.id + " " + a.art).toBe(true);
    }
    for (const g of awardGroups) expect(drawn(g.art), g.id).toBe(true);
  });
  it("keeps the ids that earlier saves have already earned", () => {
    const first =
      "challenge chalk host runner album games pet award degree league goal passport purpose end double journey generation";
    for (const id of first.split(" "))
      expect(
        all.some((a) => a.id === id),
        id,
      ).toBe(true);
  });
  it("keeps about a fifth secret and hides everything about them", () => {
    const secrets = all.filter((a) => a.secret);
    expect(secrets.length / all.length).toBeGreaterThan(0.15);
    expect(secrets.length / all.length).toBeLessThan(0.33);
    const before = JSON.stringify(shelf([], false));
    for (const a of secrets) {
      expect(before).not.toContain(a.title);
      expect(before).not.toContain(a.goal);
    }
    const won = [{ id: secrets[0].id, age: 30, sandbox: false }];
    expect(badges(won, false)).toHaveLength(all.length - secrets.length + 1);
    expect(badges(won, true)).toHaveLength(all.length - secrets.length);
  });
});

describe("keeping records", () => {
  it("loads old, damaged and unfamiliar records", () => {
    const old = [
      { id: "chalk", age: 5, sandbox: false },
      { id: "from-a-later-version", age: 9, sandbox: false },
      null,
      { id: 4 },
    ] as Unlock[];
    const kept = collect(old, start(42, "Jo"));
    expect(kept).toEqual(old.slice(0, 2));
    expect(earnedBadges(kept, false).map((b) => b.id)).toEqual(["chalk"]);
    expect(collect(undefined, start(42, "Jo"))).toEqual([]);
  });
  it("says only what the last action earned, in the order it was earned", () => {
    const s = act(act(start(42, "Jo"), "startSchool"), "map");
    const before = collect([], start(42, "Jo"));
    const after = collect(before, s);
    expect(newlyEarned(before, after, false).map((b) => b.id)).toEqual([
      "chalk",
    ]);
    expect(newlyEarned(after, collect(after, act(s, "age")), false)).toEqual(
      [],
    );
  });
});

describe("what counts", () => {
  it("gives nothing for being born or skipping to 18", () => {
    for (let seed = 1; seed <= 120; seed++) {
      const s = mixStories(start(seed, "Jo", 0, "random"));
      expect(ids(s), "born " + seed).toEqual([]);
      expect(ids(act(s, "skipSchool")), "skipped " + seed).toEqual([]);
      expect(ids(mixStories(start(seed, "Jo", 18, "random")))).toEqual([]);
    }
  });
  it.each(Object.entries(examples))("recognises %s", (id, [near, won]) => {
    expect(ids(made(near)), "nearly").not.toContain(id);
    expect(ids(made(won)), "earned").toContain(id);
  });
  it("notices the end of a life only when it ends", () => {
    const last = (rest: object) => ids(made({ age: 80, end: 80, ...rest }));
    expect(last({ cash: 40 })).toEqual(
      expect.arrayContaining(["end", "pennies", "unwed"]),
    );
    expect(ids(made({ age: 79, end: 80, cash: 40 }))).not.toContain("pennies");
    const rich = { since: 50, peak: 4000000, deeds: [], own: {} };
    expect(last({ cash: 40, rich })).toContain("riches");
    expect(last({ cash: 90000, rich })).not.toContain("riches");
    expect(last({ memories: ["vows:hall"] })).not.toContain("unwed");
    const clean = { jobs: 12, record: [], seen: [] };
    expect(last({ crime: clean })).toContain("nocomment");
    expect(
      last({ crime: { ...clean, record: [{ kind: "theft", years: 0 }] } }),
    ).not.toContain("nocomment");
  });
  it("doesn’t credit an heir with the crew they were handed", () => {
    const crime = { jobs: 0, record: [], seen: ["heir", "boss"] };
    expect(ids(made({ crime }))).not.toContain("boss");
  });
  it("awards what was really played for", () => {
    let s = start(42, "Jo");
    s = act(act(s, "startSchool"), "race");
    while (s.age < 10)
      s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
    expect(ids(s)).toEqual(["chalk"]);
    let adult = act(start(42, "Jo", 18), "food");
    adult = act(adult, "music");
    adult = act(act(adult, "song:solo"), "song:indie");
    expect(ids(adult)).toEqual(["album"]);
  });
  // Split up so that a slow computer still finishes each one in good time.
  it.each(Array.from({ length: 16 }, (_, i) => (i + 1) * 7919))(
    "can be checked at every step of random life %i",
    (seed) => {
      wander(seed, seed % 2 ? 0 : 18, (s) => {
        for (const a of all)
          try {
            a.earned(s);
          } catch (e) {
            throw Error(`${a.id} at ${s.age}: ${e}`);
          }
      });
    },
  );
});
