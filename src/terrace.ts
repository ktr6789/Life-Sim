import { away } from "./crime";
import type { Choice, Life } from "./life";
import { luck } from "./luck";
import { clamp, money } from "./relationships/shared";
import {
  answerTie,
  missWork,
  workCost,
  tieMenu,
  tieYear,
  validTie,
  type Tie,
  type Voice,
} from "./ties";

export type Terrace = {
  // How the person closest to you took it.
  tie?: Tie;
  since: number;
  // The year of the latest season you followed. Zero means none yet.
  acted: number;
  seasons: number;
  // 1 is the top division and 6 is the bottom.
  division: number;
  // The club’s strength and money, from 0 to 10.
  club: number;
  clive?: { age: number; choice: "found" | "kept" };
  vance?: { age: number; choice: "bought" | "won" | "lost" | "let" };
  // The year the club folded.
  folded?: number;
  // The year supporters started it again, or the year you let it go.
  reborn?: number;
  gone?: number;
};
const fromAge = 18,
  bottom = 6,
  startDivision = 4,
  shares = 4000,
  rebirth = 1000,
  vanceAfter = 5,
  cliveAfter = 10,
  foldAfter = 3,
  cliveWait = 2;
const costs = {
  season: { energy: 15, cost: 300 },
  away: { energy: 30, cost: 700 },
  bucket: { energy: 25, cost: 0 },
};
const march = 30,
  restart = 30;
const names = [
  "the top division",
  "the second division",
  "the third division",
  "the fourth division",
  "the regional league",
  "the county league, next to a motorway",
];

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validTerrace(s: Life) {
  const t = s.terrace;
  if (t === undefined) return true;
  if (!t || !whole(t.since, fromAge, s.age)) return false;
  const year = (n: unknown, from = t.since) => whole(n, from, s.age);
  const doomed = t.vance?.choice === "lost" || t.vance?.choice === "let";
  return (
    validTie(s, t.tie, t.since) &&
    (t.acted === 0 || year(t.acted)) &&
    whole(t.seasons, 0, s.age - t.since + 1) &&
    whole(t.division, 1, bottom) &&
    whole(t.club, 0, 10) &&
    (t.clive === undefined ||
      (!!t.clive &&
        year(t.clive.age) &&
        ["found", "kept"].includes(t.clive.choice))) &&
    (t.vance === undefined ||
      (!!t.vance &&
        year(t.vance.age) &&
        ["bought", "won", "lost", "let"].includes(t.vance.choice))) &&
    (t.folded === undefined || (doomed && year(t.folded, t.vance!.age))) &&
    (t.reborn === undefined ||
      (t.folded !== undefined && year(t.reborn, t.folded))) &&
    (t.gone === undefined ||
      (t.folded !== undefined &&
        t.reborn === undefined &&
        year(t.gone, t.folded)))
  );
}
export const canSupport = (s: Life) =>
  s.age >= fromAge && s.terrace?.gone === undefined;
const dead = (t: Terrace) => t.folded !== undefined && t.reborn === undefined;
const name = (t: Terrace) =>
  t.reborn === undefined ? "Marrow Town" : "Marrow Town Again";
const marchChance = (t: Terrace) => Math.min(75, 30 + 3 * t.seasons);
// Higher divisions are harder to climb out of and easier to fall from.
const promotion = (t: Terrace) =>
  t.division > 1 ? Math.max(1, 2 * t.club + 3 * (t.division - 2) - 1) : 0;
const relegation = (t: Terrace) =>
  t.division < bottom ? 25 - 2 * t.club + (t.division <= 2 ? 10 : 0) : 0;
const count = (n: number) => `${n} ${n === 1 ? "season" : "seasons"}`;

