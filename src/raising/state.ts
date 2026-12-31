import { away } from "../crime/state";
import type { Life } from "../life";
import { coParent } from "../relationships/connections";
import { childInfo, children, type ChildId } from "../relationships/parenting";
import { clamp } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";
import { turns, type Turn } from "./turns";

// Who a child is before anybody gets to them. Seeded, so it never needs saving.
export const natures = {
  watcher: "misses nothing and mentions it later",
  charmer: "could sell you your own shoes",
  scrapper: "hits first and thinks on the way home",
  worrier: "checks the stove after you’ve checked the stove",
  dreamer: "is somewhere else, and it looks nice there",
  boss: "has put you on a rota",
  clown: "will do anything for a laugh, including that",
  mule: "has never once been talked into anything",
};
export type Nature = keyof typeof natures;

// What sort of parent you’ve decided to be. Terms are what a year of it does.
export const styles = {
  steady: { name: "Be there", terms: "closer and more trusting", energy: 10 },
  friend: { name: "Be their friend", terms: "close, and nobody’s in charge" },
  strict: { name: "Lay down the law", terms: "fewer surprises, less warmth" },
  push: {
    name: "Push them",
    terms: "they’ll achieve, and resent it",
    cost: 1800,
  },
  through: {
    name: "Live through them",
    terms: "your dream, their weekends",
    cost: 3000,
    energy: 10,
  },
  spoil: { name: "Spoil them", terms: "they’ll like you for it", cost: 2400 },
  ignore: { name: "Leave them to it", terms: "restful, and they’ll notice" },
  poison: {
    name: "Turn them against their other parent",
    terms: "it works, and it costs them",
  },
} as const;
export type Style = keyof typeof styles;

export const slots = ["child", "second", "step", "foster"] as const;
export type KidId = (typeof slots)[number];
export type Deed = { key: string; age: number };
export type Kid = {
  since: number;
  // How close you are, whether they tell you things, how loose the reins are,
  // and what they’ve had to carry. 0 to 100, and shown only in words.
  warm: number;
  trust: number;
  free: number;
  load: number;
  style?: Style;
  // Full years spent each way.
  styles: Partial<Record<Style, number>>;
  place?: "school" | "family";
  turn?: Turn;
  // Your age when they stopped speaking to you.
  gone?: number;
  // A child who came with a partner or through the agency. They keep no slot in the
  // ordinary family, so they cost nothing and inherit nothing.
  // “with” is the partner they came with, for as long as you’re together.
  guest?: { name: string; was: number; with?: string; left?: number };
  deeds: Deed[];
};
// The upbringing you had, when you carry on as somebody’s child.
export type Past = {
  parent: string;
  nature: Nature;
  warm: number;
  trust: number;
  load: number;
  style?: Style;
  turn?: Turn;
  wound?: string;
  gift?: string;
};
export type Raising = {
  kids: Partial<Record<KidId, Kid>>;
  seen: string[];
  // Scenes that must come next, as key:child.
  due: string[];
  last?: number;
  past?: Past;
};
// A child with their record attached.
export type Ctx = {
  id: KidId | "self";
  name: string;
  age: number;
  kid: Kid;
  nature: Nature;
};

const whole = (n: unknown, max = 100): n is number =>
  Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max;
const only = (o: unknown, keys: string) =>
  !!o &&
  typeof o === "object" &&
  !Array.isArray(o) &&
  Object.keys(o).every((k) => keys.split(" ").includes(k));
const one = (table: object, k: unknown) =>
  k === undefined || (typeof k === "string" && Object.hasOwn(table, k));
const words = (x: unknown, max = 60) =>
  typeof x === "string" && x.length > 0 && x.length <= max;
