import { quietYear } from "../storyMix";
import type { Pass } from "../turns";
import { careers } from "../careers";
import type { Choice, Life } from "../life";
import { clamp, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { homeJob } from "../homeLife/state";
import { serving } from "../politics/state";
import { onDuty } from "../service/state";
import { away } from "../crime/state";
import { afterStories, idleStories, outsideStories } from "./idle";
import { aimStories } from "./aims";
import { officeStories } from "./office";
import { peopleStories } from "./people";
import { careStories } from "./trades/care";
import { deskStories } from "./trades/desk";
import { campusStories } from "./trades/campus";
import { handStories } from "./trades/hands";
import {
  arises,
  begin,
  bond,
  chance,
  deed,
  did,
  first,
  firstYear,
  goOut,
  idle,
  later,
  mixed,
  move,
  note,
  onJob,
  percent,
  strain,
  sync,
  who,
  wins,
  workplace,
  type Exit,
  type Role,
} from "./state";

// Everything an answer can change. `say` is what the journal keeps.
export type Effect = {
  say: string;
  mood?: number;
  skill?: number;
  energy?: number;
  stress?: number;
  body?: number;
  cash?: number;
  standing?: number;
  spark?: number;
  boss?: number;
  rival?: number;
  mate?: number;
  kid?: number;
  partner?: number;
  friend?: number;
  did?: string | [key: string, name: string];
  // A scene or a piece of news, and the years until it comes.
  next?: [key: string, years: number];
  out?: Exit;
  shunned?: number;
  nod?: boolean;
  // Someone puts in a word for you this year, you walk back into a job, or you move up one.
  vouch?: boolean;
  rehire?: boolean;
  promote?: boolean;
  then?: () => void;
};
// A null label hides an answer that isn’t possible in this life.
export type Answer =
  | [label: string | null, always: Effect]
  | [label: string | null, odds: number, good: Effect, bad: Effect];
export type Scene = {
  title: string;
  text: string;
  answers: Record<string, Answer>;
};
// The people and facts a scene can use.
export function context(s: Life) {
  const name = (role: Role) =>
    first(
      who(s, role)?.name ??
        s.working?.people.filter((p) => p.role === role).at(-1)?.name ??
        { boss: "Gwen", rival: "Fergus", mate: "Olly", kid: "Toby" }[role],
    );
  const w = s.working!;
  return {
    s,
    w,
    boss: name("boss"),
    rival: name("rival"),
    mate: name("mate"),
    kid: name("kid"),
    has: (role: Role) => !!who(s, role),
    bond: (role: Role) => who(s, role)?.bond ?? 0,
    was: who(s, "boss")?.was,
    firm: workplace(s),
    did: (key: string) => !!did(s, key),
    whom: (key: string, otherwise = "someone") =>
      first(did(s, key)?.name ?? otherwise),
    since: (key: string) => s.age - (did(s, key)?.age ?? s.age),
    // Odds that lean on how work sees you, or on how good you are.
    liked: (base: number) => percent(base + (w.standing - 50) * 0.4),
    able: (base: number) => percent(base + (s.skill - 50) * 0.3),
    partner: s.dating ? s.people.peer.name : undefined,
    friend: s.people.friend.name,
  };
}
export type Context = ReturnType<typeof context>;
export type Story = {
  // Forced scenes only come from something the player did.
  forced?: boolean;
  // Follows from something already under way, so it never waits for a turn.
  soon?: boolean;
  // Where it can happen. An ordinary job unless it says otherwise.
  at?: "job" | "idle" | "after" | "uniform" | "seat" | "house" | "firm";
  track?: string;
  // The lowest rank that fits.
  rank?: number;
  odds?: number;
  yearly?: number;
  when?: (c: Context) => boolean;
  scene: (c: Context) => Scene;
};
const tables = (): Record<string, Story> => ({
  ...careStories,
  ...deskStories,
  ...campusStories,
  ...handStories,
  ...officeStories,
  ...peopleStories,
  ...aimStories,
  ...idleStories,
  ...afterStories,
  ...outsideStories,
});
let table: Record<string, Story> | undefined;
export const stories = () => (table ??= tables());

const places: Record<NonNullable<Story["at"]>, (s: Life) => boolean> = {
  job: onJob,
  idle,
  after: (s) =>
    s.age >= retirementAge &&
    !onJob(s) &&
    !away(s) &&
    !s.dropout &&
    !serving(s),
  uniform: onDuty,
  seat: serving,
  firm: (s) => !!s.empire?.firm && !away(s) && s.age < s.end,
  house: (s) => s.job === homeJob && !serving(s) && !away(s),
};
export const fits = (s: Life, story: Story) =>
  places[story.at ?? "job"](s) &&
  (!story.track || story.track === s.track) &&
  s.rank >= (story.rank ?? 0) &&
  // Students and apprentices aren’t trusted with anything yet.
  !((s.track === "tech" || s.track === "trade") && !s.rank && !story.at) &&
  (!story.when || story.when(context(s)));

// What an answer uses up has to be there first.
const tired = (s: Life, e: Effect) =>
  (e.energy ?? 0) < 0 && s.energy < -e.energy!;
const price = (e: Effect) =>
  (e.cash
    ? e.cash < 0
      ? ` · costs ${money(-e.cash)}`
      : ` · ${money(e.cash)} for you`
    : "") +
  (e.energy && e.energy < 0 ? ` · ${-e.energy} energy` : "") +
  (e.out === "quit"
    ? " · you leave the job"
    : e.out
      ? " · you lose the job"
      : "") +
  (e.rehire ? " · a job" : "");
// The label says what an answer costs and what the odds are. The table never has to.
function label(s: Life, [text, ...rest]: Answer): string | null {
  if (text === null || tired(s, rest.length === 1 ? rest[0] : rest[1]!))
    return null;
  if (rest.length === 1) return text + price(rest[0]);
  const [odds, good, bad] = rest as [number, Effect, Effect];
  return (
    `${text} · ${Math.round(odds)}% chance` +
    (bad.out && !good.out
      ? ", or you lose the job"
      : bad.cash && bad.cash < 0 && !good.cash
        ? `, or it costs ${money(-bad.cash)}`
        : "") +
    (good.energy && good.energy < 0 ? ` · ${-good.energy} energy` : "")
  );
}
export type Appoint = (s: Life) => void;
export function apply(s: Life, e: Effect, appoint: Appoint) {
  const person = (who: "friend" | "peer", by = 0) => {
    const p = s.people[who];
    p.closeness = clamp(p.closeness + by);
  };
  s.mood = clamp(s.mood + (e.mood ?? 0));
  s.skill = clamp(s.skill + (e.skill ?? 0));
  s.energy = clamp(s.energy + (e.energy ?? 0));
  s.fitness = clamp(s.fitness + (e.body ?? 0));
  s.cash += e.cash ?? 0;
  if (e.stress) strain(s, e.stress);
  move(s, e.standing ?? 0, e.spark ?? 0);
  for (const role of ["boss", "rival", "mate", "kid"] as const)
    if (e[role]) bond(s, role, e[role]);
  if (s.dating) person("peer", e.partner);
  person("friend", e.friend);
  if (typeof e.did === "string") deed(s, e.did);
  else if (e.did) {
    // Deeds remember a name, since that person may not be the rival or the boss for long.
    const [key, name] = e.did;
    const c = context(s);
    deed(
      s,
      key,
      { BOSS: c.boss, RIVAL: c.rival, MATE: c.mate, KID: c.kid }[name] ?? name,
    );
  }
  if (e.next) later(s, ...e.next);
  if (e.nod) s.working!.nod = s.age;
  note(s, e.say);
  // Who’s who changes only after the sentence about them is written.
  e.then?.();
  if (e.vouch) {
    delete s.working!.black;
    s.working!.word = s.age;
  }
  if (e.promote && careers[s.track][s.rank + 1]) {
    s.rank++;
    appoint(s);
  }
  if (e.rehire && idle(s)) {
    appoint(s);
    sync(s);
  }
  if (e.out) goOut(s, e.out);
  if (e.shunned) s.working!.black = s.age + e.shunned;
}
export function present(s: Life, key: string): Choice | null {
  if (!Object.hasOwn(stories(), key) || !s.working) return null;
  const { title, text, answers } = stories()[key].scene(context(s));
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([id, answer]) => {
        const line = label(s, answer);
        return line === null ? [] : [[`work:ev:${key}:${id}`, line]];
      }),
    ),
  };
}
export function answer(s: Life, key: string, id: string, appoint: Appoint) {
  if (!Object.hasOwn(stories(), key) || !s.working) return false;
  const { answers } = stories()[key].scene(context(s));
  if (!Object.hasOwn(answers, id) || label(s, answers[id]) === null)
    return false;
  const [, ...rest] = answers[id];
  apply(
    s,
    rest.length === 1
      ? rest[0]
      : wins(s, `${key}:${id}`, rest[0])
        ? rest[1]!
        : rest[2]!,
    appoint,
  );
  return true;
}

