import { current as overseas } from "../abroad/state";
import { communal, vocation } from "../belief/state";
import { away } from "../crime/state";
import { isBranch } from "../service/state";
import { atHome } from "../homeLife/state";
import type { Life } from "../life";
import { taxOn } from "../lifestyle/wages";
import { canSwap } from "../mask/state";
import { serving } from "../politics/state";
import { clamp } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { offWorld } from "../orbit/state";
import { atSea } from "../sea/state";
import { roll, yearRoll } from "../storyMix";

export const youngest = 21;
// Each kind of work has something of its own to look after: a fee, a book, a following, a voice, a building.
export const kinds = {
  floor: {
    label: "Dance at the Nightjar",
    terms: "You rent the stage. The house gets its fee first.",
    place: "the Nightjar",
    oldest: 45,
    line: "Your first night at the Nightjar you made forty dollars, and the house fee was sixty. Ludmila lent you the twenty. She wrote it down.",
    ranks: [
      "on Tuesdays",
      "on Fridays",
      "top of the bill",
      "a legend, locally",
    ],
    did: "danced at the Nightjar",
  },
  company: {
    label: "Be paid company",
    terms:
      "Dinner, a play, and your whole attention. A few regulars are the job.",
    place: "the agency",
    oldest: 60,
    line: "Your first booking wanted somebody to sit across from him while he ate a trifle. You were home by ten. You’d brought a book, in case.",
    ranks: [
      "new to the book",
      "recommended",
      "by introduction only",
      "full until spring",
    ],
    did: "were paid company",
  },
  page: {
    label: "Run a subscription page",
    terms: "No boss and no closing time. Whatever’s posted stays posted.",
    place: "the site",
    oldest: 60,
    line: "You opened the page on a Sunday. By Monday you had three subscribers. One was the site, checking that it worked.",
    ranks: ["a page", "a following", "a name", "a small industry"],
    did: "ran a subscription page",
  },
  line: {
    label: "Answer a phone line at 3 AM",
    terms: "Nobody sees you. Pays least, lasts longest.",
    place: "the switchboard",
    oldest: 75,
    line: "They gave you a headset, a card with some names on it and a kettle. Your first caller had the wrong number. He stayed on for twenty minutes.",
    ranks: [
      "on trial",
      "on the small hours",
      "the voice",
      "the one they ask for",
    ],
    did: "answered a phone line in the small hours",
  },
  house: {
    label: "Run the building",
    terms: "$40,000. The licence, the boiler and everybody’s wages are yours.",
    place: "the Nightjar",
    oldest: 65,
    line: "You bought the Nightjar from Merrick Tranter. He left you a ring of keys and a sheet of notices about cups. None of the keys were for the fire door.",
    ranks: [
      "on probation",
      "open most nights",
      "well run",
      "the one people copy",
    ],
    did: "ran the Nightjar",
  },
} as const;
export type Kind = keyof typeof kinds;
export const kindIds = Object.keys(kinds) as Kind[];
export const buildingPrice = 40000;

export const whys = {
  rent: {
    label: "The rent",
    terms: "$1,500 straight away, more strain",
    line: "The rent was due on Friday, and this paid on Thursday.",
  },
  curious: {
    label: "You wanted to know what it was like",
    terms: "less strain",
    line: "You wanted to know what it was like. Everybody does. You asked.",
  },
  friend: {
    label: "A friend does it",
    terms: "colleagues trust you sooner",
    line: "Rochelle from your old bus stop did it. She had a dentist, and weekends in the middle of the week.",
  },
  good: {
    label: "You’re good at it",
    terms: "a head start",
    line: "You’d always been good at people. Nobody had ever offered to pay for it.",
  },
} as const;
export type Why = keyof typeof whys;

export const aliases = {
  tuesday: "Miss Tuesday",
  captain: "Captain Sterling",
  marina: "Marina Deep",
  baron: "The Baron",
  velour: "Velour",
  own: "your own name",
} as const;
export type Alias = keyof typeof aliases;

