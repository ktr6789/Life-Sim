import type { Choice, Life } from "./life";
import { city, money, clamp } from "./relationships/shared";
import { trainingYears } from "./running";
import { mayPlay } from "./pitch/state";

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
  if (isDerby(f)) {
    const { selected, us, them, keeperFar, aimFar } = drawFixture(s, f);
    const rival = clubs(f)[3];
    if (selected) {
      options["kick:next"] = "Shoot for the " + post(aimFar);
      options["kick:switch"] = "Shoot for the " + post(!aimFar);
    } else
      options["kick:next"] = f.injured
        ? "Recover on the sidelines"
        : "Watch from the bench";
    options["kick:finish"] = "Finish season · balanced";
    return {
      title: f.club + " · Match 6 of 6",
      text:
        f.matches[n - 1] +
        " " +
        record +
        rival +
        " derby · " +
        (selected
          ? `89th minute. ${f.club} ${us}–${them} ${rival}. You break clear. The keeper hugs the ${post(keeperFar)}. Aim for the open side for a better chance. A miss leaves the score as it stands.` +
            (f.contract === "bonus" ? " A goal pays $400." : "")
          : f.injured
            ? "Your ankle needs rest. You’ll miss the derby."
            : "You’re an unused substitute today."),
      options,
    };
  }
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

function isDerby(f: Football) {
  return f.derbies !== undefined && f.matches.length === opponents.length - 1;
}
function post(far: boolean) {
  return far ? "far post" : "near post";
}
function fixtureRoll(state: number) {
  return function roll(max: number) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * max);
  };
}
// Preview and settlement replay the same draws. Keep the old injury roll in place.
function drawFixture(s: Life, f: Football) {
  const n = f.matches.length;
  const roll = fixtureRoll(
    s.seed ^ Math.imul(s.age, 15485863) ^ Math.imul(n + 1, 32452843),
  );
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
  const us = roll(3),
    them = roll(4);
  const lastPlay = roll(100);
  const aimFar = roll(2) === 1;
  return {
    selected,
    shot,
    us,
    them,
    knock: lastPlay < 25,
    aimFar,
    keeperFar: lastPlay >= 50,
  };
}
function fixture(s: Life, f: Football, id: string) {
  const n = f.matches.length;
  const press = id === "kick:press";
  const draw = drawFixture(s, f);
  const { selected, shot, them, knock } = draw;
  const derby = isDerby(f);
  const far = id === "kick:switch" ? !draw.aimFar : draw.aimFar;
  const open = far !== draw.keeperFar;
  const adjustment = derby ? (open ? 15 : -15) : press ? 20 : 0;
  const scored =
    selected &&
    shot < (f.national ? 15 : 25) + (f.trained ? 15 : 0) + adjustment;
  const goals = Number(scored);
  const us = draw.us + goals;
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
  f.injured = selected && press && knock && n + 1 < opponents.length;
  if (derby && f.derbies) {
    const r = f.national ? f.derbies.national : f.derbies.coast;
    if (us > them) r.wins++;
    else if (us === them) r.draws++;
    else r.losses++;
  }
  f.matches.push(
    clubs(f)[1 + (n % 3)] +
      " · " +
      us +
      "–" +
      them +
      ". " +
      (derby && selected
        ? "Derby · You aimed for the " +
          post(far) +
          (scored
            ? " and scored."
            : open
              ? " but hit the woodwork."
              : " and the keeper saved it.")
        : status) +
      (f.injured ? " An ankle knock rules you out next match." : ""),
  );
  f.points += us > them ? 3 : us === them ? 1 : 0;
  if (f.table) {
    const rival = 1 + (n % 3);
    const [a, b] = [1, 2, 3].filter((id) => id !== rival);
    recordResult(f.table[0], f.table[rival], us, them);
    // Resolve the other two teams independently of the player's injury roll.
    const roll = fixtureRoll(
      s.seed ^ Math.imul(s.age, 95131) ^ Math.imul(n + 1, 73571),
    );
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
        (f.seasonGoals === 1 ? " goal in " : " goals in ") +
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
      fixture(s, f, id);
    } while (id === "kick:finish" && f.matches.length < opponents.length);
  }
  s.choice = footballPlan(s);
  return true;
}
