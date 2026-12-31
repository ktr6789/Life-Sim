import type { Life } from "../life";
import { current } from "../abroad/state";
import { communal } from "../belief/state";
import { away } from "../crime/state";
import {
  city,
  currentHousing,
  clamp,
  farmhouse,
} from "../relationships/shared";
import { roll } from "../storyMix";
import { vary } from "../wording";
import { scenes } from "./scenes";

export const squat = "Printworks squat";
export const ways = {
  clean: ["Spotless", 35, 2, 2, -5, 2],
  party: ["Party house", 85, 5, -4, 9, 7],
  open: ["Open door", 50, 3, 4, -1, 5],
  quiet: ["Hermit", -15, -1, -3, 0, -3],
  hoard: ["Hoarder", 25, 2, -2, 6, 3],
  build: ["Endless renovator", 120, 3, -1, 2, 6],
  watch: ["Street busybody", 10, 1, 3, 1, 3],
  bad: ["Terrible tenant", -30, 2, -5, 16, 0],
} as const; // name, monthly spend, mood, standing, complaints, energy
export type Way = keyof typeof ways;
export const aims = [
  "strike",
  "fence",
  "works",
  "squat",
  "chair",
  "slum",
  "museum",
  "evict",
] as const;
export type Aim = (typeof aims)[number];
export const people = [
  ["Clovis", "irons the newspaper", "has a second flat on the same landing"],
  [
    "Dymphna",
    "freezes single grapes",
    "has been sending half her pay to a brother in prison",
  ],
  [
    "Orson",
    "times your showers",
    "is sleeping through a night shift on full pay",
  ],
  [
    "Gervase",
    "practises encores on a mute trumpet",
    "used to own this building",
  ],
  [
    "Elspeth",
    "collects damp receipts",
    "has been using a different surname at work",
  ],
  [
    "Norbert",
    "cooks one enormous egg on Sundays",
    "won a car and told the family it was stolen",
  ],
] as const;
const deeds = [
  ...aims,
  "lost",
  "paid",
  "left",
  "out",
  "collapse",
  "fine",
  "secret",
  "return",
] as const;
type Deed = (typeof deeds)[number];
export type Roof = {
  since: number;
  active: boolean;
  address: string;
  way?: Way;
  years: Partial<Record<Way, number>>;
  good: number;
  heat: number;
  turn: number;
  mate?: { id: number; bond: number; debt: number; known: boolean };
  aim?: Aim;
  step: number;
  won: Aim[];
  history: { key: Deed; age: number; who?: number }[];
  seen: { key: string; age: number; answer: number }[];
};
export const available = (s: Life) =>
  s.age >= 18 &&
  s.age < s.end &&
  // A farm has nobody upstairs, no agent and no residents’ meeting.
  s.home !== farmhouse &&
  !s.dropout &&
  !s.late?.place &&
  !current(s) &&
  !communal(s) &&
  !away(s);
export const tenant = (s: Life) =>
  ["studio", "share", "together"].includes(currentHousing(s));
export const room = (s: Life) =>
  ["studio", "owned"].includes(currentHousing(s)) || s.home === squat;
const address = (s: Life) => city(s) + "/" + s.home;
export function begin(s: Life): Roof {
  return (s.roof ??= {
    since: s.age,
    active: false,
    address: address(s),
    years: {},
    good: 45,
    heat: 0,
    turn: 0,
    step: 0,
    won: [],
    history: [],
    seen: [],
  });
}
export function locals(s: Life) {
  const n = Math.floor(roll(s.seed, "roof:" + s.roof!.address) * 3);
  return {
    agent: ["Merle", "Ivor", "Oswald"][n],
    style: [
      "hates a paper trail",
      "used to work for a tenants’ union",
      "has never lost a hearing",
    ][n],
    leverage: [6, 10, -10][n],
    next: ["Eustace", "Viola", "Roscoe"][n],
    other: ["Viola", "Roscoe", "Eustace"][n],
  };
}
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function record(s: Life, key: Deed, who?: number) {
  s.roof!.history.push({
    key,
    age: s.age,
    ...(who === undefined ? {} : { who }),
  });
}
export function leave(s: Life) {
  const r = s.roof!,
    m = r.mate!;
  record(s, "left", m.id);
  note(
    s,
    vary(
      s,
      [
        " left the key in a mug.",
        " has gone, and has left you the fern.",
        " moved out in one trip. There’s a pale square on the wall where you’d both stopped seeing the poster.",
      ].map((line) => people[m.id][0] + line),
      0,
    ) + (m.debt ? " You never saw the $" + m.debt + " again." : ""),
  );
  delete r.mate;
}
export function reset(s: Life) {
  const r = s.roof!;
  if (r.mate) leave(s);
  delete r.aim;
  r.step = 0;
  r.won = [];
  r.heat = 0;
  r.good = 45;
  delete r.way;
  r.address = address(s);
}
export function reconcileRoof(s: Life) {
  const r = s.roof;
  if (!r) return;
  if (r.address !== address(s) || (!available(s) && s.age < s.end)) reset(s);
  if (!s.rentals?.units.length) {
    if (r.aim === "slum") {
      delete r.aim;
      r.step = 0;
    }
    if (r.won.includes("slum")) r.won = r.won.filter((a) => a !== "slum");
  }
  if (s.mortgage === 0 && r.active && !r.history.some((d) => d.key === "paid"))
    record(s, "paid");
}
export function roofCost(s: Life, housing: string) {
  const r = s.roof;
  if (
    !r ||
    !available(s) ||
    r.address !== address(s) ||
    housing !== currentHousing(s)
  )
    return 0;
  return (
    (r.way ? ways[r.way][1] : 0) -
    (r.mate ? 150 : 0) -
    (r.won.includes("strike") ? 50 : 0) -
    (r.won.includes("museum") ? 80 : 0)
  );
}

