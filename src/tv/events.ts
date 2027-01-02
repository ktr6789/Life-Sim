import type { Choice, Life } from "../life";
import { quietYear } from "../storyMix";
import { affordable, context, label, settle } from "./context";
import { chance, here } from "./state";
import { visits } from "./scenes";

function visitChoice(s: Life, key: string): Choice {
  const c = context(s),
    v = visits[key];
  const options: Record<string, string> = {};
  v.options(c).forEach((o, i) => {
    if (affordable(s, o)) options[`tv:event:${key}:${i}`] = label(s, o);
  });
  return { title: v.title, text: v.text(c), options };
}
// Everything that could happen this year, before luck has a say.
export function open(s: Life) {
  const c = context(s);
  return Object.keys(visits).filter((key) => {
    const { when, after } = visits[key];
    if (c.answer(key) !== undefined) return false;
    if (after) {
      const was = s.tv!.seen.find((x) => x.key === after[0]);
      if (
        !was ||
        (after[1] !== null && was.answer !== after[1]) ||
        s.age < was.age + after[2]
      )
        return false;
    }
    return !when || !!when(c);
  });
}
export function tvBirthday(s: Life): Choice | null {
  const m = s.tv;
  if (
    !m ||
    !here(s) ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.late?.due.length ||
    m.seen.at(-1)?.age === s.age
  )
    return null;
  const keys = open(s);
  const soon = keys.find((k) => visits[k].soon);
  if (soon) return visitChoice(s, soon);
  if (quietYear(s, !!m.post)) return null;
  const scandal = keys.filter((k) => k.startsWith("break_"));
  if (scandal.length && chance(s, "break") < 12)
    return visitChoice(s, scandal[0]);
  const rest = keys.filter((k) => !k.startsWith("break_"));
  if (!rest.length || chance(s, "visit") >= (m.post ? 32 : 14)) return null;
  // What you did years ago comes back before anything new does.
  const owed = rest.filter((k) => visits[k].after);
  const pool = owed.length ? owed : rest;
  return visitChoice(
    s,
    pool[Math.floor((chance(s, "which") * pool.length) / 100)],
  );
}
export function answer(s: Life, id: string) {
  const [, , key, i] = id.split(":");
  const m = s.tv;
  if (
    !m ||
    !here(s) ||
    !Object.hasOwn(visits, key) ||
    !/^[0-2]$/.test(i) ||
    !open(s).includes(key)
  )
    return false;
  const c = context(s);
  const o = visits[key].options(c)[Number(i)];
  if (!o || !affordable(s, o)) return false;
  m.seen.push({ key, age: s.age, answer: Number(i) });
  settle(
    c,
    o,
    o.odds === undefined || chance(s, "event:" + key) < o.odds,
    visits[key].title,
  );
  return true;
}
