import type { Choice, Life } from "../life";
import type { Pass } from "../turns";
import { away } from "../crime/state";
import { quietYear, roll } from "../storyMix";
import { clamp, money } from "../relationships/shared";
import { earlyStories } from "./early";
import { grownStories } from "./grown";
import { guestStories, hasStep } from "./guests";
import { heirStories } from "./heir";
import { teenStories } from "./teens";
import {
  begin,
  brood,
  chance,
  cheer,
  deed,
  due,
  find,
  isOwn,
  mixed,
  near,
  note,
  shift,
  sibling,
  type Ctx,
} from "./state";

// What an answer does. Costs are shown on the button, and an answer you can’t afford is hidden.
export type Change = {
  warm?: number;
  trust?: number;
  free?: number;
  load?: number;
  // How your other child takes it.
  other?: number;
  cheer?: number;
  cash?: number;
  tire?: number;
  // Your partner’s trust in you.
  peer?: number;
  deed?: string;
  due?: string;
};
// A null label hides an answer that isn’t possible in this life.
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
  // The child’s age, then the share of lives that include it and the chance each eligible year.
  ages?: [number, number];
  odds?: number;
  yearly?: number;
  // Follows from something already under way, so it never waits for a turn.
  soon?: boolean;
  // About you and your own parent, not about a child.
  self?: boolean;
  // Children who came with a partner or an agency are left out unless a scene says otherwise.
  guests?: boolean;
  // Can be about a child who has left with somebody else.
  gone?: boolean;
  // Can happen while you’re living without a home.
  adrift?: boolean;
  when?: (s: Life, c: Ctx) => boolean;
  scene: (s: Life, c: Ctx) => Scene;
};
const stories = (): Record<string, Story> => ({
  ...earlyStories,
  ...teenStories,
  ...grownStories,
  ...guestStories,
  ...heirStories,
});
export const storyKeys = () => Object.keys(stories());
export const story = (key: string): Story | undefined =>
  Object.hasOwn(stories(), key) ? stories()[key] : undefined;

const self = (s: Life): Ctx => ({
  id: "self",
  name: s.name,
  age: s.age,
  nature: s.raising?.past?.nature ?? "watcher",
  kid: {
    since: s.age,
    warm: 50,
    trust: 50,
    free: 50,
    load: 0,
    styles: {},
    deeds: [],
  },
});
export const about = (s: Life, id: string) =>
  id === "self" ? self(s) : find(s, id);
function open(s: Life, [label, change]: Reply) {
  if (label === null || (change.tire ?? 0) > s.energy) return null;
  if (change.cash && change.cash < 0 && s.cash < -change.cash) return null;
  return (
    label +
    (change.cash && change.cash < 0 ? ` · ${money(-change.cash)}` : "") +
    (change.tire ? ` · ${change.tire} energy` : "")
  );
}
export function show(s: Life, key: string, c: Ctx): Choice | null {
  const x = story(key);
  if (!x) return null;
  const { title, text, answers } = x.scene(s, c);
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([id, reply]) => {
        const label = open(s, reply);
        return label === null ? [] : [[`kid:ev:${key}:${c.id}:${id}`, label]];
      }),
    ),
  };
}
export function answer(s: Life, key: string, who: string, id: string) {
  const x = story(key);
  const c = about(s, who);
  if (!x || !c || !s.raising) return false;
  const { answers } = x.scene(s, c);
  if (!Object.hasOwn(answers, id) || open(s, answers[id]) === null)
    return false;
  const [, change, text] = answers[id];
  apply(s, c, change);
  note(s, typeof text === "string" ? text : text());
  return true;
}
export function apply(s: Life, c: Ctx, change: Change) {
  shift(s, c, change);
  const other = sibling(s, c);
  if (change.other && other) shift(s, other, { warm: change.other });
  if (change.cheer) cheer(s, change.cheer);
  if (change.cash) s.cash += change.cash;
  if (change.tire) s.energy = Math.max(0, s.energy - change.tire);
  if (change.peer && s.dating)
    s.people.peer.trust = clamp(s.people.peer.trust + change.peer);
  if (change.deed) deed(s, c, change.deed);
  if (change.due) due(s, change.due, c);
}

const fits = (s: Life, x: Story, c: Ctx) =>
  (c.id === "self") === !!x.self &&
  (x.guests || c.id === "self" || isOwn(c)) &&
  (!!x.gone || near(c)) &&
  // Nobody at boarding school leaves things in your sink.
  (!c.kid.place || c.age >= 18) &&
  (!x.ages || (c.age >= x.ages[0] && c.age <= x.ages[1])) &&
  (!s.dropout || !!x.adrift || c.age >= 18) &&
  (!x.when || x.when(s, c));
// A situation only exists in some lives, and arrives in its own time.
const arises = (s: Life, key: string, x: Story, c: Ctx) =>
  !s.raising!.seen.includes(key) &&
  roll(s.seed, "kid:" + key) < (x.odds ?? 0.7) &&
  chance(s, key + ":" + c.id) < (x.yearly ?? 0.25);

// Called on a birthday with nothing else waiting.
// Without a pass, it decides for itself whether the year is quiet.
export function raisingBirthday(s: Life, pass?: Pass): Choice | null {
  if (s.age < 18 || s.age >= s.end || away(s)) return null;
  // Something later life has already promised comes first.
  if (s.late?.due.length) return null;
  // Somebody new in your life may already have somebody in theirs.
  if (
    mixed(s) &&
    !s.dropout &&
    s.age < s.end - 2 &&
    hasStep(s) &&
    roll(s.seed, "kid:package") < 0.4 &&
    chance(s, "package") < 0.6
  ) {
    const r = begin(s);
    r.seen.push("package");
    r.last = s.age;
    return show(s, "package", self(s));
  }
  const r = s.raising;
  if (!r) return null;
  const all = stories();
  while (r.due.length) {
    const [key, who] = r.due.shift()!.split(":");
    const x = story(key);
    const c = about(s, who);
    if (!x || !c || !fits(s, x, c)) continue;
    r.last = s.age;
    return show(s, key, c);
  }
  if (!mixed(s) || s.age >= s.end - 1) return null;
  const now = pass === "owed";
  if (!pass && quietYear(s, true)) return null;
  const family = brood(s);
  // Children at home take up more of your life than children who’ve left it.
  const gap = family.some((c) => c.age < 18) ? 2 : s.age < 60 ? 3 : 4;
  if (!now && r.last !== undefined && s.age - r.last < gap) return null;
  const list = Object.entries(all).flatMap(([key, x]) =>
    x.forced || (now && !x.soon)
      ? []
      : (x.self ? (r.past ? [self(s)] : []) : family)
          .filter((c) => fits(s, x, c) && arises(s, key, x, c))
          .map((c) => ({ key, c })),
  );
  if (!list.length) return null;
  // Which of several goes first depends on the year, so lives don’t share an order.
  const { key, c } = list[Math.floor(chance(s, "order") * list.length)];
  begin(s).seen.push(key);
  r.last = s.age;
  return show(s, key, c);
}
