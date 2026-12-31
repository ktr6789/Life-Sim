import type { Life } from "../life";
import { roll } from "../storyMix";
import { against, ids, items, talk, type ItemId, type Kind } from "./items";
import type { Bet, Market } from "./state";

// Everything here is worked out from the seed, the year and the name of the thing. Looking never
// changes a price, and neither does reloading.
export type Offer = ItemId | "homes";
const r = (s: Life, tag: string) => roll(s.seed, "market:" + tag);
const whole = (s: Life, tag: string, n: number) => Math.floor(r(s, tag) * n);

// Once or twice in a life everything falls at the same time.
export function crashes(s: Life) {
  const first = 27 + whole(s, "crash", 20);
  const again = first + 16 + whole(s, "crash:gap", 14);
  return r(s, "crash:twice") < 0.6 ? [first, again] : [first];
}
export const crashed = (s: Life, age = s.age) => crashes(s).includes(age);
// The years when home loans look wrong. Some of them come to nothing.
function rot(s: Life, age: number): "early" | "late" | null {
  const fall = crashes(s).find((a) => age < a && age >= a - 3);
  if (fall) return age === fall - 1 ? "late" : "early";
  const scare = crashes(s)[0] + 6 + whole(s, "scare", 4);
  if (r(s, "scare:is") >= 0.5) return null;
  return age === scare
    ? "early"
    : age === scare + 1 && r(s, "scare:late") < 0.5
      ? "late"
      : null;
}

// Out of 10,000. How far each kind of thing moves in a year, up or down.
export const moves: Record<Kind, [up: number, down: number]> = {
  bond: [500, 600],
  currency: [1200, 1200],
  crop: [2700, 2600],
  firm: [3000, 3000],
  craze: [5500, 5000],
};
// How often the price goes where the facts point, and how much the facts show.
const strengths = {
  plain: { right: 0.74, share: 0.4 },
  mixed: { right: 0.65, share: 0.4 },
  murky: { right: 0.6, share: 0.2 },
};
type Strength = keyof typeof strengths;
export function nature(s: Life, id: ItemId, age: number) {
  const tag = id + ":" + age + ":";
  const item = items[id];
  // Crazes are usually nearer the end than the beginning.
  const facts = r(s, tag + "facts") < (item.kind === "craze" ? 0.35 : 0.5);
  const n = r(s, tag + "strength");
  const strength: Strength =
    n < strengths.plain.share
      ? "plain"
      : n < strengths.plain.share + strengths.mixed.share
        ? "mixed"
        : "murky";
  const right = r(s, tag + "luck") < strengths[strength].right;
  const fall = crashed(s, age + 1) && item.kind !== "bond";
  const up = !fall && facts === right;
  const [rise, drop] = moves[item.kind];
  const size = 0.6 + 0.8 * r(s, tag + "size");
  const move = up
    ? Math.round(rise * size)
    : -Math.round(drop * (fall ? 1.5 : size));
  // Borrowed money can be right about the year and wrong about March.
  const shaken =
    r(s, tag + "shaken") <
    { bond: 0.03, currency: 0.08, crop: 0.16, firm: 0.16, craze: 0.4 }[
      item.kind
    ];
  return { facts, strength, right: up === facts, up, move, fall, shaken };
}
const turn = <T>(list: readonly T[], by: number) => [
  ...list.slice(by % list.length),
  ...list.slice(0, by % list.length),
];
export type Clue = { text: string; way: 1 | -1 };
// The facts anybody can see, and one more for somebody who goes to look.
export function clues(s: Life, id: ItemId, age: number, looked: boolean) {
  const { facts, strength } = nature(s, id, age);
  const by = whole(s, id + ":" + age + ":clue", 3);
  const one = (up: boolean, i: number): Clue => ({
    text: turn(items[id][up ? "up" : "down"], by)[i],
    way: up ? 1 : -1,
  });
  const seen: Clue[] =
    strength === "plain"
      ? [one(facts, 0), one(facts, 1)]
      : strength === "mixed"
        ? [one(facts, 0), one(!facts, 0)]
        : [];
  const list = turn(seen, whole(s, id + ":" + age + ":order", 2));
  if (looked)
    list.push(
      one(facts, strength === "plain" ? 2 : strength === "mixed" ? 1 : 0),
    );
  return list;
}
// Which way the facts in front of you lean. For tests, the mentor and the balance script.
export const lean = (s: Life, id: ItemId, age: number, looked: boolean) =>
  clues(s, id, age, looked).reduce((n, c) => n + c.way, 0);
