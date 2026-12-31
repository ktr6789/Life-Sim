import { quietYear } from "../storyMix";
import type { Choice, Life } from "../life";
import type { Pass } from "../turns";
import { away, inside } from "../crime/state";
import { coupleStories } from "./couple";
import { marriageStories } from "./marriage";
import { singleStories } from "./single";
import { styleStories } from "./styles";
import { troubleStories } from "./trouble";
import type { Way } from "./people";
import { faraway } from "../relationships/shared";
import { activeId, arises, begin, chance, loveAge, mixed, sync } from "./state";

// A null label hides an answer that isn’t possible in this life.
export type Answer = [label: string | null, act: () => void];
export type Scene = {
  title: string;
  text: string;
  answers: Record<string, Answer>;
};
export type Story = {
  // Forced scenes only appear when something puts them in the due list.
  forced?: boolean;
  // Follows from something already under way, so it never waits for a turn.
  soon?: boolean;
  // Can happen once with each partner instead of once in a life.
  each?: boolean;
  // Most scenes need an ordinary home life.
  place?: "inside" | "adrift" | "far";
  // The ways of loving that make it likelier.
  style?: Way[];
  // The share of lives that include it, then the chance each eligible year.
  odds?: number;
  yearly?: number;
  when?: (s: Life) => boolean;
  scene: (s: Life) => Scene;
};
const stories = (): Record<string, Story> => ({
  ...singleStories,
  ...coupleStories,
  ...marriageStories,
  ...styleStories,
  ...troubleStories,
});
export const storyKeys = () => Object.keys(stories());
export const storyOf = (key: string) => stories()[key];
export function present(s: Life, key: string): Choice | null {
  const all = stories();
  if (!Object.hasOwn(all, key)) return null;
  const { title, text, answers } = all[key].scene(s);
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([id, [label]]) =>
        label === null ? [] : [[`heart:ev:${key}:${id}`, label]],
      ),
    ),
  };
}
export function answer(s: Life, key: string, id: string) {
  const all = stories();
  if (!Object.hasOwn(all, key) || !s.loveLife) return false;
  const { answers } = all[key].scene(s);
  if (!Object.hasOwn(answers, id) || answers[id][0] === null) return false;
  sync(s);
  answers[id][1]();
  sync(s);
  // Nobody waits a year to be asked about the chicken.
  if (s.loveLife.due.includes("jilted")) {
    s.loveLife.due = s.loveLife.due.filter((k) => k !== "jilted");
    s.choice = present(s, "jilted");
  }
  return true;
}
// Someone who has chosen how to love, or did something about it lately, hears from love more often.
export const active = (s: Life) =>
  !!s.loveLife &&
  (s.loveLife.way !== undefined ||
    (s.loveLife.tried !== undefined && s.age - s.loveLife.tried <= 1));

const placed = (s: Life) =>
  inside(s) ? "inside" : s.dropout ? "adrift" : faraway(s) ? "far" : undefined;
// Called on a birthday with nothing else waiting. A full year holds back the quieter lives.
// Without a pass, it decides for itself whether the year is quiet.
export function heartBirthday(
  s: Life,
  full = false,
  pass?: Pass,
): Choice | null {
  if (s.age < loveAge || s.age >= s.end || (away(s) && !inside(s))) return null;
  if (!s.loveLife && !mixed(s)) return null;
  sync(s);
  const all = stories();
  const fits = (story: Story) =>
    story.place === placed(s) && (!story.when || story.when(s));
  const show = (key: string) => {
    const l = begin(s);
    l.last = s.age;
    return present(s, key);
  };
  // Whatever you set going comes back first. A scene from home waits until you’re home.
  const waiting = [...(s.loveLife?.due ?? [])];
  for (const key of waiting) {
    const story = Object.hasOwn(all, key) ? all[key] : undefined;
    if (story && story.place !== placed(s)) continue;
    const l = begin(s);
    l.due = l.due.filter((k) => k !== key);
    if (story && fits(story)) return show(key);
  }
  // A couple who’ve drifted apart get that conversation first (D72).
  if (!mixed(s) || s.memories.includes("peer:apart3")) return null;
  // Something later life has already promised comes first.
  if (s.late?.due.length) return null;
  const busy = active(s);
  const now = pass === "owed";
  if (!pass && quietYear(s, busy)) return null;
  const last = s.loveLife?.last;
  if (
    !busy &&
    !now &&
    (full ||
      (last !== undefined && s.age - last < 4) ||
      chance(s, "pace") > 0.4)
  )
    return null;
  const way = s.loveLife?.way;
  const named = (key: string, story: Story) =>
    story.each ? key + "@" + activeId(s) : key;
  const ready = Object.entries(all).filter(([key, story]) => {
    if (story.forced || (now && !story.soon) || !fits(story)) return false;
    // By the third partner, even the scenes you repeat with each of them wear thin.
    if (
      story.each &&
      (s.loveLife?.seen.filter((k) => k.startsWith(key + "@")).length ?? 0) >= 2
    )
      return false;
    const suits = !!way && !!story.style?.includes(way);
    return arises(
      s,
      named(key, story),
      suits ? 1 : (story.odds ?? 0.6),
      (story.yearly ?? 0.2) * (busy ? 1.5 : 1) * (suits ? 1.5 : 1),
    );
  });
  if (!ready.length) return null;
  // What suits the way you live comes first. After that the year decides, so lives don’t share an order.
  const own = ready.filter(([, story]) => way && story.style?.includes(way));
  const list = own.length && chance(s, "own") < 0.6 ? own : ready;
  const [key, story] = list[Math.floor(chance(s, "order") * list.length)];
  begin(s).seen.push(named(key, story));
  return show(key);
}
