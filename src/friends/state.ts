import type { Life } from "../life";
import { current as overseas } from "../abroad/state";
import { communal } from "../belief/state";
import { inside, onRun } from "../crime/state";
import { children } from "../relationships/parenting";
import { clamp } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";
import {
  causes,
  flaws,
  foes,
  jobs,
  names,
  natures,
  secrets,
  spouses,
  wards,
  ways,
  wishes,
  type Cause,
  type Flaw,
  type Job,
  type Nature,
  type Secret,
  type Way,
  type Wish,
} from "./people";

export const mateAge = 19;
// Your school friend is in the circle too, under this ID. Their closeness stays in People.
export const oldId = "old";
export const most = 6;
const facts = ["flaw", "wish", "secret"] as const;
export type Fact = (typeof facts)[number];
const leavings = ["drift", "row", "left", "outgrown", "foe", "died"] as const;
export type Leaving = (typeof leavings)[number];
export type Deed = { key: string; age: number; name?: string };
export type Mate = {
  id: string;
  name: string;
  met: number;
  nature: Nature;
  job: Job;
  wish: Wish;
  flaw: Flaw;
  secret: Secret;
  // How close you are, and how much they hold against you. 0 to 100.
  bond: number;
  sore: number;
  // 0 broke to 3 rich.
  cash: number;
  known: Fact[];
  place?: "away" | "inside";
  spouse?: string;
  ill?: number;
  // What their own life has done without asking you.
  past: Deed[];
  gone?: { age: number; how: Leaving };
};
const endings = [
  "won",
  "ruin",
  "tired",
  "court",
  "peace",
  "friends",
  "died",
] as const;
export type Ending = (typeof endings)[number];
export type Foe = {
  name: string;
  why: Cause;
  since: number;
  // How hot it runs, and who’s ahead. 50 is level.
  heat: number;
  score: number;
  // What it has cost you so far.
  cost: number;
  moves: number;
  // The mate they used to be.
  mate?: string;
  over?: { age: number; how: Ending };
};
export type Friends = {
  since: number;
  way?: Way;
  ways: Partial<Record<Way, number>>;
  mates: Mate[];
  // Pairs who aren’t speaking.
  rifts: [string, string][];
  // The group stopped being a group.
  split?: number;
  // The last one is the one you have now, unless it’s over.
  foes: Foe[];
  // How lonely you are, 0 to 100.
  lone: number;
  shack?: { with: string; since: number };
  tontine?: { since: number; pot: number };
  ward?: {
    name: string;
    from: string;
    since: number;
    was: number;
    left?: number;
  };
  deeds: Deed[];
  seen: string[];
  // Scenes that must come next, as key or key@person.
  due: string[];
  last?: number;
  tried?: number;
};

const whole = (n: unknown, max = 100): n is number =>
  Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max;
const only = (o: unknown, keys: string) =>
  !!o &&
  typeof o === "object" &&
  !Array.isArray(o) &&
  Object.keys(o).every((k) => keys.split(" ").includes(k));
const from = (table: object, k: unknown) =>
  typeof k === "string" && Object.hasOwn(table, k);
const word = (x: unknown, max = 80) =>
  typeof x === "string" && x.length > 0 && x.length <= max;
const list = (x: unknown, max: number, ok: (k: unknown) => boolean) =>
  Array.isArray(x) && x.length <= max && x.every(ok);
// An enemy you end up friends with joins the circle under a number of their own.
const isMate = (id: unknown) =>
  id === oldId ||
  from(names, id) ||
  (typeof id === "string" && /^foe\d$/.test(id));
