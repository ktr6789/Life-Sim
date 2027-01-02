import type { Choice, Life } from "../life";
import { nation } from "../parliament";
import { children } from "../relationships/parenting";
import { bigHouse, city, clamp, farmhouse } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { ruleIncome } from "../rule/reforms";
import { yearRoll } from "../storyMix";
import {
  minister,
  note,
  primeMinister,
  shift,
  type Brief,
  type LawId,
  type Politics,
} from "./state";

type Law = {
  brief: Brief;
  label: string;
  name: string;
  // What it does to a life lived under it, including yours.
  effect: string;
  purse: number;
  services: number;
  voice: number;
  lands: string;
};
export const laws: Record<LawId, Law> = {
  homes: {
    brief: "housing",
    label: "Build public homes",
    name: "the public homes programme",
    effect: "renters pay $150 less a month",
    purse: -12,
    services: 4,
    voice: 3,
    lands:
      "The first public homes opened. A woman showed you her kitchen twice.",
  },
  buses: {
    brief: "housing",
    label: "Run free buses all night",
    name: "free buses",
    effect: "a small lift in mood every year",
    purse: -9,
    services: 5,
    voice: 3,
    lands: "The free buses started. You heard two nurses singing on the 1:40.",
  },
  tuition: {
    brief: "education",
    label: "Cut university fees",
    name: "cheaper university",
    effect: "fees fall by $600 a year",
    purse: -8,
    services: 3,
    voice: 3,
    lands:
      "The first students to pay less started university. One sent you a photo of a shopping bag full of books.",
  },
  parents: {
    brief: "education",
    label: "Pay parents who stay at home",
    name: "pay for stay-at-home parents",
    effect: "$700 a month for a parent of a young child with no job",
    purse: -10,
    services: 3,
    voice: 4,
    lands:
      "The first payments went out to parents at home. A father of three framed the letter.",
  },
  hospitals: {
    brief: "health",
    label: "Hire more nurses",
    name: "the new nurses",
    effect: "you lose less fitness each year",
    purse: -13,
    services: 14,
    voice: 4,
    lands: "Waiting lists fell for the first time in nine years.",
  },
  stakes: {
    brief: "health",
    label: "Cap gambling stakes",
    name: "the gambling cap",
    effect: "gambling loosens its hold a little each year",
    purse: -4,
    services: 2,
    voice: 1,
    lands:
      "Two betting shops on the high street became a bakery and a place that mends phones.",
  },
  taxcut: {
    brief: "treasury",
    label: "Cut income tax",
    name: "the tax cut",
    effect: "take home 5% more pay",
    purse: -15,
    services: -5,
    voice: 6,
    lands: "The tax cut reached pay packets. People noticed for a month.",
  },
  taxrise: {
    brief: "treasury",
    label: "Raise income tax",
    name: "the tax rise",
    effect: "take home 5% less pay",
    purse: 18,
    services: 2,
    voice: -8,
    lands: "The tax rise came in. So did the money.",
  },
  wages: {
    brief: "treasury",
    label: "Raise the minimum wage",
    name: "the higher minimum wage",
    effect: "low-paid jobs pay $300 more a month",
    purse: -4,
    services: 1,
    voice: 4,
    lands:
      "The minimum wage went up. The café near your office put its prices up too, and stayed full.",
  },
  cuts: {
    brief: "treasury",
    label: "Cut public spending",
    name: "the spending cuts",
    effect: "you lose more fitness each year",
    purse: 16,
    services: -14,
    voice: -5,
    lands:
      "The cuts reached the clinics. A town you’d never heard of lost its only ambulance.",
  },
  pension: {
    brief: "treasury",
    label: "Raise the state pension",
    name: "the pension supplement",
    effect: "$1,200 a year from 68",
    purse: -10,
    services: 2,
    voice: 5,
    lands:
      "Pensioners got their first bigger payment. One posted you a jar of marmalade.",
  },
  police: {
    brief: "justice",
    label: "Give the police wider powers",
    name: "wider police powers",
    effect: "criminals draw more attention",
    purse: -5,
    services: 1,
    voice: 3,
    lands:
      "Burglary fell. So did the number of people willing to talk to the police.",
  },
  slate: {
    brief: "justice",
    label: "Wipe old convictions for theft",
    name: "the clean slate law",
    effect: "a theft conviction stops counting against you",
    purse: -2,
    services: 2,
    voice: -2,
    lands:
      "The first people had their records wiped. One got a job at the shop they’d stolen from.",
  },
};
const delay = 2;
const live = (p: Politics, id: LawId, age: number) =>
  p.laws.some((l) => l.id === id && !l.gone && age >= l.age + delay);
