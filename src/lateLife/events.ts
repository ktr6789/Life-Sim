import type { Choice, Life } from "../life";
import type { Pass } from "../turns";
import { away } from "../crime/state";
import { familyStories } from "./family";
import { declineStories } from "./decline";
import { dreamStories } from "./dreams";
import { endingStories } from "./ending";
import { residentStories } from "./resident";
import { arises, begin, chance, lateAge, mixed } from "./state";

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
  // A pleasant idea, so it can wait for a turn. Illness, wills and family can’t.
  idle?: true;
  // The share of lives that include it, then the chance each eligible year.
  odds?: number;
  yearly?: number;
  when?: (s: Life) => boolean;
  scene: (s: Life) => Scene;
};
const stories = (): Record<string, Story> => ({
  ...dreamStories,
  ...familyStories,
  ...declineStories,
  ...residentStories,
  ...endingStories,
});
export const storyKeys = () => Object.keys(stories());
export function present(s: Life, key: string): Choice | null {
  const all = stories();
  if (!Object.hasOwn(all, key)) return null;
  const { title, text, answers } = all[key].scene(s);
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([id, [label]]) =>
        label === null ? [] : [[`late:ev:${key}:${id}`, label]],
      ),
    ),
  };
}
export function answer(s: Life, key: string, id: string) {
  const all = stories();
  if (!Object.hasOwn(all, key) || !s.late) return false;
  const { answers } = all[key].scene(s);
  if (!Object.hasOwn(answers, id) || answers[id][0] === null) return false;
  answers[id][1]();
  return true;
}

// Called on a birthday with nothing else waiting. Uninvited scenes leave gaps between them.
export function lateBirthday(s: Life, pass?: Pass): Choice | null {
  if (s.age < lateAge || s.age >= s.end || away(s) || s.dropout) return null;
  const l = s.late;
  if (!l && !mixed(s)) return null;
  const all = stories();
  const { due } = begin(s);
  while (due.length) {
    const key = due.shift()!;
    const story = Object.hasOwn(all, key) ? all[key] : undefined;
    if (!story || (story.when && !story.when(s))) continue;
    begin(s).last = s.age;
    return present(s, key);
  }
  if (!mixed(s)) return null;
  const late = begin(s);
  // The last birthday matters more than spacing.
  const closing = s.age >= s.end - 2;
  if (
    !closing &&
    ((late.last !== undefined && s.age - late.last < 2) ||
      chance(s, "pace") > 0.85)
  )
    return null;
  const open = Object.entries(all).filter(
    ([key, story]) =>
      !story.forced &&
      (!pass || !!story.idle === (pass === "fresh")) &&
      (!closing || key === "doctor" || key === "last") &&
      (!story.when || story.when(s)) &&
      arises(s, key, story.odds ?? 1, story.yearly ?? 0.2),
  );
  if (!open.length) return null;
  // Which of several goes first depends on the year, so lives don’t share an order.
  const [key] = open[Math.floor(chance(s, "order") * open.length)];
  late.seen.push(key);
  late.last = s.age;
  return present(s, key);
}
