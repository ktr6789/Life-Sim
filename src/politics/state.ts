import type { Life } from "../life";
import { nation } from "../parliament";
import { city, clamp } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";

// Base is the share of the country a party can usually count on.
export const parties = {
  common: {
    name: "Common Ground",
    stands: "schools, wages and public services",
    base: 36,
  },
  enterprise: {
    name: "the Enterprise Party",
    stands: "lower taxes and business",
    base: 36,
  },
  green: {
    name: "the Green Coast Party",
    stands: "the climate and cheaper homes",
    base: 14,
  },
  order: {
    name: "the National Order Party",
    stands: "police, borders and tradition",
    base: 14,
  },
};
export type Listed = keyof typeof parties;
export type Party = Listed | "own" | "none";
export const newNames = ["the Tomorrow Party", "Plain Speaking", "the Fair Go"];
export const briefs = {
  housing: "Housing",
  education: "Education",
  health: "Health",
  treasury: "Treasury",
  justice: "Justice",
};
export type Brief = keyof typeof briefs;
export const lawIds = [
  "homes",
  "buses",
  "tuition",
  "parents",
  "hospitals",
  "stakes",
  "taxcut",
  "taxrise",
  "wages",
  "cuts",
  "pension",
  "police",
  "slate",
] as const;
export type LawId = (typeof lawIds)[number];
const dirtKinds = [
  "bribe",
  "leak",
  "smear",
  "expenses",
  "report",
  "nephew",
  "promise",
] as const;
export type Dirt = (typeof dirtKinds)[number];
const stories = [
  ...dirtKinds,
  "affair",
  "past",
  "crew",
  "gambling",
  "substances",
  "nights",
] as const;
export type Scandal = (typeof stories)[number];
export type Politics = {
  party: Party;
  name?: string;
  nation: string;
  // How far the party trusts you, and how the public sees you.
  standing: number;
  voice: number;
  // The party's share in the polls.
  polls: number;
  // Ground a small party has gained under your leadership.
  roots: number;
  fund: number;
  // 0 member, 1 in parliament, 2 front bench, 3 party leader.
  role: number;
  brief?: Brief;
  candidate?: boolean;
  power: "none" | "junior" | "lead";
  chief: string;
  vacant?: boolean;
  // Age at the next national election.
  next: number;
  // Age you last became prime minister, while you still are.
  since?: number;
  terms: number;
  purse: number;
  services: number;
  // Powers taken from courts, press and voters. 2 and over means elections stop being fair.
  grip: number;
  dirt: { kind: Dirt; age: number }[];
  story?: Scandal;
  laws: { id: LawId; age: number; gone?: boolean }[];
  results: { age: number; share: number; won: boolean }[];
  best: number;
  years: number;
  seen: string[];
  left?: number;
};

const whole = (n: unknown, max = 100) =>
  Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max;
const text = (n: unknown) => typeof n === "string" && n.length > 0;
export function validPolitics(s: Life) {
  const p = s.politics;
  if (p === undefined) return true;
  return (
    !!p &&
    s.age >= 18 &&
    (p.party === "own" ||
      p.party === "none" ||
      (typeof p.party === "string" && Object.hasOwn(parties, p.party))) &&
    (p.party === "own" ? text(p.name) : true) &&
    ["Australia", "New Zealand"].includes(p.nation) &&
    [p.standing, p.voice, p.polls, p.purse, p.services].every((n) =>
      whole(n),
    ) &&
    whole(p.fund, Number.MAX_SAFE_INTEGER) &&
    whole(p.roots, 24) &&
    whole(p.role, 3) &&
    whole(p.best, 4) &&
    whole(p.grip, 3) &&
    whole(p.years, s.age) &&
    whole(p.terms, s.age) &&
    (p.brief === undefined ||
      (typeof p.brief === "string" && Object.hasOwn(briefs, p.brief))) &&
    [p.candidate, p.vacant].every(
      (x) => x === undefined || typeof x === "boolean",
    ) &&
    ["none", "junior", "lead"].includes(p.power) &&
    text(p.chief) &&
    whole(p.next, 200) &&
    [p.since, p.left].every((n) => n === undefined || whole(n, s.age)) &&
    Array.isArray(p.dirt) &&
    p.dirt.length <= 50 &&
    p.dirt.every(
      (d) => !!d && dirtKinds.includes(d.kind) && whole(d.age, s.age),
    ) &&
    (p.story === undefined || stories.includes(p.story)) &&
    Array.isArray(p.laws) &&
    p.laws.every(
      (l) =>
        !!l &&
        lawIds.includes(l.id) &&
        whole(l.age, s.age) &&
        (l.gone === undefined || typeof l.gone === "boolean"),
    ) &&
    new Set(p.laws.map((l) => l.id)).size === p.laws.length &&
    Array.isArray(p.results) &&
    p.results.length <= 60 &&
    p.results.every(
      (r) =>
        !!r &&
        whole(r.age, s.age) &&
        whole(r.share) &&
        typeof r.won === "boolean",
    ) &&
    Array.isArray(p.seen) &&
    p.seen.length <= 300 &&
    p.seen.every((k) => typeof k === "string")
  );
}

const pick = (list: string[], seed: number, step: number) =>
  list[Math.floor(seed / step) % list.length];
