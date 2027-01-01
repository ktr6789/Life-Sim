import type { Choice, Life } from "../life";
import { clamp, money } from "../relationships/shared";
import { quietYear, roll } from "../storyMix";
import { scenes, settle, type Answer, type Fx } from "./scenes";
import { chance, did, here, partner, type Pitch } from "./state";

export const prefix = "pitch:ev:";
const pace = 0.45;

export function ready(s: Life, key: string) {
  const q = s.pitch;
  const scene = scenes[key];
  if (!q || !here(s) || did(q, key) || q.deeds.at(-1)?.age === s.age)
    return false;
  const { after } = scene;
  if (after) {
    const cause = did(q, after.key);
    if (
      !cause ||
      s.age < cause.age + after.years ||
      (after.answers && !after.answers.includes(cause.answer)) ||
      (after.won !== undefined && cause.won !== after.won)
    )
      return false;
  } else if (q.left !== undefined && key !== "nine" && key !== "good")
    return false;
  return scene.when?.(s, q) ?? true;
}
// Every price, gain and risk goes on the button.
function label(a: Answer) {
  return [
    a.label,
    a.cash && (a.cash < 0 ? money(-a.cash) : "earn " + money(a.cash)),
    a.energy && a.energy + " energy",
    a.odds !== undefined && a.odds + "% chance",
    a.lose?.cash && a.lose.cash < 0 && "or pay " + money(-a.lose.cash),
  ]
    .filter(Boolean)
    .join(" · ");
}
export function present(s: Life, key: string): Choice | null {
  if (!ready(s, key)) return null;
  const { title, text, answers } = scenes[key].scene(s, s.pitch!);
  const options: Record<string, string> = {};
  answers.forEach((a, i) => {
    if ((a.energy ?? 0) > s.energy) return;
    if (!a.owe && (a.cash ?? 0) < 0 && -a.cash! > s.cash) return;
    options[`${prefix}${key}:${i}`] = label(a);
  });
  return { title, text, options };
}
export function pitchBirthday(s: Life): Choice | null {
  const q = s.pitch;
  if (
    !q ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.age >= s.end - 1 ||
    s.late?.due.length
  )
    return null;
  const open = Object.keys(scenes).filter((key) => ready(s, key));
  const owed = open.find((key) => scenes[key].after || scenes[key].soon);
  if (owed) return present(s, owed);
  if (quietYear(s, true) || chance(s, "pace") >= pace) return null;
  const pool = open.filter(
    (key) => roll(s.seed, "pitch:" + key) < (scenes[key].odds ?? 1),
  );
  return pool.length
    ? present(s, pool[Math.floor(chance(s, "pick") * pool.length)])
    : null;
}
function apply(s: Life, q: Pitch, fx: Fx) {
  s.cash += fx.cash ?? 0;
  s.energy = clamp(s.energy - (fx.energy ?? 0));
  s.mood = clamp(s.mood + (fx.mood ?? 0));
  s.fitness = clamp(s.fitness + (fx.fit ?? 0));
  for (const k of ["knee", "name", "room"] as const)
    q[k] = clamp(q[k] + (fx[k] ?? 0));
  if (q.club) {
    q.club.squad = clamp(q.club.squad + (fx.squad ?? 0));
    // Only a bad season can get you the sack.
    q.club.board = Math.max(1, clamp(q.club.board + (fx.board ?? 0)));
  }
  const p = partner(s);
  if (p && fx.love) p.closeness = clamp(p.closeness + fx.love);
  fx.do?.();
}
export function answerScene(s: Life, id: string) {
  const [key, n] = id.slice(prefix.length).split(":");
  if (!Object.hasOwn(scenes, key)) return false;
  if (!Object.hasOwn(present(s, key)?.options ?? {}, id)) return false;
  const q = s.pitch!;
  const a = scenes[key].scene(s, q).answers[Number(n)];
  const won = a.odds === undefined ? undefined : chance(s, key) * 100 < a.odds;
  const { line } = won === false ? a.lose! : a;
  q.deeds.push({
    key,
    age: s.age,
    answer: Number(n),
    ...(won === undefined ? {} : { won }),
  });
  s.log.push({ age: s.age, text: line });
  // The price is paid either way. Winnings aren’t.
  if (won === false)
    apply(s, q, {
      ...a.lose!,
      energy: a.energy,
      cash: Math.min(0, a.cash ?? 0) + (a.lose!.cash ?? 0),
    });
  else apply(s, q, a);
  settle(s, key, Number(n), won);
  return true;
}
