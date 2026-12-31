import type { Life } from "../life";
import { cases } from "./cases";
import { endings, solved, tram } from "./state";
export function eyeNotice(s: Life) {
  const q = s.eye;
  if (!q) return null;
  return (
    "Private investigator. " +
    (tram(q) ? "Cleared the conductor on the last tram. " : "") +
    (q.end
      ? "You " + endings[q.end] + "."
      : "Kept an office above a locksmith’s.")
  );
}
export function eyeStories(s: Life) {
  const q = s.eye;
  if (!q) return [];
  const lines = [
    "You opened a detective agency at " +
      q.from +
      ". Correct reports · " +
      solved(q) +
      ".",
  ];
  for (const r of q.reports) {
    const c = cases[r.id];
    const what = {
      plant: "planted evidence against",
      hide: "covered for",
      sell: "sold your notes on",
      report: "named",
      late: "",
    }[r.method];
    lines.push(
      c.title +
        " · You " +
        (r.method === "late"
          ? "left it to Orpington"
          : what + " " + c.suspects[r.pick]) +
        ".",
    );
  }
  if (q.end) lines.push("At " + q.to + " you " + endings[q.end] + ".");
  if (q.later !== "none")
    lines.push(
      q.later === "public"
        ? "You recorded the story for the archive."
        : "You kept the names out of the archive.",
    );
  return lines;
}
