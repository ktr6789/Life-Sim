import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { canMuse, museBirthday } from "../src/songs";
import { answerScene, present, ready } from "../src/songs/events";
import { hitOdds, museYear } from "../src/songs/index";
import { scenes, settle } from "../src/songs/scenes";
import { begin, move, stop, validMuse } from "../src/songs/state";
import { museObituary, museStories } from "../src/songs/story";

const clear = (s: Life): Life => ({
  ...s,
  choice: null,
  energy: 95,
  used: [],
});
const life = (seed = 7, age = 18): Life => {
  const s = clear(act(mixStories(start(seed, "Jo", 18)), "food"));
  return { ...s, age, end: 92, cash: 60000 };
};
// Somebody who has put out a single every year since 18.
const musician = (age = 30, seed = 7): Life => {
  const s = life(seed, age);
  s.music = {
    shows: 20,
    fans: 2400,
    income: 9000,
    costs: 900,
    catalogue: Array.from({ length: Math.min(12, age - 18) }, (_, i) => ({
      title: `Paper Kites ${i + 1}`,
      duo: i % 2 === 0,
      quality: 50,
      age: age - Math.min(12, age - 18) + i,
      label: i < 3,
      balance: 0,
      paid: 100,
      debut: 40,
      listeners: 2000,
    })),
  };
  s.muse = { ...begin(s), from: 18, moved: 18, name: 50 };
  return s;
};
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));

it("opens after a first single and leaves old saves alone", async () => {
  expect(actions(life())["muse:home"]).toBeUndefined();
  const s = musician();
  delete s.muse;
  expect(validMuse(s)).toBe(true);
  const open = act(s, "muse:home");
  expect(open.muse!.role).toBe("artist");
  expect((await restore(open)).muse).toEqual(open.muse);
  expect(act(open, "muse:music").choice!.title).toBe("Music career");
  expect(canMuse({ ...s, age: 17 })).toBe(false);
});

it("begins by itself on the birthday after a release", () => {
  const s = musician(20);
  delete s.muse;
  museYear(s);
  expect(s.muse!.from).toBe(20);
  expect(s.log.at(-1)!.text).toContain("whistling");
});

it("keeps recording after the stage is gone, and allows one comeback", () => {
  let s = act(musician(), "muse:home");
  s = act(s, "muse:stop");
  const studio = act(clear(s), "music").choice!;
  expect(studio.options["song:solo"]).toBeDefined();
  expect(studio.options["song:local"]).toBeUndefined();
  expect(studio.text).toContain("You don’t play live any more.");
  s = act(s, "muse:return");
  expect(act(clear(s), "music").choice!.options["song:local"]).toBeDefined();
  s = act(s, "muse:stop");
  expect(s.choice!.options["muse:return"]).toBeUndefined();
  expect(validMuse(s)).toBe(true);
});

it("wears hearing out with shows, and ends live playing when it goes", () => {
  const s = musician();
  s.muse!.ears = 97;
  s.muse!.shows = 16;
  s.music!.catalogue.at(-1)!.age = 29;
  museYear(s);
  expect(s.muse!.stopped).toEqual({ age: 30, how: "ears" });
  expect(validMuse(s)).toBe(true);
  const menu = act(s, "muse:home").choice!;
  expect(menu.options["muse:return"]).toBeUndefined();
  expect(menu.options["muse:producer"]).toBeUndefined();
  expect(menu.options["muse:teacher"]).toBeDefined();
});

// Puts a life where a scene can happen, including whatever led to it.
function reach(key: string, seed: number): Life | null {
  for (const age of [40, 30, 34, 50, 74]) {
    const s = musician(age, seed);
    const q = s.muse!;
    s.dating = seed % 2 === 0;
    const chain: string[] = [];
    for (let k = scenes[key].after; k; k = scenes[k.key].after)
      chain.unshift(k.key);
    const ages: number[] = [];
    let at = age;
    for (const k of [key, ...[...chain].reverse()]) {
      ages.unshift(at);
      at -= scenes[k].after?.years ?? 0;
    }
    if (ages[0] < 18) continue;
    chain.forEach((k, i) => {
      const link = scenes[chain[i + 1] ?? key].after!;
      q.deeds.push({
        key: k,
        age: ages[i],
        answer: link.answers?.[0] ?? 0,
        ...(link.won === undefined ? {} : { won: link.won }),
      });
    });
    for (const [role, ears] of [
      ["artist", 80],
      ["producer", 30],
      ["label", 30],
      ["teacher", 30],
      ["free", 30],
      ["free", 100],
    ] as const) {
      const t = structuredClone(s);
      const p = t.muse!;
      p.ears = ears;
      if (role !== "artist") {
        stop(t, "choice");
        p.stopped!.age = age - 3;
        move(t, role);
        p.moved = age - 3;
        if (role !== "free") p.years[role] = 3;
      }
      if (ready(t, key)) return t;
    }
  }
  return null;
}
const linked = [
  "howl",
  "musical",
  "notcool",
  "other",
  "soundtrack",
  "terraces",
];

