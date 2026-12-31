import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { children } from "../relationships/parenting";
import { clamp, currentHousing, money } from "../relationships/shared";
import { afterStories } from "./after";
import { causeStories } from "./causes";
import { digStories } from "./digs";
import { doctorStories } from "./doctor";
import { kindStories } from "./kinds";
import { habits, slights, tempers, type Digs, type Kind } from "./people";
import {
  arises,
  begin,
  bond,
  call,
  chance,
  deed,
  did,
  elsewhere,
  enter,
  later,
  leave,
  mixed,
  passed,
  percent,
  shift,
  studying,
  subjects,
  tie,
  who,
  wins,
  type Appoint,
  type Role,
} from "./state";
import { studyStories } from "./study";

export type Changes = {
  mark?: number;
  name?: number;
  trouble?: number;
  cheer?: number;
  skill?: number;
  shape?: number;
  cash?: number;
  tire?: number;
  // Added to the student loan. Tuition debt moves in steps of $600.
  debt?: number;
  mate?: number;
  other?: number;
  tutor?: number;
  rival?: number;
  // Your partner, and your old school friend.
  peer?: number;
  old?: number;
  doubt?: number;
  chapter?: number;
  deed?: string;
  who?: string;
  due?: [key: string, years: number];
  expel?: boolean;
  drop?: boolean;
  // Kept out of the journal while adult content is hidden.
  hush?: boolean;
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
  const st = s.student!;
  const last = st.on ?? st.past.at(-1);
  const trait = (role: Role) => who(s, role)?.trait ?? 0;
  return {
    s,
    st,
    // Two housemates, a tutor and a rival.
    h: call(s, "mate"),
    g: call(s, "other"),
    t: call(s, "tutor"),
    r: call(s, "rival"),
    rival: who(s, "rival")?.name ?? "somebody",
    ways: {
      h: habits[trait("mate") % habits.length],
      g: habits[trait("other") % habits.length],
      t: tempers[trait("tutor") % tempers.length],
      r: slights[trait("rival") % slights.length],
    },
    bond: (role: Role) => bond(s, role),
    track: last?.track ?? "tech",
    subject: last ? subjects[last.track] : "engineering",
    partner: s.dating ? s.people.peer.name : "",
    friend: s.people.friend.name,
    grown: children(s).filter((c) => c.age >= 18 && c.age <= 24)[0]?.name,
    name: (key: string, otherwise = "somebody") =>
      did(s, key)?.name ?? otherwise,
    did: (key: string) => !!did(s, key),
    ago: st.past.length ? s.age - st.past.at(-1)!.to : 0,
    // Odds that lean on the work you’ve done, or on how many people know you.
    clever: (base: number) => percent(base + (st.mark - 50) * 0.5),
    known: (base: number) => percent(base + (st.name - 30) * 0.4),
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
  // A year of study, the birthday it ends, a doctorate, or any time afterwards.
  at?: "term" | "final" | "doctor" | "after";
  digs?: Digs[];
  kind?: Kind;
  ages?: [number, number];
  // The share of lives that include it, then the chance each year it fits.
  odds?: number;
  yearly?: number;
  when?: (c: Context) => boolean;
  scene: (c: Context) => Scene;
};
const table = (): Record<string, Story> => ({
  ...digStories,
  ...studyStories,
  ...kindStories,
  ...causeStories,
  ...doctorStories,
  ...afterStories,
});
let made: Record<string, Story> | undefined;
export const stories = () => (made ??= table());

const places: Record<NonNullable<Story["at"]>, (s: Life) => boolean> = {
  term: (s) => studying(s) && !!s.student!.on,
  final: (s) =>
    s.student!.past.at(-1)?.to === s.age &&
    s.student!.term === s.age &&
    passed(s.student!.past.at(-1)!.how),
  doctor: (s) => !!s.student!.doc,
  after: (s) =>
    s.student!.past.length > 0 && s.student!.past.at(-1)!.to < s.age,
};
export function fits(s: Life, x: Story) {
  const st = s.student;
  if (!st || elsewhere(s)) return false;
  return (
    (x.forced || places[x.at ?? "term"](s)) &&
    (!x.digs || x.digs.includes(st.digs)) &&
    (!x.kind || x.kind === st.kind) &&
    (!x.ages || (s.age >= x.ages[0] && s.age <= x.ages[1])) &&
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
        (bad?.expel
          ? ", or you’re thrown out"
          : bad?.cash && bad.cash < 0
            ? `, or it costs ${money(-bad.cash)}`
            : ""),
    x.cost ? money(x.cost) : "",
    x.good[0].expel || x.good[0].drop ? "you leave the course" : "",
    x.tire ? x.tire + " energy" : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function present(s: Life, key: string): Choice | null {
  if (!Object.hasOwn(stories(), key) || !s.student) return null;
  const { title, text, answers } = stories()[key].scene(context(s));
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([reply, x]) => {
        const words = label(s, x);
        return words === null ? [] : [[`quad:ev:${key}:${reply}`, words]];
      }),
    ),
  };
}
function so(s: Life, c: Changes, appoint: Appoint) {
  const st = begin(s);
  const add = (n: number, by = 0) => clamp(Math.round(n + by));
  shift(st, c);
  s.mood = add(s.mood, c.cheer);
  s.skill = add(s.skill, c.skill);
  s.fitness = add(s.fitness, c.shape);
  s.cash += c.cash ?? 0;
  if (c.tire) s.energy = Math.max(0, s.energy - c.tire);
  if (c.debt) s.tuitionDebt = Math.max(0, (s.tuitionDebt ?? 0) + c.debt);
  for (const role of ["mate", "other", "tutor", "rival"] as const)
    if (c[role]) tie(s, role, c[role]);
  if (c.peer && s.dating)
    s.people.peer.trust = add(s.people.peer.trust, c.peer);
  s.people.friend.trust = add(s.people.friend.trust, c.old);
  if (st.doc) {
    st.doc.doubt = add(st.doc.doubt, c.doubt);
    st.doc.done = Math.min(4, Math.max(0, st.doc.done + (c.chapter ?? 0)));
  }
  if (c.deed) deed(s, c.deed, c.who);
  if (c.due) later(s, ...c.due);
  c.do?.();
  if (c.expel) leave(s, "expelled", appoint);
  if (c.drop) leave(s, "dropped", appoint);
}
export function answer(s: Life, key: string, reply: string, appoint: Appoint) {
  if (!Object.hasOwn(stories(), key) || !s.student) return false;
  const { answers } = stories()[key].scene(context(s));
  if (!Object.hasOwn(answers, reply)) return false;
  const x = answers[reply];
  if (label(s, x) === null) return false;
  const [change, text] =
    x.bad && !wins(s, `bet:${key}:${reply}`, x.odds!) ? x.bad : x.good;
  s.cash -= x.cost ?? 0;
  s.energy -= x.tire ?? 0;
  const at = s.log.length;
  so(s, change, appoint);
  // The answer reads first, then whatever it set off.
  s.log.splice(at, 0, {
    age: s.age,
    text,
    ...(change.hush ? { private: true } : {}),
  });
  return true;
}

