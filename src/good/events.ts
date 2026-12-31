import type { Choice, Life } from "../life";
import { elsewhere } from "../land/state";
import { quietYear, yearRoll } from "../storyMix";
import { clamp } from "../relationships/shared";
import { scenes, terms } from "./scenes";
import { causes, ends, note, settle, type Good } from "./state";

export function belongs(g: Good, key: string) {
  const group = scenes[key].group;
  return (
    (group === "people" && g.kind !== "secret") ||
    group === g.kind ||
    (group === "later" && g.end === key)
  );
}
function eligible(s: Life, key: string) {
  const g = s.good!;
  if (!belongs(g, key) || g.seen.some((d) => d.key === key || d.age === s.age))
    return false;
  if (g.end) return key === g.end && g.years > 0 && s.age >= g.until + 20;
  if (g.worked !== s.age - 1) return false;
  if (["miss", "appeal"].includes(key) && g.years < 3) return false;
  return true;
}
export function goodBirthday(s: Life): Choice | null {
  const g = s.good;
  if (
    !g ||
    s.seed === 42 ||
    s.missing === undefined ||
    s.age >= s.end ||
    elsewhere(s) ||
    s.late?.due.length
  )
    return null;
  let key: string;
  if (g.end) {
    if (!eligible(s, g.end)) return null;
    key = g.end;
  } else {
    if (quietYear(s, true) || yearRoll(s, "good:pace") >= 0.75) return null;
    const all = Object.keys(scenes).filter((k) => eligible(s, k));
    if (!all.length) return null;
    const own = all.filter((k) => scenes[k].group === g.kind);
    const pool = own.length && yearRoll(s, "good:local") < 0.55 ? own : all;
    key = pool[Math.floor(yearRoll(s, "good:scene") * pool.length)];
  }
  const scene = scenes[key];
  return {
    title: g.end ? "Twenty years on" : "Doing good",
    text:
      (g.end
        ? "At " + g.until + " you " + ends[g.end] + ". "
        : "From " + causes[g.kind][1] + ". ") + scene.text,
    options: Object.fromEntries(
      scene.answers.map(([label, effect], i) => [
        "good:ev:" + key + ":" + i,
        label + " · " + terms[effect],
      ]),
    ),
  };
}
export function answer(s: Life, id: string) {
  const g = s.good;
  const [, , key, n] = id.split(":");
  if (
    !g ||
    !Object.hasOwn(scenes, key) ||
    !["0", "1"].includes(n) ||
    id !== "good:ev:" + key + ":" + n ||
    !eligible(s, key)
  )
    return false;
  const [, effect, line] = scenes[key].answers[Number(n)];
  g.seen.push({ age: s.age, key, answer: Number(n) });
  note(s, line, effect === "joy" ? 6 : effect === "pay" ? 10 : 0);
  switch (effect) {
    case "grow":
      g.reach += 10;
      g.strain += 8;
      break;
    case "shrink":
      g.reach -= 6;
      g.strain -= 12;
      break;
    case "stand":
      g.trust += 12;
      g.reach -= 4;
      break;
    case "sell":
      g.reach += 18;
      g.dirt += 20;
      break;
    case "cost":
      s.cash -= 400;
      g.reach += 8;
      break;
    case "clean":
      g.dirt -= 20;
      g.reach -= 8;
      break;
    case "hurt":
      g.trust -= 15;
      g.strain -= 15;
      break;
    case "care":
      g.strain += 12;
      g.trust += 10;
      break;
    case "pay":
      s.cash -= 200;
      break;
    case "joy":
      break;
  }
  for (const k of ["reach", "strain", "dirt", "trust"] as const)
    g[k] = clamp(g[k]);
  if (!g.end) settle(s);
  return true;
}
