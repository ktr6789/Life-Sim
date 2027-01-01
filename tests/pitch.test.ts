import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { pitchBirthday, canPitch } from "../src/pitch";
import { answerScene, present, ready } from "../src/pitch/events";
import { scenes } from "../src/pitch/scenes";
import { begin, join, move, stop, validPitch } from "../src/pitch/state";
import { pitchYear } from "../src/pitch/index";
import { pitchObituary, pitchStories } from "../src/pitch/story";

const clear = (s: Life): Life => ({
  ...s,
  choice: null,
  energy: 95,
  used: [],
});
const life = (seed = 7, age = 18): Life => {
  const s = clear(act(mixStories(start(seed, "Jo", 18)), "food"));
  return { ...s, age, end: 88, cash: 60000 };
};
// Somebody who finished last year’s season.
const footballer = (age = 28, seed = 7, seasons = 8): Life => {
  const s = life(seed, age);
  s.football = {
    age: age - 1,
    seasons,
    appearances: 30,
    goals: 12,
    earnings: 9000,
    club: "Sydney Kestrels",
    contract: "fee",
    trained: false,
    injured: false,
    matches: Array(6).fill("A match."),
    points: 9,
    seasonGoals: 2,
    played: 5,
    national: true,
    nationalSeasons: 4,
  };
  s.pitch = { ...begin({ ...s, age: age - 8 < 18 ? 18 : age - 8 }), moved: 18 };
  s.pitch.moved = s.pitch.from;
  s.pitch.name = 60;
  return s;
};
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));

it("opens after a finished season and leaves old saves alone", async () => {
  expect(actions(life())["pitch:home"]).toBeUndefined();
  const s = footballer();
  delete s.pitch;
  expect(validPitch(s)).toBe(true);
  expect(actions(s)["pitch:home"]).toBe("Life in football");
  const open = act(s, "pitch:home");
  expect(open.pitch!.role).toBe("player");
  expect(open.choice!.options["pitch:season"]).toBeDefined();
  expect((await restore(open)).pitch).toEqual(open.pitch);
  // Somebody who stopped long ago starts on the other side of the touchline.
  const old = act({ ...s, age: 55 }, "pitch:home");
  expect(old.pitch!.role).toBe("free");
  expect(validPitch(old)).toBe(true);
  expect(canPitch({ ...s, age: 17 })).toBe(false);
});

it("begins by itself on the birthday after a first season", () => {
  const s = footballer(20, 7, 1);
  delete s.pitch;
  pitchYear(s);
  expect(s.pitch!.from).toBe(20);
  expect(s.log.at(-1)!.text).toContain("spelled right once");
});

it("stops you signing once you retire, are banned or finish, with one comeback", () => {
  let s = act(footballer(33), "pitch:home");
  s = act(s, "pitch:stop");
  expect(actions(clear(s)).football).toBeUndefined();
  s = act(s, "pitch:return");
  expect(actions(clear(s)).football).toBeDefined();
  s = act(s, "pitch:stop");
  expect(s.choice!.options["pitch:return"]).toBeUndefined();
  expect(validPitch(s)).toBe(true);
  const b = footballer(30);
  b.pitch!.bannedTo = 32;
  expect(actions(b).football).toBeUndefined();
  expect(actions({ ...b, age: 32 }).football).toBeDefined();
});

// Puts a life where a scene can happen, including whatever led to it.
function reach(key: string, seed: number): Life | null {
  const { after } = scenes[key];
  for (const age of [40, 30, 34, 50, 74]) {
    const s = footballer(age, seed);
    const q = s.pitch!;
    q.from = 18;
    q.moved = 18;
    q.knee = 60;
    s.dating = seed % 2 === 0;
    s.terrace = { since: 18, acted: 0, seasons: 6, division: 4, club: 4 };
    const chain: string[] = [];
    for (let k = after; k; k = scenes[k.key].after) chain.unshift(k.key);
    let at = age;
    const ages: number[] = [];
    for (const k of [key, ...[...chain].reverse()]) {
      ages.unshift(at);
      at -= scenes[k].after?.years ?? 0;
    }
    if (ages[0] < 18) continue;
    chain.forEach((k, i) => {
      const next = i + 1 < chain.length ? chain[i + 1] : key;
      const link = scenes[next].after!;
      q.deeds.push({
        key: k,
        age: ages[i],
        answer: link.answers?.[0] ?? 0,
        ...(link.won === undefined ? {} : { won: link.won }),
      });
    });
    for (const role of ["player", "boss", "youth", "voice", "free"] as const) {
      const t = structuredClone(s);
      const p = t.pitch!;
      if (role !== "player") {
        stop(t, "choice");
        p.stopped!.age = t.age - 3;
        if (role === "boss") {
          join(t, "bell");
          p.club!.seasons = 4;
        } else move(t, role);
        p.moved = t.age - 5;
        if (role !== "free") p.years[role] = 4;
        p.won = role === "boss" ? 1 : 0;
      }
      if (chain.includes("agent")) p.agent = "solly";
      if (ready(t, key)) return t;
    }
  }
  return null;
}
const linked = ["chant", "dancer", "source", "tunnel"];

