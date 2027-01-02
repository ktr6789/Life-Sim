import { roll } from "../storyMix";
import { basketballScenes } from "./basketballScenes";
import { footballScenes } from "./footballScenes";
import type { Pick, Scene, Sport } from "./types";

// Plays one match, a moment at a time. Everything comes from the match’s own key, so a
// reload never changes an answer, and skipping gives the same match as watching it.
export type Live = {
  sport: Sport;
  key: number;
  club: string;
  vs: string;
  // How good you need to be to hold your own here.
  par: number;
  count: number;
  at: number;
  // How much of the match has gone, out of 100.
  clock: number;
  // What the other players will do: when, and for which side.
  times: [number, 0 | 1][];
  // Basketball scores too often to list, so it has totals that build up.
  base: [number, number];
  // What came of your moments.
  add: [number, number];
  own: number;
  assists: number;
  // In tenths, so 60 is a 6.0.
  rate: number;
  scene: string;
  seen: string[];
  feed: string[];
  last?: {
    scene: string;
    pick: number;
    ok: boolean;
    conceded?: true;
  };
  // The one that matters always ends with you alone in front of goal.
  derby?: true;
  hurt?: true;
  over?: true;
};
export const scenesOf: Record<Sport, Record<string, Scene>> = {
  football: footballScenes,
  basketball: basketballScenes,
};
export type Ready = { skills: number[]; fitness: number };
const clampTo = (n: number, low: number, top: number) =>
  Math.min(top, Math.max(low, n));
const chance = (g: Live, tag: string) => roll(g.key, tag);

