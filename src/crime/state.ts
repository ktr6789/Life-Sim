import type { Life } from "../life";
import { clamp } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";
import type { Run } from "./run";
import type { Scheme } from "./office";
import type { Kin } from "./family";

// Years are the usual sentence after a trial. Records add to them and guilty pleas shorten them.
export const offences = {
  contempt: { charge: "contempt of court", years: 1 },
  theft: { charge: "theft", years: 1 },
  escape: { charge: "escaping from prison", years: 2 },
  assault: { charge: "assault", years: 2 },
  insider: { charge: "insider trading", years: 3 },
  secrets: { charge: "selling secrets", years: 3 },
  burglary: { charge: "burglary", years: 2 },
  fraud: { charge: "fraud", years: 3 },
  supply: { charge: "supplying drugs", years: 4 },
  robbery: { charge: "armed robbery", years: 7 },
  racket: { charge: "running a criminal group", years: 9 },
  corruption: { charge: "corruption", years: 4 },
  tyranny: { charge: "abuse of power", years: 12 },
  killing: { charge: "murder", years: 20 },
};
export type Offence = keyof typeof offences;
export const rackets = {
  cards: {
    name: "Card room",
    label: "Open an illegal card room",
    setup: 20000,
    income: 25000,
    heat: 4,
  },
  loans: {
    name: "Street loans",
    label: "Lend money at street rates",
    setup: 30000,
    income: 36000,
    heat: 6,
  },
  yard: {
    name: "Stolen car yard",
    label: "Set up a yard for stolen cars",
    setup: 40000,
    income: 48000,
    heat: 7,
  },
  docks: {
    name: "Smuggling through the docks",
    label: "Smuggle through the docks",
    setup: 90000,
    income: 110000,
    heat: 13,
  },
};
export type Racket = keyof typeof rackets;
const mates = ["in", "inside", "gone", "turned"] as const;
export type Crime = {
  craft: number;
  heat: number;
  respect: number;
  loyalty: number;
  // Money that can't be spent openly until it's cleaned.
  stash: number;
  // 0 on your own, 1 in the crew, 2 second in charge, 3 running it.
  rank: number;
  jobs: number;
  earned: number;
  open: { kind: Offence; age: number }[];
  rackets: Racket[];
  record: { kind: Offence; age: number; years: number }[];
  seen: string[];
  mate: (typeof mates)[number];
  last?: number;
  // Held means nobody will grant bail a second time.
  case?: { kind: Offence; evidence: number; held?: boolean };
  inside?: {
    from: number;
    until: number;
    kind: Offence;
    conduct: number;
    plan?: { help: "alone" | "cell" | "crew"; ready: number };
  };
  run?: Run;
  runs?: { from: number; until: number; name: string }[];
  scheme?: Scheme;
  kin?: Kin[];
  out?: number;
  left?: number;
};

const count = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
export function validCrime(s: Life) {
  const c = s.crime;
  if (c === undefined) return true;
  const age = (n: unknown) => count(n) && (n as number) <= s.age;
  const kind = (k: unknown) =>
    typeof k === "string" && Object.hasOwn(offences, k);
  return (
    !!c &&
    s.age >= 14 &&
    [c.craft, c.heat, c.respect, c.loyalty].every(
      (n) => count(n) && n <= 100,
    ) &&
    [c.stash, c.jobs, c.earned].every(count) &&
    count(c.rank) &&
    c.rank <= 3 &&
    mates.includes(c.mate) &&
    Array.isArray(c.open) &&
    c.open.length <= keepOpen &&
    c.open.every((o) => !!o && kind(o.kind) && age(o.age)) &&
    Array.isArray(c.rackets) &&
    new Set(c.rackets).size === c.rackets.length &&
    c.rackets.every(
      (r) => typeof r === "string" && Object.hasOwn(rackets, r),
    ) &&
    Array.isArray(c.record) &&
    c.record.every(
      (r) => !!r && kind(r.kind) && age(r.age) && count(r.years),
    ) &&
    Array.isArray(c.seen) &&
    c.seen.length <= 200 &&
    c.seen.every((k) => typeof k === "string") &&
    [c.last, c.out, c.left].every((n) => n === undefined || age(n)) &&
    (c.case === undefined ||
      (!!c.case &&
        s.age >= 18 &&
        kind(c.case.kind) &&
        count(c.case.evidence) &&
        c.case.evidence <= 100)) &&
    (c.inside === undefined ||
      (!!c.inside &&
        kind(c.inside.kind) &&
        s.age >= 18 &&
        age(c.inside.from) &&
        count(c.inside.until) &&
        c.inside.until > c.inside.from &&
        count(c.inside.conduct) &&
        c.inside.conduct <= 100))
  );
}
const keepOpen = 12;

