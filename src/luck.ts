import type { Life } from "./life";

// A repeatable roll from 0 to 99. Mixing the seed, age and event keeps one
// year's result independent of the next. Give each event its own number.
export function luck(s: Pick<Life, "seed" | "age">, event: number) {
  let x =
    Math.imul(s.seed + 1, 73856093) ^
    Math.imul(s.age, 19349663) ^
    Math.imul(event, 83492791);
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  x = Math.imul(x ^ (x >>> 13), 3266489917);
  return ((x ^ (x >>> 16)) >>> 0) % 100;
}
