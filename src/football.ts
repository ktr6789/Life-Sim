import type { Choice, Life } from "./life";
import { city, money, clamp } from "./relationships/shared";
import { trainingYears } from "./running";
import { roll } from "./storyMix";
import { mayPlay } from "./pitch/state";
import { momentPlan } from "./matchday";
import {
  answer,
  kickOff,
  outcome,
  playOut,
  score,
  validLive,
  type Live,
} from "./matchday/engine";
import {
  average,
  canSide,
  canTrain,
  improve,
  levels,
  matchKey,
  offered,
  own,
  par,
  playedThisYear,
  pushSeason,
  ready,
  sideOf,
  trainedNow,
  validGame,
  type Game,
} from "./matchday/side";
import { gameOf, placeOf, settle, type Row } from "./matchday/table";
import type { Skill } from "./matchday/types";

const opponents = [
  "Glass Bay",
  "Bell Yard",
  "Rivergate",
  "Glass Bay",
  "Bell Yard",
  "Rivergate",
];
const fee = 150,
  bonus = 400;
const nationalFee = 900;
const nationalOpponents = ["North Quay", "Red Gum", "Cape United"];
export const clubsOf = (f: Football) => [
  f.club,
  ...(f.national ? nationalOpponents : opponents.slice(0, 3)),
];
export const rank = (f: Football) => placeOf(f.table ?? [], clubsOf(f));
export function earnsOffer(f: Football) {
  const place = rank(f);
  return f.seasonGoals >= 2 || (place > 0 && place <= (f.national ? 3 : 2));
}
function nationalClub(s: Life) {
  if (city(s) === "Wellington") return "Wellington Gales";
  return city(s) === "Sydney" ? "Sydney Kestrels" : "Newcastle Comets";
}
export function league(f: Football) {
  return f.national ? "National League" : "Coast League";
}
type DerbyRecord = { wins: number; draws: number; losses: number };
function meetings(r: DerbyRecord) {
  return r.wins + r.draws + r.losses;
}
function validRecord(r: DerbyRecord, limit: number) {
  return (
    !!r &&
    [r.wins, r.draws, r.losses].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) &&
    meetings(r) <= limit
  );
}
function derbyStory(name: string, r: DerbyRecord) {
  if (!meetings(r)) return "";
  return (
    ` ${name} derby · won ${r.wins}, drew ${r.draws}, lost ${r.losses}.` +
    (meetings(r) >= 3
      ? " After the third derby you swap shirts with their captain. Both of you sign the sleeves."
      : "")
  );
}
export type Football = {
  // The match you’re in the middle of, or the last one you finished.
  live?: Live;
  // This season’s matches, with what you did in each.
  games?: Game[];
  assists?: number;
  derbies?: { coast: DerbyRecord; national: DerbyRecord };
  table?: Row[];
  national?: boolean;
  nationalSeasons?: number;
  titles?: number;
  age: number;
  seasons: number;
  appearances: number;
  goals: number;
  earnings: number;
  club: string;
  contract: "fee" | "bonus";
  trained: boolean;
  injured: boolean;
  matches: string[];
  points: number;
  seasonGoals: number;
  played: number;
};
export function validFootball(s: Life) {
  const f = s.football;
  if (f === undefined) return true;
  return (
    !!f &&
    validLive(f.live, "football") &&
    (f.assists === undefined ||
      (Number.isSafeInteger(f.assists) && f.assists >= 0)) &&
    (f.games === undefined ||
      (Array.isArray(f.games) &&
        f.games.length <= f.matches.length &&
        f.games.every(validGame))) &&
    (f.derbies === undefined ||
      (!!f.derbies &&
        validRecord(f.derbies.coast, f.seasons - (f.nationalSeasons ?? 0)) &&
        validRecord(f.derbies.national, f.nationalSeasons ?? 0))) &&
    (f.national === undefined || typeof f.national === "boolean") &&
    [f.titles ?? 0, f.nationalSeasons ?? 0].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= f.seasons,
    ) &&
    (f.table === undefined ||
      (Array.isArray(f.table) &&
        f.table.length === 4 &&
        f.table.every(
          (r) =>
            r &&
            Number.isSafeInteger(r.points) &&
            r.points >= 0 &&
            Number.isSafeInteger(r.goals) &&
            r.goals >= 0 &&
            Number.isSafeInteger(r.difference),
        ) &&
        f.table[0].points === f.points)) &&
    Number.isInteger(f.age) &&
    f.age >= 16 &&
    f.age <= Math.min(40, s.age) &&
    [
      f.seasons,
      f.appearances,
      f.goals,
      f.earnings,
      f.points,
      f.seasonGoals,
      f.played,
    ].every((n) => Number.isSafeInteger(n) && n >= 0) &&
    typeof f.trained === "boolean" &&
    typeof f.injured === "boolean" &&
    typeof f.club === "string" &&
    (f.contract === "fee" || f.contract === "bonus") &&
    Array.isArray(f.matches) &&
    f.matches.length <= opponents.length &&
    f.matches.every((m) => typeof m === "string") &&
    f.played <= f.matches.length &&
    f.points <= 3 * f.matches.length
  );
}
export function canSign(s: Life) {
  return (
    s.age >= 16 &&
    s.age <= 40 &&
    s.energy >= 20 &&
    s.football?.age !== s.age &&
    !playedThisYear(s, "football") &&
    mayPlay(s)
  );
}
export function footballStory(s: Life) {
  const f = s.football;
  return f
    ? (f.nationalSeasons
        ? "National League seasons · " +
          f.nationalSeasons +
          ". Career football · "
        : "Local football · ") +
        f.seasons +
        (f.seasons === 1 ? " season · " : " seasons · ") +
        f.appearances +
        " appearances · " +
        f.goals +
        " goals · " +
        money(f.earnings) +
        " earned. Last club · " +
        f.club +
        "." +
        (f.titles ? " League titles · " + f.titles + "." : "") +
        (f.derbies
          ? derbyStory(opponents[2], f.derbies.coast) +
            derbyStory(nationalOpponents[2], f.derbies.national)
          : "")
    : null;
}
function club(s: Life) {
  if (city(s) === "Wellington") return "Wellington Rovers";
  return city(s) === "Sydney" ? "Sydney Lanterns" : "Newcastle Breakers";
}
export const seasonUnderWay = (s: Life) => {
  const f = s.football;
  return f && f.age === s.age ? opponents.length - f.matches.length : 0;
};
const isDerby = (f: Football) =>
  f.derbies !== undefined && f.matches.length === opponents.length - 1;