export function validFriends(s: Life) {
  const f = s.friends;
  if (f === undefined) return true;
  if (!f || typeof f !== "object" || s.age < mateAge) return false;
  const age = (n: unknown) => whole(n, s.age) && n >= mateAge;
  const maybe = (n: unknown) => n === undefined || age(n);
  const deeds = (x: unknown, max: number) =>
    list(x, max, (d) => {
      const it = d as Deed;
      return (
        only(d, "key age name") &&
        word(it.key) &&
        age(it.age) &&
        (it.name === undefined || word(it.name))
      );
    });
  const ids = Array.isArray(f.mates) ? f.mates.map((m) => m?.id) : [];
  return (
    only(
      f,
      "since way ways mates rifts split foes lone shack tontine ward deeds seen due last tried",
    ) &&
    age(f.since) &&
    (f.way === undefined || from(ways, f.way)) &&
    only(f.ways, Object.keys(ways).join(" ")) &&
    Object.values(f.ways).every((n) => whole(n, s.age - mateAge + 1)) &&
    whole(f.lone) &&
    list(f.mates, Object.keys(names).length + 6, (x) => {
      const m = x as Mate;
      return (
        only(
          m,
          "id name met nature job wish flaw secret bond sore cash known place spouse ill past gone",
        ) &&
        isMate(m.id) &&
        word(m.name) &&
        whole(m.met, s.age) &&
        from(natures, m.nature) &&
        from(jobs, m.job) &&
        from(wishes, m.wish) &&
        from(flaws, m.flaw) &&
        from(secrets, m.secret) &&
        whole(m.bond) &&
        whole(m.sore) &&
        whole(m.cash, 3) &&
        list(m.known, 3, (k) => facts.includes(k as Fact)) &&
        (m.place === undefined || m.place === "away" || m.place === "inside") &&
        (m.spouse === undefined || word(m.spouse)) &&
        maybe(m.ill) &&
        deeds(m.past, 60) &&
        (m.gone === undefined ||
          (only(m.gone, "age how") &&
            age(m.gone.age) &&
            leavings.includes(m.gone.how)))
      );
    }) &&
    new Set(ids).size === ids.length &&
    ids.includes(oldId) &&
    list(
      f.rifts,
      60,
      (p) =>
        Array.isArray(p) &&
        p.length === 2 &&
        p[0] !== p[1] &&
        p.every((id) => ids.includes(id)),
    ) &&
    maybe(f.split) &&
    list(f.foes, 12, (x) => {
      const e = x as Foe;
      return (
        only(e, "name why since heat score cost moves mate over") &&
        word(e.name) &&
        from(causes, e.why) &&
        age(e.since) &&
        whole(e.heat) &&
        whole(e.score) &&
        whole(e.cost, 100_000_000) &&
        whole(e.moves, 1000) &&
        (e.mate === undefined || ids.includes(e.mate)) &&
        (e.over === undefined ||
          (only(e.over, "age how") &&
            age(e.over.age) &&
            endings.includes(e.over.how)))
      );
    }) &&
    // Only the latest can still be going on.
    f.foes.slice(0, -1).every((e) => !!e.over) &&
    (f.shack === undefined ||
      (only(f.shack, "with since") &&
        ids.includes(f.shack.with) &&
        age(f.shack.since))) &&
    (f.tontine === undefined ||
      (only(f.tontine, "since pot") &&
        age(f.tontine.since) &&
        whole(f.tontine.pot, 10_000_000))) &&
    (f.ward === undefined ||
      (only(f.ward, "name from since was left") &&
        word(f.ward.name) &&
        word(f.ward.from) &&
        age(f.ward.since) &&
        whole(f.ward.was, 17) &&
        maybe(f.ward.left))) &&
    deeds(f.deeds, 200) &&
    list(f.seen, 300, (k) => word(k, 60)) &&
    list(f.due, 20, (k) => word(k, 60)) &&
    maybe(f.last) &&
    maybe(f.tried)
  );
}

export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export const cheer = (s: Life, by: number) => {
  s.mood = clamp(Math.round(s.mood + by));
};
// Saves from before the story mix, and the shared starter life, only get what they start themselves.
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const chance = (s: Life, tag: string) => yearRoll(s, "mate:" + tag);
export const wins = (s: Life, tag: string, odds: number) =>
  chance(s, tag) * 100 < odds;
export const percent = (n: number) => Math.round(Math.min(90, Math.max(5, n)));
export function arises(s: Life, key: string, odds: number, yearly: number) {
  return (
    !s.friends?.seen.includes(key) &&
    roll(s.seed, "mate:" + key) < odds &&
    chance(s, key) < yearly
  );
}
const pickBy = <T>(s: Life, tag: string, all: readonly T[]) =>
  all[Math.floor(roll(s.seed, "mate:" + tag) * all.length)];
const keys = <T extends object>(table: T) => Object.keys(table) as (keyof T)[];

