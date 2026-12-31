import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { roll } from "../storyMix";
import { clamp } from "../relationships/shared";
import { kinds, type Kind } from "./projects";
import { scenes } from "./scenes";

export const endings = {
  won: "proved it in public",
  bluff: "won with false evidence",
  sold: "sold the rights",
  hidden: "kept the discovery secret",
  caught: "faced fraud charges",
  lost: "came second",
  broke: "went broke",
  quit: "walked away",
};
export type End = keyof typeof endings;
export type Attempt = {
  kind: Kind;
  from: number;
  last: number;
  step: number;
  race: number;
  help: number;
  strings: number;
  doubt: number;
  bonus: number;
  stole: boolean;
  viral: boolean;
};
export type Quest = {
  on?: Attempt;
  past: (Attempt & { end: End; age: number })[];
  seen: { key: string; age: number; answer: number; kind: Kind }[];
};
export const available = (s: Life) =>
  s.age >= 16 && s.age < s.end && !elsewhere(s);
export function cast(s: Life, kind: Kind) {
  const pick = (role: string, names: string[]) =>
    names[Math.floor(roll(s.seed, "quest:" + kind + role) * names.length)];
  return {
    r: pick("r", ["Pellam", "Urwick", "Orsett"]),
    a: pick("a", ["Tolliver", "Kestell", "Verrall"]),
    p: pick("p", ["Durnell", "Fallowby", "Quillan"]),
  };
}
// What a patron has put in, and would like back if you give up.
export const advance = (o: Attempt) =>
  ({ 0: 0, 25: 2000, 50: 4000, 75: 5500 })[o.strings]!;
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function patience(s: Life, by: number) {
  if (s.dating) s.people.peer.trust = clamp(s.people.peer.trust + by);
}
export function finish(s: Life, end: End, text: string, mood: number) {
  const q = s.quest!,
    o = q.on!;
  q.past.push({ ...o, end, age: s.age });
  delete q.on;
  note(s, text, mood);
}
export function validQuest(s: Life) {
  const q = s.quest;
  if (q === undefined) return true;
  const obj = (v: unknown, count: number) =>
    !!v &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    Object.keys(v).length === count;
  const int = (n: number, max = 100, min = 0) =>
    Number.isInteger(n) && n >= min && n <= max;
  function valid(o: Attempt, age: number, count: number) {
    return (
      obj(o, count) &&
      kinds.includes(o.kind) &&
      int(o.from, age, 16) &&
      (o.last === 0 || int(o.last, age, o.from)) &&
      int(o.step, Math.min(5, o.last ? o.last - o.from + 1 : 0)) &&
      int(o.race, 100) &&
      int(o.help) &&
      [0, 25, 50, 75].includes(o.strings) &&
      (!o.strings || age >= 18) &&
      int(o.doubt) &&
      int(o.bonus, 25) &&
      typeof o.stole === "boolean" &&
      (!o.stole || (o.last >= 18 && o.last > o.from)) &&
      typeof o.viral === "boolean"
    );
  }
  if (
    !obj(q, q?.on === undefined ? 2 : 3) ||
    !Array.isArray(q.past) ||
    !Array.isArray(q.seen) ||
    q.past.length > kinds.length ||
    q.seen.length > Object.keys(scenes).length
  )
    return false;
  let after = 15;
  for (const o of q.past) {
    if (
      !o ||
      !int(o.age, s.age, 16) ||
      !valid(o, o.age, 13) ||
      o.from <= after ||
      typeof o.end !== "string" ||
      !Object.hasOwn(endings, o.end) ||
      (["won", "sold", "hidden", "bluff", "caught"].includes(o.end) &&
        o.step !== 5) ||
      (o.end === "won" && o.doubt > 0) ||
      (["caught", "bluff"].includes(o.end) && !o.doubt) ||
      (o.end === "lost") !== (o.race === 100)
    )
      return false;
    after = o.age;
  }
  if (
    q.on !== undefined &&
    (!valid(q.on, s.age, 11) || q.on.from <= after || q.on.race === 100)
  )
    return false;
  const runs = q.on ? [...q.past, q.on] : q.past;
  if (!runs.length || new Set(runs.map((o) => o.kind)).size !== runs.length)
    return false;
  return (
    q.seen.every((d, i) => {
      if (
        !obj(d, 4) ||
        typeof d.key !== "string" ||
        !Object.hasOwn(scenes, d.key) ||
        !int(d.answer, 1) ||
        !int(d.age, s.age, 16) ||
        (i && d.age <= q.seen[i - 1].age)
      )
        return false;
      const scene = scenes[d.key];
      if (scene.when === "later")
        return (
          d.kind === scene.kind &&
          q.past.some((o) => o.kind === d.kind && d.age >= o.age + 20 && o.last)
        );
      return (
        (scene.when === "people" || scene.when === d.kind) &&
        runs.some(
          (o) =>
            o.kind === d.kind &&
            o.from < d.age &&
            (!("age" in o) || d.age <= (o.age as number)),
        )
      );
    }) && new Set(q.seen.map((d) => d.key)).size === q.seen.length
  );
}
