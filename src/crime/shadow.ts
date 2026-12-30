import type { Life } from "../life";
import { rackets, type Racket } from "./state";

// What crime does to someone who may never have broken the law. Kept apart from s.crime,
// because having that record means the player is an offender.
export const wrongKinds = [
  "burgled",
  "mugged",
  "scammed",
  "stalked",
  "hurt",
  "witness",
] as const;
const stages = [
  "police",
  "quiet",
  "revenge",
  "trial",
  "freed",
  "sold",
  "done",
] as const;
const results = [
  "guilty",
  "acquitted",
  "unsolved",
  "silent",
  "revenge",
  "sold",
] as const;
export type Wrong = {
  kind: (typeof wrongKinds)[number];
  age: number;
  // The person who did it, and someone close to you if they were the one hurt.
  who: string;
  close?: string;
  // What it cost you, for the insurance claim.
  loss?: number;
  stage: (typeof stages)[number];
  due: number;
  result?: (typeof results)[number];
};
const answers = ["signed", "refused", "told", "press", "done"] as const;
const endings = [
  "blamed",
  "truth",
  "lied",
  "won",
  "lost",
  "paid",
  "silent",
] as const;
export type Shadow = {
  wrongs: Wrong[];
  // Something your employer hid, and what you did about it.
  work?: {
    track: string;
    age: number;
    stage: (typeof answers)[number];
    due: number;
    end?: (typeof endings)[number];
  };
  // What a parent's crimes left behind.
  house?: {
    parent: string;
    cast: { crew: string; rival: string; mate: string; police: string };
    due: number;
    pending: Legacy[];
    rackets: Racket[];
    money: number;
    seen: string[];
  };
};
export const legacies = ["crew", "box", "enemies", "shame"] as const;
export type Legacy = (typeof legacies)[number];

const whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
const text = (x: unknown) =>
  typeof x === "string" && x.length > 0 && x.length <= 200;
const oneOf = (list: readonly string[], x: unknown) =>
  typeof x === "string" && list.includes(x);
export function validShadow(s: Life) {
  const d = s.shadow;
  if (d === undefined) return true;
  const past = (n: unknown) => whole(n) && (n as number) <= s.age;
  const w = d?.work;
  const h = d?.house;
  return (
    !!d &&
    s.age >= 18 &&
    Array.isArray(d.wrongs) &&
    d.wrongs.length <= 2 &&
    d.wrongs.every(
      (x) =>
        !!x &&
        oneOf(wrongKinds, x.kind) &&
        past(x.age) &&
        text(x.who) &&
        (x.close === undefined || text(x.close)) &&
        (x.loss === undefined || whole(x.loss)) &&
        oneOf(stages, x.stage) &&
        whole(x.due) &&
        (x.result === undefined || oneOf(results, x.result)),
    ) &&
    (w === undefined ||
      (!!w &&
        text(w.track) &&
        past(w.age) &&
        oneOf(answers, w.stage) &&
        whole(w.due) &&
        (w.end === undefined || oneOf(endings, w.end)))) &&
    (h === undefined ||
      (!!h &&
        text(h.parent) &&
        !!h.cast &&
        [h.cast.crew, h.cast.rival, h.cast.mate, h.cast.police].every(text) &&
        whole(h.due) &&
        whole(h.money) &&
        Array.isArray(h.pending) &&
        h.pending.length <= legacies.length &&
        h.pending.every((k) => oneOf(legacies, k)) &&
        Array.isArray(h.rackets) &&
        new Set(h.rackets).size === h.rackets.length &&
        h.rackets.every((r) => oneOf(Object.keys(rackets), r)) &&
        Array.isArray(h.seen) &&
        h.seen.length <= 20 &&
        h.seen.every(text)))
  );
}
export const shadow = (s: Life): Shadow => (s.shadow ??= { wrongs: [] });
