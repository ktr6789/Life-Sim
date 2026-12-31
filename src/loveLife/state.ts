import type { Life } from "../life";
import { inside, onRun } from "../crime/state";
import {
  becomePartner,
  isContact,
  newFaces,
} from "../relationships/connections";
import {
  datingStart,
  endRelationship,
  losePartner,
  married,
} from "../relationships/romance";
import { engage, marry } from "../relationships/commitment";
import { children } from "../relationships/parenting";
import {
  clamp,
  familyParents,
  faraway,
  sharesHome,
} from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";
import {
  given,
  limits,
  natures,
  seasons,
  secrets,
  trades,
  wants,
  ways,
  type Given,
  type Limit,
  type Nature,
  type Season,
  type Secret,
  type Trade,
  type Want,
  type Way,
} from "./people";

// The existing dating rules start at 19, so a love life does too.
export const loveAge = 19;
const facts = ["nature", "want", "limit", "secret"] as const;
export type Fact = (typeof facts)[number];
const endings = ["ended", "left", "leftyou", "ran", "jilted", "safe", "died"];
export type Ending =
  "ended" | "left" | "leftyou" | "ran" | "jilted" | "safe" | "died";
// One relationship, kept after it ends.
export type Match = {
  id: string;
  name: string;
  since: number;
  to?: number;
  how?: Ending;
  wed?: number;
  nature: Nature;
  want: Want;
  trade: Trade;
  secret: Secret;
  limit: Limit;
  // What you’ve worked out about them.
  known: Fact[];
  // They got what they wanted from life, or made peace with not having it.
  done?: true;
  // How close they are to going, 0 to 100.
  strain: number;
  season: Season;
  turn: number;
  changed?: "better" | "worse";
  sulk?: true;
  prenup?: true;
  gave: Given[];
  got: Given[];
};
export type Deed = { key: string; age: number; name?: string };
const tallies = ["hearts", "altars", "gestures", "gifts"] as const;
export type Tally = (typeof tallies)[number];
export type LoveLife = {
  since: number;
  way?: Way;
  // Full years spent each way.
  ways: Partial<Record<Way, number>>;
  // How ready you are to try again, and what people say about you. 0 to 100.
  hope: number;
  talk: number;
  matches: Match[];
  // A third person, by agreement.
  third?: { id: string; name: string; since: number };
  tally: Record<Tally, number>;
  deeds: Deed[];
  seen: string[];
  // Scenes that must come next.
  due: string[];
  last?: number;
  // The last age you did something about it yourself.
  tried?: number;
};

const whole = (n: unknown, max = 100) =>
  Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max;
const only = (o: object, keys: string) =>
  !Array.isArray(o) && Object.keys(o).every((k) => keys.split(" ").includes(k));
const from = (table: object, k: unknown) =>
  typeof k === "string" && Object.hasOwn(table, k);