// The list on the fridge. Each one costs a share of the pay and keeps something off you.
export const rules = {
  face: {
    text: "No face and no real name",
    cost: 0.08,
    keeps: "hides you best",
  },
  home: {
    text: "Never where I live",
    cost: 0.05,
    keeps: "hides you, and rests you",
  },
  sober: {
    text: "Nobody who’s been drinking, me included",
    cost: 0.04,
    keeps: "rests you",
  },
  friends: { text: "Nobody I know", cost: 0.02, keeps: "hides you" },
  gifts: { text: "No presents and no favours", cost: 0.04, keeps: "rests you" },
  clock: {
    text: "Home by two, whatever’s offered",
    cost: 0.09,
    keeps: "rests you most",
  },
  told: {
    text: "Somebody always knows where I am",
    cost: 0.02,
    keeps: "safer, and colleagues like it",
  },
  no: {
    text: "No means no, and I don’t give reasons",
    cost: 0.03,
    keeps: "rests you",
  },
} as const;
export type Rule = keyof typeof rules;
export const ruleIds = Object.keys(rules) as Rule[];

export const people = [
  "peer",
  "mum",
  "dad",
  "friend",
  "child",
  "second",
  "landlord",
  "bank",
  "boss",
  "town",
] as const;
export type Who = (typeof people)[number];
export const hows = ["told", "found"] as const;
export const tooks = ["well", "quietly", "badly"] as const;
export type Took = (typeof tooks)[number];
export type Known = {
  who: Who;
  // Partners change, so the name is kept with it.
  name: string;
  how: (typeof hows)[number];
  took: Took;
  age: number;
};

export const clients = {
  crabb: {
    name: "Everard Crabb",
    rate: 900,
    about: "Books an hour and talks about his late wife’s tomatoes",
    ref: "Ludmila says he’s never once been late, and he leaves the chair straight.",
  },
  thursday: {
    name: "Thursday",
    rate: 1100,
    about: "Dinner every Thursday at six. Brings his own cutlery",
    ref: "Three people know Thursday. All three say, “Oh, the forks.”",
  },
  rowf: {
    name: "Row F",
    rate: 1300,
    about: "Wants somebody next to her at the opera. Sleeps through it",
    ref: "Everybody’s been to the opera with Row F. Nobody’s seen the end of one.",
  },
  weddings: {
    name: "Nine Cousins",
    rate: 1200,
    about:
      "Hires a plus-one for family weddings. There’s always another cousin",
    ref: "He’s kind and he tips the band. His mother asks about babies.",
  },
  airport: {
    name: "Gate 14",
    rate: 1500,
    about: "Pays well, between flights. Cancels when there’s fog",
    ref: "She pays for the fog as well, if you ask in writing.",
  },
  colonel: {
    name: "the Colonel",
    rate: 2100,
    about: "Pays double. Snaps his fingers at waiters",
    ref: "Ludmila put down her knitting. “Double,” she said, “is what he pays because nobody goes twice.”",
    bad: true,
  },
  doctor: {
    name: "Mr Smith",
    rate: 1900,
    about: "Very polite. Already knew your street",
    ref: "Nobody’s heard of him, and that’s the answer. There’s a list for this. He’s on it under two other names.",
    bad: true,
  },
} as const;
export type Client = keyof typeof clients;
export const clientIds = Object.keys(clients) as Client[];
export const trouble = (id: Client) => "bad" in clients[id];

export const projects = {
  coop: {
    name: "A place owned by the people who work in it",
    done: "It belongs to all of you now, in equal and very argumentative shares.",
  },
  safe: {
    name: "A flat with two doors, for anybody who has to leave somewhere tonight",
    done: "The bell says H. Bramble. There’s no H. Bramble.",
  },
  law: {
    name: "Change the law",
    done: "It’s legal now to work two to a building, and to call the police without being asked what you do.",
  },
} as const;
export type Project = keyof typeof projects;
export const projectIds = Object.keys(projects) as Project[];

export const ends = {
  straight: "got a job with a lanyard",
  book: "wrote it all down",
  quiet: "stopped, and didn’t make a speech about it",
  burnt: "stopped because you had to",
  coop: "left the place to the people who worked in it",
  safe: "gave up the work and kept the phone at the flat with two doors",
  law: "went to work on the law full time",
  sold: "sold the building",
  taught: "took over Ludmila’s chair",
} as const;
export type End = keyof typeof ends;