it("plays every answer of every scene, keeps it valid and never leaves a dead end", async () => {
  const missed: string[] = [];
  for (const key of Object.keys(scenes)) {
    let seen = 0;
    for (let seed = 1; seed < 40 && seen < 4; seed++) {
      const s = reach(key, seed);
      if (!s) continue;
      seen++;
      expect(validPitch(s), key).toBe(true);
      const { answers } = scenes[key].scene(s, s.pitch!);
      expect(answers.length).toBeGreaterThan(1);
      for (let n = 0; n < answers.length; n++) {
        const t = structuredClone(s);
        expect(answerScene(t, `pitch:ev:${key}:${n}`), key + n).toBe(true);
        expect(validPitch(t), key + n).toBe(true);
        expect(answerScene(t, `pitch:ev:${key}:${n}`)).toBe(false);
        expect(t.log.at(-1)!.text).not.toMatch(/undefined|NaN/);
      }
      // Nobody is ever stuck, however poor or tired.
      const poor = present({ ...s, cash: -500, energy: 0 }, key)!;
      expect(Object.keys(poor.options).length, key).toBeGreaterThan(0);
      expect(poor.text.split(" ").length, key).toBeLessThan(75);
    }
    if (!seen) missed.push(key);
  }
  expect(missed.sort()).toEqual([...linked].sort());
});

it("runs into a band, a film, a secret account and your own child", () => {
  const s = footballer(30, 8);
  s.band = { split: undefined } as Life["band"];
  s.acting = { left: undefined } as Life["acting"];
  s.gossip = { readers: 59900 } as Life["gossip"];
  for (const key of ["chant", "dancer", "source"]) {
    const t = structuredClone(s);
    expect(answerScene(t, `pitch:ev:${key}:0`), key).toBe(true);
    if (key === "source") expect(t.gossip!.readers).toBe(60000);
  }
  s.band!.split = 29;
  s.acting!.left = 29;
  s.gossip!.named = true;
  for (const key of ["chant", "dancer", "source"])
    expect(ready(s, key), key).toBe(false);
});

it("saves a pending scene, and answers it the same way after a reload", async () => {
  const s = reach("penalty", 8)!;
  s.choice = present(s, "penalty");
  const back = await restore(s);
  const id = "pitch:ev:penalty:0";
  expect(act(back, id).pitch).toEqual(act(s, id).pitch);
  expect(act(s, id).pitch!.deeds.at(-1)!.won).toBeTypeOf("boolean");
});

it("carries a missed penalty, a fixed match and Orla for decades", () => {
  const miss = reach("keeper", 9)!;
  expect(pitchStories(miss).at(-1)).toBe("You missed the penalty.");
  // Nothing comes back early.
  const early = structuredClone(miss);
  early.age -= 1;
  early.pitch!.deeds = early.pitch!.deeds.filter((d) => d.age <= early.age);
  expect(ready(early, "keeper")).toBe(false);
  const rule = reach("rule", 9)!;
  answerScene(rule, "pitch:ev:rule:0");
  expect(pitchObituary(rule)).toContain("Children don’t do it now");
  const fixed = [...Array(60).keys()]
    .map((n) => reach("inquiry", n + 1))
    .filter((s) => !!s);
  expect(fixed.length).toBeGreaterThan(10);
  const broke = structuredClone(fixed[0]!);
  broke.cash = 0;
  expect(
    present(broke, "inquiry")!.options["pitch:ev:inquiry:0"],
  ).toBeDefined();
  const lives = fixed.map((s) => {
    const t = structuredClone(s!);
    answerScene(t, "pitch:ev:inquiry:1");
    return t;
  });
  const out = lives.find((t) => t.pitch!.stopped?.how === "ban")!;
  expect(out.pitch!.left).toBe(out.age);
  expect(actions(clear(out)).football).toBeUndefined();
  expect(lives.some((t) => t.pitch!.stopped?.how !== "ban")).toBe(true);
});

it("shows a manager the odds, then wins, loses and gets sacked", () => {
  let won = 0,
    sacked = 0,
    years = 0;
  for (let seed = 1; seed <= 80; seed++) {
    const s = footballer(41, seed);
    stop(s, "age");
    join(s, "bell");
    for (; s.age < 60 && s.pitch!.role === "boss"; years++) {
      s.age++;
      s.energy = 95;
      pitchYear(s);
      expect(validPitch(s)).toBe(true);
    }
    won += s.pitch!.won;
    sacked += s.pitch!.sacked;
  }
  expect(won / years).toBeGreaterThan(0.08);
  expect(won / years).toBeLessThan(0.45);
  expect(sacked).toBeGreaterThan(15);
  expect(sacked).toBeLessThan(75);
});

it("rejects saves that could not have happened", () => {
  const bad = (change: (q: NonNullable<Life["pitch"]>) => void) => {
    const s = structuredClone(footballer());
    change(s.pitch!);
    return validPitch(s);
  };
  expect(bad(() => {})).toBe(true);
  expect(bad((q) => (q.role = "boss"))).toBe(false);
  expect(bad((q) => (q.knee = 101))).toBe(false);
  expect(bad((q) => (q.won = 1))).toBe(false);
  expect(bad((q) => q.deeds.push({ key: "nobody", age: 27, answer: 0 }))).toBe(
    false,
  );
  expect(bad((q) => q.deeds.push({ key: "wedding", age: 27, answer: 0 }))).toBe(
    false,
  );
});

it("keeps quiet in the fixed first life and near the end", () => {
  const s = reach("penalty", 8)!;
  expect(pitchBirthday(s)).not.toBeNull();
  expect(pitchBirthday({ ...s, seed: 42 })).toBeNull();
  expect(pitchBirthday({ ...s, end: s.age + 1 })).toBeNull();
});
