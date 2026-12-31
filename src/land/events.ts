import { quietYear } from "../storyMix";
import type { Offence } from "../crime/state";
import { away } from "../crime/state";
import type { Choice, Life } from "../life";
import { children } from "../relationships/parenting";
import { clamp, familyParents, money } from "../relationships/shared";
import { afterStories } from "./after";
import { crossStories } from "./cross";
import { groundStories } from "./ground";
import { homeStories } from "./home";
import { idleStories } from "./idle";
import {
  bankWays,
  baronWays,
  beastWays,
  farmer,
  grudges,
  handWays,
  type Kind,
} from "./kinds";
import {
  add,
  arises,
  available,
  begin,
  chance,
  charge,
  coax,
  deed,
  did,
  finish,
  first,
  helped,
  keenness,
  landless,
  later,
  mixed,
  mostDebt,
  mostOwed,
  offend,
  percent,
  wins,
  working,
  worth,
  type End,
} from "./state";
import { valleyStories } from "./valley";

export type Changes = {
  craft?: number;
  soil?: number;
  step?: number;
  feud?: number;
  hand?: number;
  faith?: number;
  grip?: number;
  love?: number;
  price?: number;
  // What every child thinks of the place.
  keen?: number;
  // Borrowed from the bank, or from next door.
  debt?: number;
  owed?: number;
  cheer?: number;
  skill?: number;
  shape?: number;
  tire?: number;
  // Money that has nothing to do with the farm, and money that has.
  cash?: number;
  crop?: number;
  peer?: number;
  old?: number;
  folks?: number;
  deed?: string;
  who?: string;
  due?: [key: string, years: number];
  end?: End;
  heat?: [kind: Offence, by: number];
  arrest?: [kind: Offence, evidence: number];
  do?: () => void;
};
export type Answer = {
  // A null label hides an answer that isn’t possible in this life.
  label: string | null;
  cost?: number;
  tire?: number;
  odds?: number;
  good: [Changes, string];
  bad?: [Changes, string];
};
type Stake = { cost?: number; tire?: number };
export const a = (
  label: string | null,
  { cost, tire, ...change }: Changes & { cost?: number },
  text: string,
): Answer => ({ label, cost, tire, good: [change, text] });
export const bet = (
  label: string | null,
  odds: number,
  stake: Stake,
  good: [Changes, string],
  bad: [Changes, string],
): Answer => ({ label, ...stake, odds: percent(odds), good, bad });

export function context(s: Life) {
  const l = begin(s);
  const o = l.on;
  const past = l.past.at(-1);
  const kids = children(s).filter((k) => k.age >= 5);
  const kid = kids[0];
  // The child who’d take it, if there is one.
  const grown = kids.filter((k) => k.age >= 16);
  const eager = [...grown].sort(
    (x, y) => keenness(s, y.id) - keenness(s, x.id),
  )[0];
  return {
    s,
    l,
    o,
    kind: o?.kind ?? past?.kind,
    farm: o?.name ?? past?.name ?? "the farm",
    crop: farmer(o?.kind ?? past?.kind ?? "small").short,
    foe: l.foe.name,
    f: first(l.foe.name),
    near: l.foe.as === "next",
    hand: l.hand.name,
    helped: helped(s),
    bank: l.bank.name,
    b: first(l.bank.name),
    baron: l.baron.name,
    r: first(l.baron.name),
    beast: o?.beast.name ?? past?.beast ?? "the animal",
    sort: farmer(o?.kind ?? past?.kind ?? "small").beast,
    alive: !!o && o.beast.gone === undefined,
    ways: {
      foe: grudges[l.foe.way],
      hand: handWays[l.hand.way],
      bank: bankWays[l.bank.way],
      baron: baronWays[l.baron.way],
      beast: o ? beastWays[o.beast.way] : "",
    },
    partner: s.dating ? s.people.peer.name : "",
    friend: s.people.friend.name,
    parent: familyParents(s)
      .filter((id) => s.people[id].lostAt > s.age)
      .map((id) => s.people[id].name)[0],
    kid,
    eager,
    keen: eager ? keenness(s, eager.id) : 0,
    working: working(s),
    held: o ? s.age - o.from : 0,
    did: (key: string) => !!did(s, key),
    name: (key: string, otherwise = "somebody") =>
      did(s, key)?.name ?? otherwise,
    ago: (key: string) => years(s.age - (did(s, key)?.age ?? s.age)),
    was: (kind: Kind) => l.past.filter((p) => p.kind === kind).at(-1),
    ended: (how: End) => l.past.filter((p) => p.how === how).at(-1),
    since: (age?: number) => years(s.age - (age ?? s.age)),
    // Odds that lean on what you know about it.
    know: (base: number) => percent(base + (l.craft - 40) * 0.35),
  };
}
export const years = (n: number) => (n <= 1 ? "a year" : `${n} years`);
export type Context = ReturnType<typeof context>;
export type Scene = {
  title: string;
  text: string;
  answers: Record<string, Answer>;
};
export type Story = {
  // Forced scenes only come from something you did.
  forced?: boolean;
  // While you’re on the land, any time afterwards, either, or to somebody who never has been.
  at?: "on" | "after" | "any" | "idle";
  kind?: Kind;
  // Needs actual fields.
  acres?: boolean;
  step?: number;
  // The share of lives that include it, then the chance each year it fits.
  odds?: number;
  yearly?: number;
  when?: (c: Context) => boolean;
  scene: (c: Context) => Scene;
};
let made: Record<string, Story> | undefined;
export const stories = (): Record<string, Story> =>
  (made ??= {
    ...groundStories,
    ...valleyStories,
    ...homeStories,
    ...crossStories,
    ...afterStories,
    ...idleStories,
  });

