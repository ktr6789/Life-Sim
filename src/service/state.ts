import type { Life } from "../life";
import { careers, changeCareer } from "../careers";
import { away } from "../crime/state";
import { settleEstate } from "../empire/year";
import { homeJob } from "../homeLife/state";
import { serving as inOffice } from "../politics/state";
import { loseJob } from "../justice";
import { closeMoney } from "../relationships/sharedMoney";
import { children } from "../relationships/parenting";
import { clamp, money } from "../relationships/shared";
import { wage } from "../lifestyle/wages";
import { localPay } from "../relocation";
import { retirementAge } from "../retirementWork";
import { roll, yearRoll } from "../storyMix";
import { income } from "../workload";

export const branches = {
  police: {
    name: "the police",
    join: "Join the police",
    school: "the police academy",
    crew: "the station",
    oldest: 40,
    fitness: 50,
    skill: 0,
  },
  army: {
    name: "the army",
    join: "Join the army",
    school: "basic training",
    crew: "the company",
    oldest: 35,
    fitness: 55,
    skill: 0,
  },
  fire: {
    name: "the fire service",
    join: "Join the fire service",
    school: "the drill yard",
    crew: "the watch",
    oldest: 42,
    fitness: 60,
    skill: 0,
  },
  ambulance: {
    name: "the ambulance service",
    join: "Join the ambulance service",
    school: "ambulance college",
    crew: "the depot",
    oldest: 50,
    fitness: 40,
    skill: 20,
  },
};
export type Branch = keyof typeof branches;
export const isBranch = (track: string): track is Branch =>
  Object.hasOwn(branches, track);

const buddies = ["with", "dead", "bent", "jailed", "gone"] as const;
const exits = [
  "failed",
  "resigned",
  "dismissed",
  "convicted",
  "injured",
  "pension",
  "retired",
  "died",
] as const;
export type Exit = (typeof exits)[number];
export type Deed = { key: string; age: number; name?: string };
export type Service = {
  branch: Branch;
  // The age this stint began, and how many full years it has lasted since training.
  since: number;
  years: number;
  // Age at the last promotion.
  step: number;
  // How highly the service thinks of you, 0 to 100.
  standing: number;
  // What you bring home, 0 to 100.
  scars: number;
  // Extra preparation for the training test, 0 to 100.
  ready: number;
  buddy: (typeof buddies)[number];
  unit?: string;
  post?: string;
  // Undercover since this age.
  under?: number;
  // A formal inquiry, with the version you gave.
  inquiry?: "truth" | "story" | "blame";
  medals: number;
  pension: number;
  // Your entry rank in private security.
  door?: number;
  left?: number;
  how?: Exit;
  // Scenes that must come next, such as an inquiry or a medical board.
  due: string[];
  // The last birthday something happened.
  last?: number;
  past: { branch: Branch; from: number; to: number; rank: number; how: Exit }[];
  deeds: Deed[];
  seen: string[];
};

const count = (n: unknown): n is number =>
  Number.isSafeInteger(n) && (n as number) >= 0;
const percent = (n: unknown) => count(n) && n <= 100;
export function validService(s: Life) {
  const v = s.service;
  if (v === undefined) return true;
  const age = (n: unknown) => count(n) && n >= 18 && n <= s.age;
  const branch = (b: unknown) => typeof b === "string" && isBranch(b);
  return (
    !!v &&
    s.age >= 18 &&
    branch(v.branch) &&
    age(v.since) &&
    age(v.step) &&
    count(v.years) &&
    v.years <= s.age &&
    [v.standing, v.scars, v.ready].every(percent) &&
    buddies.includes(v.buddy) &&
    [v.unit, v.post].every(
      (k) => k === undefined || (typeof k === "string" && k.length <= 40),
    ) &&
    [v.under, v.left, v.last].every((n) => n === undefined || age(n)) &&
    (v.inquiry === undefined ||
      ["truth", "story", "blame"].includes(v.inquiry)) &&
    count(v.medals) &&
    count(v.pension) &&
    v.pension <= 20000 &&
    (v.door === undefined || (count(v.door) && v.door <= 2)) &&
    (v.how === undefined) === (v.left === undefined) &&
    (v.how === undefined || exits.includes(v.how)) &&
    Array.isArray(v.due) &&
    v.due.length <= 20 &&
    v.due.every((k) => typeof k === "string") &&
    Array.isArray(v.past) &&
    v.past.length <= 20 &&
    v.past.every(
      (p) =>
        !!p &&
        branch(p.branch) &&
        age(p.from) &&
        age(p.to) &&
        p.from <= p.to &&
        count(p.rank) &&
        p.rank <= 5 &&
        exits.includes(p.how),
    ) &&
    Array.isArray(v.deeds) &&
    v.deeds.length <= 200 &&
    v.deeds.every(
      (d) =>
        !!d &&
        typeof d.key === "string" &&
        age(d.age) &&
        (d.name === undefined || (typeof d.name === "string" && !!d.name)),
    ) &&
    Array.isArray(v.seen) &&
    v.seen.length <= 200 &&
    v.seen.every((k) => typeof k === "string")
  );
}

