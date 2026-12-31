import type { Choice, Life } from "./life";
import { yearRoll } from "./storyMix";

// Whose turn it is (D143). Love, children, work, friends and the street share one place in the year
// for scenes nobody asked for. Whoever has waited longest goes first, and the place is more likely
// to stay empty when the last few birthdays all wanted something. Nothing you set in motion, and
// nothing with a date on it, comes through here. That’s asked first, as `owed`, and always arrives.
export type Pass = "owed" | "fresh";
export type Turn = {
  // When this part of life last had a scene.
  last?: number;
  // Somebody is there to be neglected, so their waiting counts for more and a long silence ends
  // whatever sort of year it is. Children only grow up once, so they count for most.
  // Choosing how to love, work or be a friend is asking to hear more about it.
  close?: number;
  ask: (pass: Pass) => Choice | null;
};
const memory = 4;
// The share of birthdays each setting steers towards, and how long a silence it puts up with.
// Something every year never rests.
const aims = { quiet: 0.35, normal: 0.75 };
const patience = { quiet: 72, normal: 24 };
const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;

// How full life has been lately: 0 when nobody’s asked for anything, 1 when every birthday did.
const fullness = (s: Life) =>
  (s.asked ?? []).filter((age) => age < s.age && age >= s.age - memory).length /
  memory;
// Even odds of a rest when life is as full as you asked for, and longer or shorter odds either side.
export const restYear = (s: Life) =>
  mixed(s) &&
  s.pace !== "busy" &&
  yearRoll(s, "pace") < 0.5 + 2 * (fullness(s) - aims[s.pace ?? "normal"]);

export function owed(turns: Turn[]) {
  for (const { ask } of turns) {
    const choice = ask("owed");
    if (choice) return choice;
  }
  return null;
}
export function takeTurns(s: Life, turns: Turn[]) {
  if (!mixed(s)) return null;
  const waited = (t: Turn) => s.age - (t.last ?? 18);
  const rest = restYear(s);
  const limit = patience[s.pace === "quiet" ? "quiet" : "normal"];
  const list = turns
    .map((t, i) => ({
      t,
      silence: waited(t) * (t.close || 1) + yearRoll(s, "turn:" + i),
    }))
    .filter(({ t, silence }) => !rest || (t.close && silence >= limit))
    .sort((a, b) => b.silence - a.silence);
  for (const { t } of list) {
    const choice = t.ask("fresh");
    if (choice) return choice;
  }
  return null;
}

// Called when a birthday is over, to remember whether it asked for anything.
export function rememberYear(s: Life) {
  if (!mixed(s) || s.age < 18) return;
  const asked = (s.asked ?? []).filter((age) => age > s.age - memory);
  if (s.choice) asked.push(s.age);
  if (asked.length) s.asked = asked;
  else delete s.asked;
}
export function validAsked(s: Life) {
  const list = s.asked;
  return (
    list === undefined ||
    (Array.isArray(list) &&
      list.length > 0 &&
      list.length <= memory &&
      list.every(
        (age, i) =>
          Number.isInteger(age) &&
          age >= 18 &&
          age <= s.age &&
          (i === 0 || age > list[i - 1]),
      ))
  );
}
