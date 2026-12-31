import type { Choice, Life } from "../life";
import { current as overseas } from "../abroad/state";
import { quietYear, roll } from "../storyMix";
import { apply, terms } from "./effects";
import { context, say, scenes } from "./scenes";
import { chance, elsewhere, mixed, note } from "./state";

const prefix = "rich:ev:";
function ready(s: Life, key: string) {
  const r = s.rich!;
  const scene = scenes[key];
  if (!scene || (!scene.again && r.seen.some((d) => d.key === key)))
    return false;
  if (r.fell ? !scene.fell : scene.fell === true) return false;
  return !scene.when || scene.when(context(s));
}
export function present(s: Life, key: string): Choice {
  const c = context(s);
  const { title, text, answers } = scenes[key];
  const label = ([text, fx, , bad]: (typeof answers)[number]) => {
    const what = terms(s, fx);
    return (
      say(text, c) +
      (what ? " · " + what : "") +
      (bad ? ` · ${bad[0]}% risk it goes wrong` : "")
    );
  };
  return {
    title,
    text: say(text, c),
    options: Object.fromEntries(
      answers.flatMap((a, i) =>
        // Only what you could pay for today.
        -(a[1].cash ?? 0) > Math.max(0, s.cash) ||
        -(a[1].energy ?? 0) > s.energy ||
        (a[1].leaves && !s.rich!.posts[a[1].leaves])
          ? []
          : [[prefix + key + ":" + i, label(a)]],
      ),
    ),
  };
}
export function answer(s: Life, id: string) {
  const [key, n] = id.slice(prefix.length).split(":");
  if (
    !s.rich ||
    !Object.hasOwn(scenes, key) ||
    !Object.hasOwn(present(s, key).options, id)
  )
    return false;
  const [, fx, line, bad] = scenes[key].answers[Number(n)];
  const c = context(s);
  const wrong = !!bad && chance(s, "ev:" + key) * 100 < bad[0];
  const text = say(wrong ? bad[2] : line, c);
  s.rich.due = s.rich.due.filter((d) => d.key !== key);
  s.rich.seen.push({ key, age: s.age, answer: Number(n) });
  s.rich.last = s.age;
  note(s, text);
  apply(s, wrong ? bad[1] : fx);
  // A bigger bill than the one on the button still can’t put you in debt.
  if (wrong && s.cash < 0 && fx.cash === undefined)
    s.cash = Math.min(0, s.cash);
  return true;
}
export function richBirthday(s: Life): Choice | null {
  const r = s.rich;
  if (
    !r ||
    !mixed(s) ||
    s.age >= s.end ||
    elsewhere(s) ||
    overseas(s) ||
    s.late?.due.length
  )
    return null;
  // What you were promised, or had coming. Anything that can’t happen for years is forgotten.
  r.due = r.due.filter((d) => s.age - d.age <= 25);
  const next = [...r.due]
    .sort((a, b) => a.age - b.age)
    .find((d) => d.age <= s.age && ready(s, d.key));
  if (next) return present(s, next.key);
  if (r.end || quietYear(s, true) || (r.last ?? 0) >= s.age - 1) return null;
  const pace = r.way === "recluse" ? 0.24 : r.way === "showoff" ? 0.46 : 0.36;
  if (chance(s, "pace") >= pace) return null;
  const pool = Object.keys(scenes).filter(
    (k) =>
      !scenes[k].due && roll(s.seed, "rich:has:" + k) < 0.75 && ready(s, k),
  );
  if (!pool.length) return null;
  return present(s, pool[Math.floor(chance(s, "scene") * pool.length)]);
}
export { ready };
