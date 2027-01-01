import type { Life } from "../life";
import { charts } from "./cases";
import { scenes } from "./scenes";
import { ends, posts, routes } from "./state";
const shape = (obj: unknown, keys: string[], optional: string[] = []) =>
  !!obj &&
  typeof obj === "object" &&
  !Array.isArray(obj) &&
  keys.every((k) => Object.hasOwn(obj, k)) &&
  Object.keys(obj).every((k) => keys.includes(k) || optional.includes(k));
const int = (n: number, max: number, min = 0) =>
  Number.isInteger(n) && n >= min && n <= max;
const has = (set: object, k: unknown) =>
  typeof k === "string" && Object.hasOwn(set, k);
const unique = (items: unknown[]) => new Set(items).size === items.length;
export function validMedic(s: Life) {
  const m = s.medic;
  if (m === undefined) return true;
  const meters = ["fatigue", "board", "risk", "trust"] as const;
  const dates = [
    "last",
    "shift",
    "rest",
    "told",
    "moved",
    "struck",
    "restored",
  ] as const;
  if (
    !shape(
      m,
      [
        "from",
        "tries",
        "blocks",
        "debt",
        "bond",
        "years",
        "barred",
        "cases",
        "seen",
        "due",
        ...meters,
      ],
      ["route", "post", "lastPost", "end", "file", ...dates],
    )
  )
    return false;
  const past = (n: number) => int(n, s.age, m.from);
  const f = m.file;
  return (
    int(m.from, s.age, 18) &&
    int(m.tries, 65, 1) &&
    int(m.years, s.age - m.from) &&
    int(m.blocks, 6) &&
    int(m.debt, 24000) &&
    m.debt % 2000 === 0 &&
    int(m.bond, 4) &&
    typeof m.barred === "boolean" &&
    meters.every((k) => int(m[k], 100)) &&
    dates.every((k) => m[k] === undefined || past(m[k]!)) &&
    (m.route === undefined
      ? !m.blocks && !m.bond && !m.debt
      : has(routes, m.route)) &&
    (m.restored === undefined ||
      (m.route !== "fake" && m.restored >= (m.struck ?? m.from))) &&
    (!m.bond || m.route === "bond") &&
    (m.route !== "fake" || m.blocks === 6) &&
    (m.end === undefined ||
      (has(ends, m.end) && !m.post && !m.debt && !m.bond)) &&
    (m.lastPost === undefined || (has(posts, m.lastPost) && m.blocks === 6)) &&
    (m.post === undefined ||
      (has(posts, m.post) &&
        m.lastPost === m.post &&
        m.barred === (m.post === "back") &&
        (!m.bond || m.post === "gp" || m.post === "back"))) &&
    Array.isArray(m.cases) &&
    m.cases.length <= charts.length &&
    m.cases.every(
      (c) =>
        shape(c, ["id", "age", "result"]) &&
        int(c.id, charts.length - 1) &&
        past(c.age) &&
        ["right", "miss", "lost", "refer"].includes(c.result),
    ) &&
    unique(m.cases.map((c) => c.id)) &&
    (f === undefined ||
      (shape(f, ["id", "clues"]) &&
        !!m.post &&
        int(f.id, charts.length - 1) &&
        !m.cases.some((c) => c.id === f.id) &&
        Array.isArray(f.clues) &&
        f.clues.length <= 2 &&
        f.clues.every((i) => int(i, 2)) &&
        unique(f.clues))) &&
    Array.isArray(m.seen) &&
    Array.isArray(m.due) &&
    m.seen.length + m.due.length <= Object.keys(scenes).length &&
    m.seen.every(
      (d) =>
        shape(d, ["key", "age", "answer"]) &&
        has(scenes, d.key) &&
        past(d.age) &&
        int(d.answer, 1),
    ) &&
    m.due.every(
      (d) =>
        shape(d, ["key", "age"]) &&
        has(scenes, d.key) &&
        scenes[d.key][0] === "due" &&
        int(d.age, s.age + 20, m.from),
    ) &&
    unique([...m.seen, ...m.due].map((d) => d.key))
  );
}
