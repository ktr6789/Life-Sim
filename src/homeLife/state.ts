import { away } from "../crime/state";
import { careers } from "../careers";
import type { Life } from "../life";
import { statePension, takeHome, wage } from "../lifestyle/wages";
import { serving } from "../politics/state";
import { establishedCouple } from "../relationships/commitment";
import { children } from "../relationships/parenting";
import { married } from "../relationships/romance";
import {
  clamp,
  city,
  currentHousing,
  faraway,
  sharesHome,
  familyParents,
} from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { roll, yearRoll } from "../storyMix";

export const skills = {
  cook: "cooking",
  mend: "mending",
  grow: "growing food",
  run: "running things",
};
export type Skill = keyof typeof skills;
export const focuses = {
  kids: "The children",
  house: "The house",
  garden: "The garden",
  street: "Other people",
  side: "The sideline",
  self: "Your own thing",
  rest: "As little as possible",
};
export type Focus = keyof typeof focuses;
// How a partner's pay reaches you.
const deals = {
  shared: { cap: 0.7, spare: 350 },
  allowance: { cap: 0.65, spare: 220 },
  grudging: { cap: 0.58, spare: 60 },
};
export type Terms = keyof typeof deals;
export const sidelines = {
  jam: { name: "Jam and pickles", skill: "cook", setup: 150 },
  suppers: { name: "Suppers to order", skill: "cook", setup: 250 },
  mending: { name: "Alterations and repairs", skill: "mend", setup: 300 },
  plants: { name: "Seedlings at the gate", skill: "grow", setup: 120 },
  minding: { name: "Minding children", skill: "run", setup: 200 },
} as const;
export type Side = keyof typeof sidelines;
// Monthly takings at each size before skill is counted.
export const sizes = [
  { name: "pocket money", takes: 220, skill: 20, cost: 0 },
  { name: "regular customers", takes: 900, skill: 35, cost: 600 },
  { name: "a proper living", takes: 2300, skill: 55, cost: 2500 },
  { name: "your own shop", takes: 4200, skill: 70, cost: 18000 },
];
export const shopSize = 4;
export const shopJob = "Shop owner";
export const homeJob = "At home";
export const shopSale = 12000;
const reasons = ["never", "child", "care", "work", "choice", "late"] as const;

