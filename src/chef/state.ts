import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { current } from "../abroad/state";
import { atSea } from "../sea/state";
import { offWorld } from "../orbit/state";
import { serving } from "../politics/state";
import { inside } from "../crime/state";
import { loseJob } from "../justice";
import { retirementAge } from "../retirementWork";
import { localPay } from "../relocation";
import { clamp, money } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { scenes, echoes } from "./scenes";

export const styles = [
  "Coal and smoke",
  "Pickles and brine",
  "Sunday cooking",
  "Pastry",
];
export const dishes = [
  ["Black lemon chicken", "Ash potatoes", "Charred peaches"],
  ["Pink eggs", "Sour cherry duck", "Green plum ice"],
  ["Sunday pie", "Bread soup", "Tea tin pudding"],
  ["Salt honey tart", "Onion puffs", "Midnight buns"],
];
export const signature = (m: Chef) =>
  m.dish === undefined ? "" : dishes[m.style!][m.dish];
export const jobs = ["Pot washer", "Station cook", "Sous-chef", "Head chef"];
export const wages = [2300, 3300, 4600, 6100];
export const rooms = [
  "Lunch van",
  "Flat dining room",
  "Illegal supper club",
  "Grand dining room",
];
export const rents = [3000, 1200, 7000, 32000];
export const ends = {
  left: "hung up the apron and ate dinner sitting down",
  fire: "lost the kitchen to a fire that melted the till",
  broke: "went bankrupt and sold the plates by weight",
  walk: "lost the whole crew in one lunch hour",
  taste: "lost all sense of taste and gave up the stove",
  star: "left a star on the door for the next cook",
  lost: "saw the star come off the door",
  pupil: "handed the keys to a better cook who started on dishes",
  fake: "got caught inventing a cookery diploma",
  raid: "lost the supper club when the council sealed the doors",
  debt: "signed the room over to the silent partner",
  regulars: "sold the place to the people at table six",
};
export type End = keyof typeof ends;
export type Chef = {
  from: number;
  moved: number;
  shift?: number;
  active: boolean;
  rank: number;
  skill: number;
  crew: number;
  heat: number;
  pupil: number;
  regulars: number;
  style?: number;
  dish?: number;
  room?: number;
  rent: number;
  star: boolean;
  lie: boolean;
  insured: boolean;
  dirty: boolean;
  seen: { key: string; age: number; answer: number }[];
  exits: End[];
};
export const here = (s: Life) =>
  s.age >= 18 &&
  s.age < s.end &&
  !atSea(s) &&
  !offWorld(s) &&
  !current(s) &&
  !serving(s) &&
  !elsewhere(s);
export const canChef = (s: Life) =>
  s.age >= 18 &&
  s.age < retirementAge &&
  s.age < s.end &&
  (inside(s)
    ? !s.used.includes("in:routine") && !atSea(s) && !offWorld(s) && !current(s)
    : here(s) && !!s.track);
export const job = (m: Chef) =>
  m.room === undefined ? jobs[m.rank] : rooms[m.room] + " chef";
export const onChef = (s: Life) => !!s.chef?.active && s.job === job(s.chef);
export const pay = (s: Life, rank: number, room?: number) =>
  localPay(
    s,
    room === undefined ? wages[rank] : [4100, 3500, 6200, 8200][room],
  );
export function appoint(s: Life) {
  const m = s.chef!;
  s.job = job(m);
  s.pay = pay(s, m.rank, m.room);
}
export function note(s: Life, text: string) {
  s.log.push({ age: s.age, text });
}
export function loseStar(s: Life) {
  const m = s.chef!;
  if (!m.star) return;
  m.star = false;
  m.exits.push("lost");
  note(s, "You " + ends.lost + ". The guide sent a scraper.");
}
export function leave(s: Life, end: End) {
  const m = s.chef!;
  if (onChef(s)) loseJob(s);
  if (end !== "star") loseStar(s);
  m.star = false;
  m.active = false;
  m.insured = false;
  m.dirty = false;
  m.lie = false;
  delete m.room;
  m.rent = 0;
  m.exits.push(end);
  note(s, "You " + ends[end] + ".");
}
export function reconcileChef(s: Life) {
  if (s.chef?.active && s.age < s.end && (!onChef(s) || !here(s)))
    leave(s, "left");
}
export function chefYear(s: Life) {
  const m = s.chef;
  if (!m?.active || s.age >= s.end) return;
  if (!onChef(s) || !here(s) || s.age >= retirementAge)
    return leave(s, m.star ? "star" : "left");
  if (m.lie && yearRoll(s, "chef:references") < 0.18) return leave(s, "fake");
  if (m.room !== undefined) {
    s.cash -= m.rent;
    if (s.cash < 0) return leave(s, "broke");
    if (m.room === 2 && yearRoll(s, "chef:council") < 0.12)
      return leave(s, "raid");
    if (m.dirty && yearRoll(s, "chef:partner") < 0.14) return leave(s, "debt");
    if ((s.age - m.moved) % 4 === 0) {
      m.rent += 3000;
      note(
        s,
        "The landlord has seen the queue. Next year the rent is " +
          money(m.rent) +
          ".",
      );
    }
  }
  if (m.crew === 0) return leave(s, "walk");
  if (m.heat === 100) return leave(s, "taste");
  if (m.star && (m.crew < 30 || m.heat >= 85)) loseStar(s);
  m.skill = clamp(m.skill + 3);
  m.heat = clamp(m.heat - 3);
  if (m.rank < 3 && m.skill >= 20 * (m.rank + 1)) {
    m.rank++;
    appoint(s);
    note(
      s,
      "They stitched " +
        s.job +
        " on your whites. You earn " +
        money(s.pay) +
        " a month.",
    );
  }
}
export const chefNote = (s: Life) =>
  s.chef?.active ? job(s.chef) : "Back to the stove";