export function score(g: Live): [number, number] {
  const share = (side: 0 | 1) =>
    g.add[side] +
    g.times.filter(([when, who]) => who === side && when <= g.clock).length +
    Math.floor((g.base[side] * g.clock) / 100);
  return [share(0), share(1)];
}
export const sceneOf = (g: Live) => scenesOf[g.sport][g.scene];
export function odds(g: Live, p: Pick, you: Ready) {
  return Math.round(
    clampTo(
      p.base +
        (you.skills[p.skill] - g.par) * 0.6 +
        (you.fitness - 55) * 0.1 +
        (g.derby && p.kind === "shoot" ? 4 : 0),
      4,
      92,
    ),
  );
}
export const clockText = (g: Live) => {
  if (g.over) return "Full time";
  if (g.sport === "football")
    return Math.max(1, Math.round(g.clock * 0.9)) + "’";
  const left = Math.round((100 - g.clock) * 24);
  const quarter = Math.min(4, 1 + Math.floor(g.clock / 25));
  const seconds = Math.max(4, left - (4 - quarter) * 600);
  return `Q${quarter} ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

export function kickOff(
  sport: Sport,
  key: number,
  club: string,
  vs: string,
  par: number,
  more: { derby?: true; sub?: boolean; junior?: boolean; away?: boolean } = {},
): Live {
  const g: Live = {
    sport,
    key,
    club,
    vs,
    par,
    count: more.away
      ? 0
      : more.sub
        ? 2
        : 3 + Math.floor(roll(key, "count") * 3),
    at: 0,
    clock: 0,
    times: [],
    base: [0, 0],
    add: [0, 0],
    own: 0,
    assists: 0,
    rate: 60,
    scene: "",
    seen: [],
    feed: [],
    ...(more.derby ? { derby: true as const } : {}),
  };
  if (sport === "football") {
    // What happens without you. They’re slightly better than the other ten of you.
    const goals = (side: 0 | 1, steps: number[]) => {
      const r = chance(g, "goals" + side);
      const n = steps.filter((step) => r > step).length;
      for (let i = 0; i < n; i++)
        g.times.push([3 + Math.floor(chance(g, `when${side}${i}`) * 94), side]);
    };
    goals(0, [0.48, 0.84, 0.97]);
    goals(1, [0.27, 0.6, 0.85, 0.96]);
    g.times.sort((a, b) => a[0] - b[0]);
  } else {
    const size = more.junior ? 26 : 62;
    const ours = size + Math.floor(chance(g, "ours") * 14);
    g.base = [ours, ours - 5 + Math.floor(chance(g, "theirs") * 15)];
    // Ordinary baskets, as well as the ones you choose.
    if (!more.away && !more.sub)
      g.own = 2 * Math.floor(1 + chance(g, "own") * (more.junior ? 3 : 6));
  }
  next(g, more.sub ? 62 : 6);
  return g;
}
function next(g: Live, from = 6) {
  if (g.at >= g.count) return finish(g);
  const room = (97 - from) / g.count;
  const start = g.at ? g.clock + 1 : from;
  const clock =
    g.at === g.count - 1
      ? 96 + Math.floor(chance(g, "end") * 3)
      : Math.floor(from + room * g.at + chance(g, "clock" + g.at) * room * 0.8);
  run(g, clampTo(clock, start, 99));
  const all = scenesOf[g.sport];
  const [us, them] = score(g);
  const close = Math.abs(us - them) <= (g.sport === "football" ? 1 : 3);
  const last = g.at === g.count - 1;
  if (last && g.derby) g.scene = "clear";
  else {
    const ids = Object.keys(all).filter((id) => {
      const scene = all[id];
      if (scene.after || g.seen.includes(id)) return false;
      if (!!scene.late !== (last && close)) return false;
      // Nobody needs to hold on when they’re losing.
      return !(scene.late && us < them && scene.picks[0].kind === "stop");
    });
    g.scene = ids[Math.floor(chance(g, "scene" + g.at) * ids.length)];
  }
  g.seen.push(g.scene);
}
// Moves the clock on and notes what the others did in between.
function run(g: Live, to: number) {
  for (const [when, side] of g.times)
    if (when > g.clock && when <= to)
      g.feed.push(
        `${Math.max(1, Math.round(when * 0.9))}’ ${side ? g.vs : g.club} scored.`,
      );
  g.clock = to;
}
function finish(g: Live) {
  run(g, 100);
  g.scene = "";
  g.over = true;
  const [us, them] = score(g);
  if (g.sport === "basketball" && us === them) {
    const side = chance(g, "extra") < 0.5 ? 0 : 1;
    g.add[side] += 2 + Math.floor(chance(g, "by") * 4);
    g.feed.push("It went to overtime.");
  }
}
export function answer(g: Live, i: number, you: Ready) {
  const pick = sceneOf(g)?.picks[i];
  if (!pick || g.over) return false;
  const tag = `do${g.at}:${g.scene}:${i}`;
  const ok = chance(g, tag) * 100 < odds(g, pick, you);
  const points = g.sport === "football" ? 1 : (pick.points ?? 2);
  const when = clockText(g);
  const last: NonNullable<Live["last"]> = { scene: g.scene, pick: i, ok };
  if (ok) {
    if (pick.kind === "shoot") {
      g.add[0] += points;
      g.own += points;
      g.rate += 11;
    } else if (pick.kind === "pass") {
      g.add[0] += points;
      g.assists++;
      g.rate += 8;
    } else g.rate += pick.kind === "stop" ? 6 : 2;
  } else {
    g.rate -= pick.kind === "stop" ? 4 : 3;
    if (pick.risk && chance(g, tag + "risk") * 100 < pick.risk) {
      g.add[1] += points;
      g.rate -= 3;
      last.conceded = true;
    }
  }
  g.rate = clampTo(g.rate, 30, 100);
  if (pick.hurts && !ok && chance(g, tag + "hurt") < 0.3) g.hurt = true;
  g.last = last;
  const what = ok
    ? {
        shoot: "You scored.",
        pass: "You set one up.",
        carry: "",
        stop: "You stopped them.",
      }[pick.kind]
    : last.conceded
      ? `${g.vs} scored.`
      : "";
  if (what) g.feed.push(`${when} ${what}`);
  if (ok && pick.then) {
    g.scene = pick.then;
    return true;
  }
  g.at++;
  next(g);
  return true;
}
// Leaves the rest to instinct. Choosing for yourself usually does better.
export function playOut(g: Live, you: Ready) {
  while (!g.over) {
    const { picks } = sceneOf(g);
    answer(
      g,
      Math.floor(chance(g, `auto${g.at}${g.scene}`) * picks.length),
      you,
    );
  }
}
export function outcome(g: Live) {
  if (!g.last) return "";
  const pick = scenesOf[g.sport][g.last.scene].picks[g.last.pick];
  return (
    (g.last.ok ? pick.win : pick.lose) +
    (g.last.conceded ? ` ${g.vs} scored.` : "") +
    (g.hurt && pick.hurts && !g.last.ok ? " You’ve hurt your ankle." : "")
  );
}
const whole = (n: unknown, top = 1e6): n is number =>
  Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= top;
const pair = (p: unknown) =>
  Array.isArray(p) && p.length === 2 && p.every((n) => whole(n, 400));
const words = (list: unknown, top: number) =>
  Array.isArray(list) &&
  list.length <= top &&
  list.every((x) => typeof x === "string" && x.length < 200);
export function validLive(g: Live | undefined, sport: Sport) {
  if (g === undefined) return true;
  const all = scenesOf[sport];
  return (
    !!g &&
    g.sport === sport &&
    Number.isSafeInteger(g.key) &&
    typeof g.club === "string" &&
    typeof g.vs === "string" &&
    [g.par, g.clock, g.rate].every((n) => whole(n, 100)) &&
    whole(g.count, 5) &&
    whole(g.at, g.count) &&
    whole(g.own, 400) &&
    whole(g.assists, 10) &&
    Array.isArray(g.times) &&
    g.times.length <= 8 &&
    g.times.every(pair) &&
    pair(g.base) &&
    pair(g.add) &&
    words(g.seen, 5) &&
    words(g.feed, 40) &&
    (g.over ? g.scene === "" : Object.hasOwn(all, g.scene)) &&
    (g.last === undefined ||
      (!!g.last &&
        Object.hasOwn(all, g.last.scene) &&
        !!all[g.last.scene].picks[g.last.pick] &&
        typeof g.last.ok === "boolean"))
  );
}
