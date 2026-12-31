import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { roll, yearRoll } from "../storyMix";
import { clamp } from "../relationships/shared";
import { echoes, effect, type Echo } from "./echoes";
import { scenes, type Scene } from "./scenes";
import { canPlan, options, pursue } from "./plans";
import {
  change,
  did,
  fill,
  isPlan,
  mark,
  note,
  scores,
  type Youth,
} from "./state";

export function episode(s: Life, event: Scene | Echo): Choice {
  return {
    title: s.age < 18 ? "Growing up" : "Back at school",
    text: fill(s, event.prompt),
    options: Object.fromEntries(
      event.answers.map(([label], i) => [
        "youth:" + event.key + ":" + i,
        fill(s, label),
      ]),
    ),
  };
}
function eligible(s: Life, event: Scene | Echo) {
  if (did(s, event.key)) return false;
  if ("when" in event) return s.age >= 18 && event.when(s);
  if (s.age < event.min || s.age > event.max) return false;
  if (!event.need) return true;
  const [key, pick] = event.need.split(":");
  return pick === undefined
    ? scores(s)[key as keyof ReturnType<typeof scores>] >= 2
    : did(s, key, Number(pick));
}
export function youthBirthday(s: Life) {
  if (
    !s.missing ||
    s.seed === 42 ||
    away(s) ||
    s.age < 5 ||
    s.youth?.some((x) => x.age === s.age)
  )
    return null;
  const adult = s.age >= 18;
  if (
    adult &&
    (!s.youth?.length ||
      s.late?.due.length ||
      s.youth.some((x) => x.age >= 18 && x.age > s.age - 4))
  )
    return null;
  if (yearRoll(s, "youth:year") > (adult ? 0.24 : 0.89)) return null;
  const pool = adult ? echoes : scenes;
  let best: Scene | Echo | undefined;
  let high = -1;
  for (const event of pool) {
    const tag = "youth:" + event.key;
    if (roll(s.seed, tag) > 0.82 || !eligible(s, event)) continue;
    const score = yearRoll(s, tag) + ("need" in event ? 1 : 0);
    if (score > high) {
      high = score;
      best = event;
    }
  }
  return best ? episode(s, best) : null;
}
export function youthAction(s: Life, id: string) {
  if (away(s)) return false;
  const [, key, index] = id.split(":");
  if (key === "back") return true;
  if (isPlan(key)) {
    if (!canPlan(s) || !Object.hasOwn(options(s), key)) return false;
    pursue(s, key);
    return true;
  }
  const event = (s.age < 18 ? scenes : echoes).find((e) => e.key === key);
  const pick = Number(index);
  if (
    !event ||
    !eligible(s, event) ||
    !Object.hasOwn(episode(s, event).options, id) ||
    s.youth?.some((x) => x.age === s.age)
  )
    return false;
  if ("when" in event) effect(s, event.answers[pick]);
  else {
    const [, , trait, friend] = event.answers[pick];
    change(s, trait, 4);
    if (friend) s.people.friend.trust = clamp(s.people.friend.trust + friend);
    if (key === "teeth" && pick === 0) s.cash++;
    if (key === "refund" && pick === 0)
      s.cash -= Math.min(15, Math.max(0, s.cash));
    if (trait === "star") mark(s, 2);
    if (
      (key === "dare" || key === "paper") &&
      trait !== "star" &&
      trait !== "rock"
    )
      mark(s, -5);
  }
  note(s, fill(s, event.answers[pick][1]));
  (s.youth ??= []).push({ key, pick, age: s.age });
  return true;
}
export function validYouth(s: Life) {
  if (s.youth === undefined) return true;
  if (
    !Array.isArray(s.memories) ||
    !Array.isArray(s.youth) ||
    !s.youth.length ||
    s.youth.length > 26 + echoes.length
  )
    return false;
  const past: Youth = [];
  for (const entry of s.youth) {
    if (!entry || Object.keys(entry).length !== 3) return false;
    const { age, key, pick } = entry;
    if (
      !Number.isInteger(age) ||
      age < 5 ||
      age > s.age ||
      age < (past.at(-1)?.age ?? 5) ||
      typeof key !== "string" ||
      !Number.isInteger(pick) ||
      pick < 0
    )
      return false;
    const then = { ...s, age, youth: past };
    if (isPlan(key)) {
      if (
        age >= 18 ||
        pick > 1 ||
        !Object.hasOwn(options(then), key) ||
        past.some((x) => x.age === age && isPlan(x.key))
      )
        return false;
    } else {
      const event = (age < 18 ? scenes : echoes).find((e) => e.key === key);
      if (
        !event ||
        pick >= event.answers.length ||
        did(then, key) ||
        past.at(-1)?.age === age
      )
        return false;
      if ("when" in event) {
        if (!past.length) return false;
      } else if (!eligible(then, event)) return false;
    }
    past.push(entry);
  }
  return true;
}
