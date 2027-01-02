import { roll } from "../storyMix";
import type { Live } from "./engine";
import type { Game, Row } from "./side";
export type { Row };
import type { Sport } from "./types";

// A small league of four, with you first.
export const emptyTable = (): Row[] =>
  Array.from({ length: 4 }, () => ({ points: 0, difference: 0, goals: 0 }));
export function record(a: Row, b: Row, home: number, away: number) {
  a.goals += home;
  b.goals += away;
  a.difference += home - away;
  b.difference += away - home;
  a.points += home > away ? 3 : home === away ? 1 : 0;
  b.points += away > home ? 3 : away === home ? 1 : 0;
}
export function standings(table: Row[], names: string[]) {
  return table
    .map((row, id) => ({ ...row, id, name: names[id] }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.difference - a.difference ||
        b.goals - a.goals ||
        a.name.localeCompare(b.name, "en"),
    );
}
export const placeOf = (table: Row[], names: string[]) =>
  standings(table, names).findIndex((row) => row.id === 0) + 1;
// The other two play each other while you’re busy.
export function settle(
  table: Row[],
  n: number,
  game: Game,
  sport: Sport,
  key: number,
) {
  const rival = 1 + (n % 3);
  record(table[0], table[rival], game.us, game.them);
  const [a, b] = [1, 2, 3].filter((id) => id !== rival);
  const r = (tag: string) => roll(key, "others" + tag);
  if (sport === "football")
    record(table[a], table[b], Math.floor(r("a") * 4), Math.floor(r("b") * 4));
  else {
    const home = 60 + Math.floor(r("a") * 20);
    const away = 60 + Math.floor(r("b") * 20);
    record(table[a], table[b], home, away === home ? away + 2 : away);
  }
}
export function gameOf(
  g: Live,
  [us, them]: [number, number],
  played: boolean,
): Game {
  return {
    vs: g.vs,
    us,
    them,
    own: played ? g.own : 0,
    assists: g.assists,
    rate: played ? g.rate : 0,
  };
}
