import type { Life } from "../life";
import { clamp, familyParents } from "../relationships/shared";
import { yearRoll } from "../storyMix";

export const places = {
  port: {
    name: "Port Vela",
    fare: 1200,
    bonus: 10,
    pay: 2400,
    rent: 650,
    food: 450,
    local: "Sela",
    jobs: ["Fish packer", "Auction clerk", "Harbour master"],
    shop: "soup boat",
    first:
      "The ferry ties up under your bedroom window. At six every morning a man shouts the price of eels.",
    festival:
      "The fishing fleet goes out dressed in electric lights. From the hill it looks as if the town has slipped its moorings.",
  },
  frost: {
    name: "Rime",
    fare: 3400,
    bonus: -10,
    pay: 5400,
    rent: 1800,
    food: 1100,
    local: "Bo",
    jobs: ["Laundry porter", "Heating fitter", "District engineer"],
    shop: "night sauna",
    first:
      "The estate agent lends you a drill. Everyone here puts up their own curtain rails, even in hotels.",
    festival:
      "On the first day of sun the whole street carries its kitchen tables out onto the ice.",
  },
  hill: {
    name: "Bellune",
    fare: 2200,
    bonus: 0,
    pay: 3600,
    rent: 1000,
    food: 750,
    local: "Ivo",
    jobs: ["Hotel porter", "Lift mechanic", "Funicular director"],
    shop: "hilltop café",
    first:
      "You lug a suitcase up a hundred and nine steps. The lift is round the back.",
    festival:
      "They race empty prams down the hill. The mayor waits at the bottom with a mattress.",
  },
};
export type Place = keyof typeof places;
export const reasons = [
  "adventure",
  "work",
  "study",
  "love",
  "escape",
  "debts",
  "retire",
] as const;
export type Reason = (typeof reasons)[number];
const statuses = [
  "visitor",
  "permit",
  "overstayed",
  "resident",
  "citizen",
] as const;
export const scenes = [
  "first",
  "trouble",
  "union",
  "night",
  "storm",
  "vote",
  "lost",
  "legacy",
  "payday",
  "doctor",
  "address",
  "papersLost",
  "raid",
  "burial",
  "firstGuest",
  "doorstep",
  "handover",
  "realName",
  "ledger",
  "heir",
  "stamp",
  "rent",
  "accent",
  "festival",
  "call",
  "ward",
  "school",
  "partner",
  "departure",
  "letter",
  "snow",
  "name",
  "table",
  "old",
  "keys",
  "queue",
  "toast",
  "radio",
  "pension",
  "neighbour",
] as const;
export type Scene = (typeof scenes)[number];
export const bonds = ["there", "far", "came", "ended"] as const;
export type Stay = {
  place: Place;
  reason: Reason;
  from: number;
  status: (typeof statuses)[number];
  until: number;
  language: number;
  roots: number;
  sent: number;
  visits: number;
  rank: number;
  family: "alone" | "together" | "apart";
  contact: number;
  alias: number;
  shop: number;
  welcome: number;
  reunion: number;
  elder?: "mum" | "dad";
  hired?: number;
  hidden?: number;
  founder?: number;
  host?: number;
  aliasSince?: number;
  closed?: number;
  closure?: "bank" | "sale" | "shut";
  funeral?: number;
  neighbour?: number;
  friend: "stranger" | "close" | "gone" | "writing";
  seen: Scene[];
  last: number;
  hall?: number;
  ending?: "returned" | "removed" | "flight" | "funeral";
  // Somebody you were with there, and what happened when you left.
  love?: { name: string; how: (typeof bonds)[number]; age: number };
  to?: number;
};
export function validAbroad(s: Life) {
  if (s.abroad === undefined) return true;
  if (
    !Array.isArray(s.abroad) ||
    !s.abroad.length ||
    s.abroad.length > s.age - 17
  )
    return false;
  let earliest = 18;
  const count = (n: number, max: number, min = 0) =>
    Number.isSafeInteger(n) && n >= min && n <= max;
  return s.abroad.every((a) => {
    if (
      !a ||
      typeof a !== "object" ||
      Array.isArray(a) ||
      Object.keys(a).some(
        (k) =>
          ![
            "place",
            "reason",
            "from",
            "status",
            "until",
            "language",
            "roots",
            "sent",
            "visits",
            "rank",
            "family",
            "contact",
            "alias",
            "shop",
            "welcome",
            "reunion",
            "elder",
            "hired",
            "hidden",
            "founder",
            "host",
            "aliasSince",
            "closed",
            "closure",
            "funeral",
            "neighbour",
            "friend",
            "seen",
            "last",
            "hall",
            "ending",
            "to",
            "love",
          ].includes(k),
      )
    )
      return false;
    const end = a.to ?? s.age;
    if (
      !count(a.from, end, earliest) ||
      !count(end, s.age) ||
      (a.to === undefined
        ? a.ending !== undefined
        : !["returned", "removed", "flight", "funeral"].includes(a.ending!))
    )
      return false;
    earliest = a.to === undefined ? s.age + 1 : Math.max(a.from + 1, end);
    return (
      typeof a.place === "string" &&
      Object.hasOwn(places, a.place) &&
      reasons.includes(a.reason) &&
      statuses.includes(a.status) &&
      count(a.until, end + 6, a.from) &&
      count(a.last, end, a.from) &&
      count(a.language, 100) &&
      count(a.roots, 100) &&
      count(a.rank, 3) &&
      ["alone", "together", "apart"].includes(a.family) &&
      count(a.contact, 100) &&
      [a.alias, a.shop, a.welcome, a.reunion].every((n) => count(n, 3)) &&
      (a.elder === undefined || a.elder === "mum" || a.elder === "dad") &&
      (a.reunion === 0) === (a.elder === undefined) &&
      [
        a.hired,
        a.hidden,
        a.founder,
        a.host,
        a.aliasSince,
        a.closed,
        a.funeral,
        a.neighbour,
      ].every((n) => n === undefined || count(n, end, a.from)) &&
      (a.shop === 3) === (a.founder !== undefined) &&
      (a.welcome === 3) === (a.host !== undefined) &&
      (a.alias === 3) === (a.aliasSince !== undefined) &&
      (a.closed === undefined ||
        (a.founder !== undefined && a.closed >= a.founder)) &&
      (a.closed === undefined
        ? a.closure === undefined
        : ["bank", "sale", "shut"].includes(a.closure!)) &&
      count(a.sent, 600 * (end - a.from)) &&
      a.sent % 600 === 0 &&
      count(
        a.visits,
        end - a.from + Number(Array.isArray(a.seen) && a.seen.includes("ward")),
      ) &&
      ["stranger", "close", "gone", "writing"].includes(a.friend) &&
      Array.isArray(a.seen) &&
      new Set(a.seen).size === a.seen.length &&
      a.seen.every((k) => scenes.includes(k)) &&
      (a.love === undefined ||
        (!!a.love &&
          typeof a.love === "object" &&
          Object.keys(a.love).length === 3 &&
          typeof a.love.name === "string" &&
          a.love.name.length > 0 &&
          a.love.name.length <= 80 &&
          bonds.includes(a.love.how) &&
          // Only somebody you live near is “there”, and only while you are.
          (a.love.how === "there" || a.to !== undefined) &&
          count(a.love.age, s.age, a.from))) &&
      (a.hall === undefined ||
        (count(a.hall, a.last, a.from) && a.seen.includes("festival")))
    );
  });
}
export function current(s: Life) {
  const a = s.abroad?.at(-1);
  return a?.ending ? undefined : a;
}
export function location(s: Life) {
  const a = current(s);
  return a && places[a.place].name;
}
export const parent = (s: Life) =>
  familyParents(s)
    .filter(
      (k) =>
        s.people[k].lostAt > s.age &&
        !(current(s)?.reunion === 3 && current(s)?.elder === k),
    )
    .sort((x, y) => s.people[x].lostAt - s.people[y].lostAt)[0];
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export const wins = (s: Life, key: string, odds: number) =>
  yearRoll(s, "emigrate:" + key) * 100 < odds;
