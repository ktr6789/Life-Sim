import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { inCare } from "../lateLife/state";
import { offWorld } from "../orbit/state";
import { companion, petName, type Pet } from "../pets";
import {
  bond as kidBond,
  brood,
  near,
  present,
  shift,
  type Ctx as Child,
} from "../raising/state";
import { clamp, currentHousing, known } from "../relationships/shared";
import { atSea } from "../sea/state";
import { yearRoll } from "../storyMix";
import { scenes } from "./scenes";

export type Deed = {
  key: string;
  age: number;
  answer: number;
  won?: boolean;
  // The age you adopted whichever pet it was about, and who else was in it.
  pet: number;
  who?: string;
};
export type Paws = {
  deeds: Deed[];
  // Who has your pet after you, and who has the tortoise.
  heir?: string;
  keeper?: string;
};
export type Ctx = {
  s: Life;
  q: Paws;
  pet: Pet;
  name: string;
  dog: boolean;
  // Years since you met.
  years: number;
  he: string;
  him: string;
  his: string;
  // The partner or child the scene is about.
  who: string;
  kid?: Child;
};
// Only by name once you’ve met, and not after she’s retired.
export const vet = (c: Ctx) =>
  did(c.q, "cards") ? "the new vet" : did(c.q, "first") ? "Oriel" : "the vet";

export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export const chance = (s: Life, tag: string) => yearRoll(s, "paws:" + tag);
export const canPaws = (s: Life) =>
  !!s.pets?.length &&
  s.age >= 19 &&
  s.age < s.end &&
  (!elsewhere(s) || inCare(s)) &&
  !atSea(s) &&
  !offWorld(s);
export const did = (q: Paws | undefined, key: string, answer?: number) =>
  q?.deeds.find(
    (d) => d.key === key && (answer === undefined || d.answer === answer),
  );
export const ended = (pet: Pet) => pet.rehomed ?? pet.lastYear;
// Somewhere to put a basket, and nobody already in it.
export const room = (s: Life) =>
  !companion(s) &&
  ended(s.pets!.at(-1)!) < s.age &&
  currentHousing(s) !== "temporary";
export const partner = (s: Life) =>
  s.dating && known(s, "peer") ? s.people.peer : null;
// Still speaking to you, and not away somewhere.
export const kids = (s: Life) =>
  brood(s).filter(
    (c) =>
      c.age >= 0 &&
      near(c) &&
      !c.kid.gone &&
      (c.age < 18 ? present(s, c) : kidBond(s, c) >= 35),
  );
export const warmKid = (s: Life, kid: Child, by: number) =>
  shift(s, kid, { warm: by, trust: by / 2 });

export function ctx(s: Life, pet = s.pets!.at(-1)!, who = ""): Ctx {
  const boy = (Math.abs(s.seed) + pet.arrival * 7) % 2 === 0;
  return {
    s,
    q: s.paws ?? { deeds: [] },
    pet,
    name: petName(s, pet),
    dog: pet.kind === "dog",
    years: s.age - pet.arrival,
    he: boy ? "he" : "she",
    him: boy ? "him" : "her",
    his: boy ? "his" : "her",
    who,
    kid: who ? kids(s).find((c) => c.name === who) : undefined,
  };
}
// The pet an earlier scene was about, who may be long gone.
export function was(c: Ctx, key: string) {
  const cause = did(c.q, key)!;
  return ctx(
    c.s,
    c.s.pets!.find((p) => p.arrival === cause.pet)!,
  );
}
export const ago = (c: Ctx, key: string) => c.s.age - did(c.q, key)!.age;
export const died = (pet: Pet, age: number) =>
  pet.rehomed === undefined && pet.lastYear <= age;
// Years since the pet an earlier scene was about died, or nought if it hasn’t.
export const mourned = (c: Ctx, key: string) => {
  const { pet } = was(c, key);
  return died(pet, c.s.age) ? c.s.age - pet.lastYear : 0;
};
export const lost = (s: Life) => s.pets!.filter((p) => died(p, s.age)).length;

const words =
  "no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(
    " ",
  );
export const count = (n: number) => words[n] ?? String(n);
export const spell = (n: number) => (n === 1 ? "a year" : count(n) + " years");
export const up = (t: string) => t[0].toUpperCase() + t.slice(1);

// The tortoise. Ninety-one the day you met, if you believe the box.
export const shellAge = (c: Ctx) => 91 + ago(c, "shell");
export const hasShell = (q: Paws) =>
  !!did(q, "shell", 0) && (did(q, "gone")?.won !== false || !!did(q, "back"));
export const she = (q: Paws) => !!did(q, "egg");

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
const named = (x: unknown) =>
  x === undefined || (typeof x === "string" && !!x && x.length <= 60);
export function validPaws(s: Life) {
  const q = s.paws;
  if (q === undefined) return true;
  if (!q || typeof q !== "object" || !Array.isArray(q.deeds)) return false;
  if (!Array.isArray(s.pets) || !named(q.heir) || !named(q.keeper))
    return false;
  let last = 18;
  // At most one scene a year, each in its turn, and about a pet you really had.
  return q.deeds.every((d, i) => {
    if (
      !d ||
      typeof d.key !== "string" ||
      !Object.hasOwn(scenes, d.key) ||
      !whole(d.age, last + 1, s.age) ||
      !whole(d.answer, 0, 2) ||
      ![undefined, true, false].includes(d.won) ||
      !named(d.who) ||
      !s.pets!.some((p) => p?.arrival === d.pet && p.arrival <= d.age)
    )
      return false;
    last = d.age;
    const { after, each } = scenes[d.key];
    if (
      q.deeds.findIndex(
        (e) => e?.key === d.key && (!each || e.pet === d.pet),
      ) !== i
    )
      return false;
    if (!after) return true;
    const cause = q.deeds.find((e) => e.key === after.key);
    return (
      !!cause &&
      cause.age + after.years <= d.age &&
      (after.answers?.includes(cause.answer) ?? true) &&
      (after.won === undefined || after.won === cause.won)
    );
  });
}
