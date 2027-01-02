import type { Choice, Life } from "./life";
import { city, money, clamp } from "./relationships/shared";
import { children } from "./relationships/parenting";

export type Basketball = {
  coaching?: { age: number; seasons: number; titles: number };
  practice?: number;
  drills: number;
  age: number;
  cups: number;
  wins: number;
  titles: number;
  points: number;
  assists: number;
  earnings: number;
  tour: boolean;
  games: { won: boolean; text: string }[];
  // What the last possession looked like.
  last?: { read: number; play: string };
};
const fresh: Basketball = {
  drills: 0,
  age: 0,
  cups: 0,
  wins: 0,
  titles: 0,
  points: 0,
  assists: 0,
  earnings: 0,
  tour: false,
  games: [],
};
const rounds = ["Quarter-final", "Semi-final", "Final"];
export const plays = ["shoot", "pass", "drive"];
const defence = [
  "Their centre is guarding the paint, so you have space beyond the arc.",
  "They double team you, so your teammate is free under the basket.",
  "Your defender charges out to the arc and the lane opens up.",
];
const back = { "hoop:back": "Back to life" };
export function validBasketball(s: Life) {
  const b = s.basketball;
  if (b === undefined) return true;
  const c = b?.coaching;
  return (
    !!b &&
    s.age >= 12 &&
    [
      b.drills,
      b.age,
      b.cups,
      b.wins,
      b.titles,
      b.points,
      b.assists,
      b.earnings,
    ].every((n) => Number.isSafeInteger(n) && n >= 0) &&
    (b.practice === undefined ||
      (Number.isInteger(b.practice) &&
        b.practice >= 12 &&
        b.practice <= s.age)) &&
    (c === undefined ||
      (!!c &&
        b.cups > 0 &&
        [c.age, c.seasons, c.titles].every(
          (n) => Number.isSafeInteger(n) && n >= 0,
        ) &&
        c.age <= s.age &&
        c.seasons >= 1 &&
        c.seasons <= c.age - coachAge + 1 &&
        c.titles <= c.seasons)) &&
    b.age <= s.age &&
    (b.age === 0 ? b.cups === 0 : b.age >= 12) &&
    b.titles <= b.cups &&
    b.wins <= 3 * b.cups &&
    b.titles * 3 <= b.wins &&
    b.points + 2 * b.assists <= 2 * b.wins &&
    typeof b.tour === "boolean" &&
    (b.last === undefined ||
      (!!b.last &&
        [0, 1, 2].includes(b.last.read) &&
        plays.includes(b.last.play))) &&
    Array.isArray(b.games) &&
    b.games.length <= 3 &&
    b.games.every(
      (g) => !!g && typeof g.text === "string" && typeof g.won === "boolean",
    )
  );
}
const coachAge = 30;
const coachCost = 15;
function canCoach(s: Life) {
  const b = s.basketball;
  return (
    s.age >= coachAge &&
    s.energy >= coachCost &&
    !!b &&
    b.cups > 0 &&
    b.coaching?.age !== s.age &&
    !active(s, b)
  );
}
export function canHoop(s: Life) {
  if (canCoach(s) || (s.basketball && active(s, s.basketball))) return true;
  return (
    s.age >= 12 &&
    s.basketball?.age !== s.age &&
    (s.energy >= 40 || (s.energy >= 20 && s.basketball?.practice !== s.age))
  );
}
export function courtRecord(s: Life) {
  const b = s.basketball;
  if (!b) return "";
  return (
    "3x3 basketball · Cups entered " +
    b.cups +
    " · Titles " +
    b.titles +
    " · Games won " +
    b.wins +
    " · Deciding points " +
    b.points +
    " · Assists " +
    b.assists +
    " · Prize money " +
    money(b.earnings) +
    (b.coaching
      ? " · Junior seasons coached " +
        b.coaching.seasons +
        " · Team titles " +
        b.coaching.titles
      : "") +
    "."
  );
}
const invited = (s: Life, b: Basketball) =>
  s.age >= 18 && b.wins >= 2 && b.drills > 0;
