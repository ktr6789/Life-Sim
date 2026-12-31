import type { Life } from "../life";
import { money } from "../relationships/shared";
import { did, ends, missions, sources, wayIds, ways, type Rich } from "./state";

const mostly = (r: Rich) =>
  wayIds
    .filter((id) => (r.ways[id] ?? 0) >= 3)
    .sort((a, b) => r.ways[b]! - r.ways[a]!)[0];
export function richStories(s: Life) {
  const r = s.rich;
  if (!r) return [];
  const way = mostly(r);
  return [
    `You were rich by ${r.since}, from ${sources[r.source]}. At the most, you were worth ${money(r.peak)}.`,
    ...(way ? [`${ways[way].done} for ${r.ways[way]} years.`] : []),
    ...(r.fund
      ? [
          `You started a foundation to ${missions[r.fund.mission]}. ${r.fund.good >= 60 ? "It did." : r.fund.good >= 30 ? "It did, a bit." : "It had very good carpets."}`,
        ]
      : []),
    ...(did(r, "law")
      ? [
          did(r, "repealed")
            ? "You bought a law, and then you took it back."
            : "There’s a law with your name nowhere on it.",
        ]
      : []),
    ...(did(r, "freed")
      ? ["You gave a glassworks to the people who worked in it."]
      : did(r, "closed")
        ? ["You were what happened to Dunmarrow."]
        : []),
    ...(did(r, "truce")
      ? ["You and Hespera Strake stopped, in the end. You both missed it."]
      : []),
    ...(r.fell ? [`You stopped being rich at ${r.fell}.`] : []),
    ...(did(r, "back") ? ["You lost it, and got it back."] : []),
    ...(r.end ? [`You ${ends[r.end.how]} at ${r.end.age}.`] : []),
  ];
}
// One line at the funeral. The people who write these have usually met the money first.
export function richNotice(s: Life) {
  const r = s.rich;
  if (!r) return null;
  if (r.end)
    return {
      gave: "Was once worth a very great deal, and gave it away. Leaves a good knife.",
      museum:
        "Gave Quillon Park to the public, and told several of them to get off the grass.",
      heir: "Handed over a fortune in a car park.",
      sealed: "Lived on Skerry Nought. Did not want this printed.",
      sold: "Was rich for a while, and got over it.",
    }[r.end.how];
  if (did(r, "left:strake"))
    return "Is survived by Hespera Strake, who has asked us to say that she won.";
  if (did(r, "left:people"))
    return "Left everything to the driver, among others.";
  if (did(r, "left:town"))
    return "Dunmarrow will be closed on Friday, out of respect, and because there’s a party.";
  if (r.fell)
    return "Used to be rich. Always brought a bottle, whatever it had cost.";
  const way = mostly(r);
  return way
    ? {
        hoarder: "Never knowingly left a light on.",
        showoff: "There’ll be an ice rink.",
        patron:
          "Paid for a good many people’s chances. Several have asked to say something.",
        recluse: "Neighbours were surprised to hear that there’d been anyone.",
        fixer: "Knew people. They’ve all sent somebody.",
      }[way]
    : `Was worth ${money(r.peak)} at one time, and will be buried in the good coat.`;
}
