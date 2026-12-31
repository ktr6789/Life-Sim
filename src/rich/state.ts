import { current as overseas } from "../abroad/state";
import { communal } from "../belief/state";
import { businessEquity } from "../business";
import { away } from "../crime/state";
import { empireWorth, luxuries, share, value } from "../empire/state";
import { holdings } from "../invest";
import { profit } from "../market/state";
import { equity as landEquity } from "../land/state";
import type { Life } from "../life";
import { equity } from "../property";
import {
  begin as startKids,
  bond,
  brood,
  isOwn,
  shift as shiftKid,
  type Ctx,
} from "../raising/state";
import { clamp, money } from "../relationships/shared";
import { rentalValue } from "../rentals";
import { roll, yearRoll } from "../storyMix";
import { lately } from "../wording";

// A driven career ends with about $1.4 million and the best tenth reach $2.1 million, so $3 million
// means a firm, a crime, an inheritance or luck. Below the second figure you’re poorer than people
// who kept their jobs, and the story becomes what you do about it.
export const threshold = 3000000;
export const floor = 750000;

export const things = {
  house: {
    name: "Quillon Park",
    price: 4000000,
    rate: 0.04,
    drift: 0,
    text: "Forty rooms and a lake. You keep your place in town for weekdays. Everybody with a house like this does.",
    bought:
      "You bought Quillon Park. The keys came in a wheelbarrow. You found your bedroom on the second evening.",
  },
  island: {
    name: "Skerry Nought",
    price: 2600000,
    rate: 0.045,
    drift: 0,
    text: "Ninety acres, one tree and a jetty. The tree has a name. You weren’t told it.",
    bought:
      "You bought an island. You walked all the way round it before lunch, and then there was the afternoon.",
  },
  yacht: {
    name: "the Understatement",
    price: 2500000,
    rate: 0.1,
    drift: -0.07,
    text: "Fifty metres and a crew of nine under Captain Gant. It has a smaller boat inside it, for shame.",
    bought:
      "You bought the Understatement. Captain Gant shook your hand and asked, politely, whether you swam.",
  },
  plane: {
    name: "a plane",
    price: 6000000,
    rate: 0.07,
    drift: -0.06,
    text: "Nine seats and a pilot called Maud. She has never once laughed at the joke about the peanuts.",
    bought:
      "You bought a plane. You flew forty minutes to have lunch, and forty minutes back, and were hungry again.",
  },
  art: {
    name: "the collection",
    price: 1200000,
    rate: 0.02,
    drift: 0,
    text: "Eleven paintings from a dealer called Severin. The big one is “Woman, Waiting for a Heron”.",
    bought:
      "You bought eleven paintings from Severin. He cried when they left. He gave you a receipt with no address on it.",
  },
  paper: {
    name: "the Sentinel",
    price: 1500000,
    rate: 0.13,
    drift: -0.04,
    text: "A newspaper with a proud history and ninety staff. It loses money every day except Christmas, when it’s shut.",
    bought:
      "You bought the Sentinel. The newsroom stood up when you came in. It took you a moment to see that they were leaving for lunch.",
  },
} as const;
export type Thing = keyof typeof things;
export const thingIds = Object.keys(things) as Thing[];
export const staff = {
  rooke: {
    name: "Hildegard Rooke",
    role: "someone to run the house",
    wage: 70000,
    text: "Things wear out at half the speed. She has opinions about your shoes.",
  },
  casimir: {
    name: "Casimir",
    role: "a driver",
    wage: 52000,
    text: "Nobody follows you home, unless you get famous. He hears everything and says a third of it.",
  },
  tollemache: {
    name: "Lucian Tollemache",
    role: "a money manager",
    wage: 110000,
    text: "Takes a fifth off the running costs. He may also take something else. You’d have to look.",
  },
} as const;
export type Role = keyof typeof staff;
export const roles = Object.keys(staff) as Role[];
export const ways = {
  hoarder: {
    name: "The hoarder",
    cost: 0,
    terms: "running costs −25%, things wear out faster, friends drift",
    begun:
      "You decided to keep it. All of it. You’ve started turning the lights off behind people.",
    done: "You sat on it",
  },
  showoff: {
    name: "The show-off",
    cost: 90000,
    terms: "fame every year, more people asking, more danger",
    begun:
      "You decided that if you’ve got it, people should be able to see it from the road.",
    done: "You showed it off",
  },
  patron: {
    name: "The patron",
    cost: 60000,
    terms: "you pay for other people’s chances. Some come back",
    begun:
      "You decided to spend it on people. Word got round by Thursday. There was a queue by Friday.",
    done: "You spent it on people",
  },
  recluse: {
    name: "The recluse",
    cost: 0,
    terms: "fewer callers, less fame, a quieter and lonelier house",
    begun:
      "You decided that nobody needed to see you. You had the bell taken off the door.",
    done: "You kept the gates shut",
  },
  fixer: {
    name: "The fixer",
    cost: 70000,
    terms: "pull and dirt every year. You know who to ring",
    begun:
      "You decided that money was a sort of telephone. You had a lot of lunches.",
    done: "You had lunch with people",
  },
} as const;
export type Way = keyof typeof ways;
export const wayIds = Object.keys(ways) as Way[];
export const sources = {
  firm: "a company you built",
  crime: "work you don’t put on forms",
  con: "being somebody else",
  land: "land",
  family: "people who died before you",
  luck: "one very good night",
  market: "leaving money alone in a market",
  property: "other people’s rent",
  work: "a great many years at work",
};
export type Source = keyof typeof sources;
export const ends = {
  gave: "gave it all away",
  museum: "left Quillon Park to the public and moved into the gatehouse",
  heir: "handed it all over",
  sealed: "went to Skerry Nought and stopped answering",
  sold: "sold up and went back to being ordinary",
} as const;
export type End = keyof typeof ends;
export const missions = {
  reading: "teach grown-ups to read",
  teeth: "mend children’s teeth",
  bridges: "put footbridges where people already cross",
  bees: "save an ugly bee",
  you: "promote the example of your life",
};
export type Mission = keyof typeof missions;
export const wills = {
  plain: "Sell everything. It follows your ordinary will",
  keep: "Keep Quillon Park whole, for a child to live in",
  people: "Everything you own goes to the people who worked for you",
  town: "Everything you own goes to Dunmarrow",
  strake: "Leave Hespera Strake the one thing she always wanted",
};
export type Will = keyof typeof wills;
export type Own = {
  since: number;
  value: number;
  // How worn out it is, 0 to 100.
  wear: number;
  // You’ve had the paintings looked at.
  known?: true;
};
export type Post = { since: number; trust: number; taken: number };
export const meters = ["shine", "pull", "dirt", "grudge"] as const;
export type Meter = (typeof meters)[number];
export type Rich = {
  since: number;
  source: Source;
  // The most you were ever worth.
  peak: number;
  own: Partial<Record<Thing, Own>>;
  posts: Partial<Record<Role, Post>>;
  way?: Way;
  ways: Partial<Record<Way, number>>;
  // Fame, influence, what could come out, and how much Hespera Strake minds you.
  shine: number;
  pull: number;
  dirt: number;
  grudge: number;
  // Money kept somewhere warm.
  shore: number;
  // What the children get.
  kids?: "spoil" | "earn" | "none";
  fund?: { mission: Mission; since: number; pot: number; good: number };
  town?: { since: number; faith: number };
  will: Will;
  fell?: number;
  end?: { how: End; age: number };
  seen: { key: string; age: number; answer: number }[];
  due: { key: string; age: number }[];
  deeds: { key: string; age: number; name?: string }[];
  last?: number;
  // Quillon Park, on its way to whoever carries on.
  left?: number;
};
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const chance = (s: Life, tag: string) => yearRoll(s, "rich:" + tag);
export const did = (r: Rich, key: string) =>
  r.deeds.filter((d) => d.key === key).at(-1);