export function validRaising(s: Life) {
  const r = s.raising;
  if (r === undefined) return true;
  const age = (n: unknown) => whole(n, s.age) && n >= 18;
  const list = (x: unknown, max: number) =>
    Array.isArray(x) && x.length <= max && x.every((k) => words(k));
  const kid = (id: string, k: Kid) => {
    const g = k?.guest;
    const guest = id === "step" || id === "foster";
    return (
      only(
        k,
        "since warm trust free load style styles place turn gone guest deeds",
      ) &&
      age(k.since) &&
      [k.warm, k.trust, k.free, k.load].every((n) => whole(n)) &&
      one(styles, k.style) &&
      only(k.styles, Object.keys(styles).join(" ")) &&
      Object.values(k.styles).every((n) => whole(n, 18)) &&
      (k.place === undefined || k.place === "school" || k.place === "family") &&
      one(turns, k.turn) &&
      (k.gone === undefined || age(k.gone)) &&
      Array.isArray(k.deeds) &&
      k.deeds.length <= 200 &&
      k.deeds.every((d) => only(d, "key age") && words(d.key) && age(d.age)) &&
      (guest
        ? only(g, "name was with left") &&
          words(g!.name) &&
          (g!.with === undefined || words(g!.with, 200)) &&
          whole(g!.was, 17) &&
          (g!.left === undefined || age(g!.left))
        : g === undefined && (childInfo(s, id as ChildId)?.age ?? -1) >= 0)
    );
  };
  const p = r?.past;
  return (
    s.age >= 18 &&
    only(r, "kids seen due last past") &&
    only(r.kids, slots.join(" ")) &&
    Object.entries(r.kids).every(([id, k]) => kid(id, k)) &&
    list(r.seen, 300) &&
    list(r.due, 20) &&
    (r.last === undefined || age(r.last)) &&
    (p === undefined ||
      (only(p, "parent nature warm trust load style turn wound gift") &&
        !!s.lineage &&
        words(p.parent, 200) &&
        typeof p.nature === "string" &&
        one(natures, p.nature) &&
        [p.warm, p.trust, p.load].every((n) => whole(n)) &&
        one(styles, p.style) &&
        one(turns, p.turn) &&
        one(wounds, p.wound) &&
        one(gifts, p.gift)))
  );
}

// Things a child keeps. Each finishes the sentence “the time you…”.
export const wounds: Record<string, string> = {
  shouted: "shouted at them in the ferry terminal",
  missedshow: "missed the recital",
  blamed: "told the teacher it was all their fault",
  favourite: "said which of them you liked best",
  hidden: "told them your work was a drill",
  door: "took their bedroom door off",
  pried: "read what was under the mattress",
  overnight: "left them at the police station until morning",
  sentaway: "packed them off to somebody else’s house",
  accomplice: "asked them to keep your secret",
  snapped: "told them to snap out of it",
  forced: "made them carry on with the lessons",
  objected: "said what you said at the wedding",
  poisoned: "ran their other parent down over dinner",
  poured: "shouted about the sink",
  laughed: "laughed at the haircut",
  unwanted: "told them they weren’t planned",
  photographed: "used them on a leaflet",
  returned: "went quiet when they asked if they could stay",
  prison: "went to prison",
  cutoff: "stopped speaking to them",
  sued: "sent a solicitor’s letter about their book",
  field: "moved them in with people who gave them a new name",
  dragged: "put them in the front row in a dressing gown",
};
export const gifts: Record<string, string> = {
  came: "came to the recital in your work shoes",
  covered: "took the blame for the tin",
  hats: "wore two hats at the party nobody came to",
  floor: "sat outside their door for nine nights",
  chips: "bought chips and asked nothing",
  silent: "drove them home from the station without a word",
  stopped: "let them stop",
  searched: "drove around all night looking for them",
  thanked: "thanked them for pouring it away",
  packed: "drove them there and left before they had to ask",
  place: "laid a place for Mr Pocket",
  truth: "told them the truth when a lie was easier",
  held: "didn’t let go of their hand for a week",
  kept: "signed the papers",
};

// The same memory as you’d say it to them, or as it’s said about a parent to the child.
export const retell = (phrase: string, who: "I" | "they") => {
  const swap: Record<string, string> = {
    your: who === "I" ? "my" : "their",
    you: who,
    their: "your",
    them: "you",
    they: "you",
  };
  return phrase.replace(
    /\b(your|you|their|them|they)\b/g,
    (word) => swap[word],
  );
};

export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export const cheer = (s: Life, by: number) => {
  s.mood = clamp(s.mood + by);
};
export const chance = (s: Life, tag: string) => yearRoll(s, "kid:" + tag);
export const lucky = (s: Life, tag: string, odds: number) =>
  chance(s, tag) * 100 < odds;
export const percent = (n: number) => Math.round(Math.min(90, Math.max(5, n)));
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const hooked = (s: Life) =>
  !!s.habits &&
  (["drink", "drugs", "gambling"] as const).some((k) => s.habits![k]?.hooked);
// Money you can spend on them today.
export const spare = (s: Life, n: number) => s.cash >= n;

