import type { Choice, Life } from "../life";
import { cupPlan, canHoop } from "../basketball";
import { canSign, footballPlan, seasonUnderWay } from "../football";
import { city, clamp, money } from "../relationships/shared";
import { roll } from "../storyMix";
import { mayPlay } from "../pitch/state";
import {
  answer,
  kickOff,
  odds,
  outcome,
  playOut,
  sceneOf,
  score,
} from "./engine";
import {
  average,
  canSide,
  canTrain,
  gain,
  improve,
  lastLeague,
  levels,
  matchKey,
  offered,
  own,
  par,
  playedThisYear,
  playingNow,
  pushSeason,
  rating,
  ready,
  sessions,
  sideOf,
  talent,
  trainedNow,
  trainEnergy,
  type Level,
  type Season,
} from "./side";
import { emptyTable, gameOf, placeOf, settle } from "./table";
import { skillNames, sports, type Skill, type Sport } from "./types";

// The Football and Basketball pages: training, the teams that will have you, and the seasons
// you play for them. Paid football has its own contracts in src/football.ts.
const named = { football: "Football", basketball: "Basketball" };
const scout = {
  football: { name: "Dot Pell", thing: "flask" },
  basketball: { name: "Ray Oduya", thing: "folding chair" },
};
const drills: Record<Sport, string[][]> = {
  football: [
    [
      "You kicked a ball at a garage door until the garage door’s owner came out.",
      "You took forty shots at an empty goal. It saved six.",
    ],
    [
      "You passed against a wall. It gave you the ball back every time, which is more than some people.",
      "You learned to pass without looking, by passing a lot while looking.",
    ],
    [
      "You dribbled round eleven cones and a dog that thought it was a cone.",
      "You practised the same turn until you got dizzy, and then it worked.",
    ],
    [
      "You practised tackling a tree. The tree won, but it was closer by the end.",
      "You ran backwards for an hour. You now know what’s behind most of the park.",
    ],
  ],
  basketball: [
    [
      "You shot until the lights went off, and then for a bit longer.",
      "You shot two hundred free throws and lost count at ninety, twice.",
    ],
    [
      "You threw bounce passes at a mark on the wall. The mark’s improved.",
      "You learned to pass round your back, and broke a lamp at home.",
    ],
    [
      "You dribbled all the way to the shops and back. The eggs didn’t make it.",
      "You dribbled with your eyes shut, and met a bench.",
    ],
    [
      "You did defensive slides across the gym until your legs filed a complaint.",
      "You practised standing in the way. It’s harder than it looks.",
    ],
  ],
};
const log = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
const clubOf = (s: Life, sport: Sport, level: Level) => {
  const young = s.age < 18 ? " Juniors" : "";
  const town = city(s);
  if (sport === "football")
    return {
      community: "Tarpit Lane" + young,
      academy: town + " Academy",
      league: town,
      national: town,
      veterans: "National Over-45s",
    }[level];
  return {
    community: "Leisure Centre Two" + young,
    academy: "Coast Select",
    league: town + " Tides",
    national: town + " Meteors",
    veterans: "National Over-45s",
  }[level];
};
const rivalsOf: Record<Sport, Record<Level, string[]>> = {
  football: {
    community: ["Duckworth Road", "The Nail Bar", "St Olave’s"],
    academy: ["Quay Academy", "Red Gum Academy", "Cape Academy"],
    league: ["Glass Bay", "Bell Yard", "Rivergate"],
    national: ["North Quay", "Red Gum", "Cape United"],
    veterans: ["Norway", "Portugal", "Wales"],
  },
  basketball: {
    community: ["Leisure Centre One", "The Fire Station", "Wednesday Church"],
    academy: ["Quay Select", "Red Gum Select", "Cape Select"],
    league: ["Glass Bay Hooks", "Bell Yard Bells", "Rivergate Rapids"],
    national: ["North Quay Cranes", "Red Gum Giants", "Cape United Whalers"],
    veterans: ["Norway", "Portugal", "Wales"],
  },
};
export const leagueName = (sport: Sport, level: Level) =>
  ({
    community: sport === "football" ? "Sunday League" : "Leisure League",
    academy: "Academy League",
    league: sport === "football" ? "Coast League" : "Coast Hoops",
    national: "National League",
    veterans: "Over-45s Nations Cup",
  })[level];
export const namesOf = (q: Season) => [q.club, ...q.rivals];