export type HomeLife = {
  // Set while you're at home. Finished spells move to the list.
  since?: number;
  spells: { from: number; to: number }[];
  why: (typeof reasons)[number];
  // You never had a job, so the saved career is only a placeholder.
  never?: boolean;
  place: string;
  house: number;
  standing: number;
  skills: Record<Skill, number>;
  focus: Focus;
  terms?: Terms;
  them?: { id: string; name: string; since: number; out?: number };
  // A partner who left without settling what your years at home were worth.
  owed?: { name: string; years: number; sum: number };
  cover?: boolean;
  benefit?: boolean;
  cut?: number;
  family?: boolean;
  saving?: boolean;
  tin: number;
  // Years with nobody paying into a pension for you.
  gap: number;
  side?: { kind: Side; size: number; since: number };
  earned: number;
  // 0 outside it, 1 member, 2 treasurer, 3 in the chair.
  post: number;
  heat: number;
  seen: string[];
};
const count = (n: unknown, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max;
export function validHome(s: Life) {
  const h = s.homeLife;
  if (h === undefined) return true;
  if (!h || typeof h !== "object" || s.age < 18) return false;
  const age = (n: unknown) => count(n, s.age) && (n as number) >= 18;
  const flag = (b: unknown) => b === undefined || typeof b === "boolean";
  const name = (n: unknown) => typeof n === "string" && n.length > 0;
  return (
    (h.since === undefined || age(h.since)) &&
    Array.isArray(h.spells) &&
    h.spells.length <= 100 &&
    h.spells.every((x) => !!x && age(x.from) && age(x.to) && x.to > x.from) &&
    reasons.includes(h.why) &&
    name(h.place) &&
    [h.house, h.standing, h.heat].every((n) => count(n, 100)) &&
    !!h.skills &&
    Object.keys(h.skills).length === 4 &&
    (Object.keys(skills) as Skill[]).every((k) => count(h.skills[k], 100)) &&
    Object.hasOwn(focuses, h.focus) &&
    (h.terms === undefined || Object.hasOwn(deals, h.terms)) &&
    (h.them === undefined ||
      (!!h.them &&
        name(h.them.id) &&
        name(h.them.name) &&
        age(h.them.since) &&
        (h.them.out === undefined || age(h.them.out)))) &&
    (h.owed === undefined ||
      (!!h.owed &&
        name(h.owed.name) &&
        count(h.owed.years, 100) &&
        count(h.owed.sum))) &&
    [h.never, h.cover, h.benefit, h.family, h.saving].every(flag) &&
    (h.cut === undefined || age(h.cut)) &&
    [h.tin, h.earned].every((n) => count(n)) &&
    count(h.gap, 100) &&
    count(h.post, 3) &&
    (h.side === undefined ||
      (!!h.side &&
        Object.hasOwn(sidelines, h.side.kind) &&
        count(h.side.size, shopSize) &&
        h.side.size >= 1 &&
        age(h.side.since))) &&
    Array.isArray(h.seen) &&
    h.seen.length <= 200 &&
    h.seen.every((k) => typeof k === "string")
  );
}

export const homeOf = (s: Life): HomeLife =>
  (s.homeLife ??= {
    spells: [],
    why: "choice",
    place: city(s),
    house: 45,
    standing: 10,
    skills: { cook: 15, mend: 10, grow: 5, run: 15 },
    focus: "house",
    tin: 0,
    gap: 0,
    earned: 0,
    post: 0,
    heat: 0,
    seen: [],
  });
export function atHome(s: Life) {
  return (
    s.homeLife?.since !== undefined &&
    !serving(s) &&
    [homeJob, shopJob, "Retired"].includes(s.job)
  );
}
export function homeYears(s: Life) {
  const h = s.homeLife;
  if (!h) return 0;
  return (
    h.spells.reduce((sum, x) => sum + x.to - x.from, 0) +
    (h.since === undefined ? 0 : s.age - h.since)
  );
}
const pick = (list: string[], seed: number, step: number) =>
  list[Math.floor(seed / step) % list.length];
export const rival = (s: Life) =>
  pick(["Marguerite Voss", "Colin Baptiste", "Tamsin Oakes"], s.seed, 13);
export const pupils = (s: Life) =>
  children(s).filter((c) => c.age >= 5 && c.age < 18);
export const minors = (s: Life) =>
  children(s).filter((c) => c.age >= 0 && c.age < 18);
export const committee = (s: Life) =>
  pupils(s).length ? "the school committee" : "the street association";

// Someone whose pay could keep the household. Living together or being married counts.
export function earner(s: Life) {
  const home = currentHousing(s);
  return (
    establishedCouple(s) &&
    !faraway(s) &&
    (sharesHome(s) || home === "owned" || married(s))
  );
}
export const partnerId = (s: Life) => s.connections?.active ?? "original";
function salary(s: Life) {
  const pay =
    5200 + Math.floor(roll(s.seed, "earner:" + partnerId(s)) * 36) * 100;
  return takeHome(s, wage(s, pay));
}
export function partnerPay(s: Life) {
  if (!earner(s)) return 0;
  const them = s.homeLife?.them;
  return them?.id === partnerId(s) && them.out !== undefined ? 0 : salary(s);
}
const tens = (n: number) => Math.round(n / 10) * 10;
export function support(s: Life, costs: number, terms = s.homeLife?.terms) {
  if (!terms || !earner(s)) return 0;
  const { cap, spare } = deals[terms];
  if (s.age >= retirementAge)
    return tens(Math.min(1700, Math.max(0, costs + spare - s.pay)));
  const pay = partnerPay(s);
  const bills = Math.min(pay * cap, costs + spare);
  return tens(
    terms === "shared" ? bills + Math.max(0, pay * cap - bills) * 0.15 : bills,
  );
}
export const benefitLimit = 40000;
export const savings = (s: Life) => s.cash + (s.bank?.balance ?? 0);
export function benefitRate(s: Life) {
  if (savings(s) > benefitLimit || partnerPay(s) > 0) return 0;
  // A small pension on your own comes with help towards rent.
  if (s.age >= retirementAge)
    return !earner(s) && s.pay < (s.living ? 2300 : 3100) ? 450 : 0;
  const less = Math.round(sideIncome(s) / 2);
  return Math.max(0, 1250 + 450 * minors(s).length - less);
}
export function backer(s: Life) {
  return familyParents(s).find(
    (id) => s.people[id].lostAt > s.age && s.people[id].trust >= 35,
  );
}
export const familyRate = (s: Life) =>
  !backer(s) ? 0 : currentHousing(s) === "stay" ? 1000 : 800;
export function thrift(s: Life) {
  const k = s.homeLife?.skills;
  return k ? tens((k.cook + k.mend + k.grow) * 1.2) : 0;
}
export function sideIncome(s: Life) {
  const side = s.homeLife?.side;
  if (!side) return 0;
  const skill = s.homeLife!.skills[sidelines[side.kind].skill];
  return tens(sizes[side.size - 1].takes * (0.7 + skill / 200));
}
// Everything a month at home brings in, apart from a pension.
export function homeIncome(s: Life, costs: number) {
  const h = s.homeLife;
  if (!h || !atHome(s) || away(s)) return 0;
  return (
    support(s, costs) +
    (h.benefit && h.cut !== s.age ? benefitRate(s) : 0) +
    (h.family ? familyRate(s) : 0) +
    thrift(s) +
    sideIncome(s)
  );
}
export function homePension(s: Life) {
  const gap = s.homeLife?.gap ?? 0;
  if (!s.living) return Math.max(2150, 3100 - 45 * gap);
  const last = s.homeLife?.never ? 0 : (careers[s.track]?.[s.rank]?.[1] ?? 0);
  return statePension(wage(s, last), gap);
}

export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export function gain(h: HomeLife, key: Skill, by: number) {
  h.skills[key] = clamp(
    h.skills[key] + Math.ceil((by * (100 - h.skills[key])) / 100),
  );
}
export function shift(
  h: HomeLife,
  changes: Partial<Record<"house" | "standing" | "heat", number>>,
) {
  for (const [key, by] of Object.entries(changes)) {
    const k = key as keyof typeof changes;
    h[k] = clamp(Math.round(h[k] + by));
  }
}
export const cheer = (s: Life, by: number) => {
  s.mood = clamp(s.mood + by);
};
// Everyday contentment settles at a good level. Only events lift you higher.
export const content = (s: Life, by: number) => {
  if (by < 0 || s.mood < 82) cheer(s, by);
};
// A situation only exists in some lives, and arrives in its own time.
export function arises(s: Life, key: string, odds: number, yearly = 0.25) {
  const h = s.homeLife!;
  if (
    h.seen.includes(key) ||
    roll(s.seed, "hearth:" + key) >= odds ||
    yearRoll(s, "hearth:" + key) >= yearly
  )
    return false;
  h.seen.push(key);
  return true;
}
export const percent = (n: number) => Math.round(Math.min(95, Math.max(5, n)));
export const wins = (s: Life, tag: string, odds: number) =>
  yearRoll(s, "hearth:" + tag) * 100 < odds;

// Keeps the record of who supports you in step with relationships that change elsewhere.
export function syncPartner(s: Life) {
  const h = s.homeLife;
  if (!h) return;
  if (earner(s)) {
    if (h.terms && h.them?.id === partnerId(s)) return;
    if (!atHome(s)) return;
    h.terms = "allowance";
    delete h.cover;
    h.them = {
      id: partnerId(s),
      name: s.people.peer.name,
      since: s.age,
    };
    note(
      s,
      `${s.people.peer.name} started paying the bills. Neither of you said it out loud. A standing order just appeared.`,
    );
    return;
  }
  const { terms, them } = h;
  delete h.terms;
  delete h.them;
  delete h.cover;
  if (!terms || !them || !atHome(s)) return;
  if (s.dating) {
    note(
      s,
      `You and ${them.name} live apart now, so their pay stopped covering your bills.`,
    );
    return;
  }
  const years = s.age - them.since;
  if (years >= 3)
    h.owed = {
      name: them.name,
      years,
      sum: Math.min(80000, years * 3200),
    };
}
// Any new job ends the spell at home, whichever part of the game offered it.
export function leaveHome(s: Life) {
  const h = s.homeLife;
  if (!h || h.since === undefined) return;
  if (s.age > h.since) h.spells.push({ from: h.since, to: s.age });
  delete h.since;
  delete h.never;
  delete h.benefit;
  delete h.family;
  delete h.cut;
  delete h.owed;
  closeSide(s, "there weren’t enough evenings");
}
export function closeSide(s: Life, why: string) {
  const h = s.homeLife;
  if (!h?.side) return;
  const { kind, size } = h.side;
  delete h.side;
  if (size === shopSize) {
    s.cash += shopSale;
    note(s, `You sold the shop for $12,000 because ${why}.`);
  } else
    note(
      s,
      `You wound up ${sidelines[kind].name.toLowerCase()} because ${why}. People still ask.`,
    );
  if (s.job === shopJob) s.job = homeJob;
}
