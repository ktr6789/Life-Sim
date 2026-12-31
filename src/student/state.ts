import { current as overseas } from "../abroad/state";
import { communal } from "../belief/state";
import { changeCareer } from "../careers";
import { away } from "../crime/state";
import type { Life } from "../life";
import { children } from "../relationships/parenting";
import { clamp } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";
import {
  digs,
  habits,
  housemates,
  kinds,
  rivals,
  slights,
  tempers,
  topics,
  tutors,
  type Digs,
  type Kind,
} from "./people";

// The courses themselves, their fees and their jobs belong to university.ts and careers.ts.
export const subjects = {
  tech: "engineering",
  nursing: "nursing",
  planning: "urban planning",
  law: "law",
} as const;
export type Track = keyof typeof subjects;
const roles = ["mate", "other", "tutor", "rival"] as const;
export type Role = (typeof roles)[number];
export type Person = {
  role: Role;
  name: string;
  // What’s known about them, as a place in the list for their role.
  trait: number;
  bond: number;
  // Which time round you met them. People come back to study twice.
  round: number;
  // Who they were the last time you were a student.
  was?: string;
};
const endings = ["first", "second", "third", "dropped", "expelled"] as const;
export type Ending = (typeof endings)[number];
export const aims = ["first", "union", "sit", "racket"] as const;
export type Aim = (typeof aims)[number];
export type Deed = { key: string; age: number; name?: string };
export type Student = {
  since: number;
  kind?: Kind;
  kinds: Partial<Record<Kind, number>>;
  digs: Digs;
  // How good your work is, how well known you are and what the office has in your file. 0 to 100.
  mark: number;
  name: number;
  trouble: number;
  years: number;
  round: number;
  people: Person[];
  // The course you’re on, whether or not you’re on leave from it.
  on?: { track: Track; from: number };
  // The last birthday that ended a year of study.
  term?: number;
  past: { track: Track; from: number; to: number; how: Ending }[];
  aim?: { kind: Aim; since: number; steps: number; slips: number };
  doc?: { from: number; done: number; doubt: number; topic: number };
  doctor?: number;
  // A course that won’t have you back yet.
  shut?: { track: Track; until: number };
  deeds: Deed[];
  seen: string[];
  due: { key: string; age: number }[];
  last?: number;
};

const whole = (n: unknown, max = 100, min = 0): n is number =>
  Number.isSafeInteger(n) && (n as number) >= min && (n as number) <= max;
const only = (o: unknown, keys: string) =>
  !!o &&
  typeof o === "object" &&
  !Array.isArray(o) &&
  Object.keys(o).every((k) => keys.split(" ").includes(k));
const from = (table: object, k: unknown) =>
  typeof k === "string" && Object.hasOwn(table, k);
const word = (x: unknown, max = 80) =>
  typeof x === "string" && x.length > 0 && x.length <= max;
const list = (x: unknown, max: number, ok: (k: any) => boolean) =>
  Array.isArray(x) && x.length <= max && x.every(ok);