export const meters = ["name", "strain", "heat", "mates"] as const;
export type Meter = (typeof meters)[number];
export type Nights = {
  kind: Kind;
  why: Why;
  alias: Alias;
  from: number;
  // Full years worked, and what they paid after tax.
  years: number;
  made: number;
  // Nothing, now and then, half the week, or all of it.
  hours: 0 | 1 | 2 | 3;
  // What a month pays this year, once everything’s taken off.
  wage: number;
  // How well thought of you are, how worn, how close to being found out, and what colleagues think.
  name: number;
  strain: number;
  heat: number;
  mates: number;
  rules: Partial<Record<Rule, { since: number; kept: number; broke: number }>>;
  knows: Known[];
  books: "straight" | "cash";
  // Tax you haven’t mentioned, and savings the bank won’t give you.
  owed: number;
  held: number;
  heldAt?: number;
  // What the club charges, who’s in the book, who’s subscribed and at what price, and who you employ.
  fee: number;
  book: Client[];
  crowd: number;
  price: 0 | 1 | 2;
  staff: number;
  cut: 20 | 35 | 50;
  big?: { kind: Project; step: number };
  end?: { how: End; age: number };
  // The last year you made your one move, and the last year something happened.
  did?: number;
  last?: number;
  seen: { key: string; age: number; answer: number }[];
  due: { key: string; age: number }[];
  deeds: { key: string; age: number }[];
};

export const prices = [6, 12, 25] as const;
export const hourNames = [
  "Not at the moment",
  "Now and then",
  "Half the week",
  "It’s the job",
] as const;
export const hourEnergy = [0, 8, 16, 26] as const;

export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const chance = (s: Life, tag: string) => yearRoll(s, "night:" + tag);
export const aliasOf = (n: Nights) => aliases[n.alias];

// Nothing about the work is written down where somebody might read it. With the switch off, use `plainly`.
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text, private: "solo" });
  s.mood = clamp(Math.round(s.mood + mood));
}
export function plainly(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(Math.round(s.mood + mood));
}
export const tell = (s: Life, text: string, plain: string, mood = 0) =>
  s.nsfw ? note(s, text, mood) : plainly(s, plain, mood);

export const did = (n: Nights, key: string) =>
  n.deeds.some((d) => d.key === key);
export function deed(s: Life, key: string) {
  const n = s.nights!;
  if (n.deeds.length < 200) n.deeds.push({ key, age: s.age });
}
export function later(s: Life, key: string, years: number) {
  const n = s.nights!;
  if (n.due.length < 40 && !n.due.some((d) => d.key === key))
    n.due.push({ key, age: s.age + years });
}
export const add = (n: Nights, key: Meter, by: number) => {
  n[key] = clamp(Math.round(n[key] + by));
};
export const level = (n: Nights) =>
  n.name >= 75 ? 3 : n.name >= 50 ? 2 : n.name >= 25 ? 1 : 0;
export const rank = (n: Nights) => kinds[n.kind].ranks[level(n)];

export const elsewhere = (s: Life) =>
  away(s) || communal(s) || !!s.dropout || !!s.late?.place || !!overseas(s);
// Years that already belong to somebody else.
export const paused = (s: Life) =>
  elsewhere(s) ||
  atSea(s) ||
  offWorld(s) ||
  serving(s) ||
  (isBranch(s.track) && s.pay > 0);
export const working = (s: Life) =>
  !!s.nights && !s.nights.end && s.nights.hours > 0 && !paused(s);
export const canFull = (s: Life) =>
  !vocation(s) &&
  !atHome(s) &&
  !paused(s) &&
  (s.age >= retirementAge || !s.pay || canSwap(s));
export const starts = (s: Life, kind: Kind) =>
  s.age >= youngest &&
  s.age <= kinds[kind].oldest &&
  (kind !== "house" || s.cash >= buildingPrice);

// With the switch off, only a job you already have stays in sight, and only by another name.
export function nightLabel(s: Life) {
  const n = s.nights;
  if (s.age < youngest || s.age >= s.end || paused(s)) return null;
  if (s.nsfw)
    return n || kindIds.some((kind) => starts(s, kind))
      ? "Working nights"
      : null;
  return n && (!n.end || n.owed || n.held) ? "Private work" : null;
}