export const natureOf = (s: Life, id: KidId): Nature => {
  const all = Object.keys(natures) as Nature[];
  const at = (x: KidId) =>
    Math.floor(roll(s.seed, "kid:nature:" + x) * all.length);
  // Two children in one house are never the same person.
  return all[
    id === "second" && at(id) === at("child")
      ? (at(id) + 3) % all.length
      : at(id)
  ];
};
// What an upbringing looks like from the outside, before anybody kept a closer record.
export function upbringing(s: Life, id: ChildId) {
  const c = children(s).find((x) => x.id === id)!;
  const home = (age: number) => age >= c.born && age < c.born + 18;
  const jail = (s.crime?.record ?? []).filter(
    (r) => r.years && home(r.age),
  ).length;
  return clamp(
    48 +
      5 * Math.min(6, c.stories + c.projects) -
      (s.memories.includes(id + ":missed") ? 18 : 0) -
      (c.maintenance || s.memories.includes(id + ":maintenance") ? 8 : 0) -
      12 * jail -
      (s.dropout ? 8 : 0) +
      (s.memories.includes("grand:" + id + ":fridays") ? 12 : 0) +
      (s.memories.includes("grand:" + id + ":tin") ? 4 : 0),
  );
}
const fresh = (s: Life, warm: number, load = 10): Kid => ({
  since: s.age,
  warm: Math.round(warm),
  trust: Math.round(30 + warm / 3),
  free: 45,
  load,
  styles: {},
  deeds: [],
});
export function begin(s: Life): Raising {
  const r = (s.raising ??= { kids: {}, seen: [], due: [] });
  for (const c of children(s))
    if (c.age >= 0 && !r.kids[c.id])
      r.kids[c.id] = fresh(
        s,
        s.late?.warm[c.id] ?? upbringing(s, c.id),
        (s.crime?.record.some((x) => x.years) ? 35 : 10) +
          (c.adoptedAt !== null ? 25 : 0),
      );
  return r;
}
export function welcome(s: Life, id: "step" | "foster", was: number) {
  const taken = [
    s.name.split(" ")[0],
    s.sibling?.name,
    ...Object.values(s.people).map((p) => p.name),
    ...children(s).map((c) => c.name),
    ...Object.values(s.raising?.kids ?? {}).map((k) => k.guest?.name),
  ];
  const pool = ["Posy", "Otto", "Lina", "Cosmo", "Dilys", "Arlo", "Fern"];
  const from = Math.floor(roll(s.seed, "kid:name:" + id) * pool.length);
  const name = [...pool.slice(from), ...pool.slice(0, from)].find(
    (n) => !taken.includes(n),
  )!;
  begin(s).kids[id] = {
    ...fresh(s, 30, id === "foster" ? 55 : 25),
    guest: {
      name,
      was,
      ...(id === "step" ? { with: s.people.peer.name } : {}),
    },
  };
  return name;
}
export function brood(s: Life): Ctx[] {
  return slots.flatMap((id) => {
    const kid = s.raising?.kids[id];
    if (!kid) return [];
    const own = kid.guest ? null : childInfo(s, id as ChildId);
    if (!own && !kid.guest) return [];
    const name = own?.name ?? kid.guest!.name;
    const age = own?.age ?? kid.guest!.was + s.age - kid.since;
    return [{ id, name, age, kid, nature: natureOf(s, id) }];
  });
}
export const find = (s: Life, id: string) => brood(s).find((c) => c.id === id);
export const isOwn = (c: Ctx) => c.id === "child" || c.id === "second";
// Still under your roof, or meant to be.
export const minor = (c: Ctx) => c.age < 18 && c.kid.guest?.left === undefined;
export const present = (s: Life, c: Ctx) =>
  minor(c) && !c.kid.place && !away(s);
// Still in your life. A child who came with somebody else leaves with them, unless you kept in touch.
export const near = (c: Ctx) =>
  c.kid.guest?.left === undefined ||
  !!did(c, "kept touch") ||
  !!did(c, "knocked");
// The other parent, if there is one.
export function coName(s: Life, c: Ctx) {
  if (c.id === "step") return s.people.peer.name;
  const own = isOwn(c) ? childInfo(s, c.id as ChildId) : null;
  return own && !own.solo ? coParent(s).name : undefined;
}
export const apart = (s: Life, c: Ctx) =>
  isOwn(c) && !!coName(s, c) && (!s.dating || coParent(s) !== s.people.peer);
export const sibling = (s: Life, c: Ctx) =>
  brood(s).find((x) => x.id !== c.id && isOwn(x) && isOwn(c));

export const did = (c: Ctx, key: string) =>
  c.kid.deeds.find((d) => d.key === key);
export function deed(s: Life, c: Ctx, key: string) {
  if (c.kid.deeds.length < 200) c.kid.deeds.push({ key, age: s.age });
}
export const years = (c: Ctx, style: Style) => c.kid.styles[style] ?? 0;
// The last thing you haven’t made up for, and the first thing they’d thank you for.
export const sore = (c: Ctx) =>
  [...c.kid.deeds]
    .reverse()
    .find((d) => Object.hasOwn(wounds, d.key) && !did(c, "mended:" + d.key))
    ?.key;
