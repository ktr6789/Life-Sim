import type { Life } from "../life";
import { communal } from "../belief/state";
import { away, inside } from "../crime/state";
import { clamp, money } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";
import { ids, type ItemId } from "./items";

export const ways = ["room", "floor", "legacy", "tip", "craze"] as const;
export type Way = (typeof ways)[number];
export const ends = {
  quit: "closed the account and stopped looking at prices",
  legend: "were right once, in public, and had the sense to stop",
  loved: "ran the dullest fund in the country, and were loved for it",
  taught: "gave it up to teach other people to read the second page",
  sold: "sold your fund to the person who’d always bet against you",
  blown: "lost the lot and walked away from it",
  banned: "were banned from the markets for life",
  prison: "went to prison for what you did with other people’s money",
};
export type End = keyof typeof ends;
export const sizes = { little: 10, third: 33, all: 100 } as const;
export type Size = keyof typeof sizes;
export type Bet = {
  id: ItemId | "homes";
  age: number;
  side: 1 | -1;
  // The part of the pot at risk, and the dollars that came to.
  share: number;
  stake: number;
  // 3 with borrowed money.
  lev: 1 | 3;
};
export type Call = Pick<Bet, "id" | "age" | "side"> & {
  won: boolean;
  gain: number;
};
export type Market = {
  from: number;
  way: Way;
  // Your own trading account, including whatever is at stake.
  pot: number;
  put: number;
  took: number;
  // What a lender still wants after a bet cost more than you had.
  short: number;
  // 0 your own money, 1 other people’s, 2 your own fund.
  rank: number;
  clients: number;
  trust: number;
  name: number;
  fees: number;
  desk: boolean;
  dull: boolean;
  // Money that’s on the clients’ statements and nowhere else.
  hole: number;
  looked: string[];
  asked: boolean;
  bets: Bet[];
  calls: Call[];
  deeds: { key: string; age: number }[];
  charged: boolean;
  end: End | null;
  to: number;
};
export const most = 250000;
export const mostClients = [0, 800000, 20000000];
const keepCalls = 120;
const keepDeeds = 120;

export function validMarket(s: Life) {
  const m = s.market;
  if (m === undefined) return true;
  const shape = (v: unknown, list: string) =>
    !!v &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    Object.keys(v).sort().join(" ") === list.split(" ").sort().join(" ");
  const int = (n: unknown, min: number, max: number) =>
    Number.isSafeInteger(n) && (n as number) >= min && (n as number) <= max;
  const thing = (id: unknown) =>
    id === "homes" || (ids as unknown[]).includes(id);
  const lots = 1e13;
  // Only the shape and the ranges. Jobs, homes, partners and clients all change afterwards.
  return (
    shape(
      m,
      "from way pot put took short rank clients trust name fees desk dull hole looked asked bets calls deeds charged end to",
    ) &&
    int(m.from, 18, s.age) &&
    ways.includes(m.way) &&
    [m.pot, m.put, m.took, m.short, m.fees].every((n) => int(n, 0, lots)) &&
    int(m.rank, 0, 2) &&
    int(m.clients, 0, lots) &&
    int(m.hole, 0, lots) &&
    int(m.trust, 0, 100) &&
    int(m.name, 0, 100) &&
    [m.desk, m.dull, m.asked, m.charged].every((b) => typeof b === "boolean") &&
    Array.isArray(m.looked) &&
    m.looked.length <= 10 &&
    m.looked.every(thing) &&
    Array.isArray(m.bets) &&
    m.bets.length <= 10 &&
    m.bets.every(
      (b) =>
        shape(b, "id age side share stake lev") &&
        thing(b.id) &&
        int(b.age, m.from, s.age) &&
        (b.side === 1 || b.side === -1) &&
        int(b.share, 1, 100) &&
        int(b.stake, 0, most) &&
        (b.lev === 1 || b.lev === 3),
    ) &&
    m.bets.reduce((n, b) => n + b.stake, 0) <= m.pot &&
    Array.isArray(m.calls) &&
    m.calls.length <= keepCalls &&
    m.calls.every(
      (c) =>
        shape(c, "id age side won gain") &&
        thing(c.id) &&
        int(c.age, m.from, s.age) &&
        (c.side === 1 || c.side === -1) &&
        typeof c.won === "boolean" &&
        int(c.gain, -lots, lots),
    ) &&
    Array.isArray(m.deeds) &&
    m.deeds.length <= keepDeeds &&
    m.deeds.every(
      (d) =>
        shape(d, "key age") &&
        typeof d.key === "string" &&
        d.key.length > 0 &&
        d.key.length <= 40 &&
        int(d.age, m.from, s.age),
    ) &&
    (m.end === null
      ? m.to === 0
      : Object.hasOwn(ends, m.end) &&
        int(m.to, m.from, s.age) &&
        !m.bets.length &&
        !m.pot &&
        !m.clients)
  );
}

export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
// Where nobody can place a bet, or be rung up about one. Living abroad is no obstacle.
export const cutOff = (s: Life) => away(s) || communal(s) || !!s.dropout;
export const canMarket = (s: Life) =>
  s.age >= 18 && s.age < s.end && !cutOff(s) && !s.market?.end;
