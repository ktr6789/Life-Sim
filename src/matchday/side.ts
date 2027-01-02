import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { offWorld } from "../orbit/state";
import { clamp } from "../relationships/shared";
import { atSea } from "../sea/state";
import { roll } from "../storyMix";
import { validLive, type Live, type Ready } from "./engine";
import { sports, type Skill, type Sport } from "./types";

// What you’re like at a sport, who you’ve played for and who’s been watching.
export type Level =
  "community" | "academy" | "league" | "national" | "veterans";
export type Game = {
  vs: string;
  us: number;
  them: number;
  own: number;
  assists: number;
  // In tenths. Nothing when you didn’t play.
  rate: number;
};
export type Row = { points: number; difference: number; goals: number };
export type Season = {
  age: number;
  level: Level;
  club: string;
  rivals: string[];
  games: Game[];
  table: Row[];
  hurt?: true;
  live?: Live;
  // Settled, or given up because you couldn’t be there.
  done?: true;
};
export type Past = {
  age: number;
  club: string;
  level: Level;
  played: number;
  own: number;
  assists: number;
  rate: number;
  // Nothing when it was never finished.
  place?: number;
};
export type Side = {
  skills: number[];
  trained?: { age: number; times: number };
  season?: Season;
  past: Past[];
  offer?: { level: Level; age: number };
  // When a scout first wrote your name down, and when an academy let you go.
  noticed?: number;
  released?: number;
};
export type Sides = Partial<Record<Sport, Side>>;

export const levels: Record<
  Level,
  { name: string; games: number; energy: number; pay: number }
> = {
  community: { name: "Community", games: 4, energy: 15, pay: 0 },
  academy: { name: "Academy", games: 5, energy: 20, pay: 0 },
  league: { name: "League", games: 6, energy: 20, pay: 150 },
  national: { name: "National", games: 6, energy: 20, pay: 900 },
  veterans: { name: "Over-45s", games: 4, energy: 15, pay: 0 },
};
export const youngest = 6,
  oldest = 80,
  lastLeague = 38;
export const here = (s: Life) => !elsewhere(s) && !atSea(s) && !offWorld(s);
export const canSide = (s: Life) =>
  s.age >= youngest && s.age <= oldest && s.age < s.end && here(s);

// Nobody knows this about you, but a scout can guess.
export const talent = (s: Life, sport: Sport) =>
  roll(s.seed, "talent:" + sport);
function fresh(s: Life, sport: Sport): Side {
  const played =
    sport === "football"
      ? Math.min(28, (s.football?.seasons ?? 0) * 4)
      : Math.min(28, (s.basketball?.drills ?? 0) * 5);
  const start =
    Math.min(26, 6 + Math.max(0, s.age - youngest) * 1.7) +
    talent(s, sport) * 8 +
    played;
  return {
    skills: [0, 1, 2, 3].map((i) =>
      Math.round(start + roll(s.seed, sport + "skill" + i) * 8 - 4),
    ),
    past: [],
  };
}
export const sideOf = (s: Life, sport: Sport) =>
  s.sides?.[sport] ?? fresh(s, sport);
export function own(s: Life, sport: Sport): Side {
  s.sides ??= {};
  return (s.sides[sport] ??= fresh(s, sport));
}
export const average = (side: Side) =>
  side.skills.reduce((sum, n) => sum + n, 0) / 4;
export const ready = (s: Life, sport: Sport): Ready => ({
  skills: sideOf(s, sport).skills,
  fitness: s.fitness,
});
// What counts as good enough. Children are measured against children.
export function par(s: Life, level: Level) {
  const young = s.age < 18;
  const mine = young ? 9 + (s.age - youngest) * 2.1 : 30;
  return Math.round(
    {
      community: mine,
      academy: mine + 9,
      league: 40,
      national: 56,
      veterans: 32,
    }[level],
  );
}

export const trainEnergy = 15;
export const sessions = (side: Side) =>
  side.season?.level === "academy" && !side.season.done ? 3 : 2;
export const trainedNow = (s: Life, side: Side) =>
  side.trained?.age === s.age ? side.trained.times : 0;
