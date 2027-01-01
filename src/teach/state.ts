import type { Life } from "../life";
import { away } from "../crime/state";
import { atSea } from "../sea/state";
import { offWorld, onStaff } from "../orbit/state";
import { current } from "../abroad/state";
import { canSchedule } from "../workload";
import { retirementAge } from "../retirementWork";

export const schools = {
  yard: "Foundry Comprehensive",
  hall: "Sable Hall",
  island: "Gull Island School",
};
export type School = keyof typeof schools;
export const endings = {
  left: "left the school keys in the biscuit tin",
  closed: "closed the school and sent the last class to different schools",
  dismissed: "lost your post after an inquiry into exam fraud",
  retired: "retired with a drawer full of confiscated dice",
  private: "gave up the classroom to tutor one family",
};
export const pupils = ["Kit", "Bo", "Ida", "Sol", "May"] as const;
export type Pupil = (typeof pupils)[number];
export const delay: Record<Pupil, number> = {
  Kit: 14,
  Bo: 10,
  Ida: 17,
  Sol: 5,
  May: 18,
};
export const staff = [
  "rival",
  "parent",
  "strike",
  "exam",
  "inquiry",
  "heat",
  "bus",
  "bench",
  "farewell",
] as const;
export type Event = Pupil | (typeof staff)[number];
export type Entry = {
  id: Event;
  age: number;
  first: boolean;
  again?: number;
  answered?: boolean;
};
export type Teach = {
  school: School;
  from: number;
  job: number;
  style: "drill" | "workshop";
  trust: number;
  results: number;
  load: number;
  marked?: number;
  tutored?: number;
  head?: number;
  history: Entry[];
  end?: keyof typeof endings;
  to?: number;
  reunion?: "went" | "missed";
};
export const here = (s: Life) =>
  !away(s) && !atSea(s) && !offWorld(s) && !current(s) && !onStaff(s);
export const employed = (s: Life) =>
  s.track === "education" &&
  s.rank >= 1 &&
  canSchedule(s) &&
  (!s.teach || s.teach.job === (s.pastJobs?.length ?? 0));
export const isPupil = (id: Event): id is Pupil => pupils.some((p) => p === id);
export const record = (t: Teach, id: Event) =>
  t.history.find((e) => e.id === id);
export const finish = (s: Life, end: keyof typeof endings) => {
  const t = s.teach!;
  t.end = end;
  t.to = s.age;
  s.log.push({ age: s.age, text: "You " + endings[end] + "." });
};
export function validTeach(s: Life) {
  const t = s.teach;
  if (t === undefined) return true;
  const int = (v: number, min: number, max: number) =>
    Number.isInteger(v) && v >= min && v <= max;
  if (
    !t ||
    typeof t !== "object" ||
    Array.isArray(t) ||
    Object.keys(t).some(
      (k) =>
        ![
          "school",
          "from",
          "job",
          "style",
          "trust",
          "results",
          "load",
          "marked",
          "tutored",
          "head",
          "history",
          "end",
          "to",
          "reunion",
        ].includes(k),
    ) ||
    !int(t.from, 18, Math.min(s.age, retirementAge - 1)) ||
    !int(t.job, 0, s.pastJobs?.length ?? 0) ||
    typeof t.school !== "string" ||
    !Object.hasOwn(schools, t.school) ||
    (t.style !== "workshop" && t.style !== "drill") ||
    !int(t.trust, 0, 10) ||
    !int(t.results, 0, 10) ||
    !int(t.load, 0, 6) ||
    !Array.isArray(t.history) ||
    t.history.length > pupils.length + staff.length
  )
    return false;
  const until = t.to ?? s.age;
  if (t.end === "retired" && until < retirementAge) return false;
  if (t.end && t.end !== "retired" && until >= retirementAge) return false;
  if (
    t.end === undefined
      ? t.to !== undefined
      : typeof t.end !== "string" ||
        !Object.hasOwn(endings, t.end) ||
        t.to === undefined ||
        !int(t.to, t.from, s.age)
  )
    return false;
  if (
    t.reunion !== undefined &&
    (!t.end ||
      !(t.reunion === "went" || t.reunion === "missed") ||
      s.age < t.from + 5)
  )
    return false;
  if (
    (t.head !== undefined && !int(t.head, t.from + 3, until)) ||
    (t.end === "closed" && t.head === undefined)
  )
    return false;
  if (
    (t.marked !== undefined && !int(t.marked, t.from, until)) ||
    (t.tutored !== undefined && !int(t.tutored, t.from, until))
  )
    return false;
  let previous = t.from;
  const seen = new Set<Event>();
  for (const e of t.history) {
    if (
      !e ||
      typeof e !== "object" ||
      Array.isArray(e) ||
      Object.keys(e).some(
        (k) => !["id", "age", "first", "again", "answered"].includes(k),
      ) ||
      !int(e.age, previous, Math.min(until, retirementAge - 1)) ||
      typeof e.first !== "boolean" ||
      seen.has(e.id) ||
      ![...pupils, ...staff].includes(e.id)
    )
      return false;
    if (
      e.again === undefined
        ? e.answered !== undefined
        : !isPupil(e.id) ||
          !int(e.again, e.age + delay[e.id], Math.min(e.age + 35, s.age)) ||
          typeof e.answered !== "boolean"
    )
      return false;
    if (e.id === "inquiry" && !seen.has("exam")) return false;
    previous = e.age;
    seen.add(e.id);
  }
  return (
    (t.end === "dismissed") ===
    (!!record(t, "exam")?.first && seen.has("inquiry"))
  );
}
