import type { Choice, Life } from "../life";
import { quietYear, roll } from "../storyMix";
import { affordable, apply, terms } from "./effects";
import { context, say, scenes } from "./scenes";
import { chance, deed, elsewhere, mixed, tell, working } from "./state";

const prefix = "nights:ev:";
// How long before somebody leans on the same rule again.
const rest = 4;
export function ready(s: Life, key: string) {
  const n = s.nights!;
  const scene = scenes[key];
  if (!scene) return false;
  const last = n.seen.filter((d) => d.key === key).at(-1);
  if (last && (!scene.again || s.age - last.age < rest) && !scene.due)
    return false;
  if (n.end ? !scene.after : scene.after === true) return false;
  if (!working(s) && !scene.after && !scene.due) return false;
  if (scene.on && !n.end && !scene.on.includes(n.kind)) return false;
  // With the switch off, only what can’t wait turns up, and it’s put another way.
  if (!s.nsfw && (!scene.plain || !scene.due)) return false;
  return !scene.when || scene.when(context(s));
}
export function present(s: Life, key: string): Choice | null {
  const scene = scenes[key];
  if (!scene || !s.nights || (!s.nsfw && !scene.plain)) return null;
  const c = context(s);
  const label = (i: number) => {
    const [text, fx, , bad] = scene.answers[i];
    const what = terms(s, fx);
    return (
      (s.nsfw ? say(text, c) : scene.plain!.labels[i]) +
      (what ? " · " + what : "") +
      (bad ? ` · ${bad[0]}% risk it goes wrong` : "")
    );
  };
  const options = Object.fromEntries(
    scene.answers.flatMap((a, i) =>
      affordable(s, a[1]) ? [[prefix + key + ":" + i, label(i)]] : [],
    ),
  );
  return {
    title: s.nsfw ? scene.title : scene.plain!.title,
    text: say(s.nsfw ? scene.text : scene.plain!.text, c),
    options,
  };
}
// Keys can have a colon in them, so the number is whatever comes last.
export const keyOf = (id: string) => {
  const at = id.lastIndexOf(":");
  return [id.slice(prefix.length, at), id.slice(at + 1)] as const;
};
export function answer(s: Life, id: string) {
  const n = s.nights;
  const [key, i] = keyOf(id);
  if (
    !n ||
    !Object.hasOwn(scenes, key) ||
    !Object.hasOwn(present(s, key)?.options ?? {}, id)
  )
    return false;
  const scene = scenes[key];
  const [, fx, line, bad] = scene.answers[Number(i)];
  const c = context(s);
  const wrong = !!bad && chance(s, "ev:" + key) * 100 < bad[0];
  const text = say(wrong ? bad[2] : line, c);
  n.due = n.due.filter((d) => d.key !== key);
  if (scene.again) n.seen = n.seen.filter((d) => d.key !== key);
  if (n.seen.length < 200) n.seen.push({ key, age: s.age, answer: Number(i) });
  n.last = s.age;
  tell(
    s,
    text,
    wrong
      ? "It didn’t go the way you’d hoped."
      : (scene.plain?.lines?.[Number(i)] ?? "You dealt with it."),
  );
  apply(s, wrong ? bad[1] : fx);
  if (key === "crabb3") {
    n.book = n.book.filter((k) => k !== "crabb");
    deed(s, "dropped:crabb");
  }
  return true;
}
export function nightBirthday(s: Life): Choice | null {
  const n = s.nights;
  if (!n || !mixed(s) || s.age >= s.end || elsewhere(s) || s.late?.due.length)
    return null;
  // What you were promised, or had coming. Anything that can’t happen for years is forgotten.
  n.due = n.due.filter((d) => s.age - d.age <= 25);
  const next = [...n.due]
    .sort((a, b) => a.age - b.age)
    .find((d) => d.age <= s.age && ready(s, d.key));
  if (next) return present(s, next.key);
  if (!s.nsfw || quietYear(s, true) || (n.last ?? 0) >= s.age - 1) return null;
  // Once you’ve stopped, only a job in politics brings it back uninvited.
  if (chance(s, "pace") >= (n.end ? 0.3 : 0.5)) return null;
  const pool = Object.keys(scenes)
    .filter(
      (k) =>
        !scenes[k].due && roll(s.seed, "night:has:" + k) < 0.75 && ready(s, k),
    )
    // Your own kind of work comes up more often than work in general.
    .flatMap((k) => (scenes[k].on || k.startsWith("push:") ? [k, k] : [k]));
  if (!pool.length) return null;
  return present(s, pool[Math.floor(chance(s, "scene") * pool.length)]);
}
// Rewrites whatever is on the table when the switch moves. A menu closes. A decision
// that matters stays, in neutral words, with the same answers behind it.
export function nightChoice(s: Life): Life {
  const id = Object.keys(s.choice?.options ?? {}).find((k) =>
    k.startsWith("nights:"),
  );
  if (!id) return s;
  const [key] = keyOf(id);
  return {
    ...s,
    choice:
      id.startsWith(prefix) && Object.hasOwn(scenes, key)
        ? present(s, key)
        : null,
  };
}