export function chefNotice(s: Life) {
  const m = s.chef;
  if (!m) return null;
  return [
    m.active ? job(m) + "." : "Worked in kitchens.",
    m.style !== undefined
      ? "Known for " +
        styles[m.style] +
        (signature(m) ? ", especially " + signature(m) : "") +
        "."
      : "",
    ...new Set(
      m.exits.map((e) => ends[e][0].toUpperCase() + ends[e].slice(1) + "."),
    ),
  ]
    .filter(Boolean)
    .join(" ");
}
export function chefStories(s: Life) {
  const m = s.chef;
  return m
    ? [
        "You started cooking at " + m.from + ".",
        ...(m.style !== undefined
          ? [
              "You made your name with " +
                styles[m.style] +
                (signature(m) ? ": " + signature(m) : "") +
                ".",
            ]
          : []),
        ...new Set(m.exits.map((e) => "You " + ends[e] + ".")),
      ]
    : [];
}
export function validChef(s: Life) {
  const m = s.chef;
  if (m === undefined) return true;
  const int = (n: unknown, min: number, max: number) =>
    typeof n === "number" && Number.isInteger(n) && n >= min && n <= max;
  if (
    !m ||
    typeof m !== "object" ||
    Array.isArray(m) ||
    Object.keys(m).some(
      (k) =>
        !"from moved shift active rank skill crew heat pupil regulars style dish room rent star lie insured dirty seen exits"
          .split(" ")
          .includes(k),
    ) ||
    !int(m.from, 18, 64) ||
    !int(m.moved, m.from, Math.min(s.age, 64)) ||
    (m.shift !== undefined && !int(m.shift, m.from, Math.min(s.age, 64))) ||
    ![m.active, m.lie, m.star, m.insured, m.dirty].every(
      (b) => typeof b === "boolean",
    ) ||
    ![m.skill, m.crew, m.heat, m.pupil, m.regulars].every((n) =>
      int(n, 0, 100),
    ) ||
    !int(m.rank, 0, 3) ||
    (m.active && s.age < s.end && (!onChef(s) || s.age >= retirementAge)) ||
    (m.lie && (!m.active || m.rank < 2)) ||
    m.dirty !== (m.room === 3) ||
    (m.style !== undefined && !int(m.style, 0, 3)) ||
    (m.dish !== undefined && (m.style === undefined || !int(m.dish, 0, 2))) ||
    (m.room === undefined
      ? m.rent !== 0 || m.insured || m.dirty
      : !int(m.room, 0, 3) ||
        !m.active ||
        m.rank !== 3 ||
        m.dish === undefined ||
        !int(
          m.rent,
          rents[m.room],
          rents[m.room] + 2000 + 3000 * Math.floor((s.age - m.moved) / 4),
        ) ||
        ![0, 2000].includes((m.rent - rents[m.room]) % 3000)) ||
    (m.star && (!m.active || m.rank < 3 || m.dish === undefined)) ||
    !Array.isArray(m.exits) ||
    m.exits.length > 3 * (s.age - m.from + 1) ||
    !m.exits.every((e) => typeof e === "string" && Object.hasOwn(ends, e)) ||
    !Array.isArray(m.seen)
  )
    return false;
  const ages = new Map<string, number>();
  let last = m.from - 1;
  for (const a of m.seen) {
    if (
      !a ||
      Object.keys(a).length !== 3 ||
      typeof a.key !== "string" ||
      !int(a.age, last + 1, s.age) ||
      !int(a.answer, 0, 1) ||
      ages.has(a.key)
    )
      return false;
    if (a.key.startsWith("again:")) {
      const k = a.key.slice(6);
      if (
        !Object.hasOwn(echoes, k) ||
        !ages.has(k) ||
        a.age < ages.get(k)! + echoes[k][0]
      )
        return false;
    } else if (!Object.hasOwn(scenes, a.key)) return false;
    if (
      ["dish", "rival", "tattoo", "copy"].includes(a.key) &&
      m.dish === undefined
    )
      return false;
    ages.set(a.key, a.age);
    last = a.age;
  }
  return true;
}
