import type { Choice, Life } from "./life";
import { memory, onlyPromised, restYear, yearRoll } from "./storyMix";
export { restYear };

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
  // You’ve chosen how to go about it, which makes it a path of yours, so it rests as little as one.
  mine?: boolean;
  ask: (pass: Pass) => Choice | null;
};
// How long a silence each setting puts up with.
const patience = { quiet: 72, normal: 60 };
const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;

// The paths you’ve chosen also share one place. What any of them promised comes first, in a fixed
// order. Then, unless it’s a year to rest, each year draws its own order, and the one that
// asked last time waits behind the others. Whatever is put off stays in its path and comes round again.
// An ID is what the path’s answers start with. Paths that already share a place list them all.
export type Path = [id: string, ask: () => Choice | null];
export function pathTurns(s: Life, paths: Path[]) {
  const first = (list: Path[], ask: (path: Path[1]) => Choice | null) => {
    for (const [, path] of list) {
      const choice = ask(path);
      if (choice) return choice;
    }
    return null;
  };
  if (!mixed(s)) return first(paths, (path) => path());
  const promised = first(paths, onlyPromised);
  if (promised || restYear(s, true)) return promised;
  const order = paths
    .map((path) => ({ path, draw: yearRoll(s, "paths:" + path[0]) }))
    .sort((a, b) => a.draw - b.draw)
    .map(({ path }) => path);
  const again = order.filter(([id]) => id.split("|").includes(s.asker ?? ""));
  return first([...order.filter((p) => !again.includes(p)), ...again], (path) =>
    path(),
  );
}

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
  const mine = restYear(s, true);
  const limit = patience[s.pace === "quiet" ? "quiet" : "normal"];
  const list = turns
    .map((t, i) => ({
      t,
      silence: waited(t) * (t.close || 1) + yearRoll(s, "turn:" + i),
    }))
    .filter(
      ({ t, silence }) =>
        !(t.mine ? mine : rest) || (t.close && silence >= limit),
    )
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
  // Every path’s answers start with its own name.
  const [id, more] = Object.keys(s.choice?.options ?? {})[0]?.split(":") ?? [];
  if (more !== undefined && isAsker(id)) s.asker = id;
  else delete s.asker;
}
const isAsker = (id: unknown) =>
  typeof id === "string" && /^[a-zA-Z]{1,20}$/.test(id);
export const validAsker = (s: Life) =>
  s.asker === undefined || (s.age >= 18 && isAsker(s.asker));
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
