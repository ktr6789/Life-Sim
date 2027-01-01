import { quietYear } from "../storyMix";
import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { clamp, money } from "../relationships/shared";
import { shift as pushPolitics } from "../politics/state";
import { afterStories } from "./after";
import { arriveStories } from "./arrive";
import { cloisterStories } from "./cloister";
import { crossStories } from "./cross";
import { flockStories } from "./flock";
import { groupStories } from "./group";
import { ownStories } from "./own";
import { sharedStories } from "./shared";
import { stageStories } from "./stage";
import {
  arises,
  begin,
  chance,
  cheer,
  communal,
  deed,
  due,
  fund,
  gather,
  kids,
  mixed,
  note,
  on,
  shift,
  type Road,
} from "./state";

// What an answer does. Costs are shown on the button, and an answer you can’t afford is hidden.
export type Change = {
  faith?: number;
  standing?: number;
  heat?: number;
  // A share of your followers gained or lost, and money in the movement’s own account.
  crowd?: number;
  pot?: number;
  cash?: number;
  cheer?: number;
  tire?: number;
  fit?: number;
  // How the people outside take it.
  peer?: number;
  friend?: number;
  kids?: number;
  load?: number;
  // How the country sees you, if you’re in politics.
  voice?: number;
  deed?: string;
  name?: string;
  // Something that comes back, and how many years it takes.
  due?: [key: string, years: number];
};
// A null label hides an answer that isn’t possible in this life. An empty line means that
// something else has already said what happened.
export type Reply = [
  label: string | null,
  change: Change,
  text: string | (() => string),
];
export type Scene = {
  title: string;
  text: string;
  answers: Record<string, Reply>;
};
export type Story = {
  // Forced scenes only appear when something puts them in the due list.
  forced?: boolean;
  // It happens in town, so it can’t reach anybody behind a gate.
  out?: (s: Life) => boolean;
  // Which roads it belongs to. Without any, it can happen once you’ve left one.
  on?: Road[];
  // An invitation, for people who aren’t looking.
  call?: boolean;
  // The share of lives that include it, then the chance each eligible year.
  odds?: number;
  yearly?: number;
  when?: (s: Life) => boolean;
  scene: (s: Life) => Scene;
};
const stories = (): Record<string, Story> => ({
  ...arriveStories,
  ...flockStories,
  ...cloisterStories,
  ...stageStories,
  ...groupStories,
  ...ownStories,
  ...sharedStories,
  ...crossStories,
  ...afterStories,
});
export const storyKeys = () => Object.keys(stories());
export const story = (key: string): Story | undefined => {
  const all = stories();
  return Object.hasOwn(all, key) ? all[key] : undefined;
};

function open(s: Life, [label, change]: Reply) {
  if (label === null || (change.tire ?? 0) > s.energy) return null;
  if (change.cash && change.cash < 0 && s.cash < -change.cash) return null;
  return (
    label +
    (change.cash && change.cash < 0 ? ` · ${money(-change.cash)}` : "") +
    (change.tire ? ` · ${change.tire} energy` : "")
  );
}
export function show(s: Life, key: string): Choice | null {
  const x = story(key);
  if (!x) return null;
  const { title, text, answers } = x.scene(s);
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([id, reply]) => {
        const label = open(s, reply);
        return label === null ? [] : [[`faith:ev:${key}:${id}`, label]];
      }),
    ),
  };
}
export function answer(s: Life, key: string, id: string) {
  const x = story(key);
  if (!x || !s.belief) return false;
  const { answers } = x.scene(s);
  if (!Object.hasOwn(answers, id) || open(s, answers[id]) === null)
    return false;
  const [, change, text] = answers[id];
  apply(s, change);
  const line = typeof text === "string" ? text : text();
  if (line) note(s, line);
  return true;
}
// The same year can open a scene and then take you off the road it happens on.
export function dropStale(s: Life) {
  const id = Object.keys(s.choice?.options ?? {})[0];
  if (!id?.startsWith("faith:ev:")) return;
  const road = story(id.split(":")[2])?.on;
  if (road && !on(s, ...road)) s.choice = null;
}
export function apply(s: Life, c: Change) {
  const b = begin(s);
  shift(s, {
    faith: c.faith ?? 0,
    standing: c.standing ?? 0,
    heat: c.heat ?? 0,
  });
  if (c.crowd) gather(s, b.crowd * c.crowd);
  if (c.pot) fund(s, c.pot);
  if (c.cheer) cheer(s, c.cheer);
  if (c.cash) s.cash += c.cash;
  if (c.tire) s.energy = Math.max(0, s.energy - c.tire);
  if (c.fit) s.fitness = clamp(s.fitness + c.fit);
  if (c.peer && s.dating)
    s.people.peer.trust = clamp(s.people.peer.trust + c.peer);
  if (c.friend) s.people.friend.trust = clamp(s.people.friend.trust + c.friend);
  if (c.kids || c.load) kids(s, c.kids ?? 0, c.load ?? 0);
  if (c.voice && s.politics) pushPolitics(s.politics, { voice: c.voice });
  if (c.deed) deed(s, c.deed, c.name);
  if (c.due) due(s, ...c.due);
}

