import type { Choice, Life } from "../life";
import { elsewhere } from "../land/state";
import { clamp } from "../relationships/shared";
import { quietYear } from "../storyMix";
import { context, say, type Scene } from "./context";
import { affordable, apply, terms } from "./effects";
import { scenes } from "./scenes";
import {
  add,
  around,
  chance,
  did,
  flights,
  has,
  kids,
  later,
  mixed,
  note,
  onStaff,
  type How,
  type Orbit,
} from "./state";

export const prefix = "orbit:ev:";
export const steps = 5;
const seen = (o: Orbit, key: string) => o.seen.some((d) => d.key === key);
export function ready(s: Life, key: string) {
  const scene = Object.hasOwn(scenes, key) ? scenes[key] : undefined;
  if (!scene || !s.orbit || (!scene.again && seen(s.orbit, key))) return false;
  return !scene.when || scene.when(context(s));
}
const risk = (scene: Scene, i: number, s: Life) => {
  const bad = scene.answers[i][3];
  if (!bad) return 0;
  return typeof bad[0] === "number" ? bad[0] : bad[0](context(s));
};
export function present(s: Life, key: string): Choice | null {
  if (!Object.hasOwn(scenes, key) || !s.orbit) return null;
  const scene = scenes[key];
  const c = context(s);
  const label = (i: number) => {
    const [text, fx, , bad] = scene.answers[i];
    const what = terms(c, fx);
    const n = risk(scene, i, s);
    const odds = !bad
      ? ""
      : scene.pass
        ? ` · ${100 - n}% chance`
        : bad[1].fatal
          ? ` · ${n}% risk you don’t come back`
          : bad[1].lose
            ? ` · ${n}% risk you lose Tibby`
            : ` · ${n}% risk it goes wrong`;
    return say(text, c) + (what ? " · " + what : "") + odds;
  };
  return {
    title: scene.title,
    text: say(scene.text, c),
    options: Object.fromEntries(
      scene.answers.flatMap(([, fx, , , when], i) =>
        (!when || when(c)) && affordable(s, fx)
          ? [[prefix + key + ":" + i, label(i)]]
          : [],
      ),
    ),
  };
}
// Keys can have a colon in them, so the number is whatever comes last.
export const keyOf = (id: string) => {
  const at = id.lastIndexOf(":");
  return [id.slice(prefix.length, at), id.slice(at + 1)] as const;
};
// Handles one answer. Says whether the menu should open afterwards.
export function answer(s: Life, id: string): { open: boolean } | null {
  const o = s.orbit;
  const [key, i] = keyOf(id);
  if (!o || !Object.hasOwn(present(s, key)?.options ?? {}, id)) return null;
  const scene = scenes[key];
  const [, good, line, bad] = scene.answers[Number(i)];
  const wrong =
    !!bad && chance(s, "ev:" + key) * 100 < risk(scene, Number(i), s);
  const fx = wrong ? bad[1] : good;
  const c = context(s);
  const text = say(wrong ? bad[2] : line, c);
  o.due = o.due.filter((d) => d.key !== key);
  o.seen = o.seen.filter((d) => d.key !== key);
  o.seen.push({ key, age: s.age, answer: Number(i) });
  o.told = s.age;
  note(s, text);
  apply(s, fx, key);
  if (o.end) return { open: false };
  if (key === "down" || key === "springplane") home(s);
  else if (key === "hop" && Number(i) === 0)
    o.trips.push({ kind: "hop", age: s.age, how: "well" });
  else if (fx.next) follow(s, say(fx.next, context(s)));
  else if (key === "eve" && o.aboard) follow(s, "launch");
  else if (o.aboard) onward(s);
  return { open: !!fx.open };
}
function follow(s: Life, key: string) {
  if (ready(s, key)) s.choice = present(s, key);
}
const calls = ["callparent", "callkid", "callpeer", "callfriend", "letter"];
// The next thing to happen up there, or down there. After a few, you get some peace.
function onward(s: Life) {
  const a = s.orbit!.aboard!;
  a.step++;
  if (a.step > steps) return;
  const open = Object.keys(scenes).filter(
    (k) => scenes[k].on === a.kind && ready(s, k),
  );
  const home = calls.filter((k) => open.includes(k));
  // Somebody rings about halfway through. The one that can’t wait goes first.
  const list =
    a.step === 3 && home.length
      ? [home[0] === "callparent" ? home[0] : pickOne(s, home, "call")]
      : open.filter((k) => !calls.includes(k));
  if (list.length) s.choice = present(s, pickOne(s, list, "up" + a.step));
}
const pickOne = (s: Life, list: string[], tag: string) =>
  list[Math.floor(chance(s, tag) * list.length)];