export const wanted = (s: Life) => {
  const f = s.football;
  return (
    (!!f && f.age === s.age - 1 && f.matches.length === 6 && earnsOffer(f)) ||
    offered(s, sideOf(s, "football")) === "national"
  );
};
export function footballPlan(s: Life): Choice {
  const f = s.football;
  if (!f || f.age !== s.age) {
    const transfer = wanted(s);
    const options: Record<string, string> = {
      "kick:fee": "Sign for " + money(fee) + " per appearance",
      "kick:bonus": "Sign for " + money(bonus) + " per goal",
    };
    if (transfer)
      options["kick:transfer"] =
        (f?.club === nationalClub(s) ? "Renew with " : "Transfer to ") +
        nationalClub(s) +
        " · " +
        money(nationalFee) +
        " per appearance";
    return {
      title: "A six-match contract",
      text:
        club(s) +
        " need a forward in the Coast League, and you can play the matches whenever you like before your birthday. " +
        (transfer
          ? "The National League wants you too, though it’s harder to get picked there and harder to score."
          : "Finish in the top two or score twice, and the National League will want you next year.") +
        " Signing · 20 energy.",
      options: { ...options, "kick:back": "Decide later" },
    };
  }
  const n = f.matches.length;
  const g = f.live;
  if (g && !g.over) return momentPlan(s, "football", g, "kick:do", "kick:rest");
  const was = g?.last ? outcome(g) + " " : "";
  if (n === opponents.length)
    return {
      title: "Season complete",
      text:
        was +
        f.club +
        ` finished ${["first", "second", "third", "last"][rank(f) - 1] ?? "the season"} in the ${league(f)}. ` +
        (s.age >= 40
          ? "That was your last playing season."
          : earnsOffer(f)
            ? "You earned a National League offer for next year."
            : f.national
              ? "Your contract ends here. Return to the Coast League next year."
              : "The Coast League will welcome you back."),
      options: {
        ...(canSide(s) ? { "side:football:home": "Your football" } : {}),
        "kick:back": "Back to life",
      },
    };
  const role = selection(s, f);
  const rival = clubsOf(f)[1 + (n % 3)];
  return {
    title: f.club + " · Match " + (n + 1) + " of 6",
    text:
      was +
      `Next up · ${rival}. ` +
      (isDerby(f) ? "It’s the derby, so nobody’s slept. " : "") +
      {
        start: "You’re in the team.",
        sub: "You’re on the bench, but you’ll get on.",
        out: f.injured
          ? "Your ankle needs rest. You’ll miss this one."
          : "You haven’t been picked. Training and fitness help.",
      }[role],
    options: {
      "kick:next":
        role === "out"
          ? f.injured
            ? "Recover on the sidelines"
            : "Watch from the bench"
          : "Play the match",
      ...(role === "out" ? {} : { "kick:skip": "Skip to the result" }),
      "kick:finish": "Skip to the end of the season",
      ...(canSide(s) && canTrain(s, "football")
        ? { "side:football:train": "Train first" }
        : {}),
      "kick:back": "Leave it for now",
    },
  };
}
// Whether you’re picked depends on your legs, your training and how you’ve been doing.
function selection(s: Life, f: Football): "start" | "sub" | "out" {
  if (f.injured) return "out";
  const key = matchKey(s, "football", f.matches.length);
  const side = sideOf(s, "football");
  const fitness =
    s.fitness + trainingYears(s) * 4 - Math.max(0, s.age - 32) * 3;
  const need =
    22 +
    fitness * 0.55 +
    (average(side) - 25) * 0.6 +
    (f.trained || trainedNow(s, side) ? 12 : 0) +
    f.seasonGoals * 3 -
    (f.national ? 18 : 0);
  const drawn = roll(key, "picked") * 100;
  return drawn < Math.min(95, need)
    ? "start"
    : drawn < need + 20
      ? "sub"
      : "out";
}
function begin(s: Life, f: Football) {
  const n = f.matches.length;
  const role = selection(s, f);
  f.live = kickOff(
    "football",
    matchKey(s, "football", n),
    f.club,
    clubsOf(f)[1 + (n % 3)],
    par(s, f.national ? "national" : "league"),
    {
      away: role === "out",
      sub: role === "sub",
      ...(isDerby(f) ? { derby: true as const } : {}),
    },
  );
}
function closeMatch(s: Life, f: Football) {
  const g = f.live!;
  const n = f.matches.length;
  const played = g.count > 0;
  const result = score(g);
  const [us, them] = result;
  const goals = g.own;
  const game = gameOf(g, result, played);
  if (isDerby(f)) {
    const r = f.national ? f.derbies!.national : f.derbies!.coast;
    if (us > them) r.wins++;
    else if (us === them) r.draws++;
    else r.losses++;
  }
  const rested = f.injured;
  f.injured = !!g.hurt && n + 1 < opponents.length;
  f.matches.push(
    `${g.vs} · ${us}–${them}. ` +
      (rested
        ? "Rested."
        : !played
          ? "Unused sub."
          : goals
            ? goals > 1
              ? `You scored ${goals}.`
              : "You scored."
            : "You played."),
  );
  (f.games ??= []).push(game);
  f.points += us > them ? 3 : us === them ? 1 : 0;
  if (f.table) settle(f.table, n, game, "football", g.key);
  const pay =
    f.contract === "fee"
      ? Number(played) * (f.national ? nationalFee : fee)
      : goals * bonus;
  const mine = own(s, "football");
  if (played && s.age < 30) improve(mine, ((g.key >>> 3) % 4) as Skill, 1);
  f.appearances += Number(played);
  f.played += Number(played);
  f.goals += goals;
  f.seasonGoals += goals;
  f.assists = (f.assists ?? 0) + g.assists;
  f.earnings += pay;
  s.cash += pay;
  if (f.matches.length < opponents.length) return;
  f.seasons++;
  if (f.national) f.nationalSeasons = (f.nationalSeasons ?? 0) + 1;
  if (rank(f) === 1) {
    f.titles = (f.titles ?? 0) + 1;
    s.log.push({
      age: s.age,
      text: "You lifted the " + league(f) + " trophy with " + f.club + ".",
    });
  }
  pushSeason(mine, {
    age: f.age,
    club: f.club,
    level: f.national ? "national" : "league",
    games: f.games,
    place: rank(f) || undefined,
  });
  s.fitness = clamp(
    s.fitness + (f.trained || mine.trained?.age === s.age ? 5 : 2),
  );
  s.log.push({
    age: s.age,
    text:
      "You finished the football season with " +
      f.club +
      ". The club took " +
      f.points +
      " points. You scored " +
      f.seasonGoals +
      (f.seasonGoals === 1 ? " goal in " : " goals in ") +
      f.played +
      " appearances.",
  });
}