// At most one a year. Things you set in motion come first, and otherwise most years are quiet.
const busy = 0.95;
// Without a pass, it decides for itself whether the year is quiet.
export function workBirthday(s: Life, pass?: Pass): Choice | null {
  if (!s.working && !(mixed(s) && onJob(s) && s.age >= firstYear)) return null;
  // Growing old has things that can’t wait.
  if (s.age >= s.end || away(s) || s.late?.due.length) return null;
  const w = begin(s);
  if (w.last === s.age) return null;
  // Nobody hires a room for somebody who left years ago.
  w.due = w.due.filter((d) => d.key !== "leaving" || s.age - d.age <= 1);
  for (const d of w.due) {
    const story = Object.hasOwn(stories(), d.key)
      ? stories()[d.key]
      : undefined;
    if (!story || d.age > s.age || !fits(s, story)) continue;
    w.due.splice(w.due.indexOf(d), 1);
    w.last = s.age;
    return present(s, d.key);
  }
  if (!mixed(s) || s.age < firstYear) return null;
  const now = pass === "owed";
  if (!pass && quietYear(s, !!w.way)) return null;
  const gap = w.last === undefined ? 9 : s.age - w.last;
  if (chance(s, "pace") > (gap < 2 ? 0.4 : busy)) return null;
  const open = Object.entries(stories()).filter(
    ([key, story]) =>
      !story.forced &&
      // Being out of work can’t wait for a better year.
      (!now || story.soon || story.at === "idle") &&
      arises(s, key, story.odds ?? 0.5, story.yearly ?? 0.12) &&
      fits(s, story),
  );
  if (!open.length) return null;
  // Work that could only be yours goes first about half the time.
  const own = open.filter(([, story]) => story.track);
  const from = own.length && chance(s, "own") < 0.5 ? own : open;
  const [key] = from[Math.floor(chance(s, "order") * from.length)];
  w.seen.push(key);
  w.last = s.age;
  return present(s, key);
}
