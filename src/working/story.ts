import type { Life } from "../life";
import { did, first, mainWay, type Way } from "./state";

const known: Record<Way, string> = {
  climber: "You were on the way up. You met a lot of people from above.",
  coaster: "You were never once seen to hurry.",
  craft: "You did the backs of things.",
  saint: "You covered for everybody, and it was mostly on a Friday.",
  snake: "Nobody ever turned their back on you at work, and you noticed that.",
  union: "You were the rep. You could quote rule 9 in your sleep, and you did.",
  hopper: "You never stayed long enough to be given a mug.",
  workaholic: "You put the lights on in the morning and off at night.",
};
// The endings worth keeping, in the order they matter.
const endings: [string, (name: string) => string][] = [
  ["great:won", (n) => `You made ${n}, and your name’s on it.`],
  ["great:shared", (n) => `You made ${n}, with other people, and said so.`],
  ["great:sold", (n) => `You made ${n}. The department got the prize.`],
  ["great:lost", () => "There’s a box on a high shelf marked “MISC”."],
  [
    "walkout:full",
    () =>
      "You walked out in front of four hundred people. They still do the bit about the biscuits.",
  ],
  ["walkout:line", () => "You left a job with one sentence."],
  ["mutiny:won", (n) => `You and thirty others got rid of ${first(n)}.`],
  [
    "mutiny:sold",
    (n) =>
      `You led a mutiny against ${first(n)} and came out of the room on the other side.`,
  ],
  ["mutiny:lost", () => "You stood up once, and nobody else did."],
  ["feud:won", (n) => `You beat ${first(n)}. You’ve thought about it since.`],
  ["feud:peace", (n) => `You and ${first(n)} have lunch on Thursdays.`],
  [
    "feud:lost",
    (n) => `${first(n)} won. You had a desk in the basement, by the pump.`,
  ],
  ["corner:open", () => "You got the corner office and took the door off."],
  ["corner:won", () => "You got the corner office. The door shuts."],
  ["corner:gave", (n) => `You gave the corner office to ${first(n)}.`],
  [
    "nothing:won",
    () => "You did nothing for ten years and won a prize for it.",
  ],
  [
    "nothing:told",
    () => "You did nothing for ten years, and then you told them.",
  ],
  ["exit:won", () => "You left a job perfectly. The cake had your name on it."],
  ["exit:drawer", () => "You left a job, and you left the drawer unlocked."],
];
export function workingStories(s: Life) {
  const w = s.working;
  if (!w || w.served < 3) return [];
  const lines: string[] = [];
  const way = mainWay(s);
  if (way) lines.push(known[way[0]]);
  for (const [key, say] of endings) {
    const d = did(s, key);
    if (d) lines.push(say(d.name ?? "it"));
  }
  const lost = did(s, "mate:died") ?? did(s, "mate:missed");
  if (lost?.name)
    lines.push(`${first(lost.name)}’s coat was on the hook for years.`);
  const taught = w.deeds.filter((d) => d.key === "taught");
  if (taught.length)
    lines.push(
      taught.length === 1
        ? `You taught ${first(taught[0].name!)} everything you knew.`
        : `You taught ${taught.length} people everything you knew.`,
    );
  if (w.idle >= 3) lines.push(`You were out of work for ${w.idle} years.`);
  return lines;
}
// What the paper says about it, in at most one sentence.
export function workNotice(s: Life) {
  const w = s.working;
  if (!w) return undefined;
  const has = (key: string) => did(s, key);
  const great = has("great:won") ?? has("great:shared");
  if (great?.name) return `Made ${great.name}.`;
  if (has("walkout:full"))
    return "Once left a job by microphone, and was asked about the biscuits ever after.";
  if (has("mutiny:won")) return "Led a mutiny, and won it by nine o’clock.";
  if (has("nothing:won") || has("nothing:told"))
    return "Did nothing whatever for ten years, to a very high standard.";
  if (has("party:clock"))
    return "Left a clock behind, stopped at ten past four.";
  const way = mainWay(s);
  return way && way[1] >= 15
    ? {
        climber: "Always knew who was in the lift.",
        coaster: "Was never late home.",
        craft: "Did the backs of things.",
        saint: "Covered for everybody.",
        snake:
          "Is survived by several colleagues, who were surprised to hear it.",
        union: "Won the third floor its kettle.",
        hopper: "Had a very large collection of lanyards.",
        workaholic: "Was often the last to leave, and on this occasion wasn’t.",
      }[way[0]]
    : undefined;
}
// Whoever turns up from work, without being asked.
export function workMourners(s: Life) {
  const w = s.working;
  if (!w) return 0;
  const fond = w.people.filter((p) => p.now !== "dead" && p.bond >= 65).length;
  return Math.min(
    12,
    fond +
      (mainWay(s)?.[0] === "saint" ? 5 : 0) +
      (did(s, "walkout:full") ? 4 : 0),
  );
}
