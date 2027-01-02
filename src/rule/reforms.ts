import type { Life } from "../life";
import { nation } from "../parliament";
import { note, shift } from "../politics/state";
import { bigHouse, city, clamp, farmhouse } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { vary } from "../wording";
import {
  approve,
  begin,
  loyalty,
  reformIds,
  ruleRoll,
  take,
  type Asset,
  type ReformId,
} from "./state";

type Reform = {
  label: string;
  name: string;
  // What it does to your own life.
  effect: string;
  purse: number;
  services: number;
  voice: number;
  // Seats you can count on before anybody is bought lunch.
  base: number;
  lands: string;
  against?: ReformId;
  // Once people have it, nobody dares take it away.
  stuck?: boolean;
};
export const reforms: Record<ReformId, Reform> = {
  rents: {
    label: "Freeze rents",
    name: "the rent freeze",
    effect: "renters save $250 a month, landlords lose $150 a flat",
    purse: -2,
    services: -3,
    voice: 6,
    base: 34,
    lands:
      "The rent freeze began. Nobody has moved house since. There’s a waiting list to be on the waiting list.",
  },
  early: {
    label: "Pay pensions from 60",
    name: "pensions from 60",
    effect: "$600 a month from 60 to 64",
    purse: -16,
    services: -2,
    voice: 9,
    base: 32,
    lands:
      "Pensions start at 60 now. Half the country’s bus drivers retired on one Friday.",
    stuck: true,
  },
  fortune: {
    label: "Tax great fortunes",
    name: "the fortune tax",
    effect: "2% a year on cash over $1 million, yours included",
    purse: 16,
    services: 3,
    voice: 3,
    base: 30,
    lands:
      "The fortune tax came in. One family moved to a boat. The boat has been valued.",
    against: "flat",
  },
  flat: {
    label: "One flat tax for everybody",
    name: "the flat tax",
    effect: "good pay keeps 5% more, low pay loses 2%",
    purse: -8,
    services: -4,
    voice: 1,
    base: 36,
    lands:
      "The flat tax came in. The form is one page long. Eleven thousand accountants have written to you, on four.",
    against: "fortune",
  },
  mercy: {
    label: "Shorten prison terms",
    name: "the shorter sentences act",
    effect: "courts take two years off, whoever’s in the dock",
    purse: 5,
    services: 4,
    voice: -5,
    base: 30,
    lands:
      "Two prisons closed. One is a hotel. The reviews say the beds are firm.",
    against: "stern",
  },
  stern: {
    label: "Lengthen prison terms",
    name: "the longer sentences act",
    effect: "courts add two years, whoever’s in the dock",
    purse: -6,
    services: 1,
    voice: 5,
    base: 38,
    lands: "The new prison opened with a ribbon. Somebody stole the scissors.",
    against: "mercy",
  },
  fourday: {
    label: "Bring in a four-day week",
    name: "the four-day week",
    effect: "10 more energy a year at work, 2% less pay",
    purse: -6,
    services: 2,
    voice: 7,
    base: 26,
    lands: "The first free Friday was warm. You watched it through a window.",
    stuck: true,
  },
};
const home = (s: Life) => s.politics?.nation === nation(city(s));
export const active = (s: Life, id: ReformId) =>
  !!s.rule?.reforms.some((r) => r.id === id && !r.gone);
// Only people living in the country feel it, and not until the year after.
export const feels = (s: Life, id: ReformId) =>
  home(s) &&
  !!s.rule?.reforms.some((r) => r.id === id && !r.gone && s.age > r.age);

// Every month, on top of the ordinary laws.
export function ruleIncome(s: Life, pay: number) {
  const r = s.rule;
  if (!r || !home(s)) return 0;
  let sum = -Math.round(pay * 0.03 * r.tax);
  if (feels(s, "rents")) {
    if (
      s.mortgage === undefined &&
      !["Family home", farmhouse, bigHouse].includes(s.home)
    )
      sum += 250;
    sum -= 150 * (s.rentals?.units.filter((u) => u.term).length ?? 0);
  }
  if (feels(s, "early") && s.age >= 60 && s.age < retirementAge) sum += 600;
  if (feels(s, "flat"))
    sum += Math.round(pay * (pay >= 5000 ? 0.05 : pay > 0 ? -0.02 : 0));
  if (feels(s, "fourday") && s.age < retirementAge)
    sum -= Math.round(pay * 0.02);
  return sum;
}
// A judge reads the same law to everybody, including whoever wrote it.
export const termShift = (s: Life) =>
  feels(s, "mercy") ? -2 : feels(s, "stern") ? 2 : 0;

export const openReforms = (s: Life) =>
  reformIds.filter((id) => {
    const p = s.politics!;
    return !active(s, id) && p.purse + reforms[id].purse >= 5;
  });