export const chance = (s: Life, tag: string) => yearRoll(s, "market:" + tag);
const pick = (s: Life, tag: string, list: [string, string]) =>
  list[Math.floor(roll(s.seed, "market:who:" + tag) * 2)];
// The same people all the way through one life.
export const cast = (s: Life) => ({
  mentor: pick(s, "mentor", ["Hettie Broadbent", "Cyril Appleyard"]),
  rival: pick(s, "rival", ["Dudley Strake", "Cordelia Rackham"]),
  client: pick(s, "client", ["Ernestine Pocock", "Wilfred Tunnicliffe"]),
  mate: pick(s, "mate", ["Lydia Winslet", "Mortimer Cobbold"]),
  ruined: pick(s, "ruined", ["Agatha Hopkirk", "Bertram Ferris"]),
});
export const first = (name: string) => name.split(" ")[0];
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function deed(s: Life, key: string) {
  const m = s.market!;
  m.deeds.push({ key, age: s.age });
  if (m.deeds.length > keepDeeds) m.deeds.shift();
}
export const did = (s: Life, key: string) =>
  s.market?.deeds.filter((d) => d.key === key).at(-1);
export const since = (s: Life, key: string) => {
  const d = did(s, key);
  return d ? s.age - d.age : -1;
};
export const mentorAge = (s: Life) =>
  s.market!.from + 16 + Math.floor(roll(s.seed, "market:mentor") * 10);
export const mentorHere = (s: Life) => s.age < mentorAge(s);
export const atStake = (m: Market) => m.bets.reduce((n, b) => n + b.stake, 0);
export const marketWorth = (s: Life) =>
  s.market ? s.market.pot - s.market.short : 0;
// Everything it has made or lost you, fees included.
export const profit = (m: Market) => m.took + m.pot - m.put - m.short;
export const rate = (m: Market, by: number) => {
  m.name = clamp(Math.round(m.name + by));
};
export const believe = (m: Market, by: number) => {
  m.trust = clamp(Math.round(m.trust + by));
};
export function remember(m: Market, call: Call) {
  m.calls.push(call);
  if (m.calls.length > keepCalls) m.calls.shift();
}
// Open bets are called off at what you paid.
export function withdraw(s: Life, amount: number) {
  const m = s.market!;
  m.pot -= amount;
  m.took += amount;
  s.cash += amount;
}
export function sendClientsHome(m: Market) {
  m.rank = 0;
  m.clients = 0;
  m.hole = 0;
  m.dull = false;
}
export function finish(s: Life, end: End, text?: string) {
  const m = s.market!;
  m.bets = [];
  // Nobody stops owing money because they’ve stopped.
  const paid = Math.min(m.pot, m.short);
  m.pot -= paid;
  s.cash -= m.short - paid;
  m.put += m.short - paid;
  m.short = 0;
  withdraw(s, m.pot);
  sendClientsHome(m);
  m.desk = false;
  m.looked = [];
  m.end = end;
  m.to = s.age;
  const bad = end === "blown" || end === "banned" || end === "prison";
  note(s, (text ? text + " " : "") + "You " + ends[end] + ".", bad ? -8 : 5);
}
// A bankruptcy takes savings and shares, and this is both.
export function wipeMarket(s: Life) {
  const m = s.market;
  if (!m) return;
  m.bets = [];
  m.pot = 0;
  m.short = 0;
}
// Runs after every action, because prison can start anywhere.
export function reconcileMarket(s: Life) {
  const m = s.market!;
  if (!m.charged || s.crime?.case || s.crime?.run) return;
  m.charged = false;
  const last = s.crime?.record.at(-1);
  if (inside(s) && (last?.kind === "fraud" || last?.kind === "insider")) {
    m.end = "prison";
    m.to = s.age;
    note(
      s,
      "A man on your landing asked for a tip. You told him to read the second page.",
    );
  }
}
// The account is settled once, into cash, before the will is read.
export function marketEstate(s: Life) {
  const m = s.market;
  if (!m || m.end) return;
  m.bets = [];
  const { client } = cast(s);
  const total = m.pot - m.short;
  m.took += m.pot;
  m.put += m.short;
  s.cash += total;
  m.pot = m.short = 0;
  if (total)
    note(
      s,
      total > 0
        ? `Your trading account was sold for ${money(total)} and paid into your estate.`
        : `Your estate paid ${money(-total)} to the people who’d lent you money for bets.`,
    );
  if (m.hole) {
    const back = Math.min(m.hole, Math.max(0, s.cash));
    s.cash -= back;
    note(
      s,
      `Somebody added up your clients’ statements after you’d gone. ${money(m.hole)} had never existed. Your estate paid back ${money(back)}. ${client} asked for a photograph of you to be turned round.`,
    );
    deed(s, "exposed");
  } else if (m.rank)
    note(
      s,
      `Your clients got their money back, with a letter you’d written in advance. ${client} kept the envelope.`,
    );
  sendClientsHome(m);
}