export function validLoveLife(s: Life) {
  const l = s.loveLife;
  if (l === undefined) return true;
  if (!l || typeof l !== "object" || s.age < loveAge) return false;
  const age = (n: unknown) => whole(n, s.age) && (n as number) >= loveAge;
  const flag = (b: unknown) => b === undefined || b === true;
  const name = (n: unknown) =>
    typeof n === "string" && n.length > 0 && n.length <= 80;
  const list = (x: unknown, max: number, ok: (k: unknown) => boolean) =>
    Array.isArray(x) && x.length <= max && x.every(ok);
  const words = (x: unknown, max: number) =>
    list(x, max, (k) => typeof k === "string" && k.length <= 60);
  return (
    only(
      l,
      "since way ways hope talk matches third tally deeds seen due last tried",
    ) &&
    age(l.since) &&
    (l.way === undefined || from(ways, l.way)) &&
    !!l.ways &&
    only(l.ways, Object.keys(ways).join(" ")) &&
    Object.values(l.ways).every((n) => whole(n, s.age - loveAge)) &&
    whole(l.hope) &&
    whole(l.talk) &&
    Array.isArray(l.matches) &&
    l.matches.length <= maxMatches &&
    l.matches.filter((m) => m?.to === undefined).length <= 1 &&
    l.matches.every(
      (m) =>
        !!m &&
        only(
          m,
          "id name since to how wed nature want trade secret limit known done strain season turn changed sulk prenup gave got",
        ) &&
        isContact(m.id) &&
        name(m.name) &&
        age(m.since) &&
        (m.to === undefined || (age(m.to) && m.to >= m.since)) &&
        (m.to === undefined) === (m.how === undefined) &&
        (m.how === undefined || endings.includes(m.how)) &&
        (m.wed === undefined || age(m.wed)) &&
        from(natures, m.nature) &&
        from(wants, m.want) &&
        from(trades, m.trade) &&
        from(secrets, m.secret) &&
        from(limits, m.limit) &&
        list(m.known, facts.length, (k) => facts.includes(k as Fact)) &&
        whole(m.strain) &&
        from(seasons, m.season) &&
        age(m.turn) &&
        (m.changed === undefined || ["better", "worse"].includes(m.changed)) &&
        [m.done, m.sulk, m.prenup].every(flag) &&
        list(m.gave, 8, (k) => from(given, k)) &&
        list(m.got, 8, (k) => from(given, k)),
    ) &&
    (l.third === undefined ||
      (!!l.third &&
        only(l.third, "id name since") &&
        isContact(l.third.id) &&
        name(l.third.name) &&
        age(l.third.since))) &&
    !!l.tally &&
    only(l.tally, tallies.join(" ")) &&
    tallies.every((k) => whole(l.tally[k], 10_000_000)) &&
    list(
      l.deeds,
      200,
      (d) =>
        !!d &&
        typeof d === "object" &&
        only(d, "key age name") &&
        name((d as Deed).key) &&
        age((d as Deed).age) &&
        ((d as Deed).name === undefined || name((d as Deed).name)),
    ) &&
    words(l.seen, 400) &&
    words(l.due, 20) &&
    (l.last === undefined || age(l.last)) &&
    (l.tried === undefined || age(l.tried))
  );
}
const maxMatches = 40;

export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export const cheer = (s: Life, by: number) => {
  s.mood = clamp(s.mood + by);
};
// Saves from before the story mix, and the shared starter life, keep the love life they were promised.
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const chance = (s: Life, tag: string) => yearRoll(s, "heart:" + tag);
export const wins = (s: Life, tag: string, odds: number) =>
  chance(s, tag) * 100 < odds;
export const percent = (n: number) => Math.round(Math.min(90, Math.max(5, n)));
export const fill = (text: string, name: string) =>
  text.replaceAll("{n}", name);