export const prefix = "abroad:";
export function history(s: Life, obit = false) {
  return (s.abroad ?? []).map((a) => {
    const years = (a.to ?? s.age) - a.from;
    const name = places[a.place].name;
    const who = obit ? "They" : "You";
    const result =
      a.ending === "removed"
        ? "were deported"
        : a.ending === "funeral"
          ? "came home for a funeral and lost the right to go back"
          : a.ending === "flight"
            ? "left in a hurry"
            : a.ending
              ? "came back"
              : s.age >= s.end
                ? "never came back"
                : "still live there";
    const line =
      who +
      " moved to " +
      name +
      " " +
      {
        work: "for work",
        study: "to study",
        love: "for love",
        escape: "to start again",
        adventure: "on a whim",
        debts: "with creditors ringing",
        retire: "to retire",
      }[a.reason] +
      " at " +
      a.from +
      " and " +
      result +
      ". " +
      (years
        ? years + " year" + (years === 1 ? "" : "s") + " in " + name + ". "
        : "") +
      (a.status === "citizen" ? who + " held two passports. " : "") +
      (a.sent ? "$" + a.sent + " went home in envelopes. " : "") +
      (a.friend === "writing" ? "The letters from Kit kept coming. " : "") +
      (a.founder !== undefined
        ? a.closed
          ? (a.closure === "sale"
              ? "The apprentice bought the "
              : a.closure === "shut"
                ? "The doors shut at the "
                : "The bank took the ") +
            places[a.place].shop +
            ". "
          : who + " ran a " + places[a.place].shop + ". "
        : "") +
      (a.host
        ? "The arrivals hall got a bench bearing " +
          (obit ? "their" : "your") +
          " name. "
        : "") +
      (a.aliasSince
        ? (s.age === s.end ? "Half the mourners" : "Half the street") +
          " knew " +
          (obit ? "them" : "you") +
          " as Pat. "
        : "") +
      (a.reunion === 3
        ? who + " brought " + s.people[a.elder!].name + " over. "
        : "") +
      (a.status === "overstayed" && !a.ending
        ? "The landlord never put " +
          (obit ? "their" : "your") +
          " name on the bell."
        : "");
    return line.trimEnd();
  });
}