// Back on the ground, with everything that went on without you.
function home(s: Life) {
  const o = s.orbit!;
  const a = o.aboard!;
  const how: How = a.did.includes("bad")
    ? "bad"
    : a.did.includes("rough") || a.wear >= 70
      ? "rough"
      : "well";
  const first = !flights(o, "orbit").length;
  delete o.aboard;
  o.trips.push({ kind: a.kind, age: s.age, how });
  s.energy = Math.min(s.energy, 25);
  s.fitness = clamp(s.fitness - (a.kind === "orbit" ? 10 : 4));
  add(o, "body", a.kind === "orbit" ? -13 : -6);
  add(o, "crew", 6);
  const care = o.way === "crew" ? 0.7 : 1;
  const strain = Math.round((a.kind === "ice" ? 14 : 11) * care);
  if (s.dating) {
    const p = s.people.peer;
    p.trust = clamp(p.trust - strain);
    p.closeness = clamp(p.closeness - Math.round(strain / 2));
  }
  kids(s, -Math.round(strain * 0.6), -4);
  if (a.kind === "orbit") {
    const pay = 9000 + 1000 * Math.min(9, Math.round(a.work / 8));
    s.cash += pay;
    add(o, "fame", first ? 22 : 8);
    add(o, "favour", a.work >= 35 ? 12 : 5);
    note(
      s,
      `Six months up. ${a.work >= 50 ? "The research was the best that anybody had brought back in years." : a.work >= 20 ? "Most of the research came back in one piece." : "There wasn’t much research. There’d been other things on."} They paid you ${"$" + pay.toLocaleString("en-AU")} in allowances, and took off nine dollars for a spoon.`,
    );
    later(s, "legs", 1);
    if (first) later(s, "parade", how === "bad" ? 3 : 1);
    if (["baxter", "both"].includes(a.with)) later(s, "claims", 5);
    if (how !== "well") later(s, "inquiry", 1);
  } else {
    // Whoever’s on the staff was paid all winter anyway.
    const pay =
      (onStaff(s) ? 6000 : 33000) + 1000 * Math.min(8, Math.round(a.work / 5));
    s.cash += pay;
    add(o, "favour", 8);
    add(o, "ready", 8);
    note(
      s,
      `A winter at Halfway Station came to ${"$" + pay.toLocaleString("en-AU")}. There’d been nothing to spend it on but socks.`,
    );
  }
  later(s, "bored", 2);
  const next = ["homeleft", "homekid", "homepeer", "homealone"].find((k) =>
    ready(s, k),
  );
  if (next) s.choice = present(s, next);
}

const pace = { corps: 0.62, chair: 0.6, control: 0.5, upward: 0.5, out: 0.28 };
export function orbitBirthday(s: Life): Choice | null {
  const o = s.orbit;
  if (
    !o ||
    o.aboard ||
    !mixed(s) ||
    s.age >= s.end ||
    elsewhere(s) ||
    s.late?.due.length
  )
    return null;
  // What you were promised, or had coming, waits until it can be said.
  const next = [...o.due]
    .sort((a, b) => a.age - b.age)
    .find((d) => d.age <= s.age && ready(s, d.key));
  if (next) return present(s, next.key);
  if (o.end || quietYear(s, true)) return null;
  const where = onStaff(s) ? o.post! : "out";
  if (where === "out" && (o.told ?? 0) >= s.age - 2) return null;
  if (chance(s, "pace") >= pace[where]) return null;
  const pool = Object.keys(scenes).filter(
    (k) => scenes[k].on === where && has(s, "has:" + k, 0.85) && ready(s, k),
  );
  return pool.length ? present(s, pickOne(s, pool, "scene")) : null;
}
export const crewmates = (s: Life) => {
  const o = s.orbit!;
  const t = around(o, "tibby");
  const b = around(o, "baxter");
  const n = chance(s, "crew");
  // Tibby’s first flight waits for somebody she trusts.
  if (t && b) return n < 0.25 ? "both" : n < 0.7 ? "tibby" : "baxter";
  return t ? "tibby" : b ? "baxter" : "none";
};
export { did };
