import type { Life } from "../life";
import { ends, ranks, ship } from "./state";
import { scenes } from "./scenes";

export function seaNotice(s: Life) {
  const q = s.sea;
  if (!q?.trips) return null;
  return (
    "Sailed aboard " +
    ship(q) +
    " as " +
    ranks[q.rank] +
    (q.end ? " and " + ends[q.end] : "") +
    "."
  );
}
export function seaStories(s: Life) {
  const q = s.sea;
  if (!q) return [];
  const lines = [
    "At " +
      q.from +
      " you joined " +
      ship(q) +
      ". You made " +
      q.trips +
      (q.trips === 1 ? " trip." : " trips."),
  ];
  if (q.stay) lines.push("You turned down promotion for good.");
  if (!q.shore) lines.push("Keziah stopped waiting for you at the café.");
  if (q.end) lines.push("At " + q.until + " you " + ends[q.end] + ".");
  for (const d of q.seen) {
    const scene = scenes[d.key];
    if (
      scene.group === "later" ||
      ["mutiny", "voteout", "strike", "cargo"].includes(d.key)
    )
      lines.push(
        "At " +
          d.age +
          " you chose to " +
          scene.answers[d.answer][0].replace(/^./, (letter) =>
            letter.toLowerCase(),
          ) +
          ". " +
          scene.answers[d.answer][1],
      );
  }
  return lines;
}
