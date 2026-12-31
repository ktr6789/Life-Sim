import type { Life } from "../life";
import { scenes } from "./scenes";

// Moments where one path ran into another. Each happens once.
export type Crossed = { key: string; age: number; answer: number }[];
export function validCrossed(s: Life) {
  const list = s.crossed;
  if (list === undefined) return true;
  if (!Array.isArray(list) || !list.length) return false;
  const known = new Set<string>();
  let last = 15;
  // It only checks the list. Ships sink and children leave, and it still happened.
  return list.every((d) => {
    if (
      !d ||
      typeof d !== "object" ||
      Object.keys(d).length !== 3 ||
      typeof d.key !== "string" ||
      !Object.hasOwn(scenes, d.key) ||
      known.has(d.key) ||
      (d.answer !== 0 && d.answer !== 1) ||
      !Number.isInteger(d.age) ||
      d.age <= last ||
      d.age > s.age
    )
      return false;
    known.add(d.key);
    last = d.age;
    return true;
  });
}
export const crossStories = (s: Life) =>
  (s.crossed ?? []).map((d) => scenes[d.key].told[d.answer]);
export const crossNotice = (s: Life) =>
  (s.crossed ?? [])
    .map((d) => scenes[d.key].notice?.[d.answer])
    .filter((line) => !!line)
    .at(-1) ?? null;