export function begin(s: Life): LoveLife {
  return (s.loveLife ??= {
    since: s.age,
    ways: {},
    hope: 60,
    talk: 0,
    matches: [],
    tally: { hearts: 0, altars: 0, gestures: 0, gifts: 0 },
    deeds: [],
    seen: [],
    due: [],
  });
}
export function deed(s: Life, key: string, name?: string) {
  const l = begin(s);
  if (l.deeds.length < 200)
    l.deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const did = (s: Life, key: string) =>
  s.loveLife?.deeds.filter((d) => d.key === key).at(-1);
export const since = (s: Life, key: string) => {
  const d = did(s, key);
  return d ? s.age - d.age : -1;
};
export function due(s: Life, key: string) {
  const l = begin(s);
  if (!l.due.includes(key) && l.due.length < 20) l.due.push(key);
}
export function arises(s: Life, key: string, odds: number, yearly: number) {
  return (
    !s.loveLife?.seen.includes(key) &&
    roll(s.seed, "heart:" + key) < odds &&
    chance(s, key) < yearly
  );
}

const pickBy = <T>(s: Life, tag: string, list: readonly T[]) =>
  list[Math.floor(roll(s.seed, "heart:" + tag) * list.length)];
const keys = <T extends object>(table: T) => Object.keys(table) as (keyof T)[];
// The same person is the same person every time a life meets them.
export function portrait(s: Life, id: string, met = s.age) {
  const easy = keys(natures).filter((k) => k !== "grip");
  const l = s.loveLife;
  // Uncommon, at most once in a life, and never a surprise about somebody you’ve known for years.
  const grip =
    mixed(s) &&
    s.age - met <= 1 &&
    roll(s.seed, "heart:grip:" + id) < 0.08 &&
    !l?.matches.some((m) => m.nature === "grip" && m.id !== id);
  return {
    nature: (grip ? "grip" : pickBy(s, "nature:" + id, easy)) as Nature,
    want: pickBy(s, "want:" + id, keys(wants)),
    trade: pickBy(s, "trade:" + id, keys(trades)),
    secret: pickBy(s, "secret:" + id, keys(secrets)),
    limit: pickBy(s, "limit:" + id, keys(limits)),
  };
}
export const activeId = (s: Life) => s.connections?.active ?? "original";
function meet(s: Life): Match {
  const id = activeId(s);
  const met = Math.max(loveAge, datingStart(s) ?? s.age);
  return {
    id,
    name: s.people.peer.name,
    since: met,
    ...portrait(s, id, met),
    ...(married(s) ? { wed: s.age } : {}),
    known: [],
    strain: 25,
    season: s.age - met < 3 ? "new" : "good",
    turn: s.age,
    gave: [],
    got: [],
  };
}
const open = (s: Life) =>
  s.dating
    ? s.loveLife?.matches.find(
        (m) => m.to === undefined && m.id === activeId(s),
      )
    : undefined;
// Your partner as they are now. Reading never changes the save.
export const them = (s: Life) => open(s) ?? meet(s);
// Many parts of the game start and end relationships. This catches up with whatever they did.
export function sync(s: Life) {
  if (!s.loveLife && !s.dating) return;
  const l = begin(s);
  const now = open(s);
  for (const m of l.matches)
    if (m.to === undefined && m !== now) {
      m.to = s.age;
      const line = m.name + " ended the relationship.";
      m.how = gone(s, m.id)
        ? "died"
        : s.log.some((e) => e.age === s.age && e.text.includes(line))
          ? "leftyou"
          : "ended";
      if (l.third) delete l.third;
      if (m.how === "died" || s.age - m.since >= 5) l.hope = clamp(l.hope - 15);
    }
  if (now) {
    if (married(s)) now.wed ??= s.age;
    return;
  }
  if (!s.dating) return;
  if (l.matches.length >= maxMatches) l.matches.shift();
  l.matches.push(meet(s));
}
const gone = (s: Life, id: string) =>
  (id === activeId(s)
    ? s.memories
    : (s.connections?.others.find((o) => o.id === id)?.memories ?? [])
  ).some((k) => k.startsWith("peer:lost:"));
export const past = (s: Life) =>
  (s.loveLife?.matches ?? []).filter((m) => m.to !== undefined);
export const lost = (s: Life) =>
  past(s)
    .filter((m) => m.how === "died")
    .at(-1);
export const together = (s: Life) => s.age - them(s).since;
export const living = (s: Life) =>
  sharesHome(s) || (s.dating && married(s) && !faraway(s));
export const engaged = (s: Life) =>
  s.dating && !married(s) && s.memories.includes("vows:engaged");

// Everybody you haven’t met, in this life’s own order.
export function faces(s: Life) {
  const third = s.loveLife?.third?.id;
  const own = s.name.split(" ")[0];
  // You were at the wedding, or you were asked. “Kept quiet” means they married your friend.
  const taken = new Set(
    (s.loveLife?.deeds ?? [])
      .filter(
        (d) =>
          ["let go", "no nuts", "objected badly"].includes(d.key) ||
          (d.key === "kept quiet" && mixed(s)),
      )
      .map((d) => d.name),
  );
  return newFaces(s)
    .filter((p) => p.id !== third && p.name !== own && !taken.has(p.name))
    .sort(
      (a, b) =>
        roll(s.seed, "heart:order:" + a.id) -
        roll(s.seed, "heart:order:" + b.id),
    );
}
export const face = (s: Life, n = 0) => {
  const all = faces(s);
  return all[n % Math.max(1, all.length)];
};
// Starts a relationship through the ordinary dating rules.
export function take(
  s: Life,
  who: { id: string; name: string },
  closeness = 45,
  extra: Partial<Match> = {},
) {
  becomePartner(s, who.id, who.name, closeness);
  sync(s);
  return Object.assign(open(s)!, extra);
}
// Ends one through the ordinary break-up rules, and remembers how.
export function part(s: Life, text: string, how: Ending) {
  sync(s);
  const m = open(s)!;
  const id = m.id;
  const { third } = begin(s);
  endRelationship(s, text);
  sync(s);
  m.how = how;
  if (third && how === "leftyou")
    note(s, `${third.name} helped them carry the boxes, and got in the van.`);
  // Nobody sends you back to someone who frightened you.
  const ex = s.exes?.find((e) => e.id === id);
  if (ex && m.nature === "grip") {
    ex.temper = "bitter";
    ex.seen = true;
  }
}
export function bury(s: Life) {
  sync(s);
  losePartner(s);
  sync(s);
}
export function wed(s: Life, id?: "vows:quiet" | "vows:hall") {
  marry(s, id);
  sync(s);
}
export { engage };

type Changes = Partial<
  Record<
    | "cheer"
    | "close"
    | "trust"
    | "strain"
    | "hope"
    | "talk"
    | "cash"
    | "tire"
    | "pal"
    | "shape",
    number
  >
> & { deed?: string; name?: string; due?: string };
// Most answers change a few feelings and leave a line in the journal.
export function so(s: Life, c: Changes, text: string) {
  const l = begin(s);
  const peer = s.people.peer;
  const m = open(s);
  const add = (n: number, by = 0) => clamp(Math.round(n + by));
  s.mood = add(s.mood, c.cheer);
  s.fitness = add(s.fitness, c.shape);
  peer.closeness = add(peer.closeness, c.close);
  peer.trust = add(peer.trust, c.trust);
  s.people.friend.trust = add(s.people.friend.trust, c.pal);
  l.hope = add(l.hope, c.hope);
  l.talk = add(l.talk, c.talk);
  if (m) m.strain = add(m.strain, c.strain);
  if (c.cash) s.cash += c.cash;
  if (c.tire) s.energy = Math.max(0, s.energy - c.tire);
  if (c.deed) deed(s, c.deed, c.name);
  if (c.due) due(s, c.due);
  note(s, text);
}

// Whether what they most wanted has happened, or stopped being possible.
export const content = (s: Life, m: Match) =>
  !!m.done ||
  (m.want === "wed" && married(s)) ||
  (m.want === "child" && (children(s).length > 0 || s.age >= 48));
// Whether you’re doing the one thing they said they couldn’t live with.
export function crossed(s: Life, m: Match) {
  switch (m.limit) {
    case "lies":
      return (
        !s.lovers?.open && (!!s.lovers?.affair || (s.lovers?.risk ?? 0) >= 30)
      );
    case "crime":
      return !!s.crime && (inside(s) || onRun(s) || s.crime.heat >= 40);
    case "absence":
      return s.memories.some((k) => /^peer:apart[23]$/.test(k));
    case "habit":
      return [s.habits?.drink, s.habits?.drugs, s.habits?.gambling].some(
        (h) => h?.hooked,
      );
    case "debt":
      return s.cash < -2000;
    case "public":
      return (s.loveLife?.talk ?? 0) >= 60;
  }
}
export const wealth = (m: { trade: Trade; secret: Secret }) =>
  m.secret === "rich" ? 3 : trades[m.trade][1];

// People around your love life. The same ones stay for the whole of it.
export const cast = (s: Life) => ({
  pal: pickBy(s, "pal", ["Hollis", "Zadie", "Percy", "Clem"]),
  counsellor: pickBy(s, "counsellor", [
    "Ms Gwendolyn",
    "Dr Anders",
    "Mr Sable",
  ]),
  aunt: pickBy(s, "aunt", ["Aunt Beryl", "Aunt Ottoline", "Uncle Magnus"]),
});
export const inlaw = (s: Life, id = activeId(s)) =>
  pickBy(s, "inlaw:" + id, ["Lorraine", "Viktor", "Lenka", "Barnaby"]);
export const parentOf = (s: Life) =>
  familyParents(s).find((p) => s.age < s.people[p].lostAt);
