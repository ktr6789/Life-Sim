// What a farm is worth to live on, against renting in town. Plays scripted lives from 28 to 60.
// npx esbuild scripts/land-balance.ts --bundle --platform=node --outfile=.balance.cjs
// node .balance.cjs 24
// Delete .balance.cjs afterwards.
import { act, monthlyBalance, netWorth, start, type Life } from "../src/life";
import type { Kind } from "../src/land/kinds";
import { start as settle, type Way } from "../src/land/state";
import { mixStories, roll } from "../src/storyMix";

const count = Number(process.argv[2] ?? 24);
const from = 28;
const to = 60;
type Plan = { name: string; way?: Way; kind?: Kind; job: boolean };
const kinds: Kind[] = ["cattle", "bees", "vines", "small"];
const plans: Plan[] = [
  { name: "Café worker, no farm", job: true },
  { name: "Owns the farm, does nothing else", way: "bought", job: false },
  { name: "Owns the farm, keeps the café job", way: "bought", job: true },
  { name: "Squats, does nothing else", way: "squat", job: false },
  {
    name: "Poacher, keeps the café job",
    way: "none",
    kind: "poach",
    job: true,
  },
];
const quiet = /(:back|:close|:later|:no|:leave|:pass|:decline|:wait|:keep)$/;
// Whatever would end the farm or start another life stays out of these runs.
const never =
  /^(drift|corp|pol|svc|hearth|city|unit|reviewBudget|cancelMove|land:do:(walk|sell|burn|baron|mine|heir|gift))/;
function reply(s: Life) {
  for (let i = 0; s.choice && i < 40; i++) {
    const all = Object.keys(s.choice.options);
    if (all.includes("reviewBudget")) {
      const id =
        ["life:trim", "farm", "studio", "arrears", "temporary"].find((k) =>
          all.includes(k),
        ) ?? all[0];
      s = act(s, id);
      continue;
    }
    const open = all.filter((k) => !never.test(k));
    const from = open.length ? open : all;
    const pick =
      (i % 3 === 0 && from.find((k) => quiet.test(k))) ||
      from[Math.floor(roll(s.seed, `reply:${s.age}:${i}`) * from.length)];
    const next = act(s, pick);
    s = next === s ? { ...s, choice: null } : next;
  }
  return { ...s, choice: null };
}
function life(plan: Plan, seed: number) {
  let s = act(mixStories(start(seed, "Jo", 18)), "food");
  while (s.age < from) {
    s = act(reply(s), "age");
    if (s.age === 23 && s.choice) s = act(s, "studio");
  }
  s = structuredClone(reply(s));
  Object.assign(s, { cash: 25000, home: "Studio" });
  if (plan.way) {
    settle(s, plan.kind ?? kinds[seed % 4], plan.way, {
      debt: plan.way === "bought" ? 58000 : 0,
    });
    if (!plan.job) Object.assign(s, { job: "Unemployed", pay: 0 });
  }
  const began = netWorth(s);
  const months: number[] = [];
  let years = 0;
  let poor = 0;
  while (s.age < to && s.age < s.end - 1 && (!plan.way || s.land?.on)) {
    s = reply(s);
    // Somebody at it full time builds the place up when there’s money for it.
    if (plan.way) {
      s = act(act(s, "land:home"), "land:go:year");
      if (s.choice?.options["land:do:build"] && s.cash > 9000)
        s = act(s, "land:do:build");
      s.choice = null;
    }
    if (plan.job && s.job === "Unemployed") s = reply(act(s, "apply"));
    months.push(monthlyBalance(s));
    const was = s.age;
    for (let i = 0; s.age === was && i < 20; i++)
      s = act(s.choice ? { ...reply(s) } : s, "age");
    if (s.age === was) {
      // Somebody who can’t pay owes it.
      s = act(s, "arrears");
      if (s.age === was) break;
    }
    years++;
    if (s.cash < 0) poor++;
    s.log = s.log.slice(-60);
  }
  return {
    years,
    poor: poor / Math.max(1, years),
    year: (netWorth(s) - began) / Math.max(1, years),
    month: months.reduce((a, b) => a + b, 0) / Math.max(1, months.length),
  };
}
const at = (list: number[], q: number) =>
  Math.round(
    [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * q)],
  );
console.log(
  "| Life | Net worth a year, 10% / 50% / 90% | Month’s balance, median | Years lasted | Years in debt |\n| --- | --- | --- | --- | --- |",
);
for (const plan of plans) {
  const runs = Array.from({ length: count }, (_, i) => life(plan, 3000 + i));
  const year = runs.map((r) => r.year);
  console.log(
    `| ${plan.name} | ${[0.1, 0.5, 0.9].map((q) => at(year, q)).join(" / ")} | ${at(
      runs.map((r) => r.month),
      0.5,
    )} | ${at(
      runs.map((r) => r.years),
      0.5,
    )} | ${Math.round((100 * runs.reduce((n, r) => n + r.poor, 0)) / count)}% |`,
  );
}