export const read = (s: Life, b: Basketball) =>
  (s.seed + s.age + b.games.length) % 3;
const active = (s: Life, b: Basketball) =>
  b.age === s.age && b.games.length < 3 && b.games.at(-1)?.won !== false;
export function cupPlan(s: Life): Choice {
  const b = s.basketball ?? fresh;
  if (active(s, b))
    return {
      title:
        rounds[b.games.length] +
        " · " +
        (b.tour ? "Coast Tour" : city(s) + " 3x3"),
      text:
        (b.games.at(-1)?.text ?? "") +
        " It’s tied at 19, with one possession each before the buzzer, and losing ends your cup. " +
        defence[read(s, b)],
      options: {
        "hoop:shoot": "Shoot for two",
        "hoop:pass": "Pass inside",
        "hoop:drive": "Drive to the basket",
        "hoop:simulate": "Simulate remaining games",
        "hoop:back": "Leave it for now",
      },
    };
  const options: Record<string, string> = {};
  if (canCoach(s))
    options["hoop:coach"] = "Coach a junior team · " + coachCost + " energy";
  if (b.age === s.age)
    return {
      title: "Cup results",
      text: b.games.map((g) => g.text).join(" ") + " " + courtRecord(s),
      options: { ...options, ...back },
    };
  if (b.practice !== s.age && s.energy >= 20)
    options["hoop:practice"] =
      "Practise with " + s.people.friend.name + " · 20 energy";
  if (s.energy >= 40) {
    options["hoop:open"] =
      (s.age < 18 ? "Enter junior cup" : "Enter city cup") + " · 40 energy";
    if (invited(s, b)) options["hoop:tour"] = "Enter Coast Tour · 40 energy";
  }
  return {
    title: "3x3 basketball",
    text:
      "It’s three knockout games in " +
      city(s) +
      ", and each one comes down to the last possession. Read the defence and choose the play yourself, or let it play out. Practice makes you better and fitter" +
      (s.age < 18
        ? ". Junior title · $1,200 grant at 18. "
        : ", and once you’ve practised and won two games, the tougher Coast Tour will have you. City prize $300 · Coast Tour prize $1,800. ") +
      courtRecord(s),
    options: { ...options, ...back },
  };
}
function juniors(s: Life) {
  return children(s).filter((c) => c.age >= 12 && c.age < 18);
}
const shareChance = 35,
  winChance = 65;