const busy = (t: Terrace) => t.gone === undefined && !dead(t) && t.seasons >= 3;
const voice: Voice = {
  id: "fan",
  asks: (n) =>
    `${n} says you’ve missed three weddings for Marrow Town, and they lost during all of them.`,
  invite: (n) => `Ask ${n} to come to a match`,
  came: (n) =>
    `${n} came to one match and now shouts things you had to look up.`,
  refused: (n) =>
    `${n} watched for ninety minutes, thanked you and asked if it was always like that.`,
};
export function terracePlan(s: Life): Choice {
  const t = s.terrace;
  const options: Record<string, string> = {};
  const back = { "fan:back": "Check the score later" };
  if (!t)
    return {
      title: "Marrow Town",
      text: `Marrow Town play in ${names[startDivision - 1]}, on a slope, and haven’t won anything since a raffle. Someone at the bus stop has a spare ticket and won’t meet your eye.`,
      options: { "fan:join": "Take the ticket", ...back },
    };
  const title = name(t);
  if (dead(t)) {
    if (s.cash >= rebirth && s.energy >= restart)
      options["fan:again"] =
        `Start the club again · ${money(rebirth)} · ${restart} energy`;
    options["fan:gone"] = "Let it go";
    return {
      title,
      text: "The ground is flats now. One block is named after the captain and spelled wrong. Forty people have met in the pub to talk about starting again in a park, with the wrong size goals.",
      options: { ...options, ...back },
    };
  }
  const text = [
    `${name(t)} are in ${names[t.division - 1]}, and ${t.seasons ? `you’ve watched ${count(t.seasons)} of it` : "this is your first season watching"}. It’s all settled on your birthday. ${promotion(t)}% chance of promotion · ${relegation(t)}% chance of relegation.`,
  ];
  if (t.vance?.choice === "bought")
    text.push("You own a small part of the club: the part with the leak.");
  if (t.seasons >= vanceAfter && !t.vance) {
    text.push(
      `Barry Vance wants to buy the club. He has a hard hat, a big smile and drawings of the ground with flats on it. A march has a ${marchChance(t)}% chance of stopping him, because people listen to somebody who’s stood there as long as you have.`,
    );
    if (s.cash >= shares)
      options["fan:vance:buy"] =
        `Buy the club with other supporters · ${money(shares)}`;
    if (s.energy >= march)
      options["fan:vance:march"] = `March on the ground · ${march} energy`;
    options["fan:vance:let"] = "Give Vance a chance";
  }
  const home = tieMenu(s, t.tie, busy(t), voice);
  text.push(...home.text);
  Object.assign(options, home.options);
  if (t.seasons >= cliveAfter && !t.clive) {
    text.push(
      "The man in the next seat hasn’t come for three weeks. You’ve shared his flask for ten seasons and never asked his name, though it says Clive on the flask.",
    );
    options["fan:clive:found"] = "Find out where Clive is";
    options["fan:clive:kept"] = "Keep his seat free and say nothing";
  }
  if (t.acted === s.age)
    text.push("The season is over, and nobody wants to talk about it.");
  else {
    const add = (id: keyof typeof costs, label: string) => {
      const c = costs[id];
      if (s.energy >= c.energy && s.cash >= c.cost)
        options["fan:" + id] =
          `${label}${c.cost ? ` · ${money(c.cost)}` : ""} · ${c.energy} energy`;
    };
    add("season", "Go to every home game");
    add("away", "Go home and away" + workCost(s));
    add("bucket", "Shake a bucket to raise money for the club");
  }
  return { title, text: text.join(" "), options: { ...options, ...back } };
}
const strengthen = (t: Terrace, by: number) =>
  (t.club = Math.min(10, Math.max(0, t.club + by)));