const fits = (s: Life, x: Story) =>
  (x.on ? on(s, ...x.on) : !!x.forced || !s.belief?.road) &&
  (!x.when || x.when(s));
const quietYears = 2;

// Called on a birthday with nothing else waiting.
export function beliefBirthday(s: Life): Choice | null {
  const b = s.belief;
  if (!b || s.age < 18 || s.age >= s.end || away(s)) return null;
  // Something later life has promised comes first.
  if (s.late?.due.length) return null;
  const ready = b.due.filter((d) => d.age <= s.age);
  for (const d of ready) {
    const x = story(d.key);
    // Something that happens in a shop or on your step waits until you’ve got one.
    if (communal(s) && x?.out?.(s)) continue;
    b.due = b.due.filter((x) => x !== d);
    if (!x || !fits(s, x)) continue;
    b.last = s.age;
    return show(s, d.key);
  }
  if (!mixed(s) || s.age >= s.end - 1 || quietYear(s, true)) return null;
  // Something already on its way leaves room for itself.
  if (b.due.some((d) => d.age === s.age + 1)) return null;
  const gap = b.road && b.road !== "quiet" ? quietYears : 4;
  if (b.last !== undefined && s.age - b.last < gap) return null;
  const list = Object.entries(stories()).filter(
    ([key, x]) =>
      !x.forced &&
      !x.call &&
      fits(s, x) &&
      arises(s, key, x.odds ?? 0.75, x.yearly ?? 0.25),
  );
  if (!list.length) return null;
  // Which of several goes first depends on the year, so lives don’t share an order.
  const [key] = list[Math.floor(chance(s, "order") * list.length)];
  b.seen.push(key);
  b.last = s.age;
  return show(s, key);
}

// Somebody at the door, for people who weren’t looking. Most lives never hear it twice.
const calls = 2;
export function calling(s: Life): Choice | null {
  const b = s.belief;
  if (
    !mixed(s) ||
    s.age < 19 ||
    s.age >= Math.min(80, s.end - 2) ||
    away(s) ||
    s.dropout ||
    b?.road ||
    b?.past.length ||
    (b?.last !== undefined && s.age - b.last < 12)
  )
    return null;
  const all = Object.entries(stories()).filter(([, x]) => x.call);
  if (all.filter(([key]) => b?.seen.includes(key)).length >= calls) return null;
  const list = all.filter(
    ([key, x]) =>
      (!x.when || x.when(s)) && arises(s, key, x.odds ?? 0.3, x.yearly ?? 0.1),
  );
  if (!list.length) return null;
  const [key] = list[Math.floor(chance(s, "order") * list.length)];
  begin(s).seen.push(key);
  s.belief!.last = s.age;
  return show(s, key);
}