export function playFootball(s: Life, id: string) {
  if (!Object.hasOwn(footballPlan(s).options, id)) {
    // A button from a season an older version left open shows you the season as it is now.
    if (!seasonUnderWay(s)) return false;
    s.choice = footballPlan(s);
    return true;
  }
  if (id === "kick:back") return true;
  const f = s.football;
  if (id === "kick:fee" || id === "kick:bonus" || id === "kick:transfer") {
    if (!canSign(s)) return false;
    s.energy -= levels.league.energy;
    const side = s.sides?.football;
    if (id === "kick:transfer" && side?.offer?.level === "national")
      delete side.offer;
    s.football = {
      derbies: f?.derbies ?? {
        coast: { wins: 0, draws: 0, losses: 0 },
        national: { wins: 0, draws: 0, losses: 0 },
      },
      age: s.age,
      club: id === "kick:transfer" ? nationalClub(s) : club(s),
      contract: id === "kick:bonus" ? "bonus" : "fee",
      table: Array.from({ length: 4 }, () => ({
        points: 0,
        difference: 0,
        goals: 0,
      })),
      national: id === "kick:transfer",
      titles: f?.titles ?? 0,
      nationalSeasons: f?.nationalSeasons ?? 0,
      trained: false,
      injured: false,
      matches: [],
      games: [],
      points: 0,
      seasonGoals: 0,
      played: 0,
      seasons: f?.seasons ?? 0,
      appearances: f?.appearances ?? 0,
      goals: f?.goals ?? 0,
      assists: f?.assists ?? 0,
      earnings: f?.earnings ?? 0,
    };
    if (id === "kick:transfer")
      s.log.push({
        age: s.age,
        text:
          "You signed a National League contract with " + s.football.club + ".",
      });
  } else if (!f || f.age !== s.age) return false;
  else if (f.live && !f.live.over) {
    if (id === "kick:rest") playOut(f.live, ready(s, "football"));
    else if (!answer(f.live, Number(id.split(":")[2]), ready(s, "football")))
      return false;
    if (f.live.over) closeMatch(s, f);
  } else {
    do {
      begin(s, f);
      if (id !== "kick:next") playOut(f.live!, ready(s, "football"));
      if (f.live!.over) closeMatch(s, f);
    } while (id === "kick:finish" && f.matches.length < opponents.length);
  }
  s.choice = footballPlan(s);
  return true;
}