function person(s: Life, id: string, name: string, met: number): Mate {
  const job = pickBy(s, "job:" + id, keys(jobs));
  return {
    id,
    name,
    met,
    nature: pickBy(s, "nature:" + id, keys(natures)),
    job,
    wish: pickBy(s, "wish:" + id, keys(wishes)),
    flaw: pickBy(s, "flaw:" + id, keys(flaws)),
    secret: pickBy(s, "secret:" + id, keys(secrets)),
    bond: 45,
    sore: 0,
    cash: jobs[job][1],
    known: [],
    past: [],
  };
}
export function begin(s: Life): Friends {
  return (s.friends ??= {
    since: s.age,
    ways: {},
    mates: [
      {
        ...person(s, oldId, s.people.friend.name, 5),
        // They were there for all of it, so there’s nothing left to find out.
        secret: "none",
        known: ["flaw", "secret"],
      },
    ],
    rifts: [],
    foes: [],
    lone: 30,
    deeds: [],
    seen: [],
    due: [],
  });
}
export function deed(s: Life, key: string, name?: string) {
  const f = begin(s);
  if (f.deeds.length < 200)
    f.deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const did = (s: Life, key: string) =>
  s.friends?.deeds.filter((d) => d.key === key).at(-1);
// Years since something, or -1.
export const since = (s: Life, key: string) => {
  const d = did(s, key);
  return d ? s.age - d.age : -1;
};
export function due(s: Life, key: string) {
  const f = begin(s);
  if (!f.due.includes(key) && f.due.length < 20) f.due.push(key);
}

export const isOld = (m: Mate) => m.id === oldId;
export const bond = (s: Life, m: Mate) =>
  isOld(m) ? s.people.friend.closeness : m.bond;
export function tie(s: Life, m: Mate, by: number) {
  if (isOld(m)) {
    const f = s.people.friend;
    f.closeness = clamp(Math.round(f.closeness + by));
  } else m.bond = clamp(Math.round(m.bond + by));
}
export const mate = (s: Life, id: string) =>
  s.friends?.mates.find((m) => m.id === id);
// The people you’ve gathered since school, wherever they are now.
export const pals = (s: Life) =>
  (s.friends?.mates ?? []).filter((m) => !isOld(m) && !m.gone);
// Those who could come round tonight.
export const near = (s: Life) => pals(s).filter((m) => !m.place);
export const old = (s: Life) => mate(s, oldId)!;
export const onTerms = (s: Life) => s.people.friend.trust >= 20;
export const circle = (s: Life) => [
  ...(s.friends && onTerms(s) ? [old(s)] : []),
  ...pals(s),
];
export const lost = (s: Life) => (s.friends?.mates ?? []).filter((m) => m.gone);
export const dead = (s: Life) => lost(s).filter((m) => m.gone!.how === "died");
export const closest = (s: Life, not?: Mate) =>
  near(s)
    .filter((m) => m !== not)
    .sort((a, b) => b.bond - a.bond)[0] as Mate | undefined;
export const has = (m: Mate, key: string) =>
  m.past.filter((d) => d.key === key).at(-1);
export const lately = (s: Life, m: Mate, key: string, years = 3) => {
  const d = has(m, key);
  return !!d && s.age - d.age <= years;
};
export function mark(s: Life, m: Mate, key: string) {
  if (m.past.length < 60) m.past.push({ key, age: s.age });
}
// Some are a little older than you.
export const ageOf = (s: Life, m: Mate) =>
  s.age + Math.floor(roll(s.seed, "mate:gap:" + m.id) * 11) - 3;

// Nobody in the circle shares a name with anyone else in this life.
function taken(s: Life) {
  return new Set(
    [
      s.name,
      ...Object.values(s.people).map((p) => p.name),
      ...(s.connections?.others ?? []).map((o) => o.person.name),
      ...children(s).map((c) => c.name),
      s.sibling?.name,
      s.lovers?.affair?.name,
      s.friends?.ward?.name,
      s.raising?.kids.step?.guest?.name,
      s.raising?.kids.foster?.guest?.name,
    ].map((n) => n?.split(" ")[0]),
  );
}
export function strangers(s: Life) {
  const used = taken(s);
  return keys(names)
    .filter((id) => !mate(s, id) && !used.has(names[id]))
    .sort(
      (a, b) =>
        roll(s.seed, "mate:order:" + a) - roll(s.seed, "mate:order:" + b),
    )
    .map((id) => person(s, id, names[id], s.age));
}
export const room = (s: Life) =>
  pals(s).length < most && strangers(s).length > 0;
export function join(s: Life, who: Mate, close = 45) {
  begin(s).mates.push({ ...who, met: s.age, bond: close });
  return mate(s, who.id)!;
}
const pair = (a: string, b: string) => (p: [string, string]) =>
  p.includes(a) && p.includes(b);
export const odd = (s: Life, a: Mate, b: Mate) =>
  !!s.friends?.rifts.some(pair(a.id, b.id));
export function rift(s: Life, a: Mate, b: Mate) {
  const f = begin(s);
  if (!odd(s, a, b) && f.rifts.length < 60) f.rifts.push([a.id, b.id]);
}
export function mend(s: Life, a: Mate, b: Mate) {
  const f = begin(s);
  f.rifts = f.rifts.filter((p) => !pair(a.id, b.id)(p));
}
// What two of your friends think of each other. They’ve each told you, in confidence.
const clash: Partial<Record<Nature, Nature[]>> = {
  blunt: ["soft", "grand"],
  soft: ["blunt", "sly"],
  wild: ["nervy", "steady"],
  dry: ["grand"],
  grand: ["dry", "blunt"],
  nervy: ["wild"],
  steady: ["wild", "sly"],
  sly: ["steady", "soft"],
};
export function regard(s: Life, a: Mate, b: Mate) {
  const [x, y] = [a, b].sort((p, q) => (p.id < q.id ? -1 : 1));
  return clamp(
    Math.round(
      20 +
        roll(s.seed, `mate:regard:${x.id}:${y.id}`) * 70 -
        (clash[a.nature]?.includes(b.nature) ? 15 : 0) -
        (odd(s, a, b) ? 40 : 0),
    ),
  );
}
export function pairs(s: Life) {
  const all = circle(s).filter((m) => !m.place);
  return all.flatMap((a, i) => all.slice(i + 1).map((b) => [a, b] as const));
}
export const feud = (s: Life) => pairs(s).find(([a, b]) => odd(s, a, b));

export function drop(s: Life, m: Mate, how: Leaving) {
  const f = begin(s);
  m.gone = { age: s.age, how };
  if (how !== "died") delete m.place;
  f.rifts = f.rifts.filter((p) => !p.includes(m.id));
  if (f.shack?.with === m.id && how !== "died") {
    // Half a shack is still money.
    s.cash += shackStake;
    delete f.shack;
    note(s, `${m.name} bought you out of the shack, through a solicitor.`);
  }
}
export function back(s: Life, m: Mate, close: number) {
  delete m.gone;
  delete m.place;
  m.bond = clamp(close);
  m.sore = 0;
  mark(s, m, "back");
}
export const shackStake = 9000;
export const wardCost = 2500;
export const wardAge = (s: Life) => {
  const w = s.friends?.ward;
  return w ? w.was + s.age - w.since : 0;
};
// A child left while their parent’s in prison still has a parent.
export const living = (s: Life, name: string) =>
  pals(s).some((m) => m.name === name);
// As old as the baby you were told about, in years.
export const leftAt = (s: Life, m?: Mate) => {
  const born = m && mixed(s) ? has(m, "kid")?.age : undefined;
  return born === undefined ? 7 : Math.max(4, Math.min(14, s.age - born));
};
export const wardName = (s: Life) => {
  const used = taken(s);
  return wards.find((n) => !used.has(n)) ?? "Edwin";
};
export function wed(s: Life, m: Mate) {
  const used = new Set([...taken(s), ...begin(s).mates.map((x) => x.spouse)]);
  // Nobody meets the same person twice by reversing into them.
  if (mixed(s))
    for (const n of spouses)
      if (s.log.some((x) => x.text.includes(n))) used.add(n);
  const free = spouses.filter((n) => !used.has(n));
  m.spouse = pickBy(s, "spouse:" + m.id, free.length ? free : spouses);
}

export const foe = (s: Life) => {
  const e = s.friends?.foes.at(-1);
  return e && !e.over ? e : undefined;
};
export const feuds = (s: Life) => s.friends?.foes ?? [];
export const short = (e: { name: string }) => e.name.split(" ")[0];
// Whoever is about to become a problem.
export const nextFoe = (s: Life) => {
  const used = new Set(feuds(s).map((e) => e.name));
  const free = foes.filter((n) => !used.has(n));
  return free.length ? pickBy(s, "foe:" + used.size, free) : undefined;
};
export const canHate = (s: Life) =>
  !foe(s) && feuds(s).length < 5 && !!nextFoe(s);
export function hate(s: Life, why: Cause, was?: Mate) {
  const f = begin(s);
  const e: Foe = {
    name: was?.name ?? nextFoe(s)!,
    why,
    since: s.age,
    heat: 45,
    score: 50,
    cost: 0,
    moves: 0,
    ...(was ? { mate: was.id } : {}),
  };
  if (was) drop(s, was, "foe");
  f.foes.push(e);
  return e;
}
export function settle(s: Life, how: Ending) {
  const e = foe(s);
  if (!e) return;
  e.over = { age: s.age, how };
  deed(s, "foe:" + how, e.name);
  const f = begin(s);
  f.due = f.due.filter((k) => !k.startsWith("foe-"));
  if (e.mate && how === "died") mate(s, e.mate)!.gone!.how = "died";
}
// You were wrong about each other, or right, and it didn’t matter.
export function befriend(s: Life) {
  const e = foe(s);
  if (!e) return;
  const was = e.mate ? mate(s, e.mate) : undefined;
  if (was) back(s, was, 62);
  else {
    const id = "foe" + feuds(s).length;
    const m = join(s, person(s, id, short(e), s.age), 62);
    m.met = e.since;
  }
  settle(s, "friends");
}
// For the end of a life. Somebody you stopped fighting long ago, and never made it up with.
export function grudge(s: Life) {
  const cold = feuds(s).filter(
    (e) =>
      !!e.over &&
      ["won", "tired", "court"].includes(e.over.how) &&
      s.age - e.over.age >= 6,
  );
  // Once it’s been settled, it was always about the same person.
  const settled = s.late?.deeds.find((d) => d.key === "grudge")?.name;
  const e = settled ? cold.find((x) => x.name === settled) : cold.at(-1);
  return e && { name: e.name, why: causes[e.why] };
}

// In another country, or behind somebody else’s gate.
export const far = (s: Life) => !!overseas(s) || communal(s);
export const caged = (s: Life) => inside(s);
export const hiding = (s: Life) => onRun(s);

export type Changes = Partial<
  Record<
    | "bond"
    | "sore"
    | "all"
    | "lone"
    | "cheer"
    | "cash"
    | "tire"
    | "heat"
    | "score"
    | "old"
    | "peer"
    | "shape",
    number
  >
> & { deed?: string; name?: string; due?: string; do?: () => void };
// Most answers change a few feelings and leave a line in the journal.
export function so(s: Life, c: Changes, m?: Mate) {
  const f = begin(s);
  const e = foe(s);
  const add = (n: number, by = 0) => clamp(Math.round(n + by));
  s.mood = add(s.mood, c.cheer);
  s.fitness = add(s.fitness, c.shape);
  f.lone = add(f.lone, c.lone);
  if (c.cash) s.cash += c.cash;
  if (c.tire) s.energy = Math.max(0, s.energy - c.tire);
  if (c.peer && s.dating)
    s.people.peer.trust = add(s.people.peer.trust, c.peer);
  s.people.friend.trust = add(s.people.friend.trust, c.old);
  if (m) {
    if (c.bond) tie(s, m, c.bond);
    m.sore = add(m.sore, c.sore);
  }
  if (c.all) for (const x of circle(s)) if (x !== m) tie(s, x, c.all);
  if (e) {
    e.heat = add(e.heat, c.heat);
    e.score = add(e.score, c.score);
    if (c.cash && c.cash < 0 && (c.heat || c.score)) e.cost -= c.cash;
  }
  if (c.deed) deed(s, c.deed, c.name ?? m?.name);
  if (c.due) due(s, c.due);
  c.do?.();
}
