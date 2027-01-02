// A match is a handful of moments, and each one is a picture with things to do in it.
// Football and basketball share all of this. Only the scenes and the floor are different.
export type Sport = "football" | "basketball";
export type Spot = [x: number, y: number];
export type Skill = 0 | 1 | 2 | 3;
export type Pick = {
  label: string;
  kind: "shoot" | "pass" | "carry" | "stop";
  skill: Skill;
  // The chance for somebody exactly good enough for this level.
  base: number;
  // Where the ball goes, or where you do.
  to: Spot;
  // Who it’s passed to, from the scene’s own mates.
  mate?: number;
  points?: 2 | 3;
  // Where getting past somebody takes you.
  then?: string;
  // The chance that it’s punished if it goes wrong.
  risk?: number;
  // Could leave you out of the next match.
  hurts?: true;
  win: string;
  lose: string;
};
export type Scene = {
  say: string;
  you: Spot;
  mates: Spot[];
  foes: Spot[];
  keeper?: Spot;
  // Who has the ball when it isn’t you.
  ball?: Spot;
  // Only comes at the end of a close one.
  late?: true;
  // Only comes after something else.
  after?: true;
  // Three a side, so nobody else is on the court.
  three?: true;
  picks: Pick[];
};
export const sports: Sport[] = ["football", "basketball"];
// The same size of drawing for both, attacking left to right.
export const wide = 105,
  high = 68;
export const goal: Record<Sport, Spot> = {
  football: [104, 34],
  basketball: [96, 34],
};
export const skillNames: Record<Sport, [string, string, string, string]> = {
  football: ["Shooting", "Passing", "Dribbling", "Defending"],
  basketball: ["Shooting", "Passing", "Handling", "Defending"],
};