export function fits(s: Life, x: Story) {
  if (!available(s)) return false;
  const l = s.land;
  const at = x.at ?? "on";
  if (at === "idle")
    return (
      !l?.past.length && !l?.on && s.age >= 21 && (!x.when || !!when(s, x))
    );
  if (!l || (at === "on" ? !l.on : at === "after" && !l.past.length))
    return false;
  return (
    (at !== "on" ||
      (l.on!.step >= (x.step ?? 0) &&
        (!x.kind || x.kind === l.on!.kind) &&
        (!x.acres || !landless(l.on!)))) &&
    (!x.when || when(s, x))
  );
}
// Looking shouldn’t leave a mark on a life that has never been near a farm.
function when(s: Life, x: Story) {
  const had = !!s.land;
  const yes = x.when!(context(s));
  if (!had) delete s.land;
  return yes;
}
function label(s: Life, x: Answer) {
  if (x.label === null) return null;
  if ((x.cost ?? 0) > Math.max(0, s.cash) || (x.tire ?? 0) > s.energy)
    return null;
  const bad = x.bad?.[0];
  const lose = -((bad?.cash ?? 0) + (bad?.crop ?? 0));
  const [good] = x.good;
  return [
    x.label,
    x.odds === undefined
      ? ""
      : `${x.odds}%` +
        (bad?.arrest
          ? ", or you’re charged"
          : lose > 0
            ? `, or it costs ${money(lose)}`
            : ""),
    x.cost ? money(x.cost) : "",
    good.debt && good.debt > 0 ? `${money(good.debt)} on the loan` : "",
    good.arrest ? "you’ll be charged" : "",
    x.tire ? x.tire + " energy" : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function present(s: Life, key: string): Choice | null {
  if (!Object.hasOwn(stories(), key)) return null;
  const { title, text, answers } = stories()[key].scene(context(s));
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([reply, x]) => {
        const words = label(s, x);
        return words === null ? [] : [[`land:ev:${key}:${reply}`, words]];
      }),
    ),
  };
}
export function so(s: Life, c: Changes) {
  const l = begin(s);
  const o = l.on;
  const learned = c.craft ?? 0;
  l.craft = add(
    l.craft,
    learned > 0 ? Math.max(1, learned * (1 - l.craft / 110)) : learned,
  );
  l.foe.feud = add(l.foe.feud, c.feud);
  l.hand.bond = add(l.hand.bond, c.hand);
  l.bank.faith = add(l.bank.faith, c.faith);
  l.baron.grip = add(l.baron.grip, c.grip);
  if (o) {
    o.soil = add(o.soil, c.soil);
    o.beast.love = add(o.beast.love, c.love);
    o.step = Math.min(4, Math.max(0, o.step + (c.step ?? 0)));
    o.price = Math.round(Math.min(300, Math.max(20, o.price + (c.price ?? 0))));
    o.debt = Math.min(mostDebt, Math.max(0, o.debt + (c.debt ?? 0)));
    o.owed = Math.min(mostOwed, Math.max(0, o.owed + (c.owed ?? 0)));
    o.made += c.crop ?? 0;
  }
  if (c.keen)
    for (const k of children(s).filter((k) => k.age >= 4))
      coax(s, k.id, c.keen);
  s.mood = add(s.mood, c.cheer);
  s.skill = add(s.skill, c.skill);
  s.fitness = add(s.fitness, c.shape);
  s.energy = clamp(s.energy - (c.tire ?? 0));
  s.cash += (c.cash ?? 0) + (c.crop ?? 0);
  if (c.peer && s.dating)
    s.people.peer.trust = add(s.people.peer.trust, c.peer);
  s.people.friend.trust = add(s.people.friend.trust, c.old);
  if (c.folks)
    for (const id of familyParents(s))
      if (s.people[id].lostAt > s.age)
        s.people[id].trust = add(s.people[id].trust, c.folks);
  if (c.deed) deed(s, c.deed, c.who);
  if (c.due) later(s, ...c.due);
  if (c.heat) offend(s, ...c.heat);
  c.do?.();
  if (c.end) finish(s, c.end);
  if (c.arrest) charge(s, ...c.arrest);
}
export function answer(s: Life, key: string, reply: string) {
  if (!Object.hasOwn(stories(), key)) return false;
  const { answers } = stories()[key].scene(context(s));
  if (!Object.hasOwn(answers, reply)) return false;
  const x = answers[reply];
  if (label(s, x) === null) return false;
  const [change, text] =
    x.bad && !wins(s, `bet:${key}:${reply}`, x.odds!) ? x.bad : x.good;
  s.cash -= x.cost ?? 0;
  s.energy -= x.tire ?? 0;
  const at = s.log.length;
  so(s, change);
  // The answer reads first, then whatever it set off.
  s.log.splice(at, 0, { age: s.age, text });
  return true;
}
// Sells up to somebody and settles what’s owed, from inside a scene.
export const sell = (s: Life, how: End, times: number) => () => {
  const o = s.land!.on!;
  const got = Math.max(0, Math.round(worth(s) * times) - o.debt - o.owed);
  s.cash += got;
  finish(s, how);
};
export function show(s: Life, key: string) {
  const l = begin(s);
  if (!l.seen.includes(key) && l.seen.length < 200) l.seen.push(key);
  return present(s, key);
}

