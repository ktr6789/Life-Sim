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
const nationalFee = 900;
const nationalOpponents = ["North Quay", "Red Gum", "Cape United"];
type Row = { points: number; difference: number; goals: number };
function clubs(f: Football) {
  return [f.club, ...(f.national ? nationalOpponents : opponents.slice(0, 3))];
}
function standings(f: Football) {
  return (f.table ?? [])
    .map((row, id) => ({ ...row, id, name: clubs(f)[id] }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.difference - a.difference ||
        b.goals - a.goals ||
        a.name.localeCompare(b.name, "en"),
    );
}
function rank(f: Football) {
  return standings(f).findIndex((row) => row.id === 0) + 1;
}
function recordResult(a: Row, b: Row, home: number, away: number) {
  a.goals += home;
  b.goals += away;
  a.difference += home - away;
  b.difference += away - home;
  a.points += home > away ? 3 : home === away ? 1 : 0;
  b.points += away > home ? 3 : away === home ? 1 : 0;
}
function earnsOffer(f: Football) {
  const place = rank(f);
  return f.seasonGoals >= 2 || (place > 0 && place <= (f.national ? 3 : 2));
}
function nationalClub(s: Life) {
  if (city(s) === "Wellington") return "Wellington Gales";
  return city(s) === "Sydney" ? "Sydney Kestrels" : "Newcastle Comets";
}
function league(f: Football) {
  return f.national ? "National League" : "Coast League";
}
export type Football = {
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
    s.age >= 16 && s.age <= 40 && s.energy >= 20 && s.football?.age !== s.age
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
        (f.titles ? " League titles · " + f.titles + "." : "")
    : null;
}
function club(s: Life) {
  if (city(s) === "Wellington") return "Wellington Rovers";
  return city(s) === "Sydney" ? "Sydney Lanterns" : "Newcastle Breakers";
}
export function footballPlan(s: Life): Choice {
  const f = s.football;
  if (!f || f.age !== s.age) {
    const transfer =
      f && f.age === s.age - 1 && f.matches.length === 6 && earnsOffer(f);
    const options: Record<string, string> = {
      "kick:fee": "Sign for " + money(fee) + " per appearance",
      "kick:bonus": "Sign for " + money(bonus) + " per goal",
    };
    if (transfer)
      options["kick:transfer"] =
        (f.club === nationalClub(s) ? "Renew with " : "Transfer to ") +
        nationalClub(s) +
        " · " +
        money(nationalFee) +
        " per appearance";
    return {
      title: "A six-match contract",
      text:
        club(s) +
        " need a forward in the Coast League. Sign for 20 energy and finish the season now, one match at a time or in one go. Fitness and training help you make the team. " +
        (transfer
          ? "The National League also wants you this year. Selection is tougher and chances are rarer. "
          : "Finish in the top two or score twice for a National League offer next year. ") +
        (footballStory(s) ?? ""),
      options: { ...options, "kick:back": "Decide later" },
    };
  }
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
        f.club +
        " · " +
        record +
        f.matches.join(" ") +
        " " +
        footballStory(s) +
        (f.table
          ? " " +
            league(f) +
            " standings · " +
            standings(f)
              .map(
                (r, i) =>
                  i +
                  1 +
                  ". " +
                  r.name +
                  " " +
                  r.points +
                  " pts (GD " +
                  r.difference +
                  ")",
              )
              .join(" · ") +
            ". "
          : " ") +
        (s.age >= 40
          ? "Your last playing season."
          : earnsOffer(f)
            ? "You earned a National League offer for next year."
            : f.national
              ? "Your contract ends here. Return to the Coast League next year."
              : "The Coast League will welcome you back."),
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
      clubs(f)[1 + (n % 3)] +
      ". " +
      (f.injured
        ? "You’ll miss this match. "
        : f.trained
          ? "Finishing practice complete. "
          : "") +
      (f.national
        ? "National League · $900 per appearance. Avoid last place or score twice to stay."
        : f.contract === "fee"
          ? "$150 per appearance."
          : "$400 per goal."),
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
        20 +
          fitness * 0.65 +
          (f.trained ? 15 : 0) +
          f.seasonGoals * 3 -
          (f.national ? 15 : 0),
      );
  const scored =
    selected &&
    shot < (f.national ? 15 : 25) + (f.trained ? 15 : 0) + (press ? 20 : 0);
  const goals = Number(scored);
  const us = roll(3) + goals;
  const them = roll(4);
  const pay =
    f.contract === "fee"
      ? Number(selected) * (f.national ? nationalFee : fee)
      : goals * bonus;
  const status = f.injured
    ? "Rested."
    : !selected
      ? "Unused sub."
      : scored
        ? "You scored."
        : "You played.";
  f.injured = selected && press && roll(100) < 25 && n + 1 < opponents.length;
  f.matches.push(
    clubs(f)[1 + (n % 3)] +
      " · " +
      us +
      "–" +
      them +
      ". " +
      status +
      (f.injured ? " An ankle knock rules you out next match." : ""),
  );
  f.points += us > them ? 3 : us === them ? 1 : 0;
  if (f.table) {
    const rival = 1 + (n % 3);
    const [a, b] = [1, 2, 3].filter((id) => id !== rival);
    recordResult(f.table[0], f.table[rival], us, them);
    // Resolve the other two teams independently of the player's injury roll.
    state = (s.seed ^ Math.imul(s.age, 95131) ^ Math.imul(n + 1, 73571)) >>> 0;
    recordResult(f.table[a], f.table[b], roll(4), roll(4));
  }
  f.appearances += Number(selected);
  f.played += Number(selected);
  f.goals += goals;
  f.seasonGoals += goals;
  f.earnings += pay;
  s.cash += pay;
  if (f.matches.length === opponents.length) {
    f.seasons++;
    if (f.national) f.nationalSeasons = (f.nationalSeasons ?? 0) + 1;
    if (rank(f) === 1) {
      f.titles = (f.titles ?? 0) + 1;
      s.log.push({
        age: s.age,
        text: "You lifted the " + league(f) + " trophy with " + f.club + ".",
      });
    }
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
  if (id === "kick:fee" || id === "kick:bonus" || id === "kick:transfer") {
    if (!canSign(s)) return false;
    s.energy -= 20;
    s.football = {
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
      points: 0,
      seasonGoals: 0,
      played: 0,
      seasons: f?.seasons ?? 0,
      appearances: f?.appearances ?? 0,
      goals: f?.goals ?? 0,
      earnings: f?.earnings ?? 0,
    };
    if (id === "kick:transfer")
      s.log.push({
        age: s.age,
        text:
          "You signed a National League contract with " + s.football.club + ".",
      });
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
