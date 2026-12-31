import { current as overseas } from "../abroad/state";
import { communal } from "../belief/state";
import { away, inside } from "../crime/state";
import type { Life } from "../life";
import { changeHome } from "../neighbours";
import {
  bigHouse,
  clamp,
  currentHousing,
  money,
} from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";

// Scenes in which the place you live is the point. The home itself is kept wherever it already was.
export type Rooms = {
  seen: string[];
  due: { key: string; age: number }[];
  // What you did about it, for the story of your life.
  deeds: string[];
  last?: number;
};
export const price = 120000;
// Whoever buys a house like that in a hurry knows why it’s for sale.
export const resale = 95000;

const word = (x: unknown) =>
  typeof x === "string" && x.length > 0 && x.length <= 40;
const list = (x: unknown, max: number, ok: (k: any) => boolean) =>
  Array.isArray(x) && x.length <= max && x.every(ok);
export function validRooms(s: Life) {
  if (s.home === bigHouse && s.mortgage !== undefined) return false;
  const r = s.rooms;
  if (r === undefined) return true;
  return (
    !!r &&
    typeof r === "object" &&
    !Array.isArray(r) &&
    s.age >= 18 &&
    Object.keys(r).every((k) => ["seen", "due", "deeds", "last"].includes(k)) &&
    list(r.seen, 60, word) &&
    new Set(r.seen).size === r.seen.length &&
    list(r.deeds, 60, word) &&
    list(
      r.due,
      20,
      (d) =>
        !!d &&
        typeof d === "object" &&
        Object.keys(d).length === 2 &&
        word(d.key) &&
        Number.isSafeInteger(d.age) &&
        d.age >= 18 &&
        d.age <= 130,
    ) &&
    (r.last === undefined ||
      (Number.isSafeInteger(r.last) && r.last >= 18 && r.last <= s.age))
  );
}
export const begin = (s: Life): Rooms =>
  (s.rooms ??= { seen: [], due: [], deeds: [] });
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const chance = (s: Life, tag: string) => yearRoll(s, "rooms:" + tag);
export const arises = (s: Life, key: string) =>
  roll(s.seed, "rooms:" + key) < 0.8 && chance(s, key) < 0.45;
export const did = (s: Life, key: string) => !!s.rooms?.deeds.includes(key);
export const deed = (s: Life, key: string) => {
  const r = begin(s);
  if (!r.deeds.includes(key) && r.deeds.length < 60) r.deeds.push(key);
};
export const later = (s: Life, key: string, years: number) => {
  const r = begin(s);
  if (r.due.length < 20 && !r.due.some((d) => d.key === key))
    r.due.push({ key, age: Math.min(130, s.age + years) });
};

export type Where =
  | "farm"
  | "boat"
  | "squat"
  | "share"
  | "abroad"
  | "cell"
  | "big"
  | "room"
  | "other";
// Where you actually sleep. The lives that take you out of town come first.
export function where(s: Life): Where | undefined {
  if (inside(s) || away(s) || s.late?.place) return undefined;
  if (overseas(s)) return "abroad";
  if (communal(s)) return s.belief!.road === "cloister" ? "cell" : undefined;
  if (s.dropout)
    return s.dropout.path === "road" && s.dropout.ride === "boat"
      ? "boat"
      : undefined;
  if (s.home === "Printworks squat") return "squat";
  const home = currentHousing(s);
  if (home === "farm") return s.land?.on?.way === "squat" ? "squat" : "farm";
  if (home === "share" || home === "big") return home;
  return home === "temporary" ? "room" : "other";
}

export const upkeep = (s: Life) => (s.living ? 1500 : 2300);
export const bigWorth = (s: Life) =>
  s.home === bigHouse && s.age < s.end ? resale : 0;
export function buy(s: Life) {
  const hidden = Math.min(price, s.crime?.stash ?? 0);
  if (hidden) s.crime!.stash -= hidden;
  s.cash -= price - hidden;
  s.home = bigHouse;
  changeHome(s);
  deed(s, "big");
}
export const means = (s: Life) => Math.max(0, s.cash) + (s.crime?.stash ?? 0);
// Runs after every action. Leaving the house by any door settles what happens to it.
export function reconcileRooms(prev: Life, s: Life) {
  if (s.age >= s.end) {
    if (prev.home === bigHouse && prev.age < prev.end)
      note(
        s,
        "Two people with clipboards came about the house. They were very polite to the gates.",
      );
    return;
  }
  if (prev.home !== bigHouse || s.home === bigHouse || prev.age >= prev.end)
    return;
  if (away(s))
    note(
      s,
      "The court took the big house. The list of contents ran to forty pages, and most of them said “chair”.",
    );
  else {
    s.cash += resale;
    note(
      s,
      `You sold the big house to somebody who didn’t ask either, for ${money(resale)}. They counted the rooms twice and got the same wrong number that you had.`,
    );
  }
}