export function chatter(s: Life, id: ItemId, age: number) {
  const list = talk[items[id].kind];
  return list[whole(s, id + ":" + age + ":talk", list.length)];
}

// Two or three things a year, and everything on the list once before anything comes round again.
export function board(s: Life, m: Market, age = s.age): Offer[] {
  const place = (age - 18) * 3;
  const lap = Math.floor(place / ids.length);
  const order = ids
    .map((id): [number, ItemId] => [r(s, "lap:" + lap + ":" + id), id])
    .sort((a, b) => a[0] - b[0])
    .map(([, id]) => id);
  const at = place % ids.length;
  let list: Offer[] = order.slice(
    at,
    at + (r(s, "count:" + age) < 0.55 ? 3 : 2),
  );
  if (age === m.from) {
    const first =
      m.way === "craze"
        ? order.find((id) => items[id].kind === "craze")!
        : m.way === "tip"
          ? order.find((id) => items[id].kind === "firm")!
          : null;
    if (first) list = [first, ...list.filter((id) => id !== first)].slice(0, 3);
  }
  if (rot(s, age)) list.push("homes");
  return list;
}

export const homes = {
  name: "Everybody’s home loans",
  pitch:
    "Thousands of home loans, tied up in bundles and sold as the safest thing there is. You can’t buy them as cheaply as people think, but one bored bank will let you bet against them. If nothing happens within a year you lose the whole stake. If they fall you get four times it back.",
  early: [
    "The payments are still arriving, nearly all of them on time.",
    "A window cleaner has bought his fourth flat. He’s never been asked what he earns.",
    "The bundles are marked “as safe as cash” by a firm that’s paid to mark them.",
  ],
  late: [
    "For the first time, more people have missed a payment than have had a baby.",
    "There’s a street of new houses with one car in it. You drove down it twice.",
    "The bank that sells the bundles has quietly stopped keeping any for itself.",
  ],
};
export const nameOf = (id: Offer) =>
  id === "homes" ? homes.name : items[id].name;
// Firms and towns keep their capital in the middle of a sentence. Wool doesn’t.
export const inText = (id: Offer) =>
  id === "homes" || !["firm", "bond"].includes(items[id].kind)
    ? nameOf(id)[0].toLowerCase() + nameOf(id).slice(1)
    : nameOf(id);
export const homesClues = (s: Life, age: number) =>
  rot(s, age) === "late" ? homes.late : homes.early;
export const homesReady = (s: Life, age: number) => rot(s, age) === "late";

export type Outcome = {
  // What a dollar staked comes back with, on top of itself, out of 10,000.
  ratio: number;
  won: boolean;
  text: string;
};
const cost = 200;
const interest = 1000;
export function outcome(s: Life, b: Bet): Outcome {
  if (b.id === "homes") {
    const won = crashed(s, b.age + 1);
    return {
      won,
      ratio: won ? 30000 : -10000,
      text: won
        ? "The home loans went, all in one week, and you were on the other side of them."
        : homesReady(s, b.age)
          ? "The government bought the bad home loans at full price. You’d been right about everything except that."
          : "The home loans paid out another year. You were early, which costs the same as being wrong.",
    };
  }
  const n = nature(s, b.id, b.age);
  const item = items[b.id];
  const seen = n.right
    ? n.up
      ? item.rose
      : item.fell
    : against[n.up ? "up" : "down"][
        whole(s, b.id + ":" + b.age + ":against", 3)
      ];
  const text = n.fall
    ? "Everything fell at once, the good with the bad."
    : seen;
  if (b.lev > 1 && n.shaken)
    return {
      won: false,
      ratio: -10000,
      text:
        b.side * n.move > 0
          ? "You were right. You were right eleven weeks after the lender sold you out."
          : "It lurched in March, and the lender sold you out before lunch. " +
            text,
    };
  const ratio = Math.max(
    -25000,
    b.lev * b.side * n.move - b.lev * cost - (b.lev > 1 ? interest : 0),
  );
  return { won: ratio > 0, ratio, text };
}