export const kindness = (c: Ctx) =>
  c.kid.deeds.find((d) => Object.hasOwn(gifts, d.key))?.key;
export function mend(s: Life, c: Ctx) {
  const key = sore(c);
  if (key) deed(s, c, "mended:" + key);
}

type Dial = "warm" | "trust" | "free" | "load";
// Later life keeps its own note of how a grown child feels, so the two move together.
export const bond = (s: Life, c: Ctx) =>
  (isOwn(c) ? s.late?.warm[c.id as ChildId] : undefined) ?? c.kid.warm;
export function shift(s: Life, c: Ctx, by: Partial<Record<Dial, number>>) {
  if (by.warm) {
    c.kid.warm = clamp(Math.round(bond(s, c) + by.warm));
    if (isOwn(c) && s.late?.warm[c.id as ChildId] !== undefined)
      s.late.warm[c.id as ChildId] = c.kid.warm;
  }
  for (const k of ["trust", "free", "load"] as const)
    if (by[k]) c.kid[k] = clamp(Math.round(c.kid[k] + by[k]));
}
// Years wear in slowly. The further along you are, the less another one changes.
export function wear(s: Life, c: Ctx, by: Partial<Record<Dial, number>>) {
  // Nobody ever quite gets to the end of either scale just by carrying on.
  const soft = (n: number, now: number) =>
    n * Math.min(1.2, Math.max(0, n > 0 ? 88 - now : now - 6) / 45);
  shift(s, c, {
    warm: soft(by.warm ?? 0, bond(s, c)),
    trust: soft(by.trust ?? 0, c.kid.trust),
    free: soft(by.free ?? 0, c.kid.free),
    load: soft(by.load ?? 0, c.kid.load),
  });
}
export function due(s: Life, key: string, c: Ctx) {
  const list = begin(s).due;
  const id = key + ":" + c.id;
  if (!list.includes(id) && list.length < 20) list.push(id);
}

// What a grown child does now. Joining your crew or your firm beats whatever they’d planned.
export function became(s: Life, c: Ctx): Turn | undefined {
  const kin = isOwn(c) && s.crime?.kin?.find((k) => k.id === c.id);
  if (kin && ["in", "boss", "inside"].includes(kin.role)) return "crew";
  if (s.empire?.firm?.heir === c.id) return "firm";
  return c.kid.turn;
}
// Someone who has stopped speaking to you can’t be asked to lunch.
export const silent = (s: Life, id: ChildId) =>
  s.raising?.kids[id]?.gone !== undefined;
export function barred(s: Life, id: ChildId) {
  const k = s.raising?.kids[id];
  const last = [...(k?.deeds ?? [])]
    .reverse()
    .find((d) => d.key === "barred" || d.key === "let in");
  return silent(s, id) || last?.key === "barred";
}
export function portrait(s: Life, c: Ctx) {
  const w = bond(s, c);
  const { trust, load, free, gone, guest } = c.kid;
  const now = became(s, c);
  const line = [
    `${c.name}, ${c.age ? c.age : "a baby"}${c.id === "step" ? (guest?.with ? `, ${guest.with}’s` : guest?.left === undefined ? ", your stepchild" : ", who used to be your stepchild") : c.id === "foster" ? (guest?.left !== undefined && !did(c, "kept") ? ", who used to live with you" : ", who came from the agency") : ""}.`,
  ];
  if (c.age < 1) return line[0];
  const bits: string[] = [];
  if (c.age >= 18) {
    if (now) line.push(turns[now].now);
    if (gone !== undefined) return [...line, "Doesn’t speak to you."].join(" ");
    bits.push(
      w >= 75
        ? "rings on Sundays and stays on"
        : w >= 50
          ? "rings when there’s news"
          : w >= 30
            ? "sends a thumbs up"
            : "doesn’t ring",
    );
  } else {
    bits.push(natures[c.nature]);
    bits.push(
      w >= 75
        ? "sits on your side of the sofa"
        : w >= 50
          ? "likes you, most days"
          : w >= 30
            ? "is polite to you"
            : "eats in their room",
    );
    if (free <= 22) bits.push("asks before opening the fridge");
    else if (free >= 75) bits.push("comes and goes");
  }
  if (trust < 30) bits.push("has stopped telling you things");
  if (load >= 60) bits.push("knows more than they should have to");
  const text =
    bits.length > 1
      ? bits.slice(0, -1).join(", ") + " and " + bits.at(-1)
      : bits[0];
  return [...line, text[0].toUpperCase() + text.slice(1) + "."].join(" ");
}