export const canTrain = (s: Life, sport: Sport) => {
  const side = sideOf(s, sport);
  return s.energy >= trainEnergy && trainedNow(s, side) < sessions(side);
};
// The young learn fastest, the gifted learn faster, and the last few points are hard.
export function gain(s: Life, sport: Sport, skill: Skill) {
  const side = sideOf(s, sport);
  const pace =
    s.age < 13
      ? 1.15
      : s.age < 19
        ? 1.25
        : s.age < 27
          ? 1
          : s.age < 33
            ? 0.75
            : 0.5;
  const coached =
    side.season?.level === "academy" && !side.season.done ? 1.25 : 1;
  return Math.max(
    1,
    Math.round(
      (3.2 + talent(s, sport) * 4.2) *
        pace *
        coached *
        (1 - side.skills[skill] / 108),
    ),
  );
}
export function improve(side: Side, skill: Skill, by: number) {
  side.skills[skill] = clamp(side.skills[skill] + by);
}
export const playingNow = (s: Life, sport: Sport) => {
  const season = s.sides?.[sport]?.season;
  return season && !season.done && season.age === s.age ? season : undefined;
};
export const playedThisYear = (s: Life, sport: Sport) =>
  s.sides?.[sport]?.season?.age === s.age;

const whole = (n: unknown, top: number, low = 0): n is number =>
  Number.isSafeInteger(n) && (n as number) >= low && (n as number) <= top;
const name = (x: unknown) => typeof x === "string" && x.length < 80;
const isLevel = (x: unknown) =>
  typeof x === "string" && Object.hasOwn(levels, x);
function validSeason(s: Life, q: Season, sport: Sport) {
  return (
    !!q &&
    whole(q.age, s.age, youngest) &&
    isLevel(q.level) &&
    name(q.club) &&
    Array.isArray(q.rivals) &&
    q.rivals.length === 3 &&
    q.rivals.every(name) &&
    Array.isArray(q.games) &&
    q.games.length <= levels[q.level].games &&
    q.games.every(validGame) &&
    Array.isArray(q.table) &&
    q.table.length === 4 &&
    q.table.every(
      (r) =>
        !!r &&
        whole(r.points, 40) &&
        whole(r.goals, 2000) &&
        whole(r.difference, 2000, -2000),
    ) &&
    validLive(q.live, sport)
  );
}
export const validGame = (g: Game) =>
  !!g &&
  name(g.vs) &&
  [g.us, g.them, g.own, g.assists].every((n) => whole(n, 400)) &&
  whole(g.rate, 100);
function validSide(s: Life, side: Side | undefined, sport: Sport) {
  if (side === undefined) return true;
  return (
    !!side &&
    Array.isArray(side.skills) &&
    side.skills.length === 4 &&
    side.skills.every((n) => whole(n, 100)) &&
    (side.trained === undefined ||
      (!!side.trained &&
        whole(side.trained.age, s.age) &&
        whole(side.trained.times, 3, 1))) &&
    (side.season === undefined || validSeason(s, side.season, sport)) &&
    Array.isArray(side.past) &&
    side.past.length <= 100 &&
    side.past.every(
      (p) =>
        !!p &&
        whole(p.age, s.age, youngest) &&
        name(p.club) &&
        isLevel(p.level) &&
        whole(p.played, 6) &&
        whole(p.own, 2000) &&
        whole(p.assists, 100) &&
        whole(p.rate, 100) &&
        (p.place === undefined || whole(p.place, 4, 1)),
    ) &&
    (side.offer === undefined ||
      (!!side.offer &&
        isLevel(side.offer.level) &&
        whole(side.offer.age, s.age))) &&
    [side.noticed, side.released].every(
      (n) => n === undefined || whole(n, s.age),
    )
  );
}
export const validSides = (s: Life) =>
  s.sides === undefined ||
  (!!s.sides &&
    Object.keys(s.sides).every((key) => sports.includes(key as Sport)) &&
    sports.every((sport) => validSide(s, s.sides![sport], sport)));

export const matchKey = (s: Life, sport: Sport, n: number) =>
  Math.floor(
    roll((s.seed + Math.imul(s.age, 7919)) >>> 0, `${sport}:match${n}`) *
      2 ** 32,
  );
// An offer waits for one birthday.
export const offered = (s: Life, side: Side) =>
  side.offer && s.age - side.offer.age <= 1 ? side.offer.level : undefined;
export const rating = (games: Game[]) => {
  const played = games.filter((g) => g.rate);
  return played.length
    ? Math.round(played.reduce((sum, g) => sum + g.rate, 0) / played.length)
    : 0;
};
export function pushSeason(
  side: Side,
  q: Pick<Season, "age" | "club" | "level" | "games"> & { place?: number },
) {
  side.past.push({
    age: q.age,
    club: q.club,
    level: q.level,
    played: q.games.filter((g) => g.rate).length,
    own: q.games.reduce((sum, g) => sum + g.own, 0),
    assists: q.games.reduce((sum, g) => sum + g.assists, 0),
    rate: rating(q.games),
    ...(q.place ? { place: q.place } : {}),
  });
  if (side.past.length > 100) side.past.shift();
}
