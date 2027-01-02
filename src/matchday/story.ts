import type { Life } from "../life";
import { heldUp } from "../life";
import { sideOf } from "./side";
import { sports, type Sport } from "./types";

// What’s under the button on Things to do.
export function sideNote(s: Life, id: string) {
  if (!sports.includes(id.slice(5) as Sport)) return null;
  const held = heldUp(s);
  if (held?.id === id)
    return `${held.club} · ${held.left} ${held.left === 1 ? "match" : "matches"} to go`;
  const last = s.sides?.[id.slice(5) as Sport]?.past.at(-1);
  return last
    ? "Last played for " + last.club
    : "Train, join a team and get noticed";
}
// For the life story. Paid football and the 3x3 cup write their own lines.
export function sideStories(s: Life) {
  const out: string[] = [];
  for (const sport of sports) {
    const { past, released } = s.sides?.[sport]
      ? sideOf(s, sport)
      : { past: [], released: undefined };
    const of = (level: string) => past.filter((p) => p.level === level);
    const seasons = (n: number) => n + (n === 1 ? " season" : " seasons");
    const academy = of("academy");
    if (academy.length)
      out.push(
        `You were in a ${sport} academy from ${academy[0].age} to ${academy.at(-1)!.age}` +
          (released !== undefined ? ", until they let you go." : "."),
      );
    const local = of("community");
    if (local.length)
      out.push(
        `You played ${seasons(local.length)} of ${sport} for ${local.at(-1)!.club}.`,
      );
    if (sport === "basketball") {
      const paid = [...of("league"), ...of("national")];
      if (paid.length)
        out.push(
          `You played ${seasons(paid.length)} of club basketball and scored ${paid.reduce((n, p) => n + p.own, 0)} points.`,
        );
    }
    const old = of("veterans");
    if (old.length)
      out.push(
        `You played ${sport} for the national over-45s at ${old[0].age}, which you mentioned.`,
      );
  }
  return out;
}
