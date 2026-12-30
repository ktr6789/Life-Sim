import type { Life } from "../life";
import { children } from "../relationships/parenting";
import { retirementAge } from "../retirementWork";
import { roll, yearRoll } from "../storyMix";

// Monthly spending for one adult, on top of rent and bills. `spare` is the share of the cost that must
// still be left over before someone drifts up to that level without deciding to.
export const styles = {
  scrape: {
    name: "Scraping by",
    cost: 450,
    spare: 0,
    text: "Lentils, second-hand shoes and saying no. It wears down your mood, health and friendships.",
  },
  careful: {
    name: "Careful",
    cost: 850,
    spare: 0,
    text: "The basics, a cheap night out and knowing what everything costs.",
  },
  comfortable: {
    name: "Comfortable",
    cost: 1700,
    spare: 0.05,
    text: "You buy the good cheese without checking the price. A small lift in mood.",
  },
  generous: {
    name: "Generous",
    cost: 3100,
    spare: 0.15,
    text: "Good restaurants, a gym you go to and presents people keep. Better for your mood, health and the people close to you.",
  },
  lavish: {
    name: "Lavish",
    cost: 6000,
    spare: 0.5,
    text: "A cleaner, a wine person and more energy. Old friends stop suggesting dinner.",
  },
  extravagant: {
    name: "Extravagant",
    cost: 25000,
    spare: 0.5,
    text: "Staff. More energy still, worse for your health, and nobody tells you the truth about your haircut.",
  },
};
export type Style = keyof typeof styles;
export const ladder = Object.keys(styles) as Style[];
export const rung = (style: Style) => ladder.indexOf(style);

export type Living = {
  // What the player picked. Without it, spending follows income.
  style?: Style;
  // How last year was lived, and how many years went on each level.
  last?: Style;
  years: number[];
  // When the current role began. Promotions depend on it.
  role?: { track: string; rank: number; since: number };
  // A pay cut, and whether a partner was told.
  cut?: { until: number; hidden?: boolean };
  // Debts are frozen until this age.
  plan?: number;
  // Age at the last bankruptcy. Lenders remember for a while.
  broke?: number;
  // Consequences still on their way.
  due: { key: string; age: number }[];
  seen: string[];
};
export const freshLiving = (): Living => ({
  years: ladder.map(() => 0),
  due: [],
  seen: [],
});
const whole = (n: unknown, min: number, max: number) =>
  Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
const fields = "style last years role cut plan broke due seen".split(" ");
export function validLiving(s: Life) {
  const l = s.living;
  if (l === undefined) return true;
  const style = (k: unknown) =>
    k === undefined || (typeof k === "string" && Object.hasOwn(styles, k));
  const key = (k: unknown) =>
    typeof k === "string" && k.length > 0 && k.length <= 40;
  const record = (o: unknown) =>
    !!o && typeof o === "object" && !Array.isArray(o);
  return (
    record(l) &&
    Object.keys(l).every((k) => fields.includes(k)) &&
    style(l.style) &&
    style(l.last) &&
    Array.isArray(l.years) &&
    l.years.length === ladder.length &&
    l.years.every((n) => whole(n, 0, 120)) &&
    (l.role === undefined ||
      (record(l.role) &&
        typeof l.role.track === "string" &&
        whole(l.role.rank, 0, 5) &&
        whole(l.role.since, 18, s.age))) &&
    (l.cut === undefined ||
      (record(l.cut) &&
        whole(l.cut.until, 18, s.age + 2) &&
        (l.cut.hidden === undefined || typeof l.cut.hidden === "boolean"))) &&
    (l.plan === undefined || whole(l.plan, 18, s.age + planYears)) &&
    (l.broke === undefined || whole(l.broke, 18, s.age)) &&
    Array.isArray(l.due) &&
    l.due.length <= 20 &&
    l.due.every((d) => record(d) && key(d.key) && whole(d.age, 18, 130)) &&
    Array.isArray(l.seen) &&
    l.seen.length <= 100 &&
    new Set(l.seen).size === l.seen.length &&
    l.seen.every(key)
  );
}
export const planYears = 5;
export const memoryOfDebt = 5;
// Banks turn you down for a few years after a bankruptcy.
export const refused = (s: Life) =>
  s.living?.broke !== undefined && s.age < s.living.broke + memoryOfDebt;
export const inPlan = (s: Life) =>
  s.living?.plan !== undefined && s.age < s.living.plan;

export function spending(s: Life, style: Style) {
  const kids = children(s).filter((c) => c.age >= 0 && c.age < 18).length;
  return Math.round((styles[style].cost * (1 + 0.15 * kids)) / 10) * 10;
}
// `left` says what remains each month after spending an amount, so support from a partner counts.
export function styleNow(s: Life, left: (cost: number) => number): Style {
  const l = s.living!;
  // A repayment plan comes with a budget.
  const top = inPlan(s) && s.cash < 0 ? "careful" : "extravagant";
  if (l.style) return rung(l.style) > rung(top) ? top : l.style;
  const saved = s.cash + (s.bank?.balance ?? 0);
  // People with savings spend a little of them. People in debt leave some room to repay it.
  const old = s.age >= retirementAge;
  // Anyone living on crime spends as if there will always be another job.
  const fast = s.crime?.last !== undefined && s.crime.left === undefined;
  const extra =
    saved < 0
      ? -200
      : fast && s.age - s.crime!.last! < 3
        ? saved / 24
        : (Math.max(0, saved - (old ? 10000 : 20000)) * (old ? 0.08 : 0.04)) /
          12;
  for (const style of [...ladder].reverse()) {
    if (rung(style) > rung(top)) continue;
    const cost = spending(s, style);
    if (left(cost) + extra >= styles[style].spare * cost) return style;
  }
  return "scrape";
}

// Each situation belongs to some lives only, and never to lives without a story mix or the starter life.
export const uninvited = (s: Life) =>
  !!s.living && !!s.missing && s.seed !== 42;
export const arises = (s: Life, key: string, odds: number, yearly: number) =>
  !s.living!.seen.includes(key) &&
  roll(s.seed, "life:" + key) < odds &&
  yearRoll(s, "life:" + key) < yearly;
export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