const percent = (n: number) => Math.min(95, Math.max(5, Math.round(n)));
export type Route = "vote" | "deals" | "country";
export function reformOdds(s: Life, id: ReformId, route: Route) {
  const on = s.rule!.on!;
  const p = s.politics!;
  if (on.throne !== undefined && route !== "country") return 95;
  const passed = s.rule!.reforms.filter((r) => r.age >= on.from).length;
  if (route === "country")
    return percent(p.voice + reforms[id].voice * 2 + 4 - passed * 5);
  return percent(
    reforms[id].base +
      p.standing / 4 +
      loyalty(on) / 5 +
      (on.way === "fixer" ? 12 : on.way === "steady" ? -6 : 0) +
      (on.iron.includes("courts") ? 6 : 0) +
      (on.partner ? (on.partner.trust - 50) / 5 : 0) -
      passed * 10 +
      (route === "deals" ? 18 : 0),
  );
}
export function tryReform(s: Life, id: ReformId, route: Route) {
  const r = s.rule!;
  const on = r.on!;
  const p = s.politics!;
  const law = reforms[id];
  const chance = reformOdds(s, id, route);
  s.used.push("rule:reform");
  if (route === "deals") shift(p, { standing: -8, purse: -3 });
  if (ruleRoll(s, "reform") * 100 >= chance) {
    shift(p, { standing: route === "country" ? -10 : -6 });
    approve(s, route === "country" ? -8 : -3, "Losing your big vote");
    note(
      s,
      route === "country"
        ? `You asked the whole country about ${law.name}. They said no, in a school hall, in pencil.`
        : vary(s, [
            `Parliament threw out ${law.name} by six votes. Two of them had eaten your lunch.`,
            `You lost ${law.name} by two. You found one of the two asleep in the library, holding a biscuit.`,
            `Parliament talked about ${law.name} until the lights went off, which is a way of saying no.`,
          ]),
    );
    return;
  }
  if (law.against && active(s, law.against))
    r.reforms.find((x) => x.id === law.against)!.gone = true;
  r.reforms = r.reforms.filter((x) => x.id !== id);
  r.reforms.push({ id, age: s.age });
  shift(p, { purse: law.purse, standing: 4 });
  const bold = on.way === "crusader" ? 4 : 0;
  approve(s, law.voice + bold, "Your big law");
  note(
    s,
    route === "country"
      ? `The country voted for ${law.name}. A woman of ninety told you it was the first time anybody had asked.`
      : vary(s, [
          `${law.name[0].toUpperCase() + law.name.slice(1)} passed at ten past two in the morning. Somebody’s grandmother was carried in to vote.`,
          `You won the vote on ${law.name} by five. In the corridor a man you’d never spoken to shook your hand, and then his own.`,
          `Parliament passed ${law.name} on a wet Monday. You signed it with a pen on a chain, and it reached.`,
        ]),
  );
}
// What happens to your laws and taxes each year, whoever is in charge now.
export function reformYear(s: Life, inCharge: boolean) {
  const r = s.rule!;
  const p = s.politics!;
  for (const x of r.reforms) {
    const law = reforms[x.id];
    if (!x.gone && s.age === x.age + 1) {
      shift(p, { services: law.services });
      note(s, law.lands);
    }
  }
  if (feels(s, "fortune") && s.cash > 1000000)
    s.cash -= Math.round((s.cash - 1000000) * 0.02);
  if (feels(s, "fourday") && s.age < retirementAge)
    s.energy = clamp(s.energy + 10);
  if (inCharge || p.power === "lead") return;
  // Other people govern now, and they have pens of their own.
  for (const x of r.reforms) {
    const law = reforms[x.id];
    if (x.gone || law.stuck || s.age < x.age + 2) continue;
    if (ruleRoll(s, "repeal:" + x.id) >= 0.07) continue;
    x.gone = true;
    note(
      s,
      `${p.chief} scrapped ${law.name} on a quiet Wednesday. They rang to tell you, which was polite, and worse.`,
    );
  }
  if (r.tax && ruleRoll(s, "drift") < 0.2) r.tax -= Math.sign(r.tax);
}

export const sources = {
  hold: ["Leave taxes alone", "", 0],
  up: ["Raise taxes", "you’d pay 3% more", 14],
  cut: ["Cut taxes", "you’d keep 3% more", -11],
  borrow: ["Borrow it", "interest every year", 15],
  ports: ["Sell the ports", "once only", 20],
  water: ["Sell the water company", "once only", 20],
  post: ["Sell the post office", "once only", 14],
} as const;
export type Source = keyof typeof sources;
const sale = (id: Source): id is Asset & Source =>
  id === "ports" || id === "water" || id === "post";
