import type { Life } from "../life";
import { fields, routes, endings } from "./state";
import { available } from "./events";
const int = (v: number, min: number, max: number) =>
  Number.isInteger(v) && v >= min && v <= max;
const has = (table: object, k: unknown) =>
  typeof k === "string" && Object.hasOwn(table, k);
export function validLab(s: Life) {
  const m = s.lab;
  if (m === undefined) return true;
  if (
    !m ||
    typeof m !== "object" ||
    Array.isArray(m) ||
    !has(fields, m.field) ||
    !has(routes, m.route) ||
    !int(m.from, 18, Math.min(64, s.age))
  )
    return false;
  const keys =
    "route field funds team evidence seen lessons last told vienna paper retired due from end dirty sealed bold".split(
      " ",
    );
  if (
    !Object.keys(m).every((k) => keys.includes(k)) ||
    ![m.funds, m.team, m.evidence].every((n) => int(n, 0, 100)) ||
    ![m.dirty, m.sealed, m.bold].every((b) => typeof b === "boolean") ||
    !int(m.lessons, 0, Math.min(65, s.age + 1) - m.from)
  )
    return false;
  if (m.last !== undefined && !int(m.last, m.from, Math.min(s.age, 64)))
    return false;
  if (m.told !== undefined && !int(m.told, m.from, s.age)) return false;
  if (m.retired !== undefined && (m.retired !== true || !m.due)) return false;
  if (
    m.paper === undefined
      ? m.due !== undefined
      : m.last === undefined ||
        !int(m.paper, m.from, m.last) ||
        !int(m.due!, m.paper + 5, m.paper + 35)
  )
    return false;
  if (m.end !== undefined && !has(endings, m.end)) return false;
  if (!m.seen || typeof m.seen !== "object" || Array.isArray(m.seen))
    return false;
  if (
    m.seen.student === undefined
      ? m.vienna !== undefined
      : !int(m.vienna!, m.from, m.told!)
  )
    return false;
  if (
    m.seen.chair !== undefined &&
    (m.vienna === undefined || m.told! < m.vienna + 8)
  )
    return false;
  if (m.route === "firm" && !m.sealed) return false;
  if (
    m.end &&
    ["prize", "last", "right", "wrong", "laughed", "buried", "harm"].includes(
      m.end,
    ) &&
    !m.due
  )
    return false;
  const keysSeen = Object.keys(m.seen);
  if (
    !!keysSeen.length !== (m.told !== undefined) ||
    keysSeen.length > s.age - m.from + 1
  )
    return false;
  const possible = {
    ...available({ ...m, end: undefined, retired: undefined }),
    ...available({ ...m, end: "quiet" }),
  };
  return keysSeen.every(
    (k) => has(possible, k) && (m.seen[k] === 0 || m.seen[k] === 1),
  );
}