// Winning office, keeping house or dropping out leaves the career on record but not the uniform.
export const elsewhere = (s: Life) =>
  inOffice(s) || !!s.dropout || !!s.belief?.full || s.job === homeJob;
// Moving to a civilian job, prison or retirement all end service without asking this module.
export function serving(s: Life) {
  const v = s.service;
  return (
    !!v &&
    v.left === undefined &&
    s.track === v.branch &&
    s.pay > 0 &&
    s.age < retirementAge &&
    s.age < s.end &&
    !elsewhere(s) &&
    !away(s)
  );
}
export const training = (s: Life) => serving(s) && s.rank === 0;
export const onDuty = (s: Life) => serving(s) && s.rank > 0;

const pick = (list: string[], seed: number, step: number) =>
  list[Math.floor(seed / step) % list.length];
// The same people stay in one life. A second service brings different colleagues.
export function cast(s: Life, branch: Branch = s.service?.branch ?? "police") {
  const n = s.seed + Object.keys(branches).indexOf(branch);
  return {
    buddy: pick(
      ["Tamsin Reyes", "Jonah Pell", "Cass Whitlock", "Ravi Stroud"],
      n,
      1,
    ),
    boss: pick(["Verity Marsh", "Colm Abbott", "Petra Vance"], n, 2),
    teacher: pick(["Hale", "Brannigan", "Osgood"], n, 3),
    crook: pick(["Doyle", "Fenner", "Lusk"], n, 5),
    rookie: pick(["Bashir", "Tilly", "Corin"], n, 7),
    saved: pick(["Wren Addison", "Theo Lund", "Mabel Osei"], n, 11),
    lost: pick(["Eli", "Noor", "Pip"], n, 13),
    caller: pick(["Mrs Dunmore", "Mr Eccles", "Miss Farthing"], n, 17),
    place: pick(
      ["the Ostrel Valley", "Port Callis", "the Merrow Islands"],
      n,
      19,
    ),
  };
}
export const first = (name: string) => name.split(" ")[0];
export const title = (text: string) => text[0].toUpperCase() + text.slice(1);

