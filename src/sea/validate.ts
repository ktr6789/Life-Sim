import type { Life } from "../life";
import { kinds, ends } from "./state";
import { scenes } from "./scenes";
const obj = (v: unknown, n: number) =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v).length === n;
const int = (n: number, max = 100, min = 0) =>
  Number.isInteger(n) && n >= min && n <= max;
export function validSea(s: Life) {
  const q = s.sea;
  if (q === undefined) return true;
  if (
    !obj(q, q?.away === undefined ? 14 : 15) ||
    !(q.away === undefined || (q.trips && int(q.away, q.sailed, q.from))) ||
    !kinds.includes(q.kind) ||
    !int(q.from, s.age, q.kind === "contraband" ? 18 : 16) ||
    !(q.end === null
      ? q.until === 0
      : typeof q.end === "string" &&
        Object.hasOwn(ends, q.end) &&
        int(q.until, s.age, q.from)) ||
    !(q.trips ? int(q.sailed, q.last, q.from) : q.sailed === 0) ||
    !(q.last === 0 || int(q.last, q.until || s.age, q.from)) ||
    !int(q.trips, q.sailed ? q.sailed - q.from + 1 : 0) ||
    (q.hull === 0) !== (q.end === "ghost" || q.end === "wreck") ||
    (q.charged && !!q.end) ||
    !int(q.rank, 4) ||
    !int(q.hull) ||
    !int(q.crew) ||
    !int(q.shore) ||
    typeof q.stay !== "boolean" ||
    typeof q.charged !== "boolean" ||
    !Array.isArray(q.seen) ||
    q.seen.length > Object.keys(scenes).length
  )
    return false;
  return (
    q.seen.every((d, i) => {
      if (
        !obj(d, 3) ||
        typeof d.key !== "string" ||
        !Object.hasOwn(scenes, d.key) ||
        !int(d.answer, 1) ||
        !int(d.age, s.age, q.from + 1) ||
        (i && d.age <= q.seen[i - 1].age)
      )
        return false;
      const group = scenes[d.key].group;
      if (group === "later")
        return d.key === q.end && d.age >= q.until + 20 && q.trips > 0;
      return (
        (group === "port" || group === "crew" || group === q.kind) &&
        d.age <= q.sailed + 1 &&
        (!q.end || d.age <= q.until)
      );
    }) && new Set(q.seen.map((d) => d.key)).size === q.seen.length
  );
}
