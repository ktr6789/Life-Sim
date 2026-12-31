import type { Life } from "../life";
import { kinds, motives, ends } from "./state";
import { scenes } from "./scenes";
import { belongs } from "./events";
const obj = (v: unknown, n: number) =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v).length === n;
const int = (n: number, max = 100, min = 0) =>
  Number.isInteger(n) && n >= min && n <= max;
export function validGood(s: Life) {
  const g = s.good;
  if (g === undefined) return true;
  if (
    !obj(g, 14) ||
    !kinds.includes(g.kind) ||
    typeof g.why !== "string" ||
    !Object.hasOwn(motives, g.why) ||
    !int(g.from, s.age, 16) ||
    !(g.end === null
      ? g.until === 0
      : typeof g.end === "string" &&
        Object.hasOwn(ends, g.end) &&
        int(g.until, s.age, g.from)) ||
    !(g.last === 0 || int(g.last, g.until || s.age, g.from)) ||
    !(g.years ? int(g.worked, g.last, g.from) : g.worked === 0) ||
    !int(g.years, g.worked ? g.worked - g.from + 1 : 0) ||
    ![g.reach, g.strain, g.dirt, g.trust].every((n) => int(n)) ||
    typeof g.charged !== "boolean" ||
    (g.charged && (g.end || !g.years)) ||
    (!g.end && (!g.reach || g.strain === 100 || g.dirt === 100)) ||
    (g.end === "burnt" && g.strain !== 100) ||
    (g.end === "exposed" && g.dirt !== 100) ||
    (g.end === "saint" && (g.reach < 80 || g.kind === "secret")) ||
    (g.end === "boss" && g.dirt < 50) ||
    (g.end === "handed" && (g.years < 3 || g.trust < 55)) ||
    !Array.isArray(g.seen) ||
    g.seen.length > Object.keys(scenes).length
  )
    return false;
  const used = new Set<string>();
  let age = g.from;
  for (const d of g.seen) {
    if (
      !obj(d, 3) ||
      typeof d.key !== "string" ||
      !Object.hasOwn(scenes, d.key) ||
      !belongs(g, d.key) ||
      used.has(d.key) ||
      !int(d.answer, 1) ||
      !int(d.age, s.age, age + 1) ||
      !g.years
    )
      return false;
    if (
      scenes[d.key].group === "later"
        ? d.age < g.until + 20
        : d.age > g.worked + 1 || d.age > (g.until || s.age)
    )
      return false;
    used.add(d.key);
    age = d.age;
  }
  return true;
}
