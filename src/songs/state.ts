import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { offWorld } from "../orbit/state";
import { clamp, known } from "../relationships/shared";
import { atSea } from "../sea/state";
import { roll, yearRoll } from "../storyMix";
import { validTie, type Tie } from "../ties";
import { scenes } from "./scenes";

// A life in music, built on the singles, albums and shows in src/music.ts.
export const roles = {
  artist: "Artist",
  producer: "Producer",
  label: "Running a label",
  teacher: "Teacher",
  free: "Out of music",
};
export type Role = keyof typeof roles;
export type Job = Exclude<Role, "artist" | "free">;
export const plans = {
  odd: { name: "Sign somebody strange", hit: 18, win: 45000, lose: 9000 },
  safe: { name: "Sign somebody pleasant", hit: 42, win: 15000, lose: 7000 },
  old: { name: "Reissue old records", hit: 75, win: 5000, lose: 3000 },
};
export type Plan = keyof typeof plans;
export type Deed = {
  key: string;
  age: number;
  answer: number;
  // Only when the answer was a gamble.
  won?: boolean;
};
export type Muse = {
  from: number;
  role: Role;
  moved: number;
  // The harm done to your hearing. 0 is none and 100 is the end of it.
  ears: number;
  // How well known you are, and what other musicians say about you.
  name: number;
  word: number;
  // How much of your music career has already been counted.
  shows: number;
  songs: number;
  stopped?: { age: number; how: "choice" | "ears" };
  comeback?: true;
  plan?: Plan;
  years: Record<Job, number>;
  hits: number;
  folded?: true;
  deeds: Deed[];
  tie?: Tie;
  left?: number;
};
export const youngest = 18;
export const jobs = ["producer", "label", "teacher"] as const;

export const here = (s: Life) => !elsewhere(s) && !atSea(s) && !offWorld(s);
export const canMuse = (s: Life) =>
  s.age >= youngest &&
  s.age < s.end &&
  (!!s.muse || !!s.music?.catalogue.length) &&
  here(s);
export const begin = (s: Life): Muse => ({
  from: s.age,
  role: "artist",
  moved: s.age,
  ears: Math.min(25, s.music?.shows ?? 0),
  name: Math.min(40, 4 + Math.floor((s.music?.fans ?? 0) / 150)),
  word: 50,
  shows: s.music?.shows ?? 0,
  songs: s.music?.catalogue.length ?? 0,
  years: { producer: 0, label: 0, teacher: 0 },
  hits: 0,
  deeds: [],
});
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export const chance = (s: Life, tag: string) => yearRoll(s, "muse:" + tag);
// Works through the whole list before a line comes round again.
export const pick = (s: Life, tag: string, lines: string[]) =>
  lines[(s.age + Math.floor(roll(s.seed, "muse:" + tag) * 97)) % lines.length];
export const did = (q: Muse | undefined, key: string, answer?: number) =>
  q?.deeds.find(
    (d) => d.key === key && (answer === undefined || d.answer === answer),
  );
export const partner = (s: Life) =>
  s.dating && known(s, "peer") ? s.people.peer : null;
// Still at it: something released in the last few years.
export const active = (s: Life) =>
  s.muse?.role === "artist" &&
  (s.music?.catalogue.at(-1)?.age ?? 0) >= s.age - 3;

export function move(s: Life, role: Role) {
  const q = s.muse!;
  q.role = role;
  q.moved = s.age;
  if (role === "label") q.plan = "safe";
  else delete q.plan;
}
export function stop(s: Life, how: "choice" | "ears") {
  s.muse!.stopped = { age: s.age, how };
  move(s, "free");
}

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validMuse(s: Life) {
  const q = s.muse;
  if (q === undefined) return true;
  if (
    !q ||
    typeof q !== "object" ||
    !whole(q.from, youngest, s.age) ||
    !s.music?.catalogue?.length ||
    !q.years ||
    !Array.isArray(q.deeds)
  )
    return false;
  const { stopped } = q;
  let last = q.from - 1;
  return (
    Object.hasOwn(roles, q.role) &&
    whole(q.moved, q.from, s.age) &&
    [q.ears, q.name, q.word].every((n) => whole(n, 0, 100)) &&
    whole(q.shows, 0, s.music.shows) &&
    whole(q.songs, 0, s.music.catalogue.length) &&
    (stopped === undefined
      ? q.role === "artist"
      : !!stopped &&
        q.role !== "artist" &&
        whole(stopped.age, q.from, s.age) &&
        ["choice", "ears"].includes(stopped.how)) &&
    (q.comeback === undefined || q.comeback === true) &&
    (q.folded === undefined || q.folded === true) &&
    (q.role === "label"
      ? typeof q.plan === "string" && Object.hasOwn(plans, q.plan)
      : q.plan === undefined) &&
    jobs.every((k) => whole(q.years[k], 0, s.age - q.from)) &&
    jobs.reduce((sum, k) => sum + q.years[k], 0) <= s.age - q.from &&
    whole(q.hits, 0, q.years.label) &&
    validTie(s, q.tie, q.from) &&
    (q.left === undefined ||
      (q.role === "free" && whole(q.left, q.from, s.age))) &&
    // At most one scene a year, each once, and nothing comes back before its time.
    q.deeds.every((d, i) => {
      if (
        !d ||
        typeof d.key !== "string" ||
        !Object.hasOwn(scenes, d.key) ||
        !whole(d.age, last + 1, s.age) ||
        !whole(d.answer, 0, 2) ||
        ![undefined, true, false].includes(d.won) ||
        q.deeds.findIndex((e) => e?.key === d.key) !== i
      )
        return false;
      last = d.age;
      const { after } = scenes[d.key];
      if (!after) return true;
      const cause = q.deeds.find((e) => e.key === after.key);
      return (
        !!cause &&
        cause.age + after.years <= d.age &&
        (after.answers?.includes(cause.answer) ?? true) &&
        (after.won === undefined || cause.won === after.won)
      );
    })
  );
}