export const spends = {
  wards: ["Hospitals", "services up, and you stay fitter", -9],
  schools: ["Schools", "services up, parents pleased", -8],
  police: ["Police and courts", "ministers pleased", -7],
  old: ["Pensioners", "popular, and $2,400 to you from 65", -9],
  debt: ["Pay off debt", "nobody cheers", -6],
  towns: ["Towns that voted for you", "the party loves it", -6],
} as const;
export type Spend = keyof typeof spends;
export function openSources(s: Life) {
  const r = begin(s);
  const on = r.on!;
  return (Object.keys(sources) as Source[]).filter((id) => {
    if (id === "up") return r.tax < 3;
    if (id === "cut") return r.tax > -3 && s.politics!.purse >= 22;
    if (id === "borrow") return on.debt < 6;
    // One thing in the shop window at a time.
    if (sale(id))
      return (
        !r.sold.includes(id) &&
        id ===
          (["ports", "water", "post"] as const).find((a) => !r.sold.includes(a))
      );
    return true;
  });
}
export const openSpends = (s: Life, from: Source) =>
  (Object.keys(spends) as Spend[]).filter(
    (id) =>
      s.politics!.purse + sources[from][2] + spends[id][2] >= 3 &&
      (id !== "debt" || s.rule!.on!.debt > 0),
  );
export function budget(s: Life, from: Source, to: Spend | "save") {
  const r = s.rule!;
  const on = take(s)!;
  const p = s.politics!;
  s.used.push("rule:budget");
  shift(p, {
    purse: sources[from][2] + (to === "save" ? 0 : spends[to][2]),
  });
  const why = "The budget";
  if (from === "up") {
    r.tax++;
    approve(s, -6, why);
  } else if (from === "cut") {
    r.tax--;
    approve(s, 5, why);
  } else if (from === "borrow") on.debt++;
  else if (sale(from)) {
    r.sold.push(from);
    approve(s, -4, "Selling things");
  }
  const raised = {
    hold: vary(s, [
      "You left taxes where they were.",
      "You didn’t touch taxes. The treasury sent you a card.",
      "Taxes stayed put. Four newspapers had already printed the other headline.",
    ]),
    up: vary(s, [
      "You put taxes up. The cleaner at Harbour House has worked out what it costs them, to the cent.",
      "You raised taxes, and said so in a plain sentence. It was the plainness people held against you.",
    ]),
    cut: vary(s, [
      "You cut taxes. It comes to a pizza a week, and people were surprisingly pleased with the pizza.",
      "You cut taxes. A man bought a canoe and named it after you, and it’s a fairly good canoe.",
    ]),
    borrow: vary(s, [
      "You borrowed it. Somebody not yet born has started paying.",
      "You borrowed it from eleven banks and a country you’d been rude about.",
    ]),
    ports: "You sold the ports to a firm with a lovely brochure.",
    water: "You sold the water company. It still rains for free.",
    post: "You sold the post office. The new owners wrote to thank you. It arrived in March.",
  }[from];
  let spent = "You kept the change, and nobody believed you.";
  if (to === "wards") {
    shift(p, { services: 9 });
    approve(s, 3, why);
    s.fitness = clamp(s.fitness + 2);
    spent = vary(s, [
      "The hospitals got the rest. A ward in the north has its lift back.",
      "The rest went on nurses. One of them sent you a photo of an empty waiting room, with no message.",
      "The hospitals got the rest. There’s a new scanner. It’s been named Keith.",
    ]);
  } else if (to === "schools") {
    shift(p, { services: 7 });
    approve(s, 3, why);
    spent = vary(s, [
      "The schools got the rest. One headteacher bought a roof and sent you a tile.",
      "The rest went to schools. There are enough scissors now. You hadn’t known about the scissors.",
      "The schools got the rest. A class of seven-year-olds has written to ask for a horse.",
    ]);
  } else if (to === "police") {
    shift(p, { services: 3 });
    approve(s, 2, why);
    for (const post of ["justice", "foreign"] as const)
      on.cabinet[post].loyalty = clamp(on.cabinet[post].loyalty + 8);
    spent =
      "The police got new cars. They went everywhere with the lights on, for a week.";
  } else if (to === "old") {
    approve(s, 6, why);
    if (s.age >= retirementAge) s.cash += 2400;
    spent =
      "Pensioners got the rest. You were kissed in a garden centre by nine people.";
  } else if (to === "debt") {
    on.debt = Math.max(0, on.debt - 2);
    shift(p, { standing: 2 });
    spent = "You paid off some of the debt. There was no parade.";
  } else if (to === "towns") {
    shift(p, { standing: 9 });
    approve(s, -2, why);
    spent =
      "Nine towns got a swimming pool. All nine had voted for you. One of them is on a lake.";
  } else {
    shift(p, { standing: -2 });
  }
  note(s, raised + " " + spent);
}