export function begin(s: Life): Crime {
  return (s.crime ??= {
    craft: 0,
    heat: 0,
    respect: 0,
    loyalty: 50,
    stash: 0,
    rank: 0,
    jobs: 0,
    earned: 0,
    open: [],
    rackets: [],
    record: [],
    seen: [],
    mate: "in",
  });
}
export const inside = (s: Life) => !!s.crime?.inside;
export const onRun = (s: Life) => !!s.crime?.run;
// Neither prison nor a false name comes with a payslip, a lease or a quiet birthday at home.
export const away = (s: Life) => inside(s) || onRun(s);
// Clean money first runs out last. Crime pays its own bills from the hidden kind.
export const funds = (s: Life) => Math.max(0, s.cash) + (s.crime?.stash ?? 0);
export function spend(s: Life, amount: number) {
  const hidden = Math.min(s.crime?.stash ?? 0, amount);
  if (s.crime) s.crime.stash -= hidden;
  s.cash -= amount - hidden;
}
// Boards and employers that work with children or money ask for a clean decade.
export function recentRecord(s: Life) {
  return !!s.crime?.record.some((r) => s.age - r.age < 10);
}

const pick = (list: string[], seed: number, step: number) =>
  list[Math.floor(seed / step) % list.length];
// The same people stay in one life. Seeds change who they are.
export const cast = (s: Life) => ({
  boss: pick(["Dolores Pike", "Ray Castle", "Nina Farrow"], s.seed, 1),
  crew: pick(
    ["the Tollgate crew", "the Fig Street crew", "the Night Ferry crew"],
    s.seed,
    2,
  ),
  mate: pick(["Dex", "Tully", "Bianca"], s.seed, 3),
  rival: pick(["Cole Mercer", "Ivy Strand", "Abel Crane"], s.seed, 5),
  police: pick(
    ["Detective Shaw", "Detective Okafor", "Detective Lind"],
    s.seed,
    7,
  ),
  cell: pick(["Moss", "Fitz", "Bailey"], s.seed, 11),
  // An heir deals with the people their parent knew.
  ...s.shadow?.house?.cast,
});

// Counting jobs lets two jobs in one year go differently.
export const chance = (s: Life, tag: string) =>
  yearRoll(s, tag + (s.crime?.jobs ?? 0));
// A situation only exists in some lives, and arrives in its own time.
export function arises(s: Life, key: string, odds: number, yearly = 0.4) {
  return (
    !s.crime?.seen.includes(key) &&
    roll(s.seed, "crime:" + key) < odds &&
    chance(s, key) < yearly
  );
}
export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export function shift(
  c: Crime,
  changes: Partial<Record<"craft" | "heat" | "respect" | "loyalty", number>>,
) {
  for (const [key, by] of Object.entries(changes)) {
    const k = key as keyof typeof changes;
    c[k] = clamp(Math.round(c[k] + by));
  }
}
export function remember(c: Crime, kind: Offence, age: number) {
  c.open.push({ kind, age });
  // Forget the smallest old offence first. A serious one never drops off.
  if (c.open.length > keepOpen) {
    const least = Math.min(...c.open.map((o) => offences[o.kind].years));
    c.open.splice(
      c.open.findIndex((o) => offences[o.kind].years === least),
      1,
    );
  }
}
export function worst(c: Crime) {
  return c.open.reduce<Crime["open"][number] | undefined>(
    (a, b) => (!a || offences[b.kind].years > offences[a.kind].years ? b : a),
    undefined,
  );
}
export function goStraight(s: Life) {
  const c = s.crime!;
  c.left = s.age;
  c.rank = 0;
  c.rackets = [];
}
