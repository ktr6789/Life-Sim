import type { Life } from "./life";
import { elsewhere } from "./land/state";
import { offWorld } from "./orbit/state";
import { clamp, known } from "./relationships/shared";
import { atSea } from "./sea/state";

// Small things the sport, music, books, film, holiday and pet features all need.

// Checks a saved number before anything trusts it.
export const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export const count = (n: number, thing: string) =>
  `${n} ${n === 1 ? thing : thing + "s"}`;
export const up = (t: string) => t[0].toUpperCase() + t.slice(1);
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
// Not in prison, at sea, on a station or living abroad.
export const here = (s: Life) => !elsewhere(s) && !atSea(s) && !offWorld(s);
export const partner = (s: Life) =>
  s.dating && known(s, "peer") ? s.people.peer : null;