export function validStudent(s: Life) {
  const st = s.student;
  if (st === undefined) return true;
  if (!st || typeof st !== "object" || s.age < 18) return false;
  const age = (n: unknown) => whole(n, s.age, 18);
  const maybe = (n: unknown) => n === undefined || age(n);
  return (
    only(
      st,
      "since kind kinds digs mark name trouble years round people on term past aim doc doctor shut deeds seen due last",
    ) &&
    age(st.since) &&
    (st.kind === undefined || from(kinds, st.kind)) &&
    only(st.kinds, Object.keys(kinds).join(" ")) &&
    Object.values(st.kinds).every((n) => whole(n)) &&
    from(digs, st.digs) &&
    [st.mark, st.name, st.trouble, st.years].every((n) => whole(n)) &&
    whole(st.round, 30) &&
    list(
      st.people,
      120,
      (p) =>
        only(p, "role name trait bond round was") &&
        roles.includes(p.role) &&
        word(p.name) &&
        whole(p.trait, 7) &&
        whole(p.bond) &&
        whole(p.round, st.round) &&
        (p.was === undefined || word(p.was)),
    ) &&
    // A course always comes with its people.
    (st.on === undefined ||
      (only(st.on, "track from") &&
        from(subjects, st.on.track) &&
        age(st.on.from) &&
        roles.every((r) =>
          st.people.some((p) => p.role === r && p.round === st.round),
        ))) &&
    maybe(st.term) &&
    list(
      st.past,
      30,
      (p) =>
        only(p, "track from to how") &&
        from(subjects, p.track) &&
        age(p.from) &&
        age(p.to) &&
        p.from <= p.to &&
        endings.includes(p.how),
    ) &&
    (st.aim === undefined ||
      (only(st.aim, "kind since steps slips") &&
        aims.includes(st.aim.kind) &&
        age(st.aim.since) &&
        whole(st.aim.steps) &&
        whole(st.aim.slips))) &&
    (st.doc === undefined ||
      (only(st.doc, "from done doubt topic") &&
        age(st.doc.from) &&
        whole(st.doc.done, chapters) &&
        whole(st.doc.doubt) &&
        whole(st.doc.topic, topics.length - 1))) &&
    maybe(st.doctor) &&
    (st.shut === undefined ||
      (only(st.shut, "track until") &&
        from(subjects, st.shut.track) &&
        whole(st.shut.until, s.age + shutYears, 18))) &&
    list(
      st.deeds,
      200,
      (d) =>
        only(d, "key age name") &&
        word(d.key) &&
        age(d.age) &&
        (d.name === undefined || word(d.name)),
    ) &&
    list(st.seen, 200, (k) => word(k)) &&
    new Set(st.seen).size === st.seen.length &&
    list(
      st.due,
      30,
      (d) => only(d, "key age") && word(d.key) && whole(d.age, 130, 18),
    ) &&
    maybe(st.last)
  );
}
export const chapters = 4;
export const shutYears = 5;

export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
// Saves from before the story mix, and the shared starter life, only get what they start themselves.
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const chance = (s: Life, tag: string) => yearRoll(s, "quad:" + tag);
export const wins = (s: Life, tag: string, odds: number) =>
  chance(s, tag) * 100 < odds;
export const percent = (n: number) => Math.round(Math.min(90, Math.max(5, n)));
export const arises = (s: Life, key: string, odds: number, yearly: number) =>
  !s.student?.seen.includes(key) &&
  roll(s.seed, "quad:" + key) < odds &&
  chance(s, key) < yearly;

// In prison, on the run, behind a gate, without a home or in another country, there’s no campus to be on.
export const elsewhere = (s: Life) =>
  away(s) || communal(s) || !!s.dropout || !!overseas(s);
export const fullTime = (s: Life) =>
  s.track === "tech" && s.rank === 0 && s.job === "Engineering student";
export const course = (s: Life): Track | undefined =>
  fullTime(s)
    ? "tech"
    : s.degree && s.degree.credits < 3
      ? s.degree.track
      : undefined;
export const studying = (s: Life) =>
  !elsewhere(s) && !!course(s) && (fullTime(s) || !s.degree!.paused);
// Only somebody who finished can go on to a doctorate.
export const graduate = (s: Life) =>
  s.memories.some((m) => m.startsWith("degree:")) ||
  !!s.student?.past.some((p) => p.track === "tech" && passed(p.how)) ||
  (s.track === "tech" && s.rank > 0 && !s.pastJobs?.length);
export const passed = (how: Ending) =>
  how === "first" || how === "second" || how === "third";

