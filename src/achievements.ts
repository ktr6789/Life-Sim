import type { Life } from "./life";
import { raceMemory } from "./running";

type Tier = "Common" | "Rare" | "Extraordinary";
type Award = {
  id: string;
  title: string;
  goal: string;
  tier: Tier;
  secret?: boolean;
  earned: (s: Life) => boolean;
};
export type Unlock = { id: string; age: number; sandbox: boolean };
const collection: Award[] = [
  {
    id: "challenge",
    title: "Against the clock",
    tier: "Rare",
    goal: "Complete a challenge by its deadline.",
    earned: (s) => s.challenge?.won !== undefined,
  },
  {
    id: "chalk",
    title: "Under the fig tree",
    goal: "Draw a map or race track on your first day at school.",
    tier: "Common",
    earned: (s) => s.memories.includes("map") || s.memories.includes("race"),
  },
  {
    id: "host",
    title: "An extra chair",
    goal: "Offer your friend the spare room.",
    tier: "Common",
    earned: (s) => s.helped,
  },
  {
    id: "runner",
    title: "Finish line",
    goal: "Take part in the community 5K or help out.",
    tier: "Common",
    earned: (s) => !!raceMemory(s),
  },
  {
    id: "album",
    title: "On the air",
    goal: "Release a single.",
    tier: "Common",
    earned: (s) => !!s.music?.catalogue.length,
  },
  {
    id: "games",
    title: "Launch day",
    goal: "Release your game with a friend.",
    tier: "Common",
    earned: (s) => s.memories.includes("friend:release"),
  },
  {
    id: "pet",
    title: "Room for one more",
    goal: "Adopt a pet.",
    tier: "Common",
    earned: (s) => !!s.pets?.length,
  },
  {
    id: "award",
    title: "Honour roll",
    goal: "Accept a school scholarship.",
    tier: "Rare",
    earned: (s) => s.memories.includes("school:award"),
  },
  {
    id: "degree",
    title: "After hours",
    goal: "Complete a part-time university degree.",
    tier: "Rare",
    earned: (s) => s.memories.some((k) => k.startsWith("degree:")),
  },
  {
    id: "league",
    title: "Top of the table",
    goal: "Win a football league title.",
    tier: "Rare",
    earned: (s) => !!s.football?.titles,
  },
  {
    id: "goal",
    title: "Made it happen",
    goal: "Complete a personal ambition.",
    tier: "Rare",
    earned: (s) =>
      s.memories.some((k) => /^aim:[^:]+:(friends|public)$/.test(k)),
  },
  {
    id: "passport",
    title: "Two passports",
    goal: "Gain New Zealand citizenship.",
    tier: "Rare",
    earned: (s) => s.memories.includes("city:citizen"),
  },
  {
    id: "purpose",
    title: "A decade well spent",
    goal: "Have ten fulfilling years in one life.",
    tier: "Rare",
    earned: (s) => (s.personality?.years ?? 0) >= 10,
  },
  {
    id: "end",
    title: "The last page",
    goal: "Reach the end of a life.",
    tier: "Common",
    earned: (s) => s.age === s.end,
  },
  {
    id: "double",
    title: "Double feature",
    goal: "Release both a game and a single in one life.",
    tier: "Extraordinary",
    secret: true,
    earned: (s) =>
      !!s.music?.catalogue.length && s.memories.includes("friend:release"),
  },
  {
    id: "journey",
    title: "Four corners",
    goal: "Take holidays in four different cities in one life.",
    tier: "Extraordinary",
    secret: true,
    earned: (s) =>
      new Set(
        s.memories
          .filter((k) => k.startsWith("holiday:"))
          .map((k) => k.split(":")[2]),
      ).size >= 4,
  },
  {
    id: "generation",
    title: "Family tree",
    goal: "Play a third generation.",
    tier: "Extraordinary",
    secret: true,
    earned: (s) => (s.lineage?.generation ?? 1) >= 3,
  },
];
export function collect(previous: Unlock[] | undefined, s: Life) {
  const records = Array.isArray(previous)
    ? previous.filter(
        (u) =>
          u &&
          typeof u.id === "string" &&
          Number.isInteger(u.age) &&
          u.age >= 0 &&
          typeof u.sandbox === "boolean",
      )
    : [];
  const sandbox = !!s.sandbox;
  for (const award of collection) {
    if (
      !records.some((u) => u.sandbox === sandbox && u.id === award.id) &&
      award.earned(s)
    )
      records.push({ id: award.id, age: s.age, sandbox });
  }
  return records;
}
export function badges(records: Unlock[] | undefined, sandbox: boolean) {
  return collection.flatMap(({ id, title, tier, goal, secret }) => {
    const age = records?.find((u) => u.sandbox === sandbox && u.id === id)?.age;
    if (age === undefined && secret) return [];
    return [{ id, title, tier, goal, age }];
  });
}
