import type { Life } from "../life";
import { cases, ids, type CaseId } from "./cases";
import { clamp } from "../relationships/shared";
export const endings = {
  famous: "became the detective everyone recognised",
  struck: "lost your licence",
  bought: "sold the agency to Orpington",
  prison: "went to prison for a false report",
  handed: "left the agency to Dulcie",
  unsolved: "retired with the last tram still unsolved",
  retired: "retired and took the sign home",
};
export type End = keyof typeof endings;
export type File = {
  id: CaseId;
  from: number;
  leads: number[];
  year: number;
  count: number;
  pick: number;
};
const methods = ["report", "sell", "plant", "hide", "late"] as const;
export type Method = (typeof methods)[number];
export type Report = { id: CaseId; age: number; pick: number; method: Method };
export type Eye = {
  from: number;
  partner: "solo" | "in" | "gone";
  contact: boolean;
  cold: number;
  file: File | null;
  reports: Report[];
  end: End | null;
  to: number;
  charged: boolean;
  review: "none" | "paid" | "refused";
  later: "none" | "public" | "private";
  offer: "none" | "yes" | "no";
};
export const right = (r: Report) => r.pick === cases[r.id].answer;
export const solved = (q: Eye) =>
  q.reports.filter((r) => right(r) && r.method === "report").length;
export const tram = (q: Eye) =>
  q.reports.some((r) => r.id === "cold" && right(r) && r.method === "report");
export const complaint = (q: Eye) =>
  q.reports.find(
    (r) =>
      r.method === "sell" ||
      r.method === "hide" ||
      (r.method === "report" && !right(r)),
  );
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function finish(s: Life, end: End) {
  const q = s.eye!;
  q.end = end;
  q.to = s.age;
  q.file = null;
  note(
    s,
    "You " + endings[end] + ".",
    end === "struck" || end === "prison" ? -8 : 4,
  );
}
export function validEye(s: Life) {
  const q = s.eye;
  if (q === undefined) return true;
  const obj = (v: unknown, n: number) =>
    !!v &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    Object.keys(v).length === n;
  const int = (n: number, min: number, max: number) =>
    Number.isInteger(n) && n >= min && n <= max;
  const one = (v: unknown, values: string[]) =>
    typeof v === "string" && values.includes(v);
  if (
    !obj(q, 12) ||
    !int(q.from, 18, s.age) ||
    !one(q.partner, ["solo", "in", "gone"]) ||
    typeof q.contact !== "boolean" ||
    typeof q.charged !== "boolean" ||
    !int(q.cold, 0, Math.min(3, 1 + Math.floor((s.age - q.from) / 10))) ||
    !one(q.review, ["none", "paid", "refused"]) ||
    !one(q.later, ["none", "public", "private"]) ||
    !one(q.offer, ["none", "yes", "no"]) ||
    !(q.end === null
      ? q.to === 0
      : one(q.end, Object.keys(endings)) &&
        int(q.to, q.from, s.age) &&
        q.file === null) ||
    !Array.isArray(q.reports) ||
    q.reports.length > ids.length
  )
    return false;
  const seen = new Set<CaseId>();
  let last = q.from - 1;
  const allowed = (id: CaseId, at: number) =>
    ids.includes(id) &&
    !seen.has(id) &&
    (id !== "cold" || (q.cold === 3 && at >= q.from + 20));
  for (const r of q.reports) {
    if (
      !obj(r, 4) ||
      !int(r.age, last + 1, q.to || s.age) ||
      !allowed(r.id, r.age) ||
      !methods.includes(r.method) ||
      !(r.method === "late" ? r.pick === -1 : int(r.pick, 0, 2))
    )
      return false;
    seen.add(r.id);
    last = r.age;
  }
  const issue = complaint(q);
  if (
    (q.review !== "none" && (!issue || s.age < issue.age + 3)) ||
    (q.later !== "none" && (!q.end || s.age < q.to + 20)) ||
    (q.charged && q.reports.at(-1)?.method !== "plant")
  )
    return false;
  const planted = q.reports.find((r) => r.method === "plant");
  const wrong = q.reports.filter((r) => r.method === "report" && !right(r));
  if (
    (planted &&
      (planted !== q.reports.at(-1) ||
        (q.end !== "struck" && q.end !== "prison"))) ||
    (q.end === "prison" && !planted) ||
    (q.end === "struck" && !planted && wrong.length !== 2) ||
    (wrong.length >= 2 &&
      (wrong.length !== 2 ||
        q.end !== "struck" ||
        wrong.at(-1) !== q.reports.at(-1))) ||
    (q.end === "famous" && (solved(q) < 6 || !tram(q))) ||
    (q.end === "retired" && !tram(q)) ||
    (q.end === "unsolved" && tram(q)) ||
    (q.end === "handed" && (q.partner !== "in" || q.reports.length < 2)) ||
    (q.end === "bought" && q.reports.length < 3) ||
    (q.offer === "no" && q.partner !== "gone") ||
    (q.review === "refused" && q.contact)
  )
    return false;
  const f = q.file;
  if (f === null) return true;
  return (
    obj(f, 6) &&
    int(f.from, last + 1, s.age) &&
    allowed(f.id, f.from) &&
    int(f.year, f.from, s.age) &&
    int(f.count, 0, 2) &&
    Array.isArray(f.leads) &&
    f.leads.length <= 3 &&
    new Set(f.leads).size === f.leads.length &&
    f.leads.every((i) => int(i, 0, 2)) &&
    f.count <= f.leads.length &&
    int(f.pick, -1, 2) &&
    (f.pick === -1 || f.leads.length > 0) &&
    (f.id === "cold"
      ? f.leads.length === 3 && f.count === 0
      : !f.leads.length || f.count > 0)
  );
}