function open(s: Life, sport: Sport): Level[] {
  const side = sideOf(s, sport);
  if (playedThisYear(s, sport)) return [];
  if (sport === "football" && s.football?.age === s.age) return [];
  const list: Level[] = [];
  const offer = offered(s, side);
  if (offer === "veterans") list.push("veterans");
  if (offer === "academy" && s.age < 18) list.push("academy");
  // Football’s paid leagues sign real contracts.
  if (sport === "basketball" && s.age >= 16 && s.age <= lastLeague) {
    if (offer === "national") list.push("national");
    list.push("league");
  }
  list.push("community");
  return list;
}
const id = (sport: Sport, ...rest: string[]) =>
  ["side", sport, ...rest].join(":");
const leave = (label: string) => ({ "side:back": label });
const joinLabel: Record<Level, string> = {
  community: "Play for ",
  academy: "Join ",
  league: "Sign for ",
  national: "Sign for ",
  veterans: "Say yes to the ",
};

export function hub(s: Life, sport: Sport): Choice {
  const side = sideOf(s, sport);
  const options: Record<string, string> = {};
  for (const level of open(s, sport)) {
    const { energy, pay } = levels[level];
    if (s.energy >= energy)
      options[id(sport, "join", level)] =
        joinLabel[level] +
        clubOf(s, sport, level) +
        ` · ${leagueName(sport, level)} · ${energy} energy` +
        (pay ? ` · earn ${money(pay)} a game` : "");
  }
  if (sport === "football" && s.age >= 16 && canSign(s))
    options[id(sport, "contract")] = "See this year’s contracts · paid";
  if (sport === "basketball" && canHoop(s))
    options[id(sport, "cup")] = "3x3 cup and coaching";
  if (canTrain(s, sport)) options[id(sport, "train")] = "Train";
  const text: string[] = [];
  const offer = offered(s, side);
  if (offer && !playedThisYear(s, sport))
    text.push(
      {
        academy: `${scout[sport].name} has kept you a place at the academy.`,
        national: "The National League wants you this year.",
        league: "",
        community: "",
        veterans: `${scout[sport].name} rang. They need you for the national over-45s, and you didn’t know there were any.`,
      }[offer],
    );
  else if (side.noticed !== undefined) text.push(guess(s, sport));
  else
    text.push(
      s.age < 18
        ? "Train and play for a local team, because you never know who’s watching."
        : "It’s never too late to train, find a local team and get noticed.",
    );
  if (s.energy < trainEnergy) text.push("You’re out of energy for this year.");
  else if (!canTrain(s, sport))
    text.push("You’ve trained as much as your legs will take this year.");
  return {
    title: named[sport],
    text: text.join(" "),
    options: { ...options, ...leave("Back to life") },
  };
}
// Never the number, and never quite right.
function guess(s: Life, sport: Sport) {
  const t = talent(s, sport);
  const who = scout[sport].name;
  return t > 0.75
    ? `${who} says you could go as far as you like, which ${who} doesn’t say.`
    : t > 0.4
      ? `${who} says there’s a player in there somewhere.`
      : `${who} says you’ll have to work for it, and likes the ones who do.`;
}
function training(s: Life, sport: Sport): Choice {
  const side = sideOf(s, sport);
  const left = sessions(side) - trainedNow(s, side);
  return {
    title: named[sport] + " · Training",
    text: `What do you want to work on? There’s time for ${left} more ${left === 1 ? "session" : "sessions"} this year${s.age < 19 ? ", and you’ll never learn faster than you do now" : ""}.`,
    options: {
      ...(canTrain(s, sport)
        ? Object.fromEntries(
            skillNames[sport].map((name, i) => [
              id(sport, "drill", String(i)),
              `${name} · +${gain(s, sport, i as Skill)} · ${trainEnergy} energy`,
            ]),
          )
        : {}),
      [id(sport, "home")]: "Back",
    },
  };
}
export function seasonPlan(s: Life, sport: Sport): Choice {
  const side = sideOf(s, sport);
  const q = side.season!;
  const n = q.games.length;
  const g = q.live;
  const total = levels[q.level].games;
  if (g && !g.over)
    return momentPlan(s, sport, g, id(sport, "do"), id(sport, "rest"));
  const was = g ? outcome(g) + " " : "";
  if (q.done) {
    const place = placeOf(q.table, namesOf(q));
    return {
      title: "Season complete",
      text:
        was +
        `${q.club} finished ${["first", "second", "third", "last"][place - 1]} in the ${leagueName(sport, q.level)}.` +
        (offered(s, side) && side.offer!.age === s.age
          ? ` ${scout[sport].name} would like a word. Look in ${named[sport]} next year.`
          : ""),
      options: {
        [id(sport, "home")]: "See what’s next",
        ...leave("Back to life"),
      },
    };
  }
  return {
    title: `${q.club} · Match ${n + 1} of ${total}`,
    text:
      was +
      `Next up · ${q.rivals[n % 3]}.` +
      (q.hurt ? " You’re hurt, so you’ll miss this one." : "") +
      (n === total - 1 && ["community", "academy"].includes(q.level)
        ? " There’s usually a scout at the last match."
        : ""),
    options: {
      [id(sport, "play")]: q.hurt ? "Watch from the side" : "Play the match",
      ...(q.hurt ? {} : { [id(sport, "skip")]: "Skip to the result" }),
      [id(sport, "finish")]: "Skip to the end of the season",
      ...(canTrain(s, sport) ? { [id(sport, "train")]: "Train first" } : {}),
      ...leave("Leave it for now"),
    },
  };
}
// One moment, as a decision. Paid football uses this too.
export function momentPlan(
  s: Life,
  sport: Sport,
  g: NonNullable<Season["live"]>,
  act: string,
  skip: string,
): Choice {
  const scene = sceneOf(g);
  const [us, them] = score(g);
  return {
    title: "Key moment",
    text: `${g.club} ${us}–${them} ${g.vs}. ${g.last ? outcome(g) + " " : ""}${scene.say}`,
    options: {
      ...Object.fromEntries(
        scene.picks.map((pick, i) => [
          `${act}:${i}`,
          `${pick.label} · ${odds(g, pick, ready(s, sport))}% chance`,
        ]),
      ),
      [skip]: "Skip to full time",
      [skip.startsWith("kick") ? "kick:back" : "side:back"]: "Leave it for now",
    },
  };
}

