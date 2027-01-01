import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { offWorld } from "../orbit/state";
import { clamp, known } from "../relationships/shared";
import { atSea } from "../sea/state";
import { roll, yearRoll } from "../storyMix";
import { validTie, type Tie } from "../ties";
import { scenes } from "./scenes";

// A life in football, built on the seasons in src/football.ts. Playing is only the first part.
export const roles = {
  player: "Player",
  youth: "Youth coach",
  boss: "Manager",
  voice: "Pundit",
  free: "Out of the game",
};
export type Role = keyof typeof roles;
export const clubs = {
  bell: { name: "Bell Yard", squad: 32, board: 65, pay: 9000 },
  glass: { name: "Glass Bay", squad: 58, board: 45, pay: 15000 },
  marrow: { name: "Marrow Town", squad: 40, board: 55, pay: 9000 },
};
export type ClubId = keyof typeof clubs;
export const plans = {
  win: { name: "Win now", title: 12, squad: -6, board: 0 },
  young: { name: "Play the kids", title: -8, squad: 9, board: 0 },
  thrift: { name: "Spend nothing", title: -10, squad: -2, board: 9 },
};
export type Plan = keyof typeof plans;
export type Deed = {
  key: string;
  age: number;
  answer: number;
  // Only when the answer was a gamble.
  won?: boolean;
};
export type Pitch = {
  from: number;
  role: Role;
  moved: number;
  // 0 is sound and 100 is finished.
  knee: number;
  // How well known you are, and what people in the game think of you.
  name: number;
  room: number;
  agent?: "solly";
  caps: number;
  stopped?: { age: number; how: "choice" | "knee" | "age" | "ban" };
  comeback?: true;
  bannedTo?: number;
  club?: {
    id: ClubId;
    squad: number;
    board: number;
    seasons: number;
    plan: Plan;
  };
  years: { youth: number; boss: number; voice: number };
  won: number;
  sacked: number;
  deeds: Deed[];
  tie?: Tie;
  // The year you left football for good.
  left?: number;
};
export const youngest = 18;
export const lastPlaying = 40;
export const lastJob = 75;
const hows = ["choice", "knee", "age", "ban"];

export const canPitch = (s: Life) =>
  s.age >= youngest &&
  s.age < s.end &&
  (!!s.pitch || (s.football?.seasons ?? 0) > 0) &&
  here(s);
export const here = (s: Life) => !elsewhere(s) && !atSea(s) && !offWorld(s);
export function begin(s: Life): Pitch {
  const over = s.age > lastPlaying;
  return {
    from: s.age,
    role: over ? "free" : "player",
    moved: s.age,
    knee: Math.min(40, (s.football?.seasons ?? 0) * 3),
    name: Math.min(40, 5 + (s.football?.nationalSeasons ?? 0) * 4),
    room: 50,
    caps: 0,
    ...(over ? { stopped: { age: s.age, how: "age" as const } } : {}),
    years: { youth: 0, boss: 0, voice: 0 },
    won: 0,
    sacked: 0,
    deeds: [],
  };
}
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export const chance = (s: Life, tag: string) => yearRoll(s, "pitch:" + tag);
// Works through the whole list before a line comes round again.
export const pick = (s: Life, tag: string, lines: string[]) =>
  lines[(s.age + Math.floor(roll(s.seed, "pitch:" + tag) * 97)) % lines.length];
export const did = (q: Pitch | undefined, key: string, answer?: number) =>
  q?.deeds.find(
    (d) => d.key === key && (answer === undefined || d.answer === answer),
  );
// Your partner, when there is one.
export const partner = (s: Life) =>
  s.dating && known(s, "peer") ? s.people.peer : null;
export const playing = (s: Life) =>
  s.pitch?.role === "player" && (s.football?.age ?? 0) >= s.age - 1;
export const banned = (s: Life) => (s.pitch?.bannedTo ?? 0) > s.age;
// Football itself asks this before offering a new season.
export const mayPlay = (s: Life) => !s.pitch?.stopped && !banned(s);

export function stop(s: Life, how: NonNullable<Pitch["stopped"]>["how"]) {
  const q = s.pitch!;
  q.stopped = { age: s.age, how };
  move(s, "free");
}
export function move(s: Life, role: Role) {
  const q = s.pitch!;
  q.role = role;
  q.moved = s.age;
  delete q.club;
}
export function join(s: Life, id: ClubId) {
  move(s, "boss");
  const { squad, board } = clubs[id];
  s.pitch!.club = { id, squad, board, seasons: 0, plan: "young" };
}

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validPitch(s: Life) {
  const q = s.pitch;
  if (q === undefined) return true;
  if (
    !q ||
    typeof q !== "object" ||
    !whole(q.from, youngest, s.age) ||
    !s.football ||
    !q.years ||
    !Array.isArray(q.deeds)
  )
    return false;
  const span = s.age - q.from;
  const { club, stopped } = q;
  let last = q.from - 1;
  return (
    Object.hasOwn(roles, q.role) &&
    whole(q.moved, q.from, s.age) &&
    [q.knee, q.name, q.room].every((n) => whole(n, 0, 100)) &&
    (q.agent === undefined || q.agent === "solly") &&
    whole(q.caps, 0, 100) &&
    (stopped === undefined
      ? q.role === "player"
      : !!stopped &&
        q.role !== "player" &&
        whole(stopped.age, q.from, s.age) &&
        hows.includes(stopped.how)) &&
    (q.comeback === undefined || q.comeback === true) &&
    (q.bannedTo === undefined || whole(q.bannedTo, q.from, s.age + 5)) &&
    (q.role === "boss"
      ? !!club &&
        Object.hasOwn(clubs, club.id) &&
        Object.hasOwn(plans, club.plan) &&
        whole(club.squad, 0, 100) &&
        whole(club.board, 0, 100) &&
        whole(club.seasons, 0, s.age - q.moved)
      : club === undefined) &&
    (["youth", "boss", "voice"] as const).every((k) =>
      whole(q.years[k], 0, span),
    ) &&
    q.years.youth + q.years.boss + q.years.voice <= span &&
    whole(q.won, 0, q.years.boss) &&
    whole(q.sacked, 0, q.years.boss) &&
    validTie(s, q.tie, q.from) &&
    (q.left === undefined ||
      (q.role === "free" && whole(q.left, q.from, s.age))) &&
    // At most one scene a year, each once, and nothing comes back before its time.
    q.deeds.every((d, i) => {
      if (
        !d ||
        typeof d.key !== "string" ||
        !Object.hasOwn(scenes, d.key) ||
        !whole(d.age, last + 1, s.age) ||
        !whole(d.answer, 0, 2) ||
        ![undefined, true, false].includes(d.won) ||
        q.deeds.findIndex((e) => e?.key === d.key) !== i
      )
        return false;
      last = d.age;
      const { after } = scenes[d.key];
      if (!after) return true;
      const cause = q.deeds.find((e) => e.key === after.key);
      return (
        !!cause &&
        cause.age + after.years <= d.age &&
        (after.answers?.includes(cause.answer) ?? true) &&
        (after.won === undefined || cause.won === after.won)
      );
    })
  );
}
export const chance100 = (s: Life, tag: string) => chance(s, tag) * 100;
