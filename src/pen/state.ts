import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { offWorld } from "../orbit/state";
import { clamp, familyParents, known } from "../relationships/shared";
import { atSea } from "../sea/state";
import { roll, yearRoll } from "../storyMix";
import { validTie, type Tie } from "../ties";
import { scenes } from "./scenes";

// A life in writing: long books, and the people in them, after the first one in src/books.ts.
export const subjects = {
  mum: "Soup, Twice",
  dad: "A Man Measuring a Door",
  friend: "Half a Seat",
  peer: "The Cold Side of the Bed",
  town: "Bins on a Thursday",
  fog: "A Short History of Fog",
  murder: "Death of a Caretaker",
};
export type About = keyof typeof subjects;
// The ones with real people in them, who might read it.
export const real = ["mum", "dad", "friend", "peer", "town"] as const;
export const isReal = (about: About) =>
  (real as readonly string[]).includes(about);
export type Work = {
  about: About;
  // A partner’s name, because you may have another one by the time it’s out.
  who?: string;
  truth: boolean;
  began: number;
  pages: number;
  depth: number;
  // How often it’s been turned down.
  no: number;
};
export type Book = {
  about: About;
  who?: string;
  truth: boolean;
  began: number;
  out: number;
  quality: number;
  sold: number;
  self?: true;
  prize?: true;
};
export type Deed = { key: string; age: number; answer: number; won?: boolean };
export type Pen = {
  from: number;
  // How well known you are, and whether you believe you can do it.
  name: number;
  nerve: number;
  work?: Work;
  drawer?: Work & { shut: number };
  books: Book[];
  burnt: number;
  ghosts: number;
  deeds: Deed[];
  tie?: Tie;
  left?: number;
};
export const youngest = 18,
  started = 20,
  enough = 60;

export const here = (s: Life) => !elsewhere(s) && !atSea(s) && !offWorld(s);
export const canPen = (s: Life) =>
  s.age >= youngest &&
  s.age < s.end &&
  (!!s.pen || !!s.books?.catalogue.length) &&
  here(s);
export const begin = (s: Life): Pen => ({
  from: s.age,
  name: 5 + (s.books?.catalogue.length ?? 0) * 3,
  nerve: 50,
  books: [],
  burnt: 0,
  ghosts: 0,
  deeds: [],
});
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export const chance = (s: Life, tag: string) => yearRoll(s, "pen:" + tag);
// Works through the whole list before a line comes round again.
export const pick = (s: Life, tag: string, lines: string[]) =>
  lines[(s.age + Math.floor(roll(s.seed, "pen:" + tag) * 97)) % lines.length];
export const did = (q: Pen | undefined, key: string, answer?: number) =>
  q?.deeds.find(
    (d) => d.key === key && (answer === undefined || d.answer === answer),
  );
export const partner = (s: Life) =>
  s.dating && known(s, "peer") ? s.people.peer : null;
export const book = (q: Pen, about: About) =>
  q.books.find((b) => b.about === about);
export const title = (b: { about: About }) => `“${subjects[b.about]}”`;
export const alive = (s: Life, id: "mum" | "dad") =>
  s.people[id].lostAt > s.age;
// A subject can only be written once, and needs somebody to write about.
export function open(s: Life, about: About) {
  const q = s.pen!;
  if (book(q, about) || q.drawer?.about === about) return false;
  if (about === "mum" || about === "dad")
    return familyParents(s).includes(about);
  return about !== "peer" || !!partner(s);
}
export const quality = (s: Life, w: Work) =>
  Math.round(
    clamp(
      w.pages * 0.35 +
        w.depth * 0.6 +
        (w.truth && isReal(w.about) ? 10 : 0) +
        s.skill * 0.15,
    ),
  );
export const yesOdds = (s: Life, w: Work) =>
  Math.round(
    Math.min(95, Math.max(8, quality(s, w) * 0.85 + s.pen!.name * 0.25)),
  );

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validPen(s: Life) {
  const q = s.pen;
  if (q === undefined) return true;
  if (
    !q ||
    typeof q !== "object" ||
    !whole(q.from, youngest, s.age) ||
    !s.books?.catalogue?.length ||
    !Array.isArray(q.books) ||
    !Array.isArray(q.deeds)
  )
    return false;
  const seen = new Set<About>();
  const subject = (b: { about: About; who?: string; truth: boolean }) => {
    if (
      !b ||
      typeof b.about !== "string" ||
      !Object.hasOwn(subjects, b.about) ||
      seen.has(b.about) ||
      typeof b.truth !== "boolean" ||
      (b.truth && !isReal(b.about)) ||
      (b.about === "peer" ? typeof b.who !== "string" : b.who !== undefined)
    )
      return false;
    seen.add(b.about);
    return true;
  };
  const draft = (w: Work) =>
    subject(w) &&
    whole(w.began, q.from, s.age) &&
    whole(w.pages, 0, 100) &&
    whole(w.depth, 0, 60) &&
    whole(w.no, 0, s.age - w.began + 1);
  let out = q.from - 1,
    last = q.from - 1;
  return (
    [q.name, q.nerve].every((n) => whole(n, 0, 100)) &&
    whole(q.burnt, 0, s.age - q.from + 2) &&
    whole(q.ghosts, 0, s.age - q.from + 1) &&
    (q.left === undefined ||
      (q.work === undefined && whole(q.left, q.from, s.age))) &&
    q.books.every((b) => {
      const ok =
        subject(b) &&
        whole(b.began, q.from, s.age) &&
        whole(b.out, Math.max(b.began, out), s.age) &&
        whole(b.quality, 0, 100) &&
        whole(b.sold, 0, 1e6) &&
        [undefined, true].includes(b.self) &&
        [undefined, true].includes(b.prize);
      out = b?.out;
      return ok;
    }) &&
    (q.work === undefined || draft(q.work)) &&
    (q.drawer === undefined ||
      (draft(q.drawer) &&
        q.drawer.pages >= started &&
        whole(q.drawer.shut, q.drawer.began, s.age))) &&
    validTie(s, q.tie, q.from) &&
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
