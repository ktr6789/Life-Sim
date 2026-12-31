import type { Life } from "../life";
import { away } from "../crime/state";
import { serving } from "../politics/state";
import { placeName } from "../lateLife/state";
import { beliefHome } from "../belief/state";
import { changeHome } from "../neighbours";
import {
  clamp,
  familyParents,
  farmhouse,
  city,
  money,
} from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { roll, yearRoll } from "../storyMix";

const beds = ["street", "car", "hostel", "sofa"] as const;
const rides = ["hitch", "van", "boat"] as const;
const rules = ["member", "keeper", "open", "closed"] as const;
export type Street = {
  path: "street";
  bed: (typeof beds)[number];
  papers: number;
  mate: "alone" | "here" | "gone";
};
export type Road = {
  path: "road";
  ride: (typeof rides)[number];
  seasons: number;
};
export type Hill = {
  path: "hill";
  role: (typeof rules)[number];
  years: number;
  friend: boolean;
  phone: boolean;
  proof: number;
};
export type Land = { path: "land"; build: number; crops: number };
export type Dropout = { since: number } & (Street | Road | Hill | Land);
export const labels = {
  street: "No fixed address",
  road: "On the road",
  hill: "The Long Table",
  land: "Off the grid",
};
// The existing housing rules treat unrecognised names as sharing a flat
// with the school friend. Store the temporary category and display the actual bed.
export function home(s: Life) {
  const d = s.dropout;
  if (!d)
    return (
      beliefHome(s) ??
      placeName(s) ??
      (s.home === farmhouse && s.land?.on
        ? "The farmhouse at " + s.land.on.name
        : s.home)
    );
  switch (d.path) {
    case "street":
      return {
        street: "Sleeping rough",
        car: "Back seat",
        hostel: "Hostel",
        sofa: s.people.friend.name + "’s sofa",
      }[d.bed];
    case "road":
      return { hitch: "On the road", van: "Camper van", boat: "Crew bunk" }[
        d.ride
      ];
    case "hill":
      return "Long Table farm";
    case "land":
      return ["Bush block", "Tin shed", "Cabin"][d.build];
  }
}
export function validDropout(s: Life) {
  const d = s.dropout;
  if (d === undefined) return true;
  if (
    !d ||
    typeof d !== "object" ||
    away(s) ||
    s.mortgage !== undefined ||
    s.business !== undefined ||
    !Number.isInteger(d.since) ||
    d.since < 24 ||
    d.since > s.age
  )
    return false;
  const turns = s.age - d.since + 1;
  const fields = (...keys: string[]) =>
    Object.keys(d).every((k) => ["path", "since", ...keys].includes(k));
  const count = (n: number, max: number) =>
    Number.isInteger(n) && n >= 0 && n <= max;
  switch (d.path) {
    case "street":
      if (
        !fields("bed", "papers", "mate") ||
        !beds.includes(d.bed) ||
        !count(d.papers, Math.min(2, turns)) ||
        !["alone", "here", "gone"].includes(d.mate) ||
        (d.bed === "car" && !s.vehicle)
      )
        return false;
      break;
    case "road":
      if (
        !fields("ride", "seasons") ||
        !rides.includes(d.ride) ||
        !count(d.seasons, s.age - d.since + 1) ||
        (d.ride === "van" && s.vehicle?.model !== "Van")
      )
        return false;
      break;
    case "hill":
      if (
        !fields("role", "years", "phone", "friend", "proof") ||
        !rules.includes(d.role) ||
        typeof d.friend !== "boolean" ||
        typeof d.phone !== "boolean" ||
        !count(d.years, 5) ||
        !count(d.proof, 2) ||
        d.years + d.proof > turns ||
        (d.role === "member") !== d.years < 2 ||
        (d.role === "member" && d.proof > 0) ||
        (["open", "closed"].includes(d.role) && (d.years < 4 || d.phone)) ||
        ((d.phone || d.proof) && !demanding(s))
      )
        return false;
      break;
    case "land":
      if (
        !fields("build", "crops") ||
        !count(d.build, 2) ||
        !count(d.crops, turns - d.build) ||
        (d.crops > 0 && d.build !== 2)
      )
        return false;
      break;
    default:
      return false;
  }
  return s.home === "Temporary room";
}