function coachingPlan(s: Life): Choice {
  const teens = juniors(s);
  const options: Record<string, string> = {};
  function add(suffix: string, label: string) {
    options["hoop:share" + suffix] = "Share court time" + label;
    options["hoop:win" + suffix] = "Play to win" + label;
  }
  add("", "");
  for (const teen of teens) add(":" + teen.id, " · Invite " + teen.name);
  if (teens.length === 2) add(":both", " · Invite both");
  return {
    title: "Junior 3x3",
    text:
      `The local club needs a coach for one season. Sharing minutes lifts your mood more and gives the team a ${shareChance}% chance of the title. Keeping your strongest three on court raises that chance to ${winChance}%.` +
      (teens.length
        ? " Invite your teen to play and record a match report together. It counts as a shared story."
        : ""),
    options: { ...options, ...back },
  };
}
function coach(s: Life, b: Basketball, id: string) {
  const [, strategy, who] = id.split(":");
  const fair = strategy === "share";
  const won =
    (s.seed * 13 + s.age * 37) % 100 < (fair ? shareChance : winChance);
  const record = (b.coaching ??= { age: s.age, seasons: 0, titles: 0 });
  record.age = s.age;
  record.seasons++;
  if (won) record.titles++;
  s.energy -= coachCost;
  s.mood = clamp(s.mood + (fair ? 8 : 2));
  const team = juniors(s).filter((c) => who === "both" || who === c.id);
  for (const c of team)
    s.memories.push(c.id + ":stories:" + c.age + ":basketball");
  const text =
    "You coached the local junior 3x3 team. " +
    (fair
      ? "You split the minutes evenly. By finals day everyone had scored. "
      : "You kept your best three on court. The substitutes called out screens from the bench. ") +
    (won
      ? "A last-second layup won the title."
      : "The last shot rolled off the rim. Your team finished second.") +
    (team.length
      ? " You and " +
        team.map((c) => c.name).join(" and ") +
        " recorded a match report on the walk home."
      : "");
  s.log.push({ age: s.age, text });
  s.choice = {
    title: "Junior 3x3 results",
    text: text + " " + courtRecord(s),
    options: back,
  };
}
function possession(s: Life, b: Basketball, play: string) {
  const i = b.games.length;
  const best = plays[read(s, b)];
  if (play === "simulate") play = best;
  const roll = (s.seed * 17 + s.age * 31 + i * 31) % 100;
  const chance =
    35 +
    Math.floor(s.fitness / 3) +
    Math.min(24, b.drills * 10) +
    (play === best ? 22 : -15) -
    (b.tour ? 22 : 0) -
    Math.min(18, Math.max(0, s.age - 39));
  const won = roll < Math.min(96, chance);
  const two = play === "shoot",
    pass = play === "pass";
  const score = won ? (two ? "Won 21–19." : "Won 20–19.") : "Lost 19–20.";
  const detail = won
    ? pass
      ? "You set up the winning layup."
      : two
        ? "Your two dropped cleanly."
        : "You beat the defender off the dribble."
    : pass
      ? "They intercepted your pass."
      : "Your shot rattled out.";
  b.last = { read: read(s, b), play };
  b.games.push({ won, text: rounds[i] + " · " + score + " " + detail });
  if (!won) return;
  b.wins++;
  if (pass) b.assists++;
  else b.points += two ? 2 : 1;
  if (i === 2) {
    b.titles++;
    if (s.age < 18) {
      if (!s.memories.includes("hoop:grant")) s.memories.push("hoop:grant");
    } else {
      const prize = b.tour ? 1800 : 300;
      s.cash += prize;
      b.earnings += prize;
    }
  }
}
export function playCup(s: Life, id: string) {
  if (s.age < 12) return false;
  if (canCoach(s)) {
    if (id === "hoop:coach") {
      s.choice = coachingPlan(s);
      return true;
    }
    if (id !== "hoop:back" && Object.hasOwn(coachingPlan(s).options, id)) {
      coach(s, s.basketball!, id);
      return true;
    }
  }
  if (!Object.hasOwn(cupPlan(s).options, id)) return false;
  if (id === "hoop:back") return true;
  const b = (s.basketball ??= structuredClone(fresh));
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (id === "hoop:practice") {
    b.practice = s.age;
    b.drills++;
    s.energy -= 20;
    s.fitness = clamp(s.fitness + 3);
    const friend = s.people.friend;
    friend.trust = clamp(friend.trust + 3);
    note(
      friend.name +
        " called out defensive switches until you could see the open pass.",
    );
  } else if (id === "hoop:open" || id === "hoop:tour") {
    s.energy -= 40;
    b.age = s.age;
    b.cups++;
    b.games = [];
    delete b.last;
    b.tour = id === "hoop:tour";
  } else {
    do {
      possession(s, b, id.slice(5));
    } while (id === "hoop:simulate" && active(s, b));
    if (!active(s, b))
      note(
        (b.tour ? "Coast Tour" : city(s) + " 3x3") +
          " · " +
          b.games.at(-1)?.text +
          (b.games.length === 3 && b.games[2].won
            ? s.age < 18
              ? " Your $1,200 study grant is secured."
              : " You earned " + money(b.tour ? 1800 : 300) + "."
            : ""),
      );
  }
  s.choice = cupPlan(s);
  return true;
}
export function paySportsGrant(s: Life) {
  if (!s.memories.includes("hoop:grant")) return;
  s.cash += 1200;
  s.log.push({
    age: s.age,
    text: "Your junior basketball title earned a $1,200 study grant.",
  });
}