export function validRoof(s: Life) {
  const r = s.roof;
  if (r === undefined) return s.home !== squat;
  const int = (x: number, max = 100) =>
    Number.isInteger(x) && x >= 0 && x <= max;
  const age = (x: number) => int(x, s.age) && x >= r.since;
  const person = (x: number) => int(x, people.length - 1);
  const obj = (x: unknown) => !!x && typeof x === "object" && !Array.isArray(x);
  return (
    obj(r) &&
    Object.keys(r).every((k) =>
      [
        "since",
        "active",
        "address",
        "way",
        "years",
        "good",
        "heat",
        "turn",
        "mate",
        "aim",
        "step",
        "won",
        "history",
        "seen",
      ].includes(k),
    ) &&
    int(r.since, s.age) &&
    r.since >= 18 &&
    typeof r.active === "boolean" &&
    r.address === address(s) &&
    int(r.good) &&
    int(r.heat) &&
    int(r.turn, people.length) &&
    obj(r.years) &&
    Object.entries(r.years).every(
      ([k, v]) => Object.hasOwn(ways, k) && int(v, s.age - r.since),
    ) &&
    Object.values(r.years).reduce((sum, n) => sum + n, 0) <= s.age - r.since &&
    (r.way === undefined ||
      (typeof r.way === "string" &&
        Object.hasOwn(ways, r.way) &&
        (r.way !== "bad" || tenant(s)))) &&
    (r.mate === undefined ||
      (obj(r.mate) &&
        Object.keys(r.mate).length === 4 &&
        r.turn > 0 &&
        room(s) &&
        person(r.mate.id) &&
        int(r.mate.bond) &&
        int(r.mate.debt, 1800) &&
        r.mate.debt % 300 === 0 &&
        typeof r.mate.known === "boolean")) &&
    int(r.step, 2) &&
    (r.aim === undefined ? r.step === 0 : aims.includes(r.aim) && r.step > 0) &&
    Array.isArray(r.won) &&
    new Set(r.won).size === r.won.length &&
    r.won.every(
      (a) =>
        aims.includes(a) &&
        a !== r.aim &&
        a !== "evict" &&
        a !== "squat" &&
        (a !== "strike" || tenant(s)) &&
        (a !== "slum" || !!s.rentals?.units.length) &&
        (a !== "works" || s.mortgage !== undefined) &&
        (a !== "museum" || s.mortgage !== undefined || s.home === squat),
    ) &&
    Array.isArray(r.history) &&
    r.history.every(
      (d) =>
        obj(d) &&
        age(d.age) &&
        deeds.includes(d.key) &&
        (d.key === "left" || d.key === "secret"
          ? d.who !== undefined && person(d.who)
          : d.who === undefined) &&
        Object.keys(d).length === (d.who === undefined ? 2 : 3),
    ) &&
    Array.isArray(r.seen) &&
    r.seen.every(
      (d) =>
        obj(d) &&
        age(d.age) &&
        Object.keys(d).length === 3 &&
        typeof d.key === "string" &&
        Object.hasOwn(scenes, d.key) &&
        int(d.answer, 1),
    ) &&
    new Set(r.seen.map((d) => d.key)).size === r.seen.length
  );
}
