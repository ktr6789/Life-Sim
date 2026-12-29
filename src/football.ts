import type { Choice, Life } from "./life";
import { city, money, clamp } from "./relationships/shared";
import { trainingYears } from "./running";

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
export type Football = {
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
    s.age >= 16 && s.age <= 40 && s.energy >= 20 && s.football?.age !== s.age
  );
}
export function footballStory(s: Life) {
  const f = s.football;
  return f
    ? "Local football · " +
        f.seasons +
        (f.seasons === 1 ? " season · " : " seasons · ") +
        f.appearances +
        " appearances · " +
        f.goals +
        " goals · " +
        money(f.earnings) +
        " earned. Last club · " +
        f.club +
        "."
    : null;
}
function club(s: Life) {
  return city(s) === "Sydney" ? "Sydney Lanterns" : "Newcastle Breakers";
}
export function footballPlan(s: Life): Choice {
  const f = s.football;
  if (!f || f.age !== s.age)
    return {
      title: "A six-match contract",
      text:
        club(s) +
        " need a forward in the Coast League. Sign for 20 energy and finish the season now, one match at a time or in one go. Fitness and training help you make the team. " +
        (footballStory(s) ?? ""),
      options: {
        "kick:fee": "Sign for " + money(fee) + " per appearance",
        "kick:bonus": "Sign for " + money(bonus) + " per goal",
        "kick:back": "Decide later",
      },
    };
  const n = f.matches.length;
  const record =
    f.played +
    " appearances · " +
    f.seasonGoals +
    " goals · " +
    f.points +
    " club points. ";
  if (n === opponents.length)
    return {
      title: "Season complete",
      text:
        f.club + " · " + record + f.matches.join(" ") + " " + footballStory(s),
      options: { "kick:back": "Back to life" },
    };
  const options: Record<string, string> = {};
  if (!n && !f.trained && s.energy >= 20)
    options["kick:train"] = "Practise finishing · 20 energy";
  if (!f.injured) options["kick:press"] = "Press high · risk a knock";
  options["kick:next"] = f.injured
    ? "Recover on the sidelines"
    : "Play a balanced match";
  options["kick:finish"] = "Finish season · balanced";
  return {
    title: f.club + " · Match " + (n + 1) + " of 6",
    text:
      (n ? f.matches[n - 1] + " " + record : "") +
      "Next up · " +
      opponents[n] +
      ". " +
      (f.injured
        ? "You’ll miss this match. "
        : f.trained
          ? "Finishing practice complete. "
          : "") +
      (f.contract === "fee" ? "$150 per appearance." : "$400 per goal."),
    options,
  };
}

// Each fixture has its own draw. Reading a result or skipping cannot reroll it.
function fixture(s: Life, f: Football, press: boolean) {
  const n = f.matches.length;
  let state =
    (s.seed ^ Math.imul(s.age, 15485863) ^ Math.imul(n + 1, 32452843)) >>> 0;
  function roll(max: number) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * max);
  }
  const fitness =
    s.fitness + trainingYears(s) * 4 - Math.max(0, s.age - 32) * 3;
  const selection = roll(100),
    shot = roll(100);
  const selected =
    !f.injured &&
    selection <
      Math.min(
        95,
        20 + fitness * 0.65 + (f.trained ? 15 : 0) + f.seasonGoals * 3,
      );
  const scored =
    selected && shot < 25 + (f.trained ? 15 : 0) + (press ? 20 : 0);
  const goals = Number(scored);
  const us = roll(3) + goals;
  const them = roll(4);
  const pay = f.contract === "fee" ? Number(selected) * fee : goals * bonus;
  const status = f.injured
    ? "Rested."
    : !selected
      ? "Unused sub."
      : scored
        ? "You scored."
        : "You played.";
  f.injured = selected && press && roll(100) < 25 && n + 1 < opponents.length;
  f.matches.push(
    opponents[n] +
      " · " +
      us +
      "–" +
      them +
      ". " +
      status +
      (f.injured ? " An ankle knock rules you out next match." : ""),
  );
  f.points += us > them ? 3 : us === them ? 1 : 0;
  f.appearances += Number(selected);
  f.played += Number(selected);
  f.goals += goals;
  f.seasonGoals += goals;
  f.earnings += pay;
  s.cash += pay;
  if (f.matches.length === opponents.length) {
    f.seasons++;
    s.fitness = clamp(s.fitness + (f.trained ? 5 : 2));
    s.log.push({
      age: s.age,
      text:
        "You finished the football season with " +
        f.club +
        ". The club took " +
        f.points +
        " points. You scored " +
        f.seasonGoals +
        " goals in " +
        f.played +
        " appearances.",
    });
  }
}

export function playFootball(s: Life, id: string) {
  if (!Object.hasOwn(footballPlan(s).options, id)) return false;
  if (id === "kick:back") return true;
  const f = s.football;
  if (id === "kick:fee" || id === "kick:bonus") {
    if (!canSign(s)) return false;
    s.energy -= 20;
    s.football = {
      age: s.age,
      club: club(s),
      contract: id === "kick:fee" ? "fee" : "bonus",
      trained: false,
      injured: false,
      matches: [],
      points: 0,
      seasonGoals: 0,
      played: 0,
      seasons: f?.seasons ?? 0,
      appearances: f?.appearances ?? 0,
      goals: f?.goals ?? 0,
      earnings: f?.earnings ?? 0,
    };
  } else if (!f || f.age !== s.age) return false;
  else if (id === "kick:train") {
    s.energy -= 20;
    f.trained = true;
  } else {
    do {
      fixture(s, f, id === "kick:press");
    } while (id === "kick:finish" && f.matches.length < opponents.length);
  }
  s.choice = footballPlan(s);
  return true;
}
