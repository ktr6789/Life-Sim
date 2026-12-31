import type { Life } from "../life";
import { familyParents, parentLabel, clamp } from "../relationships/shared";
import { campus, classmate } from "../secondary";
import { labels, scenes, type Trait } from "./scenes";

export type Youth = { age: number; key: string; pick: number }[];
export const plans = {
  plan: "star",
  hustle: "dealer",
  rebel: "thorn",
  crush: "rock",
  rival: "thorn",
  peace: "rock",
  coverStory: "bluff",
  bolt: "thorn",
} as const;
export type Plan = keyof typeof plans;
export const isPlan = (key: string): key is Plan => Object.hasOwn(plans, key);
export const did = (s: Life, key: string, pick?: number) =>
  s.youth?.some(
    (x) => x.key === key && (pick === undefined || pick === x.pick),
  ) ?? false;
export const wins = (s: Life, key: Plan) =>
  s.youth?.filter((x) => x.key === key && x.pick === 0).length ?? 0;
export const teacher = (s: Life) => campus(s)?.teacher ?? "Ms Bell";
export function fill(s: Life, line: string) {
  const names: Record<string, string> = {
    F: s.people.friend.name,
    P: parentLabel(s, familyParents(s)[0]),
    C: classmate(s),
    T: teacher(s),
  };
  return line.replace(/\b[FPCT]\b/g, (k) => names[k]);
}
const school: Record<string, Trait> = {
  map: "star",
  race: "star",
  team: "rock",
  lead: "dealer",
  coding: "star",
  athletics: "rock",
  shifts: "dealer",
  tutor: "rock",
  fairGame: "star",
  fairRun: "star",
  fairFood: "rock",
  "class:share": "rock",
  "class:compete": "thorn",
  "class:repair": "rock",
  "class:won": "star",
};
export function scores(s: Life) {
  const counts = { rock: 0, star: 0, thorn: 0, dealer: 0, bluff: 0 };
  for (const key of s.memories)
    if (Object.hasOwn(school, key)) counts[school[key]]++;
  for (const { key, pick, age } of s.youth ?? []) {
    if (age >= 18) continue;
    const trait = isPlan(key)
      ? plans[key]
      : scenes.find((x) => x.key === key)?.answers[pick]?.[2];
    if (trait) counts[trait] += isPlan(key) ? 2 : 1;
  }
  return counts;
}
export function reputation(s: Life) {
  if (!s.youth?.length) return "";
  const points = scores(s);
  const best = (Object.keys(labels) as Trait[]).sort(
    (a, b) => points[b] - points[a],
  );
  return best
    .filter((k) => points[k] >= Math.min(2, points[best[0]]))
    .slice(0, 2)
    .map((k) => labels[k])
    .join(" and ");
}
export function change(s: Life, trait: Trait, amount: number) {
  const parent = s.people[familyParents(s)[0]];
  const friend = s.people.friend;
  switch (trait) {
    case "rock":
      friend.trust = clamp(friend.trust + amount);
      break;
    case "dealer":
      s.skill = clamp(s.skill + 2);
      break;
    case "star":
      s.skill = clamp(s.skill + amount);
      break;
    case "thorn":
      parent.trust = clamp(parent.trust - amount);
      s.mood = clamp(s.mood + amount);
      break;
    case "bluff":
      s.skill = clamp(s.skill + 2);
      parent.trust = clamp(parent.trust - amount);
      break;
  }
}
export function mark(s: Life, delta: number) {
  if (s.report) {
    const subject = s.report.focus ?? campus(s)?.subject ?? "trade";
    s.report[subject] = clamp(s.report[subject] + delta);
  }
}
export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export function youthStories(s: Life) {
  if (!s.youth?.length) return [];
  const lines = ["At school you were " + reputation(s) + "."];
  if (wins(s, "plan") >= 3)
    lines.push(
      "You got a room at school set aside for kids who needed somewhere quiet.",
    );
  if (wins(s, "hustle") >= 2)
    lines.push("You ran a second tuckshop out of a schoolbag.");
  if (did(s, "crush", 0))
    lines.push("Darcy was the first person to hold your hand under the table.");
  return lines;
}