// Anything new that could happen, for somebody who goes looking.
export const around = (s: Life) =>
  s.land?.on
    ? Object.keys(stories()).filter((key) => {
        const x = stories()[key];
        return (
          !x.forced &&
          (x.at ?? "on") === "on" &&
          !s.land!.seen.includes(key) &&
          fits(s, x)
        );
      })
    : [];
export function lookFor(s: Life) {
  const all = around(s);
  return all.length
    ? show(s, all[Math.floor(chance(s, "around") * all.length)])
    : null;
}

// Called on a birthday with nothing else waiting. A full year holds back the quieter stages.
export function landBirthday(s: Life, full = false): Choice | null {
  const l = s.land;
  if (!l || away(s) || !available(s) || !mixed(s)) return null;
  // Something later life has already promised comes first.
  if (s.late?.due.length) return null;
  const turn = (key: string) => {
    l.last = s.age;
    return show(s, key);
  };
  for (const d of [...l.due]) {
    if (d.age > s.age) continue;
    l.due.splice(l.due.indexOf(d), 1);
    const x = Object.hasOwn(stories(), d.key) ? stories()[d.key] : undefined;
    if (x && fits(s, x)) return turn(d.key);
  }
  if (!l.on && !l.past.length) return null;
  const at = l.on ? "on" : "after";
  if (
    at === "after" &&
    (full || s.age - (l.last ?? 0) < 5 || chance(s, "pace") >= 0.25)
  )
    return null;
  if (quietYear(s, at === "on")) return null;
  if (at === "on" && chance(s, "pace") >= 0.9) return null;
  const open = (keen: number) =>
    Object.entries(stories()).filter(
      ([key, x]) =>
        !x.forced &&
        (x.at ?? "on") === at &&
        fits(s, x) &&
        arises(
          s,
          key,
          x.kind ? 0.95 : (x.odds ?? 0.7),
          (x.yearly ?? 0.4) * keen,
        ),
    );
  let ready = open(1);
  if (!ready.length && at === "on") ready = open(2);
  if (!ready.length) return null;
  const own = ready.filter(([, x]) => x.kind);
  const pool = own.length && chance(s, "own") < 0.55 ? own : ready;
  return turn(pool[Math.floor(chance(s, "order") * pool.length)][0]);
}
// Somebody who never goes near a farm might get one brush with one, or none. It waits for a year with nothing else in it.
export function landBrush(s: Life): Choice | null {
  if (!mixed(s) || s.land || chance(s, "brush") >= 0.03) return null;
  const ready = Object.keys(stories()).filter((key) => {
    const x = stories()[key];
    return x.at === "idle" && fits(s, x) && arises(s, key, x.odds!, x.yearly!);
  });
  return ready.length
    ? show(s, ready[Math.floor(chance(s, "order") * ready.length)])
    : null;
}