function join(s: Life, sport: Sport, level: Level) {
  const side = own(s, sport);
  s.energy -= levels[level].energy;
  side.season = {
    age: s.age,
    level,
    club: clubOf(s, sport, level),
    rivals: rivalsOf[sport][level],
    games: [],
    table: emptyTable(),
  };
  if (side.offer?.level === level) delete side.offer;
}
function begin(s: Life, sport: Sport) {
  const q = own(s, sport).season!;
  const n = q.games.length;
  q.live = kickOff(
    sport,
    matchKey(s, sport, n),
    q.club,
    q.rivals[n % 3],
    par(s, q.level),
    { junior: s.age < 14, away: !!q.hurt },
  );
}
function closeMatch(s: Life, sport: Sport) {
  const side = own(s, sport);
  const q = side.season!;
  const g = q.live!;
  const n = q.games.length;
  const game = gameOf(g, score(g), !q.hurt);
  delete q.hurt;
  if (g.hurt && n + 1 < levels[q.level].games) q.hurt = true;
  q.games.push(game);
  settle(q.table, n, game, sport, g.key);
  // You learn from playing too.
  if (game.rate)
    improve(side, ((g.key >>> 3) % 4) as Skill, s.age < 30 ? 1 : 0);
  const pay = game.rate ? levels[q.level].pay : 0;
  s.cash += pay;
  if (q.games.length === levels[q.level].games) closeSeason(s, sport);
}
function closeSeason(s: Life, sport: Sport) {
  const side = own(s, sport);
  const q = side.season!;
  const place = placeOf(q.table, namesOf(q));
  q.done = true;
  pushSeason(side, { ...q, place });
  s.fitness = clamp(s.fitness + 3);
  const scored = q.games.reduce((sum, g) => sum + g.own, 0);
  const thing = sport === "football" ? "goal" : "point";
  const played = q.games.filter((g) => g.rate).length;
  const paid = played * levels[q.level].pay;
  log(
    s,
    `${q.club} finished ${["first", "second", "third", "last"][place - 1]}. You scored ${scored} ${scored === 1 ? thing : thing + "s"} in ${played} ${played === 1 ? "match" : "matches"}.` +
      (paid ? ` You earned ${money(paid)}.` : "") +
      (place === 1
        ? ` The ${leagueName(sport, q.level)} trophy took turns at everyone’s house.`
        : ""),
    place === 1 ? 8 : 3,
  );
  watch(s, sport, q);
}
// How likely a scout is to do something about you after this season.
export function scoutOdds(s: Life, sport: Sport, q: Season) {
  const side = sideOf(s, sport);
  const above = average(side) - par(s, "community");
  return Math.round(
    Math.min(80, Math.max(3, 9 + above * 1.5 + (rating(q.games) - 65) * 1.5)),
  );
}
function watch(s: Life, sport: Sport, q: Season) {
  const side = own(s, sport);
  const { name, thing } = scout[sport];
  const mean = average(side);
  const hit =
    roll(s.seed + s.age, "scout:" + sport) * 100 < scoutOdds(s, sport, q);
  const give = (level: Level, text: string) => {
    side.offer = { level, age: s.age };
    side.noticed ??= s.age;
    log(s, text, 10);
  };
  if (q.level === "academy") {
    if (s.age >= 17) {
      if (mean >= 62 && mayPlayPaid(s, sport))
        give(
          "national",
          `The academy’s finished with you, in the good way. ${name} told the National League about you, and they wrote it down.`,
        );
      else
        log(
          s,
          "You finished at the academy. They gave you a tracksuit, a handshake and a list of clubs that might ring.",
          -2,
        );
      return;
    }
    if (rating(q.games) < 66 && mean < par(s, "academy") - 1) {
      side.released = s.age;
      log(
        s,
        `The academy let you go. They did it in a room with a box of tissues already out. ${name} said it isn’t always the end, and gave you a biscuit from the ${thing === "flask" ? "flask lid" : "chair"}.`,
        -14,
      );
      return;
    }
    side.offer = { level: "academy", age: s.age };
    return;
  }
  if (q.level === "league" || q.level === "national") {
    const good =
      placeOf(q.table, namesOf(q)) <= (q.level === "national" ? 3 : 2) &&
      rating(q.games) >= (sport === "basketball" ? 70 : 62);
    if (good && s.age < lastLeague)
      give(
        "national",
        q.level === "national"
          ? `${q.club} want you back next year.`
          : "The National League has asked for you next year. They asked for somebody else first, but they asked.",
      );
    return;
  }
  if (q.level === "veterans") {
    if (rating(q.games) >= 58) side.offer = { level: "veterans", age: s.age };
    return;
  }
  if (!hit || (s.age >= 45 && (mean < 36 || rating(q.games) < 70))) {
    if (side.noticed === undefined && mean >= par(s, "community") - 2) {
      side.noticed = s.age;
      log(
        s,
        `${name} came to your last match with a ${thing} and a notebook. Something got written down. It might have been you, or the weather.`,
        3,
      );
    }
    return;
  }
  if (s.age >= 8 && s.age < 17)
    give(
      "academy",
      side.released !== undefined
        ? `${name} came back to watch you. The academy would like you again. Nobody mentioned the tissues.`
        : `${name} put down the ${thing}, walked over and asked who your parents were. There’s a place for you at the academy.`,
    );
  else if (s.age >= 45)
    give(
      "veterans",
      `${name} found you after the match. There’s a national team for over-45s. You laughed, and then saw the ${thing} was serious.`,
    );
  else if (s.age >= 16 && s.age <= 36 && mean >= 54 && mayPlayPaid(s, sport))
    give(
      "national",
      side.released !== undefined
        ? `${name} has kept the page with your name on it since you were ${side.released}. The National League wants to see you.`
        : s.age >= 27
          ? `At ${s.age}, on a Sunday, with odd socks on, you were spotted. ${name} says the National League wants to see you.`
          : `${name} has told the National League about you. They’d like to see you next year.`,
    );
}
const mayPlayPaid = (s: Life, sport: Sport) =>
  sport !== "football" || mayPlay(s);

