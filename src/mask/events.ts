import { restYear } from "../storyMix";
import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { children } from "../relationships/parenting";
import { clamp, familyParents, money } from "../relationships/shared";
import { afterStories } from "./after";
import { coverStories } from "./cover";
import { crossStories } from "./cross";
import { fraudStories } from "./frauds";
import { heartStories } from "./hearts";
import { idleStories } from "./idle";
import {
  chumWays,
  hunterWays,
  kinds,
  markWays,
  posts,
  type Kind,
  type MarkWay,
} from "./kinds";
import {
  add,
  arises,
  available,
  begin,
  chance,
  charge,
  deed,
  did,
  elsewhere,
  employed,
  finish,
  first,
  later,
  metHunter,
  mixed,
  percent,
  reconcileCon,
  take,
  topics,
  wins,
  type End,
  type Topic,
} from "./state";

export type Changes = {
  gift?: number;
  fray?: number;
  close?: number;
  warm?: number;
  chum?: number;
  love?: number;
  cheer?: number;
  skill?: number;
  shape?: number;
  tire?: number;
  // Honest money, and money got by the lie, which the police take an interest in.
  cash?: number;
  take?: number;
  step?: number;
  peer?: number;
  old?: number;
  folks?: number;
  deed?: string;
  who?: string;
  due?: [key: string, years: number];
  end?: End;
  arrest?: boolean;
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
  { cost, ...change }: Changes & { cost?: number },
  text: string,
): Answer => {
  const { tire, ...rest } = change;
  return { label, cost, tire, good: [rest, text] };
};
export const bet = (
  label: string | null,
  odds: number,
  stake: Stake,
  good: [Changes, string],
  bad: [Changes, string],
): Answer => ({ label, ...stake, odds: percent(odds), good, bad });

export function context(s: Life) {
  const c = begin(s);
  const on = c.on;
  const last = c.past.at(-1);
  const kid = children(s).filter((k) => k.age >= 5)[0];
  const mark = on?.mark.name ?? last?.mark ?? "somebody";
  return {
    s,
    c,
    on,
    kind: on?.kind ?? last?.kind,
    alias: on?.name ?? last?.name ?? "somebody else",
    // The person you’re doing it to, the one helping and the one behind you.
    mark,
    m: first(mark),
    way: on?.mark.way,
    love: on?.mark.love ?? 0,
    chum: c.chum.name,
    k: first(c.chum.name),
    crew: c.chum.as === "in",
    hunter: c.hunter.name,
    h: first(c.hunter.name),
    post: posts[c.hunter.post],
    ways: {
      chum: chumWays[c.chum.way],
      hunter: hunterWays[c.hunter.way],
      mark: on ? markWays[on.mark.way] : "",
    },
    partner: s.dating ? s.people.peer.name : "",
    friend: s.people.friend.name,
    parent: familyParents(s)
      .filter((id) => s.people[id].lostAt > s.age)
      .map((id) => s.people[id].name)[0],
    // Whether your real father is still about.
    dad: familyParents(s).includes("dad") && s.people.dad.lostAt > s.age,
    kid: kid?.name,
    working: employed(s),
    did: (key: string) => (key === "met" ? metHunter(s) : !!did(s, key)),
    name: (key: string, otherwise = "somebody") =>
      did(s, key)?.name ?? otherwise,
    told: (topic: Topic) => on?.told.find((t) => t.topic === topic),
    // The last time you lived this lie, or did it to somebody like this.
    was: (kind: Kind) => c.past.filter((p) => p.kind === kind).at(-1),
    met: (way: MarkWay) => c.past.filter((p) => p.way === way).at(-1),
    // Odds that lean on how good you are, and how worn the story is.
    lie: (base: number) =>
      percent(base + (c.gift - 40) * 0.45 - ((on?.fray ?? 30) - 30) * 0.3),
  };
}
export type Context = ReturnType<typeof context>;
export type Scene = {
  title: string;
  text: string;
  answers: Record<string, Answer>;
};
export type Story = {
  // Forced scenes only come from something you did.
  forced?: boolean;
  // While you’re living a lie, any time afterwards, or to somebody who never has.
  at?: "on" | "after" | "idle";
  kind?: Kind;
  // The least far in you have to be.
  step?: number;
  // The share of lives that include it, then the chance each year it fits.
  odds?: number;
  yearly?: number;
  // Can happen again under another name.
  again?: boolean;
  when?: (c: Context) => boolean;
  scene: (c: Context) => Scene;
};
const table = (): Record<string, Story> => ({
  ...coverStories,
  ...crossStories,
  ...fraudStories,
  ...heartStories,
  ...afterStories,
  ...idleStories,
});
let made: Record<string, Story> | undefined;
export const stories = () => (made ??= table());