// Only people living in the country feel its laws.
export function underLaw(s: Life, id: LawId) {
  const p = s.politics;
  return !!p && p.nation === nation(city(s)) && live(p, id, s.age);
}
export function lawIncome(s: Life, pay: number) {
  let sum = ruleIncome(s, pay);
  if (!s.politics?.laws.length) return sum;
  if (
    underLaw(s, "homes") &&
    s.mortgage === undefined &&
    !["Family home", farmhouse, bigHouse].includes(s.home)
  )
    sum += 150;
  if (underLaw(s, "taxcut")) sum += Math.round(pay * 0.05);
  if (underLaw(s, "taxrise")) sum -= Math.round(pay * 0.05);
  if (
    underLaw(s, "wages") &&
    s.age < retirementAge &&
    pay > 0 &&
    pay < (s.living ? 3000 : 4500)
  )
    sum += 300;
  if (underLaw(s, "parents") && !pay && children(s).some((c) => c.age < 12))
    sum += 700;
  return sum;
}
const memory = (p: Politics, id: LawId) => `law:${p.nation}:${id}`;

export function openLaws(s: Life): LawId[] {
  const p = s.politics!;
  if (!primeMinister(s) && !minister(s)) return [];
  return (Object.keys(laws) as LawId[]).filter(
    (id) =>
      !p.laws.some((l) => l.id === id && !l.gone) &&
      !(
        (id === "tuition" || id === "pension") &&
        s.memories.includes(memory(p, id))
      ) &&
      (primeMinister(s) || laws[id].brief === p.brief),
  );
}
export function lawPlan(s: Life): Choice {
  const p = s.politics!;
  const options: Record<string, string> = {};
  for (const id of openLaws(s)) {
    const l = laws[id];
    if (p.purse + l.purse < 5) continue;
    options["pol:law:" + id] =
      `${l.label} · ${l.purse < 0 ? "costs money" : "raises money"} · ${l.effect}`;
  }
  return {
    title: primeMinister(s) ? "This year’s law" : "Your bill for this year",
    text:
      (p.purse >= 60
        ? "There’s money to spend."
        : p.purse >= 30
          ? "The money is tight. You can afford something, not everything."
          : "The country is nearly broke. Your chief economist has started sighing before you speak.") +
      (p.services < 35 ? " Hospitals and schools are struggling." : "") +
      " You can get one law through a year. Most take two years to change anything, and the next government can undo them.",
    options: { ...options, "pol:menu": "Back" },
  };
}
export function passLaw(s: Life, id: LawId) {
  const p = s.politics!;
  const l = laws[id];
  if (!l || s.used.includes("pol:law") || !openLaws(s).includes(id))
    return false;
  if (p.purse + l.purse < 5) return false;
  s.used.push("pol:law");
  p.laws = p.laws.filter((x) => x.id !== id);
  p.laws.push({ id, age: s.age });
  if (id === "tuition" || id === "pension") s.memories.push(memory(p, id));
  shift(p, { purse: l.purse, voice: l.voice, standing: 3 });
  note(
    s,
    `Parliament passed ${l.name} ` +
      [
        "at a quarter past ten at night. You’d rewritten the last line in the corridor.",
        "by nine votes. You’d counted eight.",
        "before lunch. Nobody shouted, which felt like cheating.",
        "after eleven hours of debate, four of them about a comma.",
      ][s.age % 4],
  );
  return true;
}
export function repeal(s: Life, odds: number) {
  const p = s.politics!;
  const gone = p.laws.filter(
    (l) => !l.gone && yearRoll(s, "pol:repeal:" + l.id) < odds,
  );
  for (const l of gone) {
    l.gone = true;
    s.memories = s.memories.filter((m) => m !== memory(p, l.id));
  }
  if (gone.length)
    note(
      s,
      `The new government scrapped ${gone.map((l) => laws[l.id].name).join(" and ")}. It took them an afternoon.`,
    );
}
export function lawYear(s: Life) {
  const p = s.politics!;
  for (const l of p.laws)
    if (!l.gone && s.age === l.age + delay) {
      const { services, voice, lands } = laws[l.id];
      shift(p, { services, voice: Math.round(voice / 2) });
      note(s, lands);
    }
  if (underLaw(s, "hospitals")) s.fitness = clamp(s.fitness + 1);
  if (underLaw(s, "cuts")) s.fitness = clamp(s.fitness - 1);
  if (underLaw(s, "buses")) s.mood = clamp(s.mood + 1);
  if (underLaw(s, "police") && s.crime && s.crime.left === undefined)
    s.crime.heat = clamp(s.crime.heat + 3);
  const bets = s.habits?.gambling;
  if (bets && underLaw(s, "stakes")) bets.urge = clamp(bets.urge - 4);
}
