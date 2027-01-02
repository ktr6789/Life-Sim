import type { Choice, Life } from "../life";
import { onDuty, serving, type Branch } from "./state";
import { afterStories } from "./after";
import { homeStories } from "./home";
import { restYear } from "../storyMix";
import { workStories } from "./work";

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
  phase: "duty" | "after" | "any";
  // The share of lives that include it, then the chance each eligible year.
  odds?: number;
  yearly?: number;
  when?: (s: Life) => boolean;
  scene: (s: Life) => Scene;
};
export const by = <T>(s: Life, table: Record<Branch, T>) =>
  table[s.service!.branch];

const stories = (): Record<string, Story> => ({
  ...workStories,
  ...homeStories,
  ...afterStories,
});
export const storyKeys = () => Object.keys(stories());
export function present(s: Life, key: string): Choice | null {
  const story = stories()[key];
  if (!story) return null;
  const { title, text, answers } = story.scene(s);
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([id, [label]]) =>
        label === null ? [] : [[`svc:ev:${key}:${id}`, label]],
      ),
    ),
  };
}
export function answer(s: Life, key: string, id: string) {
  const story = stories()[key];
  if (!story || !s.service) return false;
  const { answers } = story.scene(s);
  if (!Object.hasOwn(answers, id) || answers[id][0] === null) return false;
  answers[id][1]();
  return true;
}
const fits = (s: Life, story: Story) =>
  story.phase === "any" || (story.phase === "duty" ? onDuty(s) : !serving(s));

export function nextScene(
  s: Life,
  arises: (s: Life, key: string, odds: number, yearly: number) => boolean,
): Choice | null {
  const v = s.service!;
  const all = stories();
  while (v.due.length) {
    const key = v.due.shift()!;
    const story = all[key];
    if (!story || !fits(s, story) || (story.when && !story.when(s))) continue;
    v.last = s.age;
    return present(s, key);
  }
  // Quiet years are part of the job.
  if (
    v.under ||
    restYear(s, true) ||
    (v.last !== undefined && s.age - v.last < 2)
  )
    return null;
  const open = Object.entries(all).filter(
    ([key, story]) =>
      !story.forced &&
      fits(s, story) &&
      (!story.when || story.when(s)) &&
      arises(s, key, story.odds ?? 1, story.yearly ?? 0.2),
  );
  if (!open.length) return null;
  // Which of several goes first depends on the year, so lives don’t share an order.
  const [key] = open[(s.seed + s.age) % open.length];
  v.seen.push(key);
  v.last = s.age;
  return present(s, key);
}
