import type { Life } from "../life";
import { away } from "../crime/state";
import { atSea } from "../sea/state";
import { offWorld } from "../orbit/state";
import { clamp } from "../relationships/shared";
import { leads, substantiated } from "./leads";
import { briefs } from "./briefs";

export const desks = {
  local: "Local desk",
  student: "Student paper",
  blog: "Pothole blog",
  tip: "Freelance",
  police: "Police rounds",
  spy: "Foreign desk",
  prison: "Court reporter",
  editor: "Editor",
  independent: "Your own weekly",
  tv: "Television",
  war: "War correspondent",
  pr: "Public relations",
};
export type Desk = keyof typeof desks;
export const endings = {
  closed: "stayed until they sold the presses",
  retired: "turned in your last piece of copy",
  handed: "handed your weekly to the staff",
  fired: "lost your place over a second false report",
  sold: "left reporting for public relations",
  lost: "died on assignment in Orra",
  exposed: "lost your byline when the notebooks were checked",
  signoff: "signed off for the last time on live television",
  union: "left with the striking staff",
  liquidated: "sold the weekly for the price of its debts",
  last: "wrote one last column in your own name",
  archive: "gave the library your notebooks",
};
export type Ending = keyof typeof endings;
export const methods = [
  "plain",
  "quote",
  "burn",
  "crusade",
  "sell",
  "friend",
  "ad",
] as const;
export type Method = (typeof methods)[number];
export type Clip = {
  id: number;
  age: number;
  method: Method;
  accuse: boolean;
  checked: boolean;
  sued: boolean;
  prize: boolean;
};
export type File = {
  id: number;
  from: number;
  last: number;
  heard: boolean;
  reply: boolean;
  tape: boolean;
  checked: boolean;
  pick: "yes" | "no" | "";
};
export const events = [
  "cuts",
  "buyer",
  "stop",
  "court",
  "wrong",
  "award",
  "audit",
  "return",
  "box",
  "old",
  "war",
  "screen",
  "staff",
  "client",
  "promise",
  "march",
  "invoice",
  "weekly",
  "phone",
] as const;
export type Event = (typeof events)[number];
// Earlier saves have no run. Only create it when a decision needs recording.
export const features = [
  "debate",
  "camera",
  "chemist",
  "double",
  "producer",
  "slot",
  "sponsor",
  "clip",
  "younger",
  "reel",
  "hotel",
  "checkpoint",
  "photo",
  "cost",
  "rent",
  "hostage",
  "door",
  "again",
  "visa",
  "translation",
  "museum",
  "pay",
  "copies",
  "map",
  "strike",
  "sale",
  "owner",
  "proof",
  "friendPage",
  "picket",
  "successor",
  "school",
  "patron",
  "contract",
  "cub",
  "ledger",
  "interview",
  "footnote",
  "nix",
  "scoop",
  "peace",
  "dot",
  "pencil",
  "drawer",
  "list",
  "retire",
  "seal",
  "crisp",
  "witness",
  "spiral",
  "face",
  "wake",
  "partner",
  "kid",
  "parent",
  "friend",
  "adult",
  "reopen",
  "thesis",
  "medal",
  "fog",
  "last",
  "catalogue",
] as const;
export type Feature = (typeof features)[number];
export const blankRun = () => ({
  ratings: 45,
  broadcasts: 0,
  shift: 0,
  trips: 0,
  captured: 0,
  injured: 0,
  distort: 0,
  answers: {} as Partial<Record<Feature, { age: number; first: boolean }>>,
});
export type Press = {
  run?: ReturnType<typeof blankRun>;
  from: number;
  desk: Desk;
  paper: string;
  years: number;
  moved: number;
  readers: number;
  file: File | null;
  clips: Clip[];
  seen: string[];
  briefs: number[];
  end: Ending | null;
  to: number;
  source: "in" | "out" | "safe";
  corrected: boolean;
  returned: boolean;
};
export const run = (q: Press) => (q.run ??= blankRun());
export const ratings = (q: Press) => q.run?.ratings ?? 45;
export const available = (s: Life) =>
  s.age >= 18 && s.age < s.end && !away(s) && !atSea(s) && !offWorld(s);
export const buried = (r: Clip) => r.method === "ad" || r.method === "friend";
export const wrong = (s: Life, r: Clip) =>
  !buried(r) && (r.accuse !== substantiated(s, r.id) || r.method === "quote");
export const printed = (q: Press) => q.clips.filter((r) => !buried(r));
export const onPaper = (q: Press) =>
  ["local", "police", "spy", "prison", "editor"].includes(q.desk);
// Some sentences only turn up now and then, and leave their spaces behind.
export const tidy = (text: string) => text.replace(/ {2,}/g, " ").trim();
export function note(s: Life, text: string, mood = 0, readers = 0) {
  s.log.push({ age: s.age, text: tidy(text) });
  s.mood = clamp(s.mood + mood);
  s.press!.readers = clamp(s.press!.readers + readers);
}
export function finish(s: Life, end: Ending) {
  const q = s.press!;
  q.end = end;
  q.to = s.age;
  q.file = null;
  note(
    s,
    "You " + endings[end] + ".",
    ["fired", "exposed", "lost", "liquidated"].includes(end) ? -8 : 2,
  );
}