export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function mark(s: Life, key: string) {
  if (!s.memories.includes("drift:" + key)) s.memories.push("drift:" + key);
}
export const remembers = (s: Life, key: string) =>
  s.memories.includes("drift:" + key);
export const occurs = (s: Life, key: string, life: number, annual: number) =>
  roll(s.seed, "drift:" + key) < life && yearRoll(s, "drift:" + key) < annual;
export const parent = (s: Life) =>
  city(s) === "Sydney"
    ? familyParents(s).find(
        (id) => s.people[id].lostAt > s.age && s.people[id].trust >= 40,
      )
    : undefined;
export const mate = (s: Life) => ["Del", "Ash", "Lou"][s.seed % 3];
export const demanding = (s: Life) => roll(s.seed, "Long Table") < 0.48;
export function landValue(s: Life) {
  const d = s.dropout;
  return d?.path === "land" ? 14000 + 2500 * d.build : 0;
}
export function balance(s: Life, amount: number) {
  if (!Number.isSafeInteger(s.cash + amount)) return false;
  s.cash += amount;
  return true;
}
export function leave(s: Life, destination = "Temporary room") {
  const d = s.dropout!;
  const sale = landValue(s);
  if (sale && balance(s, sale))
    note(
      s,
      "The block sold for " +
        money(sale) +
        ". The buyer asked if the rain tank had a name.",
    );
  if (d.path === "hill" && d.friend)
    note(
      s,
      s.people.friend.name + " stayed behind. “I’ve got a say in this too.”",
      -4,
    );
  delete s.dropout;
  if (s.age < retirementAge && !s.pay) s.job = "Unemployed";
  if (!away(s)) {
    s.home = destination;
    changeHome(s);
    mark(s, d.path + ":back");
  }
}
export function reconcile(s: Life) {
  const d = s.dropout;
  if (!d) return;
  if (away(s) || serving(s) || s.incident?.stage === "contact") {
    leave(s);
    return;
  }
  // Another story, such as a new partner or a breakup, found them a home.
  if (s.home !== "Temporary room") {
    leave(s, s.home);
    return;
  }
  if (s.age < retirementAge) s.job = labels[d.path];
  if (d.path === "road" && d.ride === "van" && !s.vehicle) d.ride = "hitch";
  if (d.path === "street" && d.bed === "car" && !s.vehicle) d.bed = "street";
}
export function dropoutStories(s: Life) {
  const lines: string[] = [];
  const has = (key: string) => remembers(s, key);
  if (has("street"))
    lines.push(
      s.dropout?.path === "street" && s.age === s.end
        ? "You ended your life without a permanent address."
        : has("lease")
          ? "You got a lease with a stack of stamped forms."
          : "For a time you had nowhere permanent to live.",
    );
  if (has("lost"))
    lines.push("You kept looking for " + mate(s) + " in the library queue.");
  if (has("road"))
    lines.push(
      has("boat")
        ? "You worked your way up the coast by boat."
        : "You lived on the road. You knew which towns paid on Friday.",
    );
  if (has("hill"))
    lines.push(
      has("expose")
        ? "You brought down the Long Table with its own account books."
        : has("open")
          ? "You took charge of the Long Table and gave everyone a key."
          : has("closed")
            ? "You ran the Long Table. People had to ask you for their own money."
            : "You lived at the Long Table, where everyone set a place for tomorrow.",
    );
  if (has("vows"))
    lines.push("You exchanged vows under the pear trees on the hill.");
  if (has("land"))
    lines.push(
      has("legend")
        ? "Hikers passed down stories about your cabin and the kettle on the gate."
        : "You tried to make a living on a patch of bush.",
    );
  return lines;
}