// Anything new that could happen this week, for somebody who goes looking.
export const around = (s: Life) =>
  Object.keys(stories()).filter((key) => {
    const x = stories()[key];
    return (
      !x.forced &&
      (x.at ?? "term") === (studying(s) ? "term" : "doctor") &&
      !s.student!.seen.includes(key) &&
      fits(s, x)
    );
  });
export function lookFor(s: Life) {
  const all = around(s);
  if (!all.length) return null;
  const key = all[Math.floor(chance(s, "around") * all.length)];
  s.student!.seen.push(key);
  return present(s, key);
}

// Called on a birthday with nothing else waiting. A full year holds back the quieter stages.
export function studentBirthday(s: Life, full = false): Choice | null {
  if (!s.student || away(s) || elsewhere(s) || s.age >= s.end) return null;
  // Something later life has already promised comes first.
  if (s.late?.due.length) return null;
  const st = studying(s) ? enter(s) : s.student;
  const show = (key: string) => {
    st.last = s.age;
    return present(s, key);
  };
  for (const d of [...st.due]) {
    if (d.age > s.age) continue;
    st.due.splice(st.due.indexOf(d), 1);
    const x = Object.hasOwn(stories(), d.key) ? stories()[d.key] : undefined;
    if (x && fits(s, x)) return show(d.key);
  }
  if (!mixed(s)) return null;
  const at = places.final(s)
    ? "final"
    : places.term(s) && st.term === s.age
      ? "term"
      : st.doc
        ? "doctor"
        : "after";
  const gap = s.age - (st.last ?? st.since);
  const pace = {
    term: 1,
    final: 0.85,
    doctor: gap < 2 ? 0.35 : 0.8,
    after: 0.3,
  };
  if (at === "after" && (full || !st.past.length || gap < 6)) return null;
  if (at === "doctor" && full) return null;
  if (chance(s, "pace") >= pace[at]) return null;
  const open = (keen: number) =>
    Object.entries(stories()).filter(
      ([key, x]) =>
        !x.forced &&
        (x.at ?? "term") === at &&
        fits(s, x) &&
        arises(
          s,
          key,
          x.kind ? 0.9 : (x.odds ?? 0.6),
          (x.yearly ?? 0.5) * keen,
        ),
    );
  let ready = open(1);
  // A year of study is short, so it looks harder for something to go wrong.
  if (!ready.length && at === "term") ready = open(2);
  if (!ready.length) return null;
  const own = ready.filter(([, x]) => x.kind);
  const pool = own.length && chance(s, "own") < 0.4 ? own : ready;
  const [key] = pool[Math.floor(chance(s, "order") * pool.length)];
  st.seen.push(key);
  return show(key);
}
export const atFamily = (s: Life) => currentHousing(s) === "stay";
