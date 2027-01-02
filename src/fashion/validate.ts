import type { Life } from "../life";
import { scenes } from "./scenes";
import {
  ends,
  factories,
  last,
  lookIds,
  places,
  rules,
  sizes,
  titles,
  whos,
} from "./state";

const int = (n: unknown, min: number, max = Number.MAX_SAFE_INTEGER) =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= min && n <= max;
const one = (list: readonly string[], v: unknown) =>
  typeof v === "string" && list.includes(v);
// An ordinary object with nothing missing and nothing extra.
function shaped(v: unknown, need: string, may = "") {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const keys = Object.keys(v);
  const must = need.split(" ");
  return (
    must.every((k) => keys.includes(k)) &&
    keys.every((k) => must.includes(k) || may.split(" ").includes(k))
  );
}
// Things you did yourself, kept with the scenes you answered.
const acts = ["fall", "set", "copy"];
export function validFashion(s: Life) {
  const f = s.fashion;
  if (f === undefined) return true;
  if (
    !shaped(
      f,
      "from craft name ties exits deeds",
      "model place sewn label sold end",
    ) ||
    !int(f.from, 18, s.age) ||
    !int(f.craft, 0, 100) ||
    !int(f.name, 0, 100) ||
    !shaped(f.ties, whos.join(" ")) ||
    !whos.every((w) => int(f.ties[w], 0, 100)) ||
    (f.place !== undefined && !one(Object.keys(places), f.place)) ||
    (f.sewn !== undefined && !int(f.sewn, f.from, s.age)) ||
    !Array.isArray(f.exits) ||
    !Array.isArray(f.deeds)
  )
    return false;
  const m = f.model;
  if (m !== undefined) {
    if (
      !shaped(m, "agency book debt rules on", "last asked") ||
      !one(["none", "larch", "glass"], m.agency) ||
      !int(m.book, 0, 100) ||
      !int(m.debt, 0, 21000) ||
      (m.debt > 0 && m.agency !== "glass") ||
      typeof m.on !== "boolean" ||
      !Array.isArray(m.rules) ||
      new Set(m.rules).size !== m.rules.length ||
      !m.rules.every((r) => one(Object.keys(rules), r)) ||
      ![m.last, m.asked].every((n) => n === undefined || int(n, f.from, s.age))
    )
      return false;
  }
  const l = f.label;
  if (l !== undefined) {
    if (
      !shaped(l, "title from factory seasons hits owing", "last partner") ||
      !one(titles, l.title) ||
      (l.title === "own" && !!f.sold && f.sold.back === undefined) ||
      !int(l.from, f.from, s.age) ||
      !one(Object.keys(factories), l.factory) ||
      !int(l.seasons, 0, s.age - l.from + 1) ||
      !int(l.hits, 0, l.seasons) ||
      typeof l.owing !== "boolean" ||
      (l.last === undefined) !== (l.seasons === 0) ||
      f.end !== undefined
    )
      return false;
    const t = l.last;
    if (
      t !== undefined &&
      (!shaped(t, "age look size way hit") ||
        !int(t.age, l.from, s.age) ||
        !one(lookIds, t.look) ||
        !one(sizes, t.size) ||
        !one(["read", "own", "copy"], t.way) ||
        typeof t.hit !== "boolean")
    )
      return false;
    const p = l.partner;
    if (
      p !== undefined &&
      (!shaped(p, "from skim", "checked") ||
        p.from !== l.from ||
        !int(p.skim, 0) ||
        (p.checked !== undefined && !int(p.checked, p.from, s.age)))
    )
      return false;
  }
  let age = f.from;
  for (const e of f.exits) {
    if (
      !shaped(e, "how age") ||
      !one(Object.keys(ends), e.how) ||
      !int(e.age, age, s.age)
    )
      return false;
    age = e.age;
  }
  const d = f.sold;
  if (
    d !== undefined &&
    (!shaped(d, "age price", "back") ||
      !int(d.price, 1) ||
      !f.exits.some((e) => e.how === "sold" && e.age === d.age) ||
      (d.back !== undefined && !int(d.back, d.age + 3, s.age)))
  )
    return false;
  if (
    f.end !== undefined &&
    (!one(last, f.end) ||
      !f.exits.some((e) => e.how === f.end) ||
      !!f.model?.on)
  )
    return false;
  const seen = new Set<string>();
  age = f.from;
  for (const e of f.deeds) {
    if (
      !shaped(e, "key age answer") ||
      typeof e.key !== "string" ||
      seen.has(e.key) ||
      !(Object.hasOwn(scenes, e.key)
        ? int(e.answer, 0, 3)
        : acts.includes(e.key) && e.answer === 0) ||
      !int(e.age, age, s.age)
    )
      return false;
    const after = Object.hasOwn(scenes, e.key) && scenes[e.key].after;
    if (
      after &&
      !f.deeds.some((x) => x.key === after[0] && x.age + after[1] <= e.age)
    )
      return false;
    seen.add(e.key);
    age = e.age;
  }
  return true;
}
