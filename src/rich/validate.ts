import type { Life } from "../life";
import { scenes } from "./scenes";
import {
  ends,
  meters,
  missions,
  roles,
  sources,
  thingIds,
  wayIds,
  wills,
} from "./state";

const needed = [
  "since",
  "source",
  "peak",
  "own",
  "posts",
  "ways",
  ...meters,
  "shore",
  "will",
  "seen",
  "due",
  "deeds",
];
const extra = ["way", "kids", "fund", "town", "fell", "end", "last", "left"];
const most = 1e12;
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
const text = (v: unknown, max: number) =>
  typeof v === "string" && v.length > 0 && v.length <= max;
const list = (v: unknown, max: number): v is unknown[] =>
  Array.isArray(v) && v.length <= max;

// Checks that the record makes sense by itself. It never asks what your job, home or marriage is now,
// because any of those can change without telling the solicitor.
export function validRich(s: Life) {
  const r = s.rich;
  if (r === undefined) return true;
  if (!shape(r, needed, extra)) return false;
  const past = (n: unknown) => int(n, s.age, r.since);
  if (
    !int(r.since, s.age, 18) ||
    !one(r.source, sources) ||
    !int(r.peak, most) ||
    !int(r.shore, most) ||
    !one(r.will, wills) ||
    !meters.every((k) => int(r[k])) ||
    !shape(r.own, [], thingIds) ||
    !Object.values(r.own).every(
      (o) =>
        shape(o, ["since", "value", "wear"], ["known"]) &&
        past(o.since) &&
        int(o.value, most) &&
        int(o.wear) &&
        (o.known === undefined || o.known === true),
    ) ||
    !shape(r.posts, [], roles) ||
    !Object.values(r.posts).every(
      (p) =>
        shape(p, ["since", "trust", "taken"]) &&
        past(p.since) &&
        int(p.trust) &&
        int(p.taken, most),
    ) ||
    !shape(r.ways, [], wayIds) ||
    !Object.values(r.ways).every((n) => int(n, s.age - r.since + 1, 1))
  )
    return false;
  if (
    (r.way !== undefined && !wayIds.includes(r.way)) ||
    (r.kids !== undefined && !["spoil", "earn", "none"].includes(r.kids)) ||
    (r.fell !== undefined && !past(r.fell)) ||
    (r.last !== undefined && !past(r.last)) ||
    (r.left !== undefined && !int(r.left, most)) ||
    (r.fund !== undefined &&
      !(
        shape(r.fund, ["mission", "since", "pot", "good"]) &&
        one(r.fund.mission, missions) &&
        past(r.fund.since) &&
        int(r.fund.pot, most) &&
        int(r.fund.good)
      )) ||
    (r.town !== undefined &&
      !(
        shape(r.town, ["since", "faith"]) &&
        past(r.town.since) &&
        int(r.town.faith)
      )) ||
    (r.end !== undefined &&
      !(
        shape(r.end, ["how", "age"]) &&
        one(r.end.how, ends) &&
        past(r.end.age) &&
        // Whatever you gave up, you gave up.
        !Object.keys(r.own).length &&
        !Object.keys(r.posts).length &&
        !r.shore &&
        r.way === undefined &&
        r.town === undefined
      ))
  )
    return false;
  return (
    list(r.seen, 200) &&
    r.seen.every(
      (d) =>
        shape(d, ["key", "age", "answer"]) &&
        one(d.key, scenes) &&
        past(d.age) &&
        int(d.answer, scenes[d.key].answers.length - 1),
    ) &&
    list(r.due, 40) &&
    r.due.every(
      (d) =>
        shape(d, ["key", "age"]) &&
        one(d.key, scenes) &&
        int(d.age, s.age + 30, r.since),
    ) &&
    new Set(r.due.map((d) => d.key)).size === r.due.length &&
    list(r.deeds, 300) &&
    r.deeds.every(
      (d) =>
        shape(d, ["key", "age"], ["name"]) &&
        text(d.key, 40) &&
        past(d.age) &&
        (d.name === undefined || text(d.name, 80)),
    )
  );
}
