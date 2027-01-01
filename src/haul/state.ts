import type { Life } from "../life";
import { away } from "../crime/state";
import { current } from "../abroad/state";
import { atSea } from "../sea/state";
import { offWorld } from "../orbit/state";
import {
  routes,
  carries,
  schedules,
  illicit,
  flying,
  type Run,
} from "./routes";

export const endings = {
  sold: "sold the fleet to the drivers for the price of the trucks",
  grounded: "gave up driving and flying for hire at a public hearing",
  broke: "watched the bank tow the last lorry out of the yard",
  school: "opened a flying school on the old island strip",
  desk: "took over dispatch and learnt every driver’s voice",
  retired: "handed in the keys and slept through the morning rush",
};
export const calls = [
  "nell",
  "vic",
  "bell",
  "ira",
  "radio",
  "widow",
  "union",
  "dog",
  "heart",
  "island",
  "home",
  "crate",
  "names",
  "fog",
  "boots",
  "tiger",
  "pie",
  "piano",
  "fuel",
  "lamp",
  "stamp",
  "seat",
  "map",
  "wings",
  "lift",
  "storm",
  "road",
  "tin",
] as const;
export type Call = (typeof calls)[number];
export type Haul = {
  from: number;
  lorry: boolean;
  licence: "none" | "real" | "fake";
  ban: number;
  fleet: number;
  debt: number;
  tired: number;
  runs: Run[];
  answers: Partial<Record<Call, { age: number; yes: boolean }>>;
  end: keyof typeof endings | null;
  to: number;
};
export const fresh = (age: number): Haul => ({
  from: age,
  lorry: false,
  licence: "none",
  ban: 0,
  fleet: 0,
  debt: 0,
  tired: 0,
  runs: [],
  answers: {},
  end: null,
  to: 0,
});
export const available = (s: Life) =>
  s.age >= 18 &&
  s.age < s.end &&
  !away(s) &&
  !current(s) &&
  !atSea(s) &&
  !offWorld(s);
export const canHaul = (s: Life) => available(s) && !s.haul?.end;
export function note(s: Life, text: string) {
  s.log.push({ age: s.age, text });
}
export function finish(s: Life, end: keyof typeof endings) {
  const q = s.haul!;
  if (q.debt) {
    q.fleet = q.debt = 0;
    note(s, "The bank took the rig in settlement of the loan.");
  }
  q.end = end;
  q.to = s.age;
  note(s, "You " + endings[end] + ".");
}
export function validHaul(s: Life) {
  const q = s.haul;
  if (q === undefined) return true;
  const obj = (v: unknown, n?: number) =>
    !!v &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    (n === undefined || Object.keys(v).length === n);
  const int = (n: number, a: number, b: number) =>
    Number.isInteger(n) && n >= a && n <= b;
  if (
    !obj(q, 11) ||
    !int(q.from, 18, s.age) ||
    typeof q.lorry !== "boolean" ||
    !["none", "real", "fake"].includes(q.licence) ||
    !int(q.ban, 0, s.age + 3) ||
    !int(q.fleet, 0, 3) ||
    q.fleet === 2 ||
    (!q.lorry && q.fleet > 0) ||
    !int(q.debt, 0, q.fleet === 1 && !q.end ? 24000 : 0) ||
    q.debt % 4000 !== 0 ||
    !int(q.tired, 0, 4) ||
    !Array.isArray(q.runs) ||
    !obj(q.answers) ||
    !(q.end === null
      ? q.to === 0
      : typeof q.end === "string" &&
        Object.hasOwn(endings, q.end) &&
        int(q.to, q.from, s.age))
  )
    return false;
  let age = q.from - 1;
  for (const r of q.runs) {
    if (
      !obj(r, 5) ||
      !int(r.age, age + 1, q.to || s.age) ||
      typeof r.route !== "string" ||
      !Object.hasOwn(routes, r.route) ||
      !carries(r.route, r.load) ||
      !schedules.includes(r.hours) ||
      !["paid", "caught", "crash", "death"].includes(r.result) ||
      (r.result === "caught" &&
        !illicit.includes(r.load) &&
        r.hours !== "fake" &&
        !flying(r.route))
    )
      return false;
    age = r.age;
  }
  const dates = new Set<number>();
  for (const [key, a] of Object.entries(q.answers)) {
    if (
      !calls.includes(key as Call) ||
      !obj(a, 2) ||
      !int(a.age, q.from, s.age) ||
      typeof a.yes !== "boolean" ||
      dates.has(a.age)
    )
      return false;
    dates.add(a.age);
  }
  return true;
}
