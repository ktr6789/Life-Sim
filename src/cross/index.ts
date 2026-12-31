import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { goodBirthday } from "../good";
import { elsewhere } from "../land/state";
import { questBirthday } from "../quest";
import { clamp } from "../relationships/shared";
import { seaBirthday } from "../sea";
import { quietYear, roll, yearRoll } from "../storyMix";
import { scenes } from "./scenes";
export { validCrossed, crossNotice, crossStories, type Crossed } from "./state";

export function fits(s: Life, key: string) {
  const scene = scenes[key];
  return (
    !s.crossed?.some((d) => d.key === key || d.age === s.age) &&
    s.age >= 18 &&
    !away(s) &&
    (scene.abroad ? true : !elsewhere(s)) &&
    scene.when(s)
  );
}
export function show(s: Life, key: string): Choice {
  const { title, text, answers } = scenes[key].scene(s);
  return {
    title,
    text,
    options: Object.fromEntries(
      answers.map((a, i) => [`cross:${key}:${i}`, a.label]),
    ),
  };
}
export function crossBirthday(s: Life): Choice | null {
  if (
    s.seed === 42 ||
    s.missing === undefined ||
    s.age >= s.end ||
    s.late?.due.length ||
    quietYear(s, true) ||
    yearRoll(s, "cross:pace") >= 0.7
  )
    return null;
  const pool = Object.keys(scenes).filter(
    (k) => roll(s.seed, "cross:" + k) < scenes[k].odds && fits(s, k),
  );
  return pool.length
    ? show(s, pool[Math.floor(yearRoll(s, "cross:pick") * pool.length)])
    : null;
}
// The sea, a pursuit and a cause share one place in the year, so taking up all three doesn’t fill every birthday.
export function pathBirthday(s: Life): Choice | null {
  // Something you finished long ago comes back whatever else is going on.
  const back =
    (s.sea?.end ? seaBirthday(s) : null) ??
    questBirthday(s, true) ??
    (s.good?.end ? goodBirthday(s) : null);
  if (back) return back;
  const met = crossBirthday(s);
  if (met) return met;
  const turns = [
    ...(s.sea && !s.sea.end ? [seaBirthday] : []),
    ...(s.quest?.on ? [questBirthday] : []),
    ...(s.good && !s.good.end ? [goodBirthday] : []),
  ];
  if (!turns.length || yearRoll(s, "paths:pace") >= 0.5) return null;
  const first = Math.floor(yearRoll(s, "paths:turn") * turns.length);
  // Whoever’s turn it is may have had a quiet year.
  for (let i = 0; i < turns.length; i++) {
    const choice = turns[(first + i) % turns.length](s);
    if (choice) return choice;
  }
  return null;
}
export function crossAction(s: Life, id: string) {
  const [, key, n] = id.split(":");
  if (
    !Object.hasOwn(scenes, key) ||
    !["0", "1"].includes(n) ||
    id !== `cross:${key}:${n}` ||
    !fits(s, key)
  )
    return false;
  const answer = scenes[key].scene(s).answers[Number(n)];
  (s.crossed ??= []).push({ key, age: s.age, answer: Number(n) });
  s.log.push({ age: s.age, text: answer.line });
  s.mood = clamp(s.mood + (answer.mood ?? 0));
  answer.do?.();
  return true;
}