it("plays every answer of every scene, keeps it valid and never leaves a dead end", () => {
  const missed: string[] = [];
  for (const key of Object.keys(scenes)) {
    let seen = 0;
    for (let seed = 1; seed < 40 && seen < 4; seed++) {
      const s = reach(key, seed);
      if (!s) continue;
      seen++;
      expect(validMuse(s), key).toBe(true);
      const { answers } = scenes[key].scene(s, s.muse!);
      for (let n = 0; n < answers.length; n++) {
        const t = structuredClone(s);
        const id = `muse:ev:${key}:${n}`;
        expect(answerScene(t, id), key + n).toBe(true);
        expect(validMuse(t), key + n).toBe(true);
        expect(answerScene(t, id)).toBe(false);
        expect(t.log.at(-1)!.text).not.toMatch(/undefined|NaN/);
      }
      // Nobody is ever stuck, however poor or tired.
      const poor = present({ ...s, cash: -500, energy: 0 }, key)!;
      expect(Object.keys(poor.options).length, key).toBeGreaterThan(0);
      expect(poor.text.split(" ").length, key).toBeLessThan(75);
    }
    if (!seen) missed.push(key);
  }
  expect(missed.sort()).toEqual(linked);
});

it("runs into a band, a film, football and a pet", () => {
  const s = musician(30, 8);
  s.band = {} as Life["band"];
  s.acting = {} as Life["acting"];
  s.football = { seasons: 2 } as Life["football"];
  s.studio = { streams: 1 } as Life["studio"];
  s.pets = [
    { kind: "dog", arrival: 25, lastYear: 38, visits: 0, familyDay: false },
  ];
  for (const key of linked.filter((k) => k !== "notcool")) {
    const t = structuredClone(s);
    expect(answerScene(t, `muse:ev:${key}:0`), key).toBe(true);
  }
  s.pets[0].lastYear = 30;
  s.band!.split = 29;
  s.acting!.left = 29;
  for (const key of ["howl", "other", "musical"])
    expect(ready(s, key), key).toBe(false);
});

it("doesn’t ask you to listen once your hearing has gone", () => {
  const s = reach("station", 8)!;
  s.muse!.ears = 100;
  expect(ready(s, "station")).toBe(false);
  expect(ready(s, "floor")).toBe(true);
});

it("gives your recordings back, and carries old answers for decades", () => {
  const s = reach("masters", 8)!;
  answerScene(s, "muse:ev:masters:0");
  expect(s.music!.catalogue.some((r) => r.label)).toBe(false);
  const late = reach("skip", 8)!;
  const early = structuredClone(late);
  early.age -= 1;
  expect(ready(early, "skip")).toBe(false);
  answerScene(late, "muse:ev:skip:0");
  expect(museObituary(late)).toContain("found in a skip");
  const hurt = reach("ramp", 8)!;
  answerScene(hurt, "muse:ev:ramp:0");
  expect(museStories(hurt)).toContain("You bought Hob his last van.");
});

it("answers a gamble the same way after a reload", async () => {
  const s = reach("ice", 8)!;
  s.choice = present(s, "ice");
  const back = await restore(s);
  expect(act(back, "muse:ev:ice:0").muse).toEqual(act(s, "muse:ev:ice:0").muse);
});

it("runs a label at the odds it shows, and folds when the money’s gone", () => {
  let hits = 0,
    years = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const s = musician(45, seed);
    stop(s, "choice");
    move(s, "label");
    s.cash = 1e6;
    expect(hitOdds(s.muse!)).toBe(42);
    for (; s.age < 55; years++) {
      s.age++;
      museYear(s);
      expect(validMuse(s)).toBe(true);
    }
    hits += s.muse!.hits;
  }
  expect(hits / years).toBeGreaterThan(0.37);
  expect(hits / years).toBeLessThan(0.47);
  const broke = musician(45, 3);
  stop(broke, "choice");
  move(broke, "label");
  while (broke.muse!.role === "label") {
    broke.cash = 10;
    broke.age++;
    museYear(broke);
  }
  expect(broke.muse!.folded).toBe(true);
  expect(
    act({ ...broke, cash: 99999 }, "muse:home").choice!.options["muse:label"],
  ).toBeUndefined();
});

it("rejects saves that could not have happened", () => {
  const ok = (change: (q: NonNullable<Life["muse"]>) => void) => {
    const s = musician();
    change(s.muse!);
    return validMuse(s);
  };
  expect(ok(() => {})).toBe(true);
  expect(ok((q) => (q.role = "label"))).toBe(false);
  expect(ok((q) => (q.ears = 101))).toBe(false);
  expect(ok((q) => (q.hits = 1))).toBe(false);
  expect(ok((q) => (q.shows = 99))).toBe(false);
  expect(ok((q) => q.deeds.push({ key: "nobody", age: 27, answer: 0 }))).toBe(
    false,
  );
  expect(ok((q) => q.deeds.push({ key: "skip", age: 27, answer: 0 }))).toBe(
    false,
  );
});

it("keeps quiet in the fixed first life and near the end", () => {
  const s = reach("ramp", 8)!;
  expect(museBirthday(s)).not.toBeNull();
  expect(museBirthday({ ...s, seed: 42 })).toBeNull();
  expect(museBirthday({ ...s, end: s.age + 1 })).toBeNull();
});

it("gives new followers only to a channel with something on it", async () => {
  const s = musician();
  s.channel = {
    last: 30,
    followers: 0,
    posts: 0,
    income: 0,
    spam: false,
    remaining: 0,
  };
  settle(s, "wellies", 0);
  expect(s.channel.followers).toBe(0);
  expect((await restore(s)).channel).toEqual(s.channel);
  s.channel = {
    ...s.channel,
    posts: 1,
    topic: "city",
    latest: "The last bus home",
  };
  settle(s, "wellies", 0);
  expect(s.channel.followers).toBe(900);
  await restore(s);
});
