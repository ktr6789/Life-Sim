import { inCare } from "../lateLife/state";
import type { Choice, Life } from "../life";
import { companion, type Pet } from "../pets";
import { clamp, money } from "../relationships/shared";
import { quietYear, roll } from "../storyMix";
import { scenes, type Answer, type Fx, type Scene } from "./scenes";
import {
  canPaws,
  chance,
  ctx,
  did,
  kids,
  note,
  partner,
  room,
  warmKid,
  type Ctx,
  type Deed,
} from "./state";

export const prefix = "pet:ev:";
const pace = 0.25;

// Who else is in it. A follow-up needs the same person, if they’re still around.
function company(s: Life, scene: Scene, cause?: Deed) {
  const { who } = scene;
  const same = scene.after?.same?.includes("who") ? cause?.who : undefined;
  if (who === "peer") {
    const peer = partner(s);
    return peer && (same === undefined || peer.name === same)
      ? peer.name
      : null;
  }
  const [low, high] = who!;
  return (
    kids(s).find(
      (c) =>
        c.age >= low &&
        c.age <= high &&
        (same === undefined || c.name === same),
    )?.name ?? null
  );
}
function setting(s: Life, key: string): Ctx | null {
  const scene = scenes[key];
  if (!canPaws(s) || s.paws?.deeds.at(-1)?.age === s.age) return null;
  if (inCare(s) !== !!scene.care) return null;
  const now = companion(s)?.pet;
  const pet: Pet = now ?? s.pets!.at(-1)!;
  const { after, kind = "any" } = scene;
  if (
    s.paws?.deeds.some(
      (d) => d.key === key && (!scene.each || d.pet === pet.arrival),
    )
  )
    return null;
  if (kind === "none" && !room(s)) return null;
  if (["any", "dog", "cat"].includes(kind)) {
    if (!now || (kind !== "any" && kind !== now.kind)) return null;
    if (s.age - now.arrival < (scene.min ?? 1)) return null;
  }
  const cause = after && did(s.paws, after.key);
  if (after) {
    if (
      !cause ||
      s.age < cause.age + after.years ||
      (after.answers && !after.answers.includes(cause.answer)) ||
      (after.won !== undefined && after.won !== cause.won) ||
      (after.same?.includes("pet") && now?.arrival !== cause.pet)
    )
      return null;
  }
  const who = scene.who ? company(s, scene, cause) : "";
  if (who === null) return null;
  const c = ctx(s, pet, who);
  return (scene.when?.(c) ?? true) ? c : null;
}
export const ready = (s: Life, key: string) => !!setting(s, key);

// Every price, gain and risk goes on the button.
function label(a: Answer) {
  return [
    a.label,
    a.cash && (a.cash < 0 ? money(-a.cash) : "earn " + money(a.cash)),
    a.energy && a.energy + " energy",
    a.odds !== undefined &&
      a.odds + "% chance" + (a.win ? " of " + money(a.win) : ""),
  ]
    .filter(Boolean)
    .join(" · ");
}
export function presentPaws(s: Life, key: string): Choice | null {
  const c = setting(s, key);
  if (!c) return null;
  const { title, text, answers } = scenes[key].scene(c);
  const options: Record<string, string> = {};
  answers.forEach((a, i) => {
    if ((a.energy ?? 0) > s.energy) return;
    if (!a.owe && (a.cash ?? 0) < 0 && -a.cash! > s.cash) return;
    options[`${prefix}${key}:${i}`] = label(a);
  });
  return { title, text, options };
}
const isOwed = (key: string) => scenes[key].after || scenes[key].soon;
// What you’ve already set in motion comes first. Otherwise some years are just a dog.
export function pawsBirthday(s: Life): Choice | null {
  if (
    !s.pets?.length ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.age >= s.end - 1 ||
    s.late?.due.length
  )
    return null;
  const open = Object.keys(scenes).filter(
    (key) =>
      roll(s.seed, "paws:" + key) < (scenes[key].odds ?? 1) && ready(s, key),
  );
  const owed = open.find(isOwed);
  if (owed) return presentPaws(s, owed);
  if (quietYear(s, true) || chance(s, "pace") >= pace) return null;
  const pool = open.flatMap((key) =>
    Array<string>(scenes[key].weight ?? 1).fill(key),
  );
  return pool.length
    ? presentPaws(s, pool[Math.floor(chance(s, "pick") * pool.length)])
    : null;
}
function apply(c: Ctx, fx: Fx) {
  const { s, pet } = c;
  s.cash += fx.cash ?? 0;
  s.energy = clamp(s.energy - (fx.energy ?? 0));
  s.mood = clamp(s.mood + (fx.mood ?? 0));
  s.fitness = clamp(s.fitness + (fx.fit ?? 0));
  if (fx.bond) pet.bond = clamp((pet.bond ?? 30) + fx.bond);
  const { friend } = s.people;
  if (fx.friend) {
    friend.closeness = clamp(friend.closeness + fx.friend);
    friend.trust = clamp(friend.trust + fx.friend);
  }
  if (fx.who) {
    if (c.kid) warmKid(s, c.kid, fx.who);
    else {
      const peer = partner(s);
      if (peer) peer.closeness = clamp(peer.closeness + fx.who);
    }
  }
  if (fx.end === "died") pet.lastYear = s.age;
  else if (fx.end) {
    pet.rehomed = s.age;
    if (fx.end !== "home") pet.left = fx.end;
  }
  fx.do?.();
}
export function answerPaws(s: Life, id: string) {
  const [key, n] = id.slice(prefix.length).split(":");
  if (!Object.hasOwn(scenes, key)) return false;
  if (!Object.hasOwn(presentPaws(s, key)?.options ?? {}, id)) return false;
  const q = (s.paws ??= { deeds: [] });
  const c = setting(s, key)!;
  const a = scenes[key].scene(c).answers[Number(n)];
  const won = a.odds === undefined ? undefined : chance(s, key) * 100 < a.odds;
  const missed = won === false ? a.lose! : null;
  q.deeds.push({
    key,
    age: s.age,
    answer: Number(n),
    pet: c.pet.arrival,
    ...(won === undefined ? {} : { won }),
    ...(c.who ? { who: c.who } : {}),
  });
  note(s, (missed ?? a).line);
  if (won && a.win) s.cash += a.win;
  apply(c, missed ? { ...missed, energy: a.energy, cash: a.cash } : a);
  return true;
}
