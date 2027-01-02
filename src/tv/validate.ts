import type { Life } from "../life";
import { visits } from "./scenes";
import {
  dials,
  dirts,
  hows,
  posts,
  routes,
  steps,
  wars,
  type Post,
  type War,
} from "./state";
import { cells, sights, ways } from "./war";
import { jobs, specials } from "./work";

const int = (n: unknown, min: number, max: number): n is number =>
  Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
const has = (table: object, k: unknown) =>
  typeof k === "string" && Object.hasOwn(table, k);
const only = (o: unknown, need: string, may = "") => {
  if (!o || typeof o !== "object" || Array.isArray(o)) return false;
  const keys = Object.keys(o);
  const must = need.split(" ").filter(Boolean);
  return (
    must.every((k) => keys.includes(k)) &&
    keys.every((k) => must.includes(k) || may.split(" ").includes(k))
  );
};
const unique = (a: unknown, table: (k: unknown) => boolean) =>
  Array.isArray(a) && new Set(a).size === a.length && a.every(table);
const assignment = (k: unknown) => {
  if (typeof k !== "string" || !/^[a-z]+:\d$/.test(k)) return false;
  const [post, i] = k.split(":");
  return post === "special"
    ? Number(i) < specials.length
    : has(jobs, post) && Number(i) < jobs[post as Post].length;
};
export function validTv(s: Life) {
  const m = s.tv;
  if (m === undefined) return true;
  const age = (n: unknown) => int(n, m.from, s.age);
  if (
    !only(
      m,
      "from route moved years total jobs craft trust name ratings strain rival junior crew score trained trips held hurt fixers dirt done seen exits",
      "post until worked tripped cold shot firm trip",
    ) ||
    !int(m.from, 18, Math.min(60, s.age)) ||
    !has(routes, m.route) ||
    !age(m.moved) ||
    !int(m.years, 0, s.age - m.moved) ||
    !int(m.total, m.years, s.age - m.from) ||
    !dials.every((k) => int(m[k], 0, 100)) ||
    !unique(m.jobs, (k) => has(posts, k)) ||
    !m.jobs.length ||
    !Array.isArray(m.score) ||
    m.score.length !== 2 ||
    !m.score.every((n) => int(n, 0, s.age - m.from + 1)) ||
    typeof m.trained !== "boolean" ||
    !int(m.trips, 0, s.age - m.from + 1) ||
    m.trips > 0 !== (m.tripped !== undefined) ||
    !int(m.held, 0, Math.min(2, m.trips)) ||
    !int(m.hurt, 0, Math.min(3, m.trips)) ||
    (m.worked !== undefined && !age(m.worked)) ||
    (m.tripped !== undefined && !age(m.tripped)) ||
    (m.cold !== undefined && !int(m.cold, m.from + 3, s.age + 3)) ||
    !unique(m.dirt, (k) => has(dirts, k)) ||
    !unique(m.done, assignment)
  )
    return false;
  // A job, and what comes with it.
  if (
    (m.post === undefined
      ? m.years !== 0 || !m.exits?.length
      : !has(posts, m.post) || !m.jobs.includes(m.post)) ||
    (m.until === undefined
      ? !!m.post && m.post !== "runner" && m.post !== "maker"
      : !m.post || !int(m.until, m.moved + 1, s.age + 3)) ||
    (m.post === "maker") !== (m.firm !== undefined) ||
    (m.firm !== undefined &&
      (!only(m.firm, "till hits") ||
        !int(m.firm.till, 0, 999) ||
        !int(m.firm.hits, 0, 99)))
  )
    return false;
  if (!only(m.fixers, "", Object.keys(wars).join(" "))) return false;
  for (const f of Object.values(m.fixers))
    if (
      !only(f, "bond", "fate") ||
      !int(f.bond, 0, 100) ||
      (f.fate !== undefined && f.fate !== "lost" && f.fate !== "here")
    )
      return false;
  const met = (w: unknown): w is War => has(wars, w) && has(m.fixers, w);
  if (Object.keys(m.fixers).length > m.trips) return false;
  if (
    m.shot !== undefined &&
    (!only(m.shot, "war age shown") ||
      !met(m.shot.war) ||
      !age(m.shot.age) ||
      typeof m.shot.shown !== "boolean")
  )
    return false;
  const t = m.trip;
  if (
    t !== undefined &&
    (!only(t, "age war way step sight cell") ||
      t.age !== s.age ||
      m.tripped !== s.age ||
      !m.post ||
      !met(t.war) ||
      !has(ways, t.way) ||
      !steps.includes(t.step) ||
      !(t.sight === "" || has(sights, t.sight)) ||
      !int(t.cell, 0, cells.length - 1) ||
      (t.step === "cell" && !m.held) ||
      (t.step === "cell" && t.cell === 0 && !!m.fixers[t.war]!.fate))
  )
    return false;
  if (!Array.isArray(m.seen) || !Array.isArray(m.exits)) return false;
  const seen = new Map<string, { age: number; answer: number }>();
  let last = m.from;
  for (const x of m.seen) {
    if (
      !only(x, "key age answer") ||
      !int(x.age, last, s.age) ||
      !int(x.answer, 0, 2) ||
      seen.has(x.key) ||
      !(has(visits, x.key) || has(sights, x.key))
    )
      return false;
    const after = has(visits, x.key) ? visits[x.key].after : undefined;
    if (after) {
      const was = seen.get(after[0]);
      if (
        !was ||
        x.age < was.age + after[2] ||
        (after[1] !== null && was.answer !== after[1])
      )
        return false;
    }
    seen.set(x.key, x);
    last = x.age;
  }
  last = m.from;
  for (const x of m.exits) {
    if (
      !only(x, "age post how") ||
      !int(x.age, last, s.age) ||
      !has(posts, x.post) ||
      !m.jobs.includes(x.post) ||
      !has(hows, x.how) ||
      ((x.how === "sold" || x.how === "bust") && x.post !== "maker") ||
      (x.how === "lost" && (x.age !== s.end || !m.trips || !!m.post))
    )
      return false;
    last = x.age;
  }
  return m.exits.length <= 2 * (s.age - m.from + 1);
}
