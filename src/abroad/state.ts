import type { Life } from "../life";
import { clamp, familyParents } from "../relationships/shared";
import { yearRoll } from "../storyMix";

export const places = {
  port: {
    name: "Port Vela",
    fare: 1200,
    bonus: 10,
    pay: 2400,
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
  friend: "stranger" | "close" | "gone" | "writing";
  seen: Scene[];
  last: number;
  hall?: number;
  ending?: "returned" | "removed" | "flight";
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
            "friend",
            "seen",
            "last",
            "hall",
            "ending",
            "to",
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
        : !["returned", "removed", "flight"].includes(a.ending!))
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
    .filter((k) => s.people[k].lostAt > s.age)
    .sort((x, y) => s.people[x].lostAt - s.people[y].lostAt)[0];
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export const wins = (s: Life, key: string, odds: number) =>
  yearRoll(s, "emigrate:" + key) * 100 < odds;
export const prefix = "away:abroad:";
export function history(s: Life, obit = false) {
  return (s.abroad ?? []).map((a) => {
    const years = (a.to ?? s.age) - a.from;
    const name = places[a.place].name;
    const who = obit ? "They" : "You";
    const result =
      a.ending === "removed"
        ? "were deported"
        : a.ending === "flight"
          ? "left in a hurry"
          : a.ending
            ? "came back"
            : s.age >= s.end
              ? "never came back"
              : "still live there";
    return (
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
      (a.friend === "writing" ? "The letters from Kit kept coming." : "")
    );
  });
}