export function followTerrace(s: Life, id: string) {
  if (!canSupport(s) || !Object.hasOwn(terracePlan(s).options, id))
    return false;
  if (id === "fan:back") return true;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  const [, action, key] = id.split(":");
  if (action === "join") {
    s.terrace = {
      since: s.age,
      acted: 0,
      seasons: 0,
      division: startDivision,
      club: 4,
    };
    note(
      "You watched Marrow Town lose four–nil. In the last minute they won a corner and everyone stood up. That was that.",
    );
    return true;
  }
  const t = s.terrace!;
  if (action === "tie") {
    t.tie = answerTie(s, key, voice);
    return true;
  }
  if (action === "again") {
    s.cash -= rebirth;
    s.energy -= restart;
    t.reborn = s.age;
    t.division = bottom;
    t.club = 3;
    mood(12);
    note(
      "You helped start Marrow Town Again. The first match had two hundred people, one ball and a dog who played most of the second half.",
    );
  } else if (action === "gone") {
    t.gone = s.age;
    mood(-6);
    note(
      "You let Marrow Town go. On Saturdays at three you still look at the clock.",
    );
  } else if (action === "clive") {
    t.clive = { age: s.age, choice: key as "found" | "kept" };
    mood(key === "found" ? 4 : -2);
    note(
      key === "found"
        ? "You found Clive on ward six. You held the phone up so he could hear the crowd. He asked who had the flask."
        : "You put a scarf on the empty seat. Nobody asked whose it was, because they all knew.",
    );
  } else if (action === "vance") {
    if (key === "buy") {
      s.cash -= shares;
      t.vance = { age: s.age, choice: "bought" };
      strengthen(t, 2);
      mood(8);
      note(
        "Eight hundred supporters bought the club. You own one part in eight hundred, and have opinions about all of it.",
      );
    } else if (key === "march") {
      s.energy -= march;
      const won = luck(s, 86) < marchChance(t);
      t.vance = { age: s.age, choice: won ? "won" : "lost" };
      mood(won ? 10 : -8);
      note(
        won
          ? "You marched, and a thousand people came, some of them on purpose. Vance sold up and bought a marina."
          : "You marched. Vance came out to thank everyone for their passion, then signed the papers.",
      );
    } else {
      t.vance = { age: s.age, choice: "let" };
      strengthen(t, 3);
      note(
        "Barry Vance bought the club and a striker. He shook your hand and called you by the name on your scarf.",
      );
    }
  } else {
    const c = costs[action as keyof typeof costs];
    s.cash -= c.cost;
    if (action === "away") missWork(s);
    s.energy -= c.energy;
    t.acted = s.age;
    t.seasons++;
    if (action === "bucket") {
      strengthen(t, 1);
      mood(1);
      note(
        "You shook a bucket outside the ground all season. It raised enough for a goalkeeper, or most of one.",
      );
    } else {
      mood(action === "away" ? 5 : 2);
      note(
        action === "away"
          ? [
              "You went to every match, home and away. In November a coach broke down and forty of you sang to the tow truck.",
              "You went to every match. At one of them you were the away end.",
              "You drove four hours to see a match called off for a frozen pitch. The pie was also frozen.",
            ][luck(s, 85) % 3]
          : [
              "You went to every home game. A pigeon scored, and it was the best goal of the season.",
              "You went to every home game and learned eleven new words from the woman behind you.",
              "You went to every home game. The ball went into the canal so often that it has its own boat.",
            ][luck(s, 85) % 3],
      );
    }
  }
  return true;
}
export function terraceYear(s: Life) {
  const t = s.terrace;
  if (!t || t.gone !== undefined) return;
  tieYear(s, t.tie, busy(t));
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  if (t.clive && s.age === t.clive.age + cliveWait) {
    mood(t.clive.choice === "found" ? 4 : -4);
    note(
      t.clive.choice === "found"
        ? "Clive died on a Tuesday, after a win. He left you the flask. Inside the lid, in very small writing, was your seat number."
        : "A girl sat in Clive’s seat and said he had been her grandad. She asked what he was like. You told her about the flask.",
    );
  }
  if (dead(t)) return;
  const doomed =
    t.folded === undefined &&
    (t.vance?.choice === "lost" || t.vance?.choice === "let");
  if (doomed && s.age >= t.vance!.age + foldAfter) {
    t.folded = s.age;
    mood(-14);
    note(
      "Marrow Town closed on a Thursday, by email. People tied scarves to the gates until you couldn’t see the padlock.",
    );
    return;
  }
  const followed = t.acted === s.age - 1 && !away(s);
  const roll = luck(s, 84);
  const up = promotion(t),
    down = relegation(t);
  if (roll < up) {
    t.division--;
    if (followed) {
      mood(10);
      note(
        t.division === 1
          ? `${name(t)} reached the top division. A man you had never met kissed you on the head and cried into your hat.`
          : `${name(t)} went up to ${names[t.division - 1]}. The bus went round town twice, because the driver was lost.`,
      );
    }
  } else if (roll >= 100 - down) {
    t.division++;
    if (followed) {
      mood(-6);
      note(
        `${name(t)} went down to ${names[t.division - 1]}. You stayed to clap them off. Two of them clapped back.`,
      );
    }
  }
  // Clubs in higher divisions cost more to keep there.
  if (luck(s, 87) < (t.division <= 2 ? 90 : t.division === 3 ? 65 : 45))
    strengthen(t, -1);
  else if (t.division >= 5) strengthen(t, 1);
}
export function terraceStory(s: Life) {
  const t = s.terrace;
  if (!t?.seasons) return null;
  return `You followed Marrow Town for ${count(t.seasons)}${
    t.reborn !== undefined
      ? " and helped start the club again after it closed."
      : t.folded !== undefined
        ? ", until the ground became flats."
        : t.division === 1
          ? ", all the way to the top division."
          : "."
  }`;
}