export function fits(s: Life, x: Story) {
  if (!available(s)) return false;
  const c = s.con;
  const at = x.at ?? "on";
  if (at === "idle") return !c?.past.length && !c?.on && s.age >= 21;
  if (!c || (at === "on" ? !c.on : !c.past.length)) return false;
  return (
    (at !== "on" ||
      (c.on!.step >= (x.step ?? 1) && (!x.kind || x.kind === c.on!.kind))) &&
    (!x.when || x.when(context(s)))
  );
}
function label(s: Life, x: Answer) {
  if (x.label === null) return null;
  if ((x.cost ?? 0) > Math.max(0, s.cash) || (x.tire ?? 0) > s.energy)
    return null;
  const bad = x.bad?.[0];
  return [
    x.label,
    x.odds === undefined
      ? ""
      : `${x.odds}%` +
        (bad?.arrest
          ? ", or you’re charged"
          : bad?.cash && bad.cash < 0
            ? `, or it costs ${money(-bad.cash)}`
            : ""),
    x.cost ? money(x.cost) : "",
    x.good[0].arrest ? "you’ll be charged" : "",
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
        return words === null ? [] : [[`mask:ev:${key}:${reply}`, words]];
      }),
    ),
  };
}
export function so(s: Life, c: Changes) {
  const con = begin(s);
  const on = con.on;
  // The better you are, the less there is left to learn.
  const learned = c.gift ?? 0;
  con.gift = add(
    con.gift,
    learned > 0 ? Math.max(1, learned * (1 - con.gift / 110)) : learned,
  );
  for (const key of ["close", "warm"] as const)
    con[key] = add(con[key], c[key]);
  con.chum.bond = add(con.chum.bond, c.chum);
  if (on) {
    on.fray = add(on.fray, c.fray);
    on.mark.love = add(on.mark.love, c.love);
    on.step = Math.min(4, Math.max(0, on.step + (c.step ?? 0)));
  }
  s.mood = add(s.mood, c.cheer);
  s.skill = add(s.skill, c.skill);
  s.fitness = add(s.fitness, c.shape);
  s.energy = clamp(s.energy - (c.tire ?? 0));
  s.cash += c.cash ?? 0;
  if (c.take) take(s, c.take);
  if (c.peer && s.dating)
    s.people.peer.trust = add(s.people.peer.trust, c.peer);
  s.people.friend.trust = add(s.people.friend.trust, c.old);
  if (c.folks)
    for (const id of familyParents(s))
      if (s.people[id].lostAt > s.age)
        s.people[id].trust = add(s.people[id].trust, c.folks);
  if (c.deed) deed(s, c.deed, c.who);
  if (c.due) later(s, ...c.due);
  c.do?.();
  if (c.end) finish(s, c.end);
  if (c.arrest) charge(s);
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
// Says something about yourself, which somebody will remember.
export const say = (c: Context, topic: Topic, said: string) => () => {
  c.on!.told.push({ topic, said, to: c.mark, age: c.s.age });
};
// Anything new that could happen, for somebody who goes looking.
export const around = (s: Life) =>
  s.con?.on
    ? Object.keys(stories()).filter((key) => {
        const x = stories()[key];
        return (
          !x.forced &&
          (x.at ?? "on") === "on" &&
          !s.con!.seen.includes(key) &&
          fits(s, x)
        );
      })
    : [];
export function show(s: Life, key: string) {
  const c = begin(s);
  const x = stories()[key];
  if (!x.again && !c.seen.includes(key) && c.seen.length < 200)
    c.seen.push(key);
  return present(s, key);
}
export function lookFor(s: Life) {
  const all = around(s);
  return all.length
    ? show(s, all[Math.floor(chance(s, "around") * all.length)])
    : null;
}

// Called on a birthday with nothing else waiting. A full year holds back the quieter stages.
export function conBirthday(s: Life, full = false): Choice | null {
  if (away(s) || elsewhere(s) || s.age < 18 || s.age >= s.end) return null;
  if (!mixed(s)) return null;
  // Something later life has already promised comes first.
  if (s.late?.due.length) return null;
  // A partner who left this year takes the second family’s scenes with them.
  if (s.con?.on?.kind === "double" && !s.dating) reconcileCon(s);
  const c = s.con;
  const turn = (key: string) => {
    begin(s).last = s.age;
    return show(s, key);
  };
  if (c)
    for (const d of [...c.due]) {
      if (d.age > s.age) continue;
      c.due.splice(c.due.indexOf(d), 1);
      const x = Object.hasOwn(stories(), d.key) ? stories()[d.key] : undefined;
      if (x && fits(s, x)) return turn(d.key);
    }
  if (!c || (!c.on && !c.past.length)) return null;
  const at = c.on ? "on" : "after";
  if (
    at === "after" &&
    (full || s.age - (c.last ?? 0) < 5 || chance(s, "pace") >= 0.3)
  )
    return null;
  if (at === "on" && (restYear(s, true) || chance(s, "pace") >= 0.9))
    return null;
  const open = (keen: number) =>
    Object.entries(stories()).filter(
      ([key, x]) =>
        !x.forced &&
        (x.at ?? "on") === at &&
        fits(s, x) &&
        arises(
          s,
          key,
          x.kind ? 0.9 : (x.odds ?? 0.65),
          (x.yearly ?? 0.5) * keen,
        ),
    );
  let ready = open(1);
  if (!ready.length && at === "on") ready = open(2);
  if (!ready.length) return null;
  const own = ready.filter(([, x]) => x.kind);
  const pool = own.length && chance(s, "own") < 0.55 ? own : ready;
  return turn(pool[Math.floor(chance(s, "order") * pool.length)][0]);
}
// Someone who never lies for a living might get one brush with it, or none. It waits for a year with nothing else in it.
export function conBrush(s: Life): Choice | null {
  const c = s.con;
  if (
    !mixed(s) ||
    c?.on ||
    c?.past.length ||
    c?.deeds.length ||
    c?.seen.length ||
    chance(s, "brush") >= 0.08
  )
    return null;
  const ready = Object.keys(stories()).filter((key) => {
    const x = stories()[key];
    return x.at === "idle" && fits(s, x) && arises(s, key, x.odds!, x.yearly!);
  });
  return ready.length
    ? show(s, ready[Math.floor(chance(s, "order") * ready.length)])
    : null;
}