export const chance = (s: Life, tag: string) => yearRoll(s, "svc:" + tag);
// A situation only exists in some lives, and arrives in its own time.
export function arises(s: Life, key: string, odds: number, yearly: number) {
  return (
    !s.service?.seen.includes(key) &&
    roll(s.seed, "svc:" + key) < odds &&
    chance(s, key) < yearly
  );
}
export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export function shift(
  s: Life,
  changes: Partial<Record<"standing" | "scars" | "ready", number>>,
) {
  const v = s.service!;
  for (const [key, by] of Object.entries(changes)) {
    const k = key as keyof typeof changes;
    v[k] = clamp(Math.round(v[k] + by));
  }
}
export const cheer = (s: Life, by: number) => {
  s.mood = clamp(s.mood + by);
};
export const hurt = (s: Life, by: number) => {
  s.fitness = clamp(s.fitness - by);
};
// What you carry also shows up in the ordinary stress system.
export function carry(s: Life, scars: number, stress = 0) {
  shift(s, { scars });
  if (!stress && !s.mind) return;
  const m = (s.mind ??= {
    stress: 0,
    struggling: false,
    waiting: false,
    reason: "rest",
  });
  m.stress = Math.min(10, m.stress + stress);
}
export function deed(s: Life, key: string, name?: string) {
  s.service!.deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const did = (s: Life, key: string) =>
  s.service?.deeds.find((d) => d.key === key);
export const since = (s: Life, key: string) => {
  const d = did(s, key);
  return d ? s.age - d.age : -1;
};
export function medal(s: Life) {
  s.service!.medals++;
  shift(s, { standing: 8 });
}
export const young = (s: Life) =>
  children(s).find((c) => c.age >= 4 && c.age < 13);

export const rankName = (branch: string, rank: number) =>
  careers[branch][rank][0];
export function takeRank(s: Life, rank: number) {
  const [job, pay] = careers[s.track][rank];
  s.rank = rank;
  s.job = job;
  s.pay = localPay(s, pay);
  if (s.service) s.service.step = s.age;
}
// “a security guard”, but plain “head of security”.
export const asRole = (name: string) => {
  const role = name.toLowerCase();
  return role.startsWith("head ")
    ? role
    : (/^[aeiou]/.test(role) ? "an " : "a ") + role;
};
export const payLine = (s: Life) =>
  `You take home ${money(income(s))} a month.`;
export function enlist(s: Life, branch: Branch) {
  const old = s.service;
  s.service = {
    branch,
    since: s.age,
    years: 0,
    step: s.age,
    standing: 50,
    scars: old?.scars ?? 0,
    ready: 0,
    buddy: "with",
    medals: old?.medals ?? 0,
    pension: old?.pension ?? 0,
    due: [],
    ...(old?.last !== undefined ? { last: old.last } : {}),
    past: old?.past ?? [],
    deeds: old?.deeds ?? [],
    seen: (old?.seen ?? []).filter((k) => !k.startsWith("out:")),
  };
  if (s.course) delete s.course;
  if (s.degree) s.degree.paused = true;
  changeCareer(s, branch, (life) => takeRank(life, 0));
  if (s.workload) s.workload.hours = 40;
  s.used.push("careerChange", "raise");
}

// Twenty years earns a pension. An injury brings a smaller one at any point.
export const pensionYears = 20;
export function pensionFor(s: Life, how: Exit) {
  const v = s.service!;
  const [, base] =
    careers[v.branch][Math.max(1, s.track === v.branch ? s.rank : 1)];
  const share =
    how === "dismissed" || how === "convicted" || how === "failed"
      ? 0
      : v.years >= pensionYears
        ? Math.min(0.5, 0.3 + (v.years - pensionYears) * 0.01)
        : how === "injured"
          ? 0.25
          : 0;
  return Math.round((wage(s, base) * share) / 50) * 50;
}
export function pension(s: Life) {
  const v = s.service;
  return !v || v.left === undefined || away(s) ? 0 : v.pension;
}
export function leave(s: Life, how: Exit) {
  const v = s.service;
  if (!v || v.left !== undefined) return;
  // A later civilian job has already replaced the rank, so read it from the job history.
  const rank =
    s.track === v.branch
      ? s.rank
      : ([...(s.pastJobs ?? [])].reverse().find((j) => j.track === v.branch)
          ?.rank ?? 0);
  if (s.track === v.branch) v.pension = Math.max(v.pension, pensionFor(s, how));
  else if (v.years >= pensionYears)
    v.pension = Math.max(
      v.pension,
      Math.round(
        (wage(s, careers[v.branch][Math.max(1, rank)][1]) * 0.3) / 50,
      ) * 50,
    );
  v.past.push({ branch: v.branch, from: v.since, to: s.age, rank, how });
  v.left = s.age;
  v.how = how;
  delete v.unit;
  delete v.post;
  delete v.under;
  delete v.inquiry;
  v.due = [];
  if (s.track === v.branch && s.pay && s.age < retirementAge) loseJob(s);
}
// Dying on duty ends the life at once. Only choices and postings that say so can lead here.
export function fall(s: Life, text: string) {
  deed(s, "fell");
  s.end = s.age;
  s.choice = null;
  if (s.dating) closeMoney(s, "estate");
  if (s.bank) {
    s.cash += s.bank.balance - s.bank.debt;
    s.bank.balance = s.bank.debt = 0;
    s.bank.auto = false;
  }
  settleEstate(s);
  if (s.homeLife?.tin) {
    s.cash += s.homeLife.tin;
    s.homeLife.tin = 0;
  }
  leave(s, "died");
  note(s, text);
}
export const fallen = (s: Life) => s.service?.how === "died";