const share = [0, 0.2, 0.45, 1];
// Past a certain size somebody has to be paid to read the messages, or to mend the roof.
const costs = (gross: number, from: number, keep: number) =>
  gross > from ? from + (gross - from) * keep : gross;
export function before(s: Life) {
  const n = s.nights!;
  const luck = chance(s, "takings");
  const past = (from: number, slope: number, least: number) =>
    Math.max(least, 1 - Math.max(0, s.age - from) * slope);
  const kept = ruleIds.reduce(
    (sum, id) =>
      sum -
      (n.rules[id]
        ? id === "face" && n.kind === "page"
          ? 0.2
          : id === "home" && (n.kind === "page" || n.kind === "line")
            ? 0
            : rules[id].cost
        : 0),
    1,
  );
  const law = did(n, "law") ? 1.06 : 1;
  switch (n.kind) {
    case "floor": {
      const fee = did(n, "coop") ? 150 : n.fee;
      return (
        (3000 + 52 * n.name) *
          share[n.hours] *
          kept *
          past(38, 0.035, 0.4) *
          (0.75 + luck * 0.5) *
          law -
        fee * share[n.hours]
      );
    }
    case "company":
      return (
        (900 +
          n.book.reduce((sum, id) => sum + clients[id].rate, 0) *
            (0.65 + n.name / 160)) *
        share[n.hours] *
        kept *
        past(55, 0.02, 0.6) *
        (0.88 + luck * 0.24) *
        law
      );
    case "page":
      return (
        costs(n.crowd * prices[n.price] * 0.65, 3500, 0.25) *
        [0, 0.25, 0.5, 1][n.hours] *
        kept *
        (0.85 + luck * 0.3)
      );
    case "line":
      return (
        (2500 + 27 * n.name) * share[n.hours] * kept * (0.92 + luck * 0.16)
      );
    case "house":
      return (
        costs(
          n.staff * 2700 * (n.cut / 100) * (0.7 + n.name / 170) -
            (did(n, "coop") ? 2300 : 3000),
          3000,
          0.45,
        ) *
        [0, 0.25, 0.5, 1][n.hours] *
        (0.75 + luck * 0.5)
      );
  }
}
const alsoPaid = (s: Life) => (s.age >= retirementAge ? 0 : s.pay);
// What the tax office would want, if it asked.
export const taxDue = (s: Life, gross: number) =>
  s.living && gross > 0 ? taxOn(alsoPaid(s) + gross) - taxOn(alsoPaid(s)) : 0;
export function setWage(s: Life) {
  const n = s.nights;
  if (!n) return;
  if (n.end || !n.hours) {
    n.wage = 0;
    return;
  }
  const gross = Math.round(before(s));
  n.wage =
    Math.round(
      (n.books === "straight" ? gross - taxDue(s, gross) : gross) / 10,
    ) * 10;
}
// Counted in the monthly budget. A bank or a landlord won’t count it.
export const nightIncome = (s: Life) => (working(s) ? s.nights!.wage : 0);

export const has = (s: Life, seed: string, odds: number) =>
  roll(s.seed, "night:" + seed) < odds;

// What somebody would give you for the Nightjar. A co-operative isn’t yours to sell.
export const buildingWorth = (n: Nights) =>
  n.kind === "house" && !n.end && !did(n, "coop")
    ? 22000 + 300 * n.name + 600 * n.staff
    : 0;
export const nightWorth = (s: Life) =>
  s.nights && s.age < s.end ? s.nights.held + buildingWorth(s.nights) : 0;

export function finish(s: Life, how: End, text: string, mood = 0) {
  const n = s.nights!;
  s.cash += buildingWorth(n);
  n.end = { how, age: s.age };
  n.hours = 0;
  n.wage = 0;
  delete n.big;
  n.book = [];
  n.staff = 0;
  n.crowd = 0;
  if (mixed(s)) later(s, "after:" + how, 20);
  tell(s, text, "You gave up your private work.", mood);
}
