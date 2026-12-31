import type { Life } from "../life";
import { scenes } from "./scenes";
import { ends, hows, kinds, meters, posts, ways, youngest } from "./state";

const needed = [
  "from",
  "rank",
  "since",
  ...meters,
  "tries",
  "trips",
  "seen",
  "due",
  "deeds",
];
const extra = ["way", "post", "last", "asked", "told", "seat", "aboard", "end"];
const shape = (v: unknown, must: string[], may: string[] = []) =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  must.every((k) => Object.hasOwn(v, k)) &&
  Object.keys(v).every((k) => must.includes(k) || may.includes(k));
const int = (n: unknown, max = 100, min = 0): n is number =>
  Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
const one = (v: unknown, from: object) =>
  typeof v === "string" && Object.hasOwn(from, v);
const list = (v: unknown, most: number): v is unknown[] =>
  Array.isArray(v) && v.length <= most;

// Checks that the record makes sense by itself. It never asks about your job, home or family,
// because any of those can change without telling the Office.
export function validOrbit(s: Life) {
  const o = s.orbit;
  if (o === undefined) return true;
  if (!shape(o, needed, extra)) return false;
  const past = (a: unknown) => int(a, s.age, o.from);
  const may = (a: unknown) => a === undefined || past(a);
  const a = o.aboard;
  return (
    int(o.from, s.age, youngest) &&
    past(o.since) &&
    meters.every((k) => int(o[k])) &&
    int(o.tries, 60) &&
    (o.way === undefined || one(o.way, ways)) &&
    (o.post === undefined
      ? o.rank === 0
      : one(o.post, posts) && int(o.rank, posts[o.post].titles.length - 1)) &&
    may(o.last) &&
    may(o.asked) &&
    may(o.told) &&
    (o.seat === undefined || int(o.seat, s.age + 1, o.from)) &&
    (a === undefined ||
      (shape(a, ["kind", "step", "wear", "work", "with", "did"]) &&
        ["orbit", "ice"].includes(a.kind) &&
        int(a.step, 10) &&
        int(a.wear) &&
        int(a.work) &&
        ["tibby", "baxter", "both", "none"].includes(a.with) &&
        list(a.did, 10) &&
        a.did.every((k) =>
          ["rough", "bad", "mend", "study", "ring", "look"].includes(k),
        ) &&
        new Set(a.did).size === a.did.length)) &&
    list(o.trips, 80) &&
    o.trips.every(
      (t) =>
        shape(t, ["kind", "age", "how"]) &&
        one(t.kind, kinds) &&
        past(t.age) &&
        hows.includes(t.how),
    ) &&
    list(o.seen, 200) &&
    o.seen.every(
      (d) =>
        shape(d, ["key", "age", "answer"]) &&
        one(d.key, scenes) &&
        past(d.age) &&
        int(d.answer, scenes[d.key].answers.length - 1),
    ) &&
    new Set(o.seen.map((d) => d.key)).size === o.seen.length &&
    list(o.due, 60) &&
    o.due.every(
      (d) =>
        shape(d, ["key", "age"]) &&
        one(d.key, scenes) &&
        int(d.age, s.age + 30, o.from),
    ) &&
    new Set(o.due.map((d) => d.key)).size === o.due.length &&
    list(o.deeds, 200) &&
    o.deeds.every(
      (d) =>
        shape(d, ["key", "age"]) &&
        typeof d.key === "string" &&
        d.key.length > 0 &&
        d.key.length <= 40 &&
        past(d.age),
    ) &&
    (o.end === undefined ||
      (shape(o.end, ["how", "age"]) &&
        one(o.end.how, ends) &&
        past(o.end.age) &&
        !o.post &&
        !a))
  );
}