// The season that’s holding up your birthday, if you can get to it from here.
export function unfinished(s: Life, options: Record<string, string>) {
  for (const sport of sports) {
    if (!Object.hasOwn(options, id(sport))) continue;
    const q = playingNow(s, sport);
    const left = q
      ? levels[q.level].games - q.games.length
      : sport === "football"
        ? seasonUnderWay(s)
        : cupUnderWay(s);
    if (left)
      return {
        id: id(sport),
        sport,
        name: q || sport === "football" ? sport + " season" : "3x3 cup",
        left,
        club: q?.club ?? (sport === "football" ? s.football!.club : "3x3 cup"),
      };
  }
  return null;
}
const cupUnderWay = (s: Life) => {
  const b = s.basketball;
  return b &&
    b.age === s.age &&
    b.games.length < 3 &&
    b.games.at(-1)?.won !== false
    ? 3 - b.games.length
    : 0;
};
export function sideActions(s: Life) {
  if (!canSide(s)) return {};
  return Object.fromEntries(
    sports.map((sport) => {
      const q = playingNow(s, sport);
      const on =
        q || (sport === "football" ? seasonUnderWay(s) : cupUnderWay(s));
      return [id(sport), named[sport] + (on ? " · Season under way" : "")];
    }),
  );
}
// Where the page opens: on the season, when there’s one to finish.
function front(s: Life, sport: Sport) {
  if (playingNow(s, sport)) return seasonPlan(s, sport);
  if (sport === "football" && seasonUnderWay(s)) return footballPlan(s);
  if (sport === "basketball" && cupUnderWay(s)) return cupPlan(s);
  return hub(s, sport);
}
export function sideAction(s: Life, action: string) {
  if (action === "side:back") return true;
  const [, name, key, arg] = action.split(":");
  const sport = name as Sport;
  if (!sports.includes(sport) || !canSide(s)) return false;
  const side = sideOf(s, sport);
  const q = playingNow(s, sport);
  switch (key) {
    case undefined:
      s.choice = front(s, sport);
      return true;
    case "home":
      s.choice = front(s, sport);
      return true;
    case "contract":
      s.choice = footballPlan(s);
      return true;
    case "cup":
      s.choice = cupPlan(s);
      return true;
    case "train":
      if (!canTrain(s, sport)) return false;
      s.choice = training(s, sport);
      return true;
    case "drill": {
      const skill = Number(arg) as Skill;
      if (!canTrain(s, sport) || !skillNames[sport][skill]) return false;
      const by = gain(s, sport, skill);
      const mine = own(s, sport);
      mine.trained = { age: s.age, times: trainedNow(s, side) + 1 };
      improve(mine, skill, by);
      s.energy -= trainEnergy;
      s.fitness = clamp(s.fitness + 2);
      const lines = drills[sport][skill];
      log(s, lines[(s.age + mine.trained.times) % lines.length]);
      s.choice = canTrain(s, sport) ? training(s, sport) : front(s, sport);
      return true;
    }
    case "join":
      if (!open(s, sport).includes(arg as Level)) return false;
      if (s.energy < levels[arg as Level].energy) return false;
      join(s, sport, arg as Level);
      break;
    case "play":
    case "skip":
    case "finish":
      if (!q || (q.live && !q.live.over)) return false;
      do {
        begin(s, sport);
        const now = own(s, sport).season!;
        if (key !== "play") playOut(now.live!, ready(s, sport));
        if (now.live!.over) closeMatch(s, sport);
      } while (key === "finish" && playingNow(s, sport));
      break;
    case "do":
    case "rest":
      if (!q?.live || q.live.over) return false;
      if (key === "rest") playOut(q.live, ready(s, sport));
      else if (!answer(q.live, Number(arg), ready(s, sport))) return false;
      if (q.live.over) closeMatch(s, sport);
      break;
    default:
      return false;
  }
  s.choice = seasonPlan(s, sport);
  return true;
}
// Each birthday: a season you couldn’t get to ends without you, and legs get older.
export function sideYear(s: Life) {
  const f = s.football;
  if (f && f.age === s.age - 1 && f.matches.length < 6) {
    delete f.live;
    pushSeason(own(s, "football"), {
      age: f.age,
      club: f.club,
      level: f.national ? "national" : "league",
      games: f.games ?? [],
    });
    log(s, `${f.club} finished the season without you, and stopped paying.`);
  }
  for (const sport of sports) {
    const side = s.sides?.[sport];
    if (!side) continue;
    const q = side.season;
    if (q && !q.done) {
      q.done = true;
      delete q.live;
      pushSeason(side, q);
      log(s, `${q.club} finished the season without you.`);
    }
    if (side.offer && s.age - side.offer.age > 1) delete side.offer;
    if (s.age >= 33 && side.trained?.age !== s.age - 1)
      side.skills = side.skills.map((n) =>
        n > 12 ? n - (s.age >= 42 ? 2 : 1) : n,
      );
  }
}
