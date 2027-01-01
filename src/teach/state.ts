import { extras, places, type Extra } from "./school";
import { roll } from "../storyMix";
import { serving } from "../politics/state";
import { careers, changeCareer } from "../careers";
import { giveUpWork } from "../orbit/effects";
import { localPay } from "../relocation";
import { trackRole } from "../lifestyle/career";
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
  saved: "retired from the school you saved by sharing it with a clinic",
  exposed: "lost your post over a forged reference",
  confessed: "admitted forging a reference and resigned",
  expired: "gave up your classroom when your emergency permit ran out",
  left: "left the school keys in the biscuit tin",
  closed: "closed the school and sent the last class to different schools",
  dismissed: "lost your post after an inquiry into exam fraud",
  retired: "retired with a drawer full of confiscated dice",
  private: "gave up the classroom to tutor one family",
};
export const pupils = [
  "Kit",
  "Bo",
  "Ida",
  "Sol",
  "May",
  "Dot",
  "Len",
  "Paz",
  "Ned",
  "Uma",
  "Vic",
  "Ruth",
  "Ash",
  "Jin",
] as const;
export type Pupil = (typeof pupils)[number];
export const delay: Record<Pupil, number> = {
  Kit: 14,
  Bo: 10,
  Ida: 17,
  Sol: 5,
  May: 18,
  Dot: 12,
  Len: 10,
  Paz: 12,
  Ned: 9,
  Uma: 12,
  Vic: 11,
  Ruth: 12,
  Ash: 9,
  Jin: 10,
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
export type Event = Extra | Pupil | (typeof staff)[number];
export type Entry = {
  id: Event;
  age: number;
  first: boolean;
  again?: number;
  answered?: boolean;
  later?: number;
  replied?: boolean;
};
export type Teach = {
  studying?: true;
  route?: "college" | "permit" | "past" | "fake";
  vale?: number;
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
  !away(s) &&
  !atSea(s) &&
  !offWorld(s) &&
  !current(s) &&
  !onStaff(s) &&
  !serving(s) &&
  !s.dropout;
export const employed = (s: Life) =>
  s.track === "education" &&
  s.rank >= 1 &&
  s.job === careers.education[s.rank]?.[0] &&
  canSchedule(s) &&
  (!s.teach || s.teach.job === (s.pastJobs?.length ?? 0));
export const cohort = (s: Life) =>
  [...pupils]
    .sort((a, b) => roll(s.seed, "teach:" + a) - roll(s.seed, "teach:" + b))
    .slice(0, 8);
export const prior = (s: Life) =>
  s.crime?.out && s.crime.out <= s.age
    ? "the prison workshop"
    : [s, ...(s.pastJobs ?? [])]
        .map((j) =>
          j.track === "army"
            ? "army drill"
            : j.track === "food"
              ? "kitchen shifts"
              : j.track === "trade"
                ? "site safety"
                : "",
        )
        .find(Boolean);
export const salary = (s: Life) =>
  localPay({ ...s, track: "education" }, careers.education[1][1]);
export function appointTeacher(s: Life) {
  if (employed(s)) return;
  giveUpWork(s);
  changeCareer(s, "education", (life) => {
    life.rank = 1;
    life.job = careers.education[1][0];
    life.pay = salary(life);
    trackRole(life);
  });
}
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
          "route",
          "studying",
          "vale",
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
    (t.route !== undefined &&
      !(["college", "permit", "past", "fake"] as unknown[]).includes(
        t.route,
      )) ||
    (t.studying !== undefined &&
      (t.studying !== true ||
        t.route !== "college" ||
        t.end !== undefined ||
        t.from > 58)) ||
    (t.vale !== undefined && !int(t.vale, t.from, s.age)) ||
    !int(t.from, 18, Math.min(s.age, retirementAge - 1)) ||
    !int(t.job, 0, s.pastJobs?.length ?? 0) ||
    typeof t.school !== "string" ||
    !Object.hasOwn(schools, t.school) ||
    (t.style !== "workshop" && t.style !== "drill") ||
    !int(t.trust, 0, 10) ||
    !int(t.results, 0, 10) ||
    !int(t.load, 0, 6) ||
    !Array.isArray(t.history) ||
    (t.studying && t.history.length > 0) ||
    t.history.length > pupils.length + staff.length + extras.length
  )
    return false;
  const until = t.to ?? s.age;
  if (
    t.end &&
    (t.end === "retired" || t.end === "saved") !== until >= retirementAge
  )
    return false;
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
        (k) =>
          ![
            "id",
            "age",
            "first",
            "again",
            "answered",
            "later",
            "replied",
          ].includes(k),
      ) ||
      !int(
        e.age,
        previous,
        [...places.old, ...places.vale].some((k) => k === e.id)
          ? s.age
          : Math.min(until, retirementAge - 1),
      ) ||
      typeof e.first !== "boolean" ||
      seen.has(e.id) ||
      ![...pupils, ...staff, ...extras].includes(e.id)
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
    if (
      e.later === undefined
        ? e.replied !== undefined
        : !e.again ||
          !int(e.later, e.again + 7, Math.min(e.age + 35, s.age)) ||
          typeof e.replied !== "boolean"
    )
      return false;
    if (e.id === "inquiry" && !seen.has("exam")) return false;
    previous = e.age;
    seen.add(e.id);
  }
  if (t.end === "saved" && !record(t, "rescue")?.first) return false;
  if (t.end === "expired" && record(t, "licence")?.first !== false)
    return false;
  if (
    (t.end === "confessed" || t.end === "exposed") &&
    record(t, "reference")?.first !== (t.end === "confessed")
  )
    return false;
  return (
    (t.end === "dismissed") ===
    (!!record(t, "exam")?.first && seen.has("inquiry"))
  );
}