const chiefs = [
  "Helena Marsh",
  "Colin Adeyemi",
  "Ruth Tanaka",
  "Tomas Quill",
  "Margot Hale",
];
export const cast = (s: Life) => ({
  rival: pick(["Simon Voss", "Petra Lang", "Miles Okonjo"], s.seed, 13),
  aide: pick(["Cass", "Jonah", "Wren"], s.seed, 17),
  reporter: pick(["Lena Fairweather", "Otis Grant", "Priya Nolan"], s.seed, 19),
});
export function nextChief(s: Life) {
  const { chief } = s.politics!;
  const list = chiefs.filter((n) => n !== chief);
  return list[Math.floor(yearRoll(s, "pol:chief") * list.length)];
}
// National elections come every three years, on a cycle that differs between lives.
export function nextElection(s: Life) {
  return s.age + 3 - ((s.age + s.seed) % 3);
}
export const base = (p: Politics) =>
  p.party === "none"
    ? 2
    : (p.party === "own" ? 6 : parties[p.party].base) + p.roots;
export const small = (p: Politics) =>
  p.party === "own" || (p.party !== "none" && parties[p.party].base < 20);
export const partyName = (p: Politics) =>
  p.party === "own"
    ? p.name!
    : p.party === "none"
      ? "no party"
      : parties[p.party].name;
export const upper = (t: string) => t[0].toUpperCase() + t.slice(1);

export function begin(s: Life, voice = 10): Politics {
  return (s.politics ??= {
    party: "none",
    nation: nation(city(s)),
    standing: 20,
    voice: clamp(voice),
    polls: 2,
    roots: 0,
    fund: 0,
    role: 0,
    power: "none",
    chief: pick(chiefs, s.seed, 1),
    next: nextElection(s),
    terms: 0,
    purse: 50,
    services: 50,
    grip: 0,
    dirt: [],
    laws: [],
    results: [],
    best: 0,
    years: 0,
    seen: [],
  });
}
export const note = (s: Life, line: string) =>
  s.log.push({ age: s.age, text: line });
type Dial = "standing" | "voice" | "polls" | "purse" | "services";
export function shift(p: Politics, changes: Partial<Record<Dial, number>>) {
  for (const [key, by] of Object.entries(changes)) {
    const k = key as Dial;
    p[k] = clamp(Math.round(p[k] + by));
  }
}
// Each step up is harder than the last.
export function gain(p: Politics, key: "standing" | "voice", by: number) {
  shift(p, { [key]: Math.max(1, by * (1 - p[key] / 85)) });
}
export function soil(s: Life, kind: Dirt) {
  const p = s.politics!;
  if (p.dirt.length < 50) p.dirt.push({ kind, age: s.age });
}
export function once(p: Politics, key: string) {
  if (p.seen.includes(key)) return false;
  p.seen.push(key);
  return true;
}
// Some situations never happen in a given life. The rest arrive in their own time.
export function arises(s: Life, key: string, odds: number, yearly = 0.25) {
  const p = s.politics!;
  return (
    !p.seen.includes(key) &&
    roll(s.seed, "pol:" + key) < odds &&
    yearRoll(s, "pol:" + key) < yearly &&
    once(p, key)
  );
}

export const primeMinister = (s: Life) =>
  s.politics?.role === 3 && s.politics.power === "lead";
export const minister = (s: Life) =>
  s.politics?.role === 2 && s.politics.power !== "none";
export const serving = (s: Life) => (s.politics?.role ?? 0) > 0;
// In office, or on the ballot.
export const politician = (s: Life) => serving(s) || !!s.politics?.candidate;
export function officeTitle(s: Life) {
  const p = s.politics;
  if (!p?.role) return undefined;
  if (primeMinister(s)) return "Prime minister";
  if (p.role === 3) return "Party leader";
  if (p.role === 2)
    return (
      (p.power === "none" ? "Shadow " : "") + `${briefs[p.brief!]} minister`
    );
  return "Member of parliament";
}
// Monthly take-home pay. It replaces the day job, which is held open while you serve.
export function officePay(s: Life) {
  if (!serving(s)) return undefined;
  return primeMinister(s)
    ? 16000
    : s.politics!.role === 3
      ? 10500
      : minister(s)
        ? 11500
        : s.politics!.role === 2
          ? 8800
          : 7800;
}
export function leaveOffice(s: Life) {
  const p = s.politics;
  if (!p) return;
  if (p.role === 3) p.chief = nextChief(s);
  p.role = 0;
  delete p.since;
  delete p.brief;
  delete p.candidate;
  delete p.vacant;
  p.grip = 0;
}
// Down one job without losing the seat.
export function demote(s: Life) {
  const p = s.politics!;
  if (p.role < 2) return;
  if (p.role === 3) p.chief = nextChief(s);
  p.role = 1;
  p.grip = 0;
  delete p.brief;
  delete p.since;
}
export function promote(s: Life, role: number) {
  const p = s.politics!;
  p.role = role;
  delete p.candidate;
  delete p.vacant;
  if (role !== 2) delete p.brief;
  if (primeMinister(s)) {
    if (p.since === undefined) {
      p.since = s.age;
      p.terms++;
    }
    p.best = 4;
  } else p.best = Math.max(p.best, role);
}
// A move ends a seat. Leaving the country ends party membership as well.
export function movePolitics(s: Life) {
  const p = s.politics;
  if (!p) return;
  if (p.role) note(s, "You gave up your seat in parliament when you moved.");
  leaveOffice(s);
  const now = nation(city(s));
  if (now === p.nation) return;
  p.nation = now;
  p.party = "none";
  delete p.name;
  p.roots = 0;
  p.polls = 2;
  p.power = "none";
  p.standing = 20;
  p.voice = Math.round(p.voice / 2);
  p.purse = p.services = 50;
}
