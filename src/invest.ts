import { lately, tally } from "./wording";
import type { Life, Choice } from "./life";
import { money } from "./relationships/shared";

export const closureAge = 44;
export function branchClosure(seed: number, age: number) {
  return age === closureAge && seed % 4 === 1;
}
export const employers: Record<string, string> = {
  nursing: "Evergreen Health",
  planning: "Linden Planning",
  law: "Lantern Legal",
  food: "Sunroom Cafés",
  tech: "Cloudline Software",
  trade: "Beacon Electrical",
  finance: "Kite Ledger",
  education: "Inkstone College",
  radio: "Morning Tides Radio",
  boats: "Heron Boatworks",
  marine: "Breakwater Research",
  academic: "Marram University",
  // Nobody sells shares in the police, so these trade the firm that makes the boots.
  police: "Tillerman Boots",
  army: "Tillerman Boots",
  fire: "Tillerman Boots",
  ambulance: "Tillerman Boots",
  security: "Brightwatch Security",
};
export type Portfolio = {
  issuer?: string;
  fund: number;
  firm: number;
  auto: boolean;
  paid: number;
  received: number;
};
const lot = { fund: 10, firm: 20 };
const empty: Portfolio = {
  fund: 0,
  firm: 0,
  auto: false,
  paid: 0,
  received: 0,
};
export function validPortfolio(s: Life) {
  const p = s.portfolio;
  return (
    p === undefined ||
    (!!p &&
      s.age >= 18 &&
      typeof p.auto === "boolean" &&
      (p.issuer === undefined || Object.hasOwn(employers, p.issuer)) &&
      [p.fund, p.firm, p.paid, p.received].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ))
  );
}

// Replay monthly prices from age 18. Looking at a quote never advances the market.
function quotes(s: Life) {
  let state = (s.seed + 1097) >>> 0;
  function noise() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296 - 0.5;
  }
  let fund = 100,
    firm = 50;
  for (let year = 19; year <= s.age; year++) {
    for (let m = 0; m < 12; m++) {
      const broad = 0.003 + noise() * 0.07;
      fund = Math.max(5, fund * (1 + broad));
      firm = Math.max(5, firm * (1 + broad + 0.001 + noise() * 0.15));
    }
    if (branchClosure(s.seed, year)) firm *= 0.5;
  }
  return { fund: Math.round(fund), firm: Math.round(firm) };
}
export function holdings(s: Life) {
  if (!s.portfolio) return 0;
  const price = quotes(s);
  return s.portfolio.fund * price.fund + s.portfolio.firm * price.firm;
}
export function investmentStory(s: Life) {
  const p = s.portfolio;
  if (!p?.paid) return null;
  const value = holdings(s);
  const result = value + p.received - p.paid;
  return (
    "Your investments were worth " +
    money(value) +
    ". Including sales, you " +
    (result >= 0 ? "gained " : "lost ") +
    money(Math.abs(result)) +
    "."
  );
}
export function exchange(s: Life): Choice {
  const price = quotes(s);
  const p = s.portfolio ?? empty;
  const options: Record<string, string> = {};
  const employer = employers[p.issuer ?? s.track];
  for (const key of ["fund", "firm"] as const) {
    const name = key === "fund" ? "Harbour Fund" : employer;
    const units = lot[key];
    const total = units * price[key];
    if (s.cash >= total)
      options["trade:" + key] =
        "Buy " + units + " " + name + " · " + money(total);
    if (p[key])
      options[key === "fund" ? "trade:sellFund" : "trade:sellFirm"] =
        "Sell all " + name + " · " + money(p[key] * price[key]);
  }
  options["trade:auto"] = p.auto
    ? "Stop automatic purchases"
    : "Invest up to $1,200 of each year’s surplus";
  options["trade:back"] = "Back to life";
  return {
    title: "Investments",
    text:
      "Cash " +
      money(s.cash) +
      ". Harbour Fund holds many firms. " +
      employer +
      (p.issuer && p.issuer !== s.track
        ? " is your former employer. Sell this holding to trade your new employer. "
        : " can fall sharply if branches close. ") +
      "Prices change monthly. " +
      "Fund · " +
      p.fund +
      " at " +
      money(price.fund) +
      ". " +
      employer +
      " · " +
      p.firm +
      " at " +
      money(price.firm) +
      ". " +
      (p.auto ? "Automatic fund purchases are on. " : "") +
      (investmentStory(s) ?? "Only whole units trade."),
    options,
  };
}
export function trade(s: Life, id: string) {
  if (s.age < 18 || !Object.hasOwn(exchange(s).options, id)) return false;
  if (id === "trade:back") return true;
  const p = (s.portfolio ??= { ...empty });
  if (id === "trade:auto") p.auto = !p.auto;
  else {
    const key =
      id === "trade:fund" || id === "trade:sellFund" ? "fund" : "firm";
    const count = id.startsWith("trade:sell") ? -p[key] : lot[key];
    const amount = count * quotes(s)[key];
    p[key] += count;
    if (amount > 0) p.paid += amount;
    else p.received -= amount;
    s.cash -= amount;
    // Regular buying and selling is one habit, so it’s one line with a running total.
    const name =
      key === "fund" ? "Harbour Fund" : employers[p.issuer ?? s.track];
    const [start, end] =
      amount > 0
        ? ["You put ", ` into ${name}.`]
        : ["You took ", ` out of ${name}.`];
    tally(
      s,
      new RegExp(`^${start}\\$([\\d,]+)${end.replace(/[.]/g, "\\.")}$`),
      Math.abs(amount),
      3,
      (total) => start + money(total) + end,
    );
  }
  if (!p.firm) delete p.issuer;
  s.choice = exchange(s);
  return true;
}
export function investYear(s: Life, surplus: number) {
  const p = s.portfolio;
  if (!p) return 0;
  const price = quotes(s);
  if (p.firm && branchClosure(s.seed, s.age))
    s.log.push({
      age: s.age,
      text:
        employers[p.issuer ?? s.track] +
        " announced branch closures. Your shares halved on the news to " +
        money(price.firm) +
        " each.",
    });
  if (!p.auto || s.age >= s.end) return 0;
  const units = Math.floor(
    Math.max(0, Math.min(1200, surplus, s.cash)) / price.fund,
  );
  if (!units) return 0;
  const paid = units * price.fund;
  p.fund += units;
  p.paid += paid;
  s.cash -= paid;
  // The plan runs every year. The journal only checks in on it now and then.
  if (lately(s, "of this year’s surplus", 5)) return paid;
  s.log.push({
    age: s.age,
    text:
      "You invested " +
      money(paid) +
      " of this year’s surplus in " +
      units +
      " Harbour Fund units.",
  });
  return paid;
}
