import type { Life } from "../life";
import { given } from "./people";
import { spell } from "./plan";
import { did, past, type Match } from "./state";

const all = (s: Life) => s.loveLife?.matches ?? [];
const length = (s: Life, m: Match) => (m.to ?? s.age) - m.since;
const top = (s: Life) =>
  Object.entries(s.loveLife?.ways ?? {}).sort((a, b) => b[1] - a[1])[0];

const lines: Record<string, (name: string) => string> = {
  jilted: (n) => `${n} didn’t come to your wedding.`,
  feast: () => "You were left at the altar, and fed everyone anyway.",
  objected: (n) => `You stood up at ${n}’s wedding and left with ${n}.`,
  "objected badly": (n) =>
    `You stood up at ${n}’s wedding and were asked to sit down.`,
  stole: (n) => `You fell for ${n}, who was with a friend of yours.`,
  other: (n) => `${n} was married to somebody else at the time.`,
  "came out": () =>
    "You worked something out about yourself late, and told people.",
  visa: (n) => `You married ${n} for the paperwork.`,
  "passed visa": () =>
    "You knew how they slept, and the inspector closed the file.",
  "kept the toasters": () =>
    "You kept eleven toasters that weren’t really yours.",
  radio: () => "You were the subject of a phone-in.",
  "one love": (n) => `You said there’d be one person, and it was ${n}.`,
  "own company": () => "You were single on purpose, and good at it.",
  kept: () => "You made more than $50,000 out of love.",
  "six hearts": () => "There are two songs about you. Neither’s kind.",
  "open house": (n) =>
    `You and ${n} had an open marriage that outlasted most shut ones.`,
  three: (n) => `For a while there were three of you, and the third was ${n}.`,
  fooled: () => "You were in love with a man on an oil rig who didn’t exist.",
  "monday group": () => "You kept a seat by the door for whoever came next.",
  "widow’s date": (n) =>
    `You went to dinner with ${n} and talked about someone else, and it was right.`,
  renewed: (n) =>
    `You married ${n} twice, the second time knowing what it meant.`,
  penpal: (n) => `${n} wrote to you in prison, mostly about a hedge.`,
  picked: (n) => `The palace chose ${n}. So, it turned out, did you.`,
  refused: (n) => `${n} asked you for one thing, and you said no.`,
};
export function heartStories(s: Life) {
  const l = s.loveLife;
  if (!l) return [];
  const out: string[] = [];
  const way = top(s);
  if (way && way[1] >= 3)
    out.push(
      {
        true: "You believed in one person, and behaved accordingly.",
        serial: "You loved people one at a time, and left before the middle.",
        breaker: "You broke hearts, and kept count.",
        digger: "You married, or meant to marry, for money.",
        open: "You kept your marriage open and its rules on the fridge.",
        single: "You lived alone and slept in the middle of the bed.",
        romantic: "You were a hopeless romantic, with receipts.",
        runaway: "You always said yes and never said “I do”.",
      }[way[0] as keyof typeof l.ways],
    );
  const main = [...all(s)].sort((a, b) => length(s, b) - length(s, a))[0];
  if (main && length(s, main) >= 8 && main.nature !== "grip") {
    const together = spell({ since: main.since, to: main.to ?? s.age });
    const swap =
      (main.gave[0] ? ` You gave up ${given[main.gave[0]][0]}.` : "") +
      (main.got[0] ? ` ${main.name} gave up ${given[main.got[0]][1]}.` : "");
    out.push(
      `You and ${main.name} were together for ${together}.${did(s, "survived")?.name === main.name ? " One of the years was terrible." : ""}${swap}`,
    );
  }
  if (all(s).some((m) => m.how === "safe"))
    out.push("You got out of a relationship that frightened you.");
  if (l.tally.altars)
    out.push(
      `You left ${l.tally.altars === 1 ? "a wedding" : l.tally.altars + " weddings"} by the window.`,
    );
  for (const d of l.deeds)
    if (Object.hasOwn(lines, d.key)) {
      const line = lines[d.key](d.name ?? "someone");
      if (!out.includes(line)) out.push(line);
    }
  return out.slice(0, 12);
}

// For the obituary. Two sentences at most, and only what happened.
export function heartFacts(s: Life) {
  const l = s.loveLife;
  if (!l) return [];
  const weddings = all(s).filter((m) => m.wed !== undefined).length;
  const main = [...all(s)].sort((a, b) => length(s, b) - length(s, a))[0];
  const facts = [
    l.tally.altars >= 2
      ? `Left ${l.tally.altars} people at the altar, and was invited to other weddings only on conditions.`
      : "",
    did(s, "one love")
      ? `Loved one person, ${did(s, "one love")!.name}, and could be boring about it.`
      : "",
    did(s, "own company") ? "Lived alone by choice, and recommended it." : "",
    weddings >= 3 ? `Married ${weddings} times. Liked the cake.` : "",
    l.tally.hearts >= 4 ? "Is remembered in two songs." : "",
    l.tally.gifts >= 50000 ? "Married well, and then again, better." : "",
    did(s, "open house") ? "Kept a calendar in four colours." : "",
    did(s, "visa") ? "Once married for a stamp in a passport." : "",
    did(s, "feast")
      ? "Was left at the altar and gave the best party of that year."
      : "",
    main &&
    main.wed !== undefined &&
    length(s, main) >= 30 &&
    !did(s, "one love")
      ? `Was married to ${main.name} for ${length(s, main)} years, most of them good.`
      : "",
  ].filter(Boolean);
  return facts.slice(0, 2);
}
// People who’d loved the same person, in the same row.
export const heartMourners = (s: Life) =>
  past(s).filter((m) => !["died", "safe", "jilted"].includes(m.how!)).length >=
  3
    ? "Several people in the third row realised, during the second song, what they had in common."
    : "";
