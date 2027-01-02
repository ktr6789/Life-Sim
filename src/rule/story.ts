import type { Life } from "../life";
import { roll } from "../storyMix";
import { reforms } from "./reforms";
import { deed, hows, picked, reigned, type Reign } from "./state";

const span = (x: Reign) => {
  const n = x.to - x.from;
  return n < 1 ? "less than a year" : n === 1 ? "a year" : n + " years";
};
const all = (s: Life): Reign[] => {
  const r = s.rule;
  if (!r) return [];
  // Somebody who never got round to leaving.
  return r.on
    ? [
        ...r.past,
        {
          from: r.on.from,
          to: s.age,
          how: "died",
          iron: r.on.iron.length,
          loot: r.on.loot,
          voice: s.politics?.voice ?? 0,
          ...(r.on.throne !== undefined ? { throne: true } : {}),
        },
      ]
    : r.past;
};
const drowned = (s: Life) =>
  !!deed(s, "damEnd") && picked(s, "dam", 1) && roll(s.seed, "rule:dam") < 0.5;
const kept = (s: Life) => s.rule!.reforms.filter((x) => !x.gone);

// The one line history keeps. It’s rarely the one you’d have picked.
export function ruleNotice(s: Life) {
  const list = all(s);
  if (!list.length || (s.rule!.on && s.age < s.end)) return null;
  const throne = list.find((x) => x.throne);
  if (throne)
    return (
      {
        coup: "Cancelled an election, and was removed by the guard hired to prevent that.",
        ousted: "Cancelled an election. The voters came round in person.",
        exiled:
          "Cancelled an election and left by plane, with the heavier luggage.",
        handed:
          "Cancelled an election, and then, to general surprise, held one.",
        died: "Cancelled an election and died in office. The queue was four miles long, and was counted.",
      }[throne.how as string] ?? "Cancelled an election. It came round again."
    );
  if (drowned(s)) return "Knew about the dam above Tarn Valley.";
  if (list.some((x) => x.iron >= 2))
    return "Collected more power than the job came with.";
  const law = kept(s)[0];
  if (law)
    return `Gave the country ${reforms[law.id].name}. It’s still arguing about it.`;
  const last = list.at(-1)!;
  if (last.how === "died") return "Died in office, with a folder open.";
  if (last.how === "knifed")
    return "Was brought down by friends, who spoke warmly of it later.";
  return reigned(s) >= 6
    ? "Ran the country for years, and is mostly remembered for being there."
    : "Ran the country for a while. It was still there afterwards.";
}
export function ruleStories(s: Life) {
  const lines: string[] = [];
  const list = all(s);
  const r = s.rule;
  if (!r) return lines;
  for (const x of list) {
    if (r.on && x === list.at(-1) && s.age < s.end) {
      lines.push(`You’ve been at Harbour House since you were ${x.from}.`);
      continue;
    }
    lines.push(
      `You ran the country from ${x.from} to ${x.to}, for ${span(x)}, and ${hows[x.how]}.` +
        (x.by && x.how === "knifed" ? ` ${x.by} held the knife.` : ""),
    );
  }
  const laws = r.reforms.map((x) => reforms[x.id].name);
  if (laws.length)
    lines.push(
      `Your big laws were ${laws.join(", ")}.` +
        (r.reforms.some((x) => x.gone)
          ? ` ${kept(s).length ? "Not all of them lasted." : "None of them lasted."}`
          : ""),
    );
  if (r.sold.length)
    lines.push(
      `You sold the ${r.sold.map((x) => ({ ports: "ports", water: "water company", post: "post office" })[x]).join(" and the ")}.`,
    );
  if (drowned(s)) lines.push("You knew about the dam, and told nobody.");
  else if (deed(s, "damEnd") && picked(s, "dam", 0))
    lines.push("You emptied Tarn Valley in one night.");
  if (deed(s, "library"))
    lines.push(
      picked(s, "library", 0)
        ? "Your library has a room for your mistakes. It’s the busiest one."
        : "Your library leaves out a few things. The gift shop doesn’t.",
    );
  if (deed(s, "accord"))
    lines.push(
      "You got Veyra and its neighbour to share a rock full of birds.",
    );
  return lines;
}