export function deed(s: Life, key: string, name?: string) {
  const r = s.rich!;
  if (r.deeds.length < 300)
    r.deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const undo = (r: Rich, key: string) => {
  r.deeds = r.deeds.filter((d) => d.key !== key);
};
export function later(s: Life, key: string, years: number) {
  const r = s.rich!;
  if (r.due.length < 40 && !r.due.some((d) => d.key === key))
    r.due.push({ key, age: s.age + years });
}
export const add = (r: Rich, key: Meter, by: number) => {
  r[key] = clamp(Math.round(r[key] + by));
};

// Prison, a commune, a lost address or another country. The bills still find you.
export const elsewhere = (s: Life) =>
  away(s) || communal(s) || !!s.dropout || !!overseas(s);
// A company is priced on its last year. Count half, or one good summer makes you rich until the next one.
const paper = (s: Life) => {
  const f = s.empire?.firm;
  return f && !f.heir ? Math.floor(share(f, value(f)) / 2) : 0;
};
// Hidden money opens the same doors, whatever the accounts say.
export const fortune = (s: Life, worth: number) =>
  worth - paper(s) + (s.crime?.stash ?? 0);
export const canRich = (s: Life, worth: number) =>
  s.age >= 18 &&
  s.age < s.end &&
  !elsewhere(s) &&
  ((!!s.rich && !s.rich.end) || fortune(s, worth) >= threshold);

export const ownWorth = (r: Rich) =>
  Object.values(r.own).reduce((n, o) => n + o.value, 0) + r.shore;
// Counted once, in net worth. An empire’s idle yacht stays in the empire until you put a crew on it.
export const richWorth = (s: Life) =>
  s.rich && s.age < s.end ? ownWorth(s.rich) : 0;
export const saleOf = (o: Own) =>
  Math.floor((o.value * 0.88 * (1 - o.wear / 300)) / 1000) * 1000;
// Decided when you buy them. You only find out by looking, or by being told in front of people.
export const forged = (s: Life) =>
  !!s.rich?.own.art && roll(s.seed, "rich:heron" + s.rich.own.art.since) < 0.45;
export const bent = (s: Life) =>
  !!s.rich?.posts.tollemache &&
  roll(s.seed, "rich:lucian" + s.rich.posts.tollemache.since) < 0.45;
export const thingName = (s: Life, id: Thing) =>
  id === "yacht" && did(s.rich!, "tax return")
    ? "the Tax Return"
    : id === "house" && did(s.rich!, "ballrooms")
      ? "the house with two ballrooms"
      : things[id].name;

export function runningCost(r: Rich) {
  const own = thingIds.reduce(
    (n, id) => n + (r.own[id] ? r.own[id].value * things[id].rate : 0),
    0,
  );
  const share =
    (r.way === "hoarder" ? 0.75 : 1) * (r.posts.tollemache ? 0.8 : 1);
  const wages = roles.reduce(
    (n, id) => n + (r.posts[id] ? staff[id].wage : 0),
    0,
  );
  return (
    Math.round((own * share) / 1000) * 1000 +
    wages +
    (r.way ? ways[r.way].cost : 0) +
    (r.town ? 90000 : 0) +
    (r.kids === "spoil" ? 60000 : 0)
  );
}
export const liquid = (s: Life) =>
  Math.max(0, s.cash) + (s.bank?.balance ?? 0) + holdings(s) + s.rich!.shore;
// Finds money in the order anybody would. Cash, savings, shares, the warm place, and then the furniture.
// Whatever can’t be found isn’t paid, so a mansion never leaves a debt a life can’t carry.
export function raise(s: Life, amount: number) {
  const r = s.rich!;
  const sold: Thing[] = [];
  const short = () => s.cash < amount;
  if (short() && s.bank?.balance) {
    const got = Math.min(s.bank.balance, amount - s.cash);
    s.bank.balance -= got;
    s.cash += got;
  }
  if (short() && s.portfolio && holdings(s)) {
    const got = holdings(s);
    s.portfolio.received += got;
    s.portfolio.fund = s.portfolio.firm = 0;
    delete s.portfolio.issuer;
    s.cash += got;
    note(
      s,
      `You sold every share you had to pay the bills, for ${money(got)}.`,
    );
  }
  if (short() && r.shore) {
    const got = Math.min(r.shore, amount - s.cash);
    r.shore -= got;
    s.cash += got;
  }
  while (short()) {
    const id = thingIds
      .filter((k) => r.own[k])
      .sort((a, b) => r.own[a]!.value - r.own[b]!.value)[0];
    if (!id) break;
    const got = Math.floor(saleOf(r.own[id]!) * 0.8);
    const name = thingName(s, id);
    delete r.own[id];
    if (id === "yacht") undo(r, "tax return");
    if (id === "house") undo(r, "ballrooms");
    s.cash += got;
    sold.push(id);
    deed(s, "forced:" + id);
    note(
      s,
      {
        house: `The bank sold ${name} for ${money(got)}. They let you take a chair. You took the wrong one.`,
        island: `The bank sold the island for ${money(got)}, over the telephone, to a man who’d never seen it.`,
        yacht: `The crew of ${name} hadn’t been paid. The harbour sold her for ${money(got)} and sent you the flag.`,
        plane: `The plane was sold on the runway for ${money(got)}. You got a taxi back from the airport. It was your first in years.`,
        art: `The paintings went to auction in a hurry and fetched ${money(got)}. There are eleven pale squares on the wall.`,
        paper: `The Sentinel was sold for ${money(got)} to a firm that prints vouchers. Your name came off the building by lunch.`,
      }[id],
      -10,
    );
  }
  return sold;
}
// What the money came from, for the people who ask and the people who don’t.
export function sourceOf(s: Life): Source {
  const sold = (s.empire?.history ?? []).reduce(
    (n, t) =>
      /^You sold your \d+%/.test(t)
        ? n + Number(/for \$([\d,]+)/.exec(t)?.[1].replace(/,/g, "") ?? 0)
        : n,
    0,
  );
  const from: Record<Source, number> = {
    firm:
      sold +
      empireWorth(s) +
      (s.business ? Math.max(0, businessEquity(s.business)) : 0),
    crime: Math.max(s.crime?.earned ?? 0, s.crime?.stash ?? 0),
    con:
      (s.con?.on?.taken ?? 0) +
      (s.con?.past ?? []).reduce((n, p) => n + p.taken, 0),
    land: landEquity(s) + (s.land?.past ?? []).reduce((n, p) => n + p.made, 0),
    family:
      (s.lineage?.inheritance ?? 0) +
      (s.birthright && ["old", "royal", "famous"].includes(s.birthright.kind)
        ? 2000000
        : 0),
    luck: s.log.reduce(
      (n, x) =>
        /six numbers came up|ball stopped on your colour|^You won \$/i.test(
          x.text,
        )
          ? n + Number(/\$([\d,]+)/.exec(x.text)?.[1].replace(/,/g, "") ?? 0)
          : n,
      0,
    ),
    market: holdings(s) + (s.market ? Math.max(0, profit(s.market)) : 0),
    property: rentalValue(s) + equity(s),
    work: 1000000,
  };
  return (Object.keys(from) as Source[]).reduce((a, b) =>
    from[b] > from[a] ? b : a,
  );
}
export function begin(s: Life, worth: number): Rich {
  const r = s.rich;
  if (r && !r.end) return r;
  if (r) {
    // Rich twice. People who knew you the first time keep their opinions.
    delete r.end;
    delete r.fell;
    r.due = [];
    deed(s, "again");
    return r;
  }
  return (s.rich = {
    since: s.age,
    source: sourceOf(s),
    peak: Math.round(fortune(s, worth)),
    own: {},
    posts: {},
    ways: {},
    shine: 10,
    pull: 0,
    dirt: s.crime?.earned || s.con ? 20 : 0,
    grudge: 15,
    shore: 0,
    will: "plain",
    seen: [],
    due: mixed(s)
      ? [
          { key: "lunch", age: s.age },
          { key: "strake1", age: s.age + 2 },
          { key: "tax", age: s.age + 4 },
        ]
      : [],
    deeds: [],
  });
}
export function grownKids(s: Life): Ctx[] {
  return brood(s).filter((c) => isOwn(c) && c.age >= 18);
}
export function touchKids(s: Life, warm: number, only?: string) {
  startKids(s);
  for (const c of brood(s))
    if (isOwn(c) && c.age >= 1 && (!only || c.name === only))
      shiftKid(s, c, { warm, trust: Math.round(warm / 2) });
}
export const warmth = (s: Life, c: Ctx) => bond(s, c);
export function touchPeer(s: Life, by: number) {
  if (!s.dating) return;
  const p = s.people.peer;
  p.trust = clamp(p.trust + by);
  p.closeness = clamp(p.closeness + Math.round(by / 2));
}
export const trusted = (r: Rich) =>
  roles
    .filter((id) => r.posts[id])
    .sort((a, b) => r.posts[b]!.trust - r.posts[a]!.trust)[0];
// Whatever ends it, nothing here is still yours afterwards.
export function finish(s: Life, how: End, text: string, mood = 0) {
  const r = s.rich!;
  r.end = { how, age: s.age };
  r.own = {};
  r.posts = {};
  r.shore = 0;
  delete r.way;
  delete r.town;
  delete r.kids;
  delete r.fell;
  r.due = [];
  later(s, how + "3", 3);
  later(s, how + "20", 20);
  if (did(r, "yolanda")) later(s, "yolanda2", 12);
  note(s, text, mood);
}
export function sellThing(s: Life, id: Thing) {
  const r = s.rich!;
  const got = saleOf(r.own[id]!);
  delete r.own[id];
  s.cash += got;
  if (id === "yacht") undo(r, "tax return");
  if (id === "house") undo(r, "ballrooms");
  return got;
}
// Quarrels, bills and falls are remembered at most this often.
export const quietly = (s: Life, snippet: string, years: number) =>
  !lately(s, snippet, years);
export const idle = (s: Life, id: "yacht" | "house") =>
  !!s.empire?.assets.includes(id) && !s.rich?.own[id];
export function wake(s: Life, id: "yacht" | "house") {
  s.empire!.assets = s.empire!.assets.filter((a) => a !== id);
  s.rich!.own[id] = { since: s.age, value: luxuries[id].price, wear: 10 };
  deed(s, id === "yacht" ? "tax return" : "ballrooms");
}
