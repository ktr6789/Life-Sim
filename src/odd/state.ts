import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { current } from "../abroad/state";
import { atSea } from "../sea/state";
import { offWorld } from "../orbit/state";
import { serving } from "../politics/state";
import { loseJob } from "../justice";
import { retirementAge } from "../retirementWork";
import { clamp } from "../relationships/shared";
import { scenes, echoes, memories } from "./scenes";

export const trades = {
  auction: [
    "Auctioneer",
    2700,
    600,
    "Bo teaches you to hear a bid in a cough.",
    "Read the room",
  ],
  firm: [
    "Undertaker",
    3200,
    900,
    "Kit pins the family rose to your lapel. Spruce wants to buy the firm.",
    "Meet Kit",
  ],
  light: [
    "Lighthouse keeper",
    3500,
    750,
    "Len gives you twelve years before the timer takes over. Each year alone costs 3 mood.",
    "Check the light",
  ],
  cards: [
    "Fortune teller",
    1800,
    120,
    "Dot sits down while you’re still hiding the magnets.",
    "Read for Dot",
  ],
  doors: [
    "Repossession agent",
    1500,
    450,
    "Rae pays a retainer plus $450 per door. She drives. You knock.",
    "Take a street",
  ],
} as const;
export type Trade = keyof typeof trades;
export const ends = {
  auction: "gave Bo the hammer after one last sale",
  firm: "left the family firm in Kit’s hands",
  light: "took the last supply boat home",
  cards: "told Dot the trick and folded the tent",
  doors: "turned in the keys and started answering the door again",
  sold: "sold your share to Spruce and watched them paint over Kit’s name",
  timer: "lit the lamp for the last time before the timer took over",
  dark: "lost the light and your post on the same night",
  fake: "lost your licence over a false maker’s mark",
  chain: "lost the family firm when Spruce called in the debt",
  claim: "closed the tent after a client sued over a prediction",
  badge: "lost your badge for seizing the wrong van",
};
export type End = keyof typeof ends;
export const failures = {
  auction: "fake",
  firm: "chain",
  light: "dark",
  cards: "claim",
  doors: "badge",
} as const;
export const closed = (exits: End[], t: Trade) =>
  exits.includes(failures[t]) ||
  (t === "light" && exits.includes("timer")) ||
  (t === "firm" && exits.includes("sold"));
export type Odd = {
  from: number;
  moved: number;
  trade?: Trade;
  years: number;
  skill: number;
  name: number;
  risk: number;
  shift?: number;
  seen: { key: string; age: number; answer: number }[];
  exits: End[];
};
export const here = (s: Life) =>
  s.age >= 18 &&
  s.age < s.end &&
  !elsewhere(s) &&
  !current(s) &&
  !atSea(s) &&
  !offWorld(s) &&
  !serving(s);
export const canOdd = (s: Life) =>
  here(s) && !!s.track && (s.age <= 60 || !!s.odd);
export const onOdd = (s: Life) =>
  !!s.odd?.trade && s.job === trades[s.odd.trade][0];
export function note(s: Life, text: string) {
  s.log.push({ age: s.age, text });
}
export function leave(s: Life, end: End) {
  const m = s.odd!;
  if (onOdd(s)) loseJob(s);
  delete m.trade;
  m.exits.push(end);
  note(s, "You " + ends[end] + ".");
}
export function reconcileOdd(s: Life) {
  const t = s.odd?.trade;
  if (t && s.age < s.end && (!onOdd(s) || !here(s))) leave(s, t);
}
export function oddYear(s: Life) {
  const m = s.odd,
    t = m?.trade;
  if (!t || !m || s.age >= s.end) return;
  if (!onOdd(s) || !here(s) || s.age >= retirementAge) return leave(s, t);
  m.years++;
  if (t === "light") {
    s.mood = clamp(s.mood - 3);
    if (m.years >= 12) return leave(s, "timer");
    if (m.years === 11)
      note(s, "Len brought the timer out on the boat. One winter left.");
  }
  if (m.years === 3)
    note(
      s,
      "Three years in. You can take charge of the next shift in Odd trades.",
    );
}
export const oddNote = (s: Life) =>
  s.odd?.trade ? trades[s.odd.trade][0] : "Between trades";
export function oddStories(s: Life) {
  const m = s.odd;
  if (!m) return [];
  return [
    "You took up odd trades at " + m.from + ".",
    ...new Set(m.exits.map((e) => "You " + ends[e] + ".")),
    ...(m.trade
      ? ["Your last trade was " + trades[m.trade][0].toLowerCase() + "."]
      : []),
  ];
}
export function oddNotice(s: Life) {
  const m = s.odd;
  if (!m) return null;
  return [
    m.trade ? trades[m.trade][0] + "." : "",
    ...new Set(
      m.exits.map((e) => ends[e][0].toUpperCase() + ends[e].slice(1) + "."),
    ),
  ]
    .filter(Boolean)
    .join(" ");
}
export function validOdd(s: Life) {
  const m = s.odd;
  if (m === undefined) return true;
  const int = (n: number, min: number, max: number) =>
    Number.isInteger(n) && n >= min && n <= max;
  const has = (obj: object, key: string) =>
    typeof key === "string" && Object.hasOwn(obj, key);
  if (
    !m ||
    typeof m !== "object" ||
    Array.isArray(m) ||
    Object.keys(m).some(
      (k) =>
        ![
          "from",
          "moved",
          "trade",
          "years",
          "skill",
          "name",
          "risk",
          "shift",
          "seen",
          "exits",
        ].includes(k),
    ) ||
    !int(m.from, 18, 60) ||
    !int(m.moved, m.from, Math.min(60, s.age)) ||
    !int(m.years, 0, s.age - m.moved) ||
    ![m.name, m.skill, m.risk].every((n) => int(n, 0, 100)) ||
    (m.shift !== undefined && !int(m.shift, m.from, s.age)) ||
    (m.trade !== undefined && !has(trades, m.trade)) ||
    !Array.isArray(m.exits) ||
    m.exits.length + (m.trade ? 1 : 0) > m.moved - m.from + 1 ||
    (!m.trade && !m.exits.length) ||
    !m.exits.every((e) => has(ends, e)) ||
    !Array.isArray(m.seen)
  )
    return false;
  if (m.trade && (closed(m.exits, m.trade) || m.risk === 100)) return false;
  const past = new Set<Trade>();
  for (const e of m.exits) {
    const trade = (Object.keys(trades) as Trade[]).find(
      (t) => e === t || closed([e], t),
    )!;
    past.add(trade);
  }
  const seen = new Map<string, number>();
  let last = m.from - 1;
  for (const a of m.seen) {
    if (
      !a ||
      Object.keys(a).length !== 3 ||
      typeof a.key !== "string" ||
      !int(a.age, last + 1, s.age) ||
      !int(a.answer, 0, 1) ||
      seen.has(a.key)
    )
      return false;
    if (a.key.startsWith("again:")) {
      const k = a.key.slice(6);
      if (
        !has(echoes, k) ||
        !seen.has(k) ||
        seen.get(k)! + echoes[k][0] > a.age
      )
        return false;
    } else if (has(memories, a.key)) {
      if (!past.has(a.key as Trade)) return false;
    } else {
      const trade = a.key.split("_")[0] as Trade;
      if (!has(scenes, a.key) || (trade !== m.trade && !past.has(trade)))
        return false;
    }
    seen.set(a.key, a.age);
    last = a.age;
  }
  return true;
}
