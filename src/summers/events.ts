import type { Choice, Life } from "../life";
import { clamp, money } from "../relationships/shared";
import { quietYear, roll } from "../storyMix";
import { scenes, type Answer, type Fx } from "./scenes";
import {
  canSummer,
  chance,
  did,
  groups,
  there,
  warm,
  type Summers,
} from "./state";

export const prefix = "same:ev:";
// How often something happens while you’re there, and how often there’s post.
const pace = 0.55;

export function ready(s: Life, key: string) {
  const q = s.summers;
  const scene = scenes[key];
  if (!q || !canSummer(s) || did(q, key) || q.deeds.at(-1)?.age === s.age)
    return false;
  if (scene.at && scene.at !== q.place) return false;
  if (!scene.post && !there(s, q)) return false;
  if (q.gone && !scene.late) return false;
  const { after } = scene;
  if (after) {
    const cause = did(q, after.key);
    if (
      !cause ||
      s.age < cause.age + after.years ||
      (after.answers && !after.answers.includes(cause.answer))
    )
      return false;
  }
  return scene.when?.(s, q) ?? true;
}
// Every price, gain and risk goes on the button.
function label(a: Answer) {
  return [
    a.label,
    a.cash && (a.cash < 0 ? money(-a.cash) : "earn " + money(a.cash)),
    a.energy && a.energy + " energy",
    a.odds !== undefined && a.odds + "% chance",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function present(s: Life, key: string): Choice | null {
  if (!ready(s, key)) return null;
  const { title, text, answers } = scenes[key].scene(s, s.summers!);
  const options: Record<string, string> = {};
  answers.forEach((a, i) => {
    if ((a.energy ?? 0) > s.energy) return;
    if (!a.owe && (a.cash ?? 0) < 0 && -a.cash! > s.cash) return;
    options[`${prefix}${key}:${i}`] = label(a);
  });
  return { title, text, options };
}
const isOwed = (key: string) => scenes[key].after || scenes[key].soon;
// What’s waiting for you there. Things you set in motion come first.
export function arrival(s: Life): Choice | null {
  const open = Object.keys(scenes).filter(
    (key) => !scenes[key].post && ready(s, key),
  );
  const owed = open.find(isOwed);
  if (owed) return present(s, owed);
  if (quietYear(s, true) || chance(s, "pace") >= pace) return null;
  const pool = open.filter(
    (key) => roll(s.seed, "same:" + key) < (scenes[key].odds ?? 1),
  );
  return pool.length
    ? present(s, pool[Math.floor(chance(s, "pick") * pool.length)])
    : null;
}
// Letters find you at home. A summer that’s booked itself is here as well.
export function summerBirthday(s: Life): Choice | null {
  const q = s.summers;
  if (
    !q ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.age >= s.end - 1 ||
    s.late?.due.length
  )
    return null;
  const letter = Object.keys(scenes).find(
    (key) => scenes[key].post && ready(s, key),
  );
  return letter ? present(s, letter) : there(s, q) ? arrival(s) : null;
}
function apply(s: Life, q: Summers, fx: Fx) {
  s.cash += fx.cash ?? 0;
  s.energy = clamp(s.energy - (fx.energy ?? 0));
  s.mood = clamp(s.mood + (fx.mood ?? 0));
  s.fitness = clamp(s.fitness + (fx.fit ?? 0));
  for (const k of ["edge", "yours"] as const) q[k] = clamp(q[k] + (fx[k] ?? 0));
  for (const g of groups) if (fx[g]) warm(s, [g], fx[g]);
  fx.do?.();
}
export function answerScene(s: Life, id: string) {
  const [key, n] = id.slice(prefix.length).split(":");
  if (!Object.hasOwn(scenes, key)) return false;
  if (!Object.hasOwn(present(s, key)?.options ?? {}, id)) return false;
  const q = s.summers!;
  const a = scenes[key].scene(s, q).answers[Number(n)];
  const won = a.odds === undefined ? undefined : chance(s, key) * 100 < a.odds;
  const lost = won === false ? a.lose! : null;
  q.deeds.push({
    key,
    age: s.age,
    answer: Number(n),
    ...(won === undefined ? {} : { won }),
  });
  s.log.push({ age: s.age, text: (lost ?? a).line });
  apply(s, q, lost ? { ...lost, energy: a.energy, cash: a.cash } : a);
  return true;
}