export function begin(s: Life): Student {
  return (s.student ??= {
    since: s.age,
    kinds: {},
    digs: "home",
    mark: 45 + Math.floor(roll(s.seed, "quad:mark") * 14),
    name: 20,
    trouble: 0,
    years: 0,
    round: 0,
    people: [],
    past: [],
    deeds: [],
    seen: [],
    due: [],
  });
}
const surname = (name: string) => name.split(" ").at(-1)!;
const first = (name: string) => name.split(" ")[0];
function gather(s: Life, st: Student) {
  const round = ++st.round;
  const used = new Set(
    [
      s.name,
      s.sibling?.name ?? "",
      ...Object.values(s.people).map((p) => p.name),
      ...children(s).map((c) => c.name),
    ].map(first),
  );
  const met = new Set(st.people.flatMap((p) => [p.name, p.was ?? ""]));
  const pick = (role: Role, all: string[], bond: number, traits: number) => {
    const at = Math.floor(roll(s.seed, `quad:${role}${round}`) * all.length);
    const order = [...all.slice(at), ...all.slice(0, at)];
    const name =
      order.find((n) => !used.has(first(n)) && !met.has(n)) ??
      order.find((n) => !used.has(first(n))) ??
      order[0];
    met.add(name);
    st.people.push({
      role,
      name,
      trait: Math.floor(roll(s.seed, `quad:trait:${role}${round}`) * traits),
      bond,
      round,
    });
  };
  const old = st.people.filter((p) => p.role === "rival").at(-1);
  const gap = s.age - (st.past.at(-1)?.to ?? s.age);
  pick("mate", housemates, 50, habits.length);
  pick("other", housemates, 40, habits.length);
  const [a, b] = st.people.slice(-2);
  if (a.trait === b.trait) b.trait = (b.trait + 1) % habits.length;
  pick("tutor", tutors, 40, tempers.length);
  // Go back late enough and the person teaching you may be the one you couldn’t stand.
  if (old && gap >= 10 && roll(s.seed, "quad:revenge") < 0.6) {
    const t = st.people.at(-1)!;
    t.name = "Professor " + surname(old.name);
    t.was = old.name;
    t.bond = clamp(old.bond);
  }
  pick("rival", rivals, 25, slights.length);
}
// Starts a spell if there’s a course the record doesn’t know about yet.
export function enter(s: Life): Student {
  const st = begin(s);
  const track = course(s);
  if (track && !st.on && st.past.length < 30) {
    st.on = { track, from: s.age };
    st.digs = "home";
    delete st.kind;
    st.trouble = Math.min(st.trouble, 20);
    if (st.round < 30) gather(s, st);
  }
  return st;
}
export const who = (s: Life, role: Role) =>
  s.student?.people.filter((p) => p.role === role).at(-1);
export const call = (s: Life, role: Role) => {
  const p = who(s, role);
  if (!p) return "somebody";
  return role === "tutor" ? p.name : first(p.name);
};
export const bond = (s: Life, role: Role) => who(s, role)?.bond ?? 0;
export function tie(s: Life, role: Role, by: number) {
  const p = who(s, role);
  if (p) p.bond = clamp(Math.round(p.bond + by));
}
export function shift(
  st: Student,
  by: { mark?: number; name?: number; trouble?: number },
) {
  for (const key of ["mark", "name", "trouble"] as const)
    st[key] = clamp(Math.round(st[key] + (by[key] ?? 0)));
}
export function deed(s: Life, key: string, name?: string) {
  const st = begin(s);
  if (st.deeds.length < 200)
    st.deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const did = (s: Life, key: string) =>
  s.student?.deeds.filter((d) => d.key === key).at(-1);
export function later(s: Life, key: string, years: number) {
  const st = begin(s);
  if (st.due.length < 30 && !st.due.some((d) => d.key === key))
    st.due.push({ key, age: Math.min(130, s.age + years) });
}

// The chance of the best result, from the work you’ve done so far. The same number is shown and rolled.
export const firstOdds = (st: Student) => percent((st.mark - 34) * 1.4);
export const youngKids = (s: Life) =>
  children(s).some((c) => c.age >= 0 && c.age < 13);

// Rent, fees and shortfalls. What you haven’t got goes on the loan, which repays itself through Money.
export function charge(s: Life, cost: number) {
  const short = cost - Math.max(0, s.cash);
  const borrowed = short > 0 ? Math.ceil(short / 600) * 600 : 0;
  s.cash += borrowed - cost;
  if (borrowed) s.tuitionDebt = (s.tuitionDebt ?? 0) + borrowed;
  return borrowed;
}

export type Appoint = (s: Life) => void;
function close(s: Life, how: Ending) {
  const st = begin(s);
  const on = st.on;
  if (!on) return;
  st.past.push({ track: on.track, from: on.from, to: s.age, how });
  delete st.on;
  delete st.kind;
  st.digs = "home";
  if (st.aim && st.aim.kind !== "racket") delete st.aim;
  st.due = st.due.filter((d) => d.key !== "hearing");
}
export const finish = close;
// Walking out and being thrown out go through the same door.
export function leave(s: Life, how: "dropped" | "expelled", appoint: Appoint) {
  const st = enter(s);
  const track = course(s);
  if (!st.on || !track) return;
  close(s, how);
  deed(s, how, subjects[track]);
  if (how === "expelled" && track !== "tech")
    st.shut = { track, until: s.age + shutYears };
  if (track === "tech") changeCareer(s, "food", appoint);
  else delete s.degree;
  if (!s.used.includes("careerChange")) s.used.push("careerChange");
}