export function validPress(s: Life) {
  const q = s.press;
  if (q === undefined) return true;
  const obj = (v: unknown, n: number) =>
    !!v &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    Object.keys(v).length === n;
  const int = (v: number, lo: number, hi: number) =>
    Number.isInteger(v) && v >= lo && v <= hi;
  const bool = (v: unknown) => typeof v === "boolean";
  const unique = (a: unknown[]) =>
    Array.isArray(a) && new Set(a).size === a.length;
  if (
    !obj(q, Object.hasOwn(q, "run") ? 16 : 15) ||
    !int(q.from, 18, s.age) ||
    typeof q.desk !== "string" ||
    !Object.hasOwn(desks, q.desk) ||
    !["Sydney Dispatch", "Newcastle Dispatch", "Wellington Dispatch"].includes(
      q.paper,
    ) ||
    !int(q.years, 0, s.age - q.from) ||
    !int(q.readers, 0, 100) ||
    !int(q.moved, q.from, s.age) ||
    !["in", "out", "safe"].includes(q.source) ||
    !bool(q.corrected) ||
    !bool(q.returned) ||
    !unique(q.seen) ||
    !q.seen.every((k) => events.some((e) => e === k)) ||
    !unique(q.briefs) ||
    !q.briefs.every((i) => int(i, 0, briefs.length - 1)) ||
    !(q.end === null
      ? q.to === 0
      : typeof q.end === "string" &&
        Object.hasOwn(endings, q.end) &&
        int(q.to, q.moved, s.age) &&
        q.file === null) ||
    !Array.isArray(q.clips) ||
    q.clips.length > leads.length
  )
    return false;
  if (Object.hasOwn(q, "run")) {
    const t = q.run;
    if (
      !t ||
      !obj(t, 8) ||
      !int(t.ratings, 0, 100) ||
      !(t.shift === 0 || int(t.shift, q.from, q.to || s.age)) ||
      !int(t.trips, 0, t.shift ? t.shift - q.from + 1 : 0) ||
      !int(t.broadcasts, 0, t.shift ? t.shift - q.from + 1 - t.trips : 0) ||
      !int(t.distort, 0, t.broadcasts) ||
      !int(t.captured, 0, t.trips) ||
      !int(t.injured, 0, t.trips - t.captured) ||
      !t.answers ||
      typeof t.answers !== "object" ||
      Array.isArray(t.answers) ||
      !Object.entries(t.answers).every(
        ([k, v]) =>
          features.some((f) => f === k) &&
          !!v &&
          obj(v, 2) &&
          int(v.age, q.from, s.age) &&
          bool(v.first),
      )
    )
      return false;
  }
  const used = new Set<number>();
  let last = q.from - 1;
  const fresh = (id: number) => int(id, 0, leads.length - 1) && !used.has(id);
  for (const r of q.clips) {
    if (
      !obj(r, 7) ||
      !fresh(r.id) ||
      !int(r.age, last + 1, q.to || s.age) ||
      !methods.includes(r.method) ||
      ![r.accuse, r.checked, r.sued, r.prize].every(bool) ||
      (r.sued && !wrong(s, r)) ||
      (r.prize && (buried(r) || (!r.checked && r.method !== "quote")))
    )
      return false;
    used.add(r.id);
    last = r.age;
  }
  if (
    (q.source === "safe" && !q.seen.includes("court")) ||
    (q.seen.includes("court") &&
      (q.source === "in" ||
        !q.clips.some(
          (r) => r.accuse && !buried(r) && !wrong(s, r) && r.age + 3 <= s.age,
        ))) ||
    (q.seen.includes("invoice") &&
      !q.clips.some((r) => buried(r) && r.age + 18 <= s.age)) ||
    (q.seen.includes("march") &&
      !q.clips.some(
        (r) => r.method === "crusade" && !wrong(s, r) && r.age + 2 <= s.age,
      )) ||
    (q.seen.includes("box") &&
      (!q.clips.length || q.clips[0].age + 24 > s.age)) ||
    (q.seen.includes("audit") &&
      (!q.seen.includes("award") ||
        !q.clips.some((r) => r.prize && wrong(s, r)))) ||
    (q.seen.includes("return") && !q.seen.includes("wrong")) ||
    (q.seen.includes("promise") && q.source !== "safe") ||
    (q.seen.includes("phone") && !q.seen.includes("client")) ||
    (q.seen.includes("stop") && !q.seen.includes("buyer")) ||
    (q.seen.includes("buyer") && !q.seen.includes("cuts")) ||
    q.clips.filter((r) => r.prize).length > 1 ||
    (q.corrected && !q.seen.includes("wrong")) ||
    (q.returned && !q.seen.includes("audit")) ||
    (q.seen.includes("wrong") && !q.clips.some((r) => wrong(s, r))) ||
    (q.seen.includes("award") && !q.clips.some((r) => r.prize)) ||
    (q.end === "handed" && q.desk !== "independent") ||
    (q.end === "sold" && q.desk !== "pr") ||
    (q.end === "fired" && q.clips.filter((r) => wrong(s, r)).length < 2) ||
    (q.end === "lost" && (q.to !== s.end || !q.run?.trips)) ||
    (q.end === "liquidated" && q.desk !== "independent") ||
    (q.end === "signoff" && q.desk !== "tv")
  )
    return false;
  const f = q.file;
  return (
    f === null ||
    (obj(f, 8) &&
      fresh(f.id) &&
      int(f.from, last + 1, s.age) &&
      [f.heard, f.reply, f.tape, f.checked].every(bool) &&
      ["", "yes", "no"].includes(f.pick) &&
      (!f.checked || f.from < f.last) &&
      [f.heard, f.reply, f.checked, f.tape].filter(Boolean).length <=
        Math.max(0, f.last - f.from + 1) &&
      (f.heard || f.reply || f.checked || f.tape
        ? int(f.last, f.from, s.age)
        : f.last === 0 && !f.pick))
  );
}
