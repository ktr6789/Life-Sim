import { away, begin as beginCrime, remember } from "../crime/state";
import { homeJob, leaveHome } from "../homeLife/state";
import { loseJob } from "../justice";
import type { Life } from "../life";
import { takeHome } from "../lifestyle/wages";
import { changeHome } from "../neighbours";
import { seated } from "../parliament";
import { serving } from "../politics/state";
import { inOffice } from "../publicLife";
import {
  begin as beginRaising,
  brood,
  deed as kidDeed,
  shift as kidShift,
} from "../raising/state";
import { clamp } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { roll, yearRoll } from "../storyMix";

// Seven ways to spend a life on something you can’t prove. Every faith here is invented.
export const roads = {
  flock: {
    name: "The Ninth Bell",
    ranks: [
      "In the back row",
      "On the rota",
      "Keeper of the bellhouse",
      "Area keeper",
      "First Keeper",
    ],
  },
  cloister: {
    name: "The Quiet House",
    ranks: ["Novice", "Companion", "Cellarer", "Head of the house"],
  },
  stage: {
    name: "The Open Window",
    ranks: [
      "Rooms above pubs",
      "A tent and a van",
      "A hall of your own",
      "On national television",
    ],
  },
  group: {
    name: "The Bright Field",
    ranks: [
      "Supper guest",
      "One of the Field",
      "Head of a table",
      "At the inner table",
      "First Friend",
    ],
  },
  own: {
    name: "Your own movement",
    ranks: [
      "A kitchen table",
      "A hired hall",
      "A place of its own",
      "A movement",
    ],
  },
  against: {
    name: "Against all that",
    ranks: ["Bad at dinner parties", "A column", "A touring show"],
  },
  quiet: { name: "Something private", ranks: ["Nobody’s business"] },
} as const;
export type Road = keyof typeof roads;
export const exits = [
  "drifted",
  "doubt",
  "scandal",
  "expelled",
  "escaped",
  "love",
  "handed on",
  "closed",
  "ruined",
  "right",
  "called",
] as const;
export type Exit = (typeof exits)[number];

// What your own movement says, what it asks of people and what it costs them.
export const cores = {
  lost: "Everything lost is being kept somewhere, and you’ll get it back",
  guests: "Somebody is coming, and they’ll have had a long journey",
  end: "It all finishes on a Tuesday",
  me: "The answer is you, personally",
};
export const rules = {
  lunch: "Nobody eats alone",
  silence: "No phones, no news and no relatives",
  hats: "Hats",
  none: "Nothing. Come when you like",
};
export const asks = {
  tin: "A tin by the door",
  tenth: "A tenth of what they earn",
  all: "All of it",
};
export type Creed = {
  name: string;
  core: keyof typeof cores;
  rule: keyof typeof rules;
  ask: keyof typeof asks;
};
// How much of the money you keep each month.
export const takes = {
  little: { name: "Enough to live on", cap: 2600, share: 0.35 },
  fair: { name: "A decent salary", cap: 6500, share: 0.55 },
  lots: { name: "Whatever you like", cap: 26000, share: 0.85 },
};
export type Deed = { key: string; age: number; name?: string };
export type Belief = {
  // Nothing at the moment, if there’s no road.
  road?: Road;
  since: number;
  rank: number;
  // The age of the last step up.
  step: number;
  // It’s your living, or you live there.
  full?: boolean;
  live?: boolean;
  // How sure you are, what they think of you there and how close trouble is. 0 to 100.
  faith: number;
  standing: number;
  heat: number;
  // People who’d cross a road to hear you, and what they’ve given that hasn’t been spent.
  crowd: number;
  pot: number;
  take: keyof typeof takes;
  // You know how it’s done.
  fraud?: boolean;
  creed?: Creed;
  // The age you’ve promised something will happen.
  clock?: number;
  past: {
    road: Road;
    from: number;
    to: number;
    rank: number;
    // How many people were following you at the end.
    crowd: number;
    how: Exit;
  }[];
  deeds: Deed[];
  seen: string[];
  // Scenes on their way, and the age they’re ready.
  due: { key: string; age: number }[];
  last?: number;
};

export const maxCrowd = 2000000;
export const maxPot = 60000000;
const whole = (n: unknown, max = 100): n is number =>
  Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max;
const only = (o: unknown, keys: string) =>
  !!o &&
  typeof o === "object" &&
  !Array.isArray(o) &&
  Object.keys(o).every((k) => keys.split(" ").includes(k));
const one = (table: object, k: unknown): k is string =>
  typeof k === "string" && Object.hasOwn(table, k);
const words = (x: unknown, max = 80) =>
  typeof x === "string" && x.length > 0 && x.length <= max;
export function validBelief(s: Life) {
  const b = s.belief;
  if (b === undefined) return true;
  const age = (n: unknown) => whole(n, s.age) && n >= 18;
  const flag = (x: unknown) => x === undefined || x === true;
  const rank = (road: unknown, n: unknown) =>
    one(roads, road) && whole(n, roads[road as Road].ranks.length - 1);
  return (
    s.age >= 18 &&
    only(
      b,
      "road since rank step full live faith standing heat crowd pot take fraud creed clock past deeds seen due last",
    ) &&
    (b.road === undefined ? b.rank === 0 : rank(b.road, b.rank)) &&
    age(b.since) &&
    age(b.step) &&
    [b.full, b.live, b.fraud].every(flag) &&
    [b.faith, b.standing, b.heat].every((n) => whole(n)) &&
    whole(b.crowd, maxCrowd) &&
    whole(b.pot, maxPot) &&
    one(takes, b.take) &&
    (b.creed === undefined ||
      (only(b.creed, "name core rule ask") &&
        words(b.creed.name) &&
        one(cores, b.creed.core) &&
        one(rules, b.creed.rule) &&
        one(asks, b.creed.ask))) &&
    (b.road !== "own" || b.creed !== undefined) &&
    (b.clock === undefined ||
      (b.road === "own" && whole(b.clock, 130) && b.clock > 18)) &&
    (!b.full ||
      (["flock", "cloister", "stage", "group", "own"].includes(b.road!) &&
        !away(s) &&
        !s.dropout &&
        !serving(s) &&
        (s.age >= retirementAge || s.pay === 0))) &&
    (!b.live ||
      (!!b.full &&
        ["cloister", "group"].includes(b.road!) &&
        s.home === "Temporary room" &&
        s.mortgage === undefined)) &&
    (b.road !== "cloister" || !!b.live) &&
    Array.isArray(b.past) &&
    b.past.length <= 40 &&
    b.past.every(
      (p) =>
        only(p, "road from to rank crowd how") &&
        whole(p.crowd, maxCrowd) &&
        rank(p.road, p.rank) &&
        age(p.from) &&
        age(p.to) &&
        p.from <= p.to &&
        exits.includes(p.how),
    ) &&
    Array.isArray(b.deeds) &&
    b.deeds.length <= 200 &&
    b.deeds.every(
      (d) =>
        only(d, "key age name") &&
        words(d.key) &&
        age(d.age) &&
        (d.name === undefined || words(d.name)),
    ) &&
    Array.isArray(b.seen) &&
    b.seen.length <= 200 &&
    b.seen.every((k) => words(k)) &&
    Array.isArray(b.due) &&
    b.due.length <= 20 &&
    b.due.every(
      (d) => only(d, "key age") && words(d.key) && whole(d.age, 140),
    ) &&
    (b.last === undefined || age(b.last))
  );
}

const pick = <T>(list: readonly T[], seed: number, step: number) =>
  list[Math.floor(seed / step) % list.length];
// The same people turn up on every road in one life.
export const cast = (s: Life) => ({
  mentor: pick(["Hester Vane", "Tobias Ekwall", "Ludo Marchetti"], s.seed, 1),
  zeal: pick(["Bettina Crowe", "Piers Halloran", "Odile Strand"], s.seed, 2),
  doubt: pick(["Fergus Nye", "Salma Idris", "Jory Blackwood"], s.seed, 3),
  press: pick(["Nadia Quist", "Callum Dray", "Imogen Ferro"], s.seed, 5),
  // Someone you brought in, and owe.
  owed: pick(["Perry Lund", "Wilma Oake", "Danny Frost"], s.seed, 7),
  leader: pick(
    ["Anselm Crewe", "Marian Thole", "Dominic Fairlight"],
    s.seed,
    11,
  ),
  hum: pick(["Osric", "Ida", "Bram"], s.seed, 13),
  saved: pick(["Mrs Pellow", "Mr Aziz", "Mrs Tarrant"], s.seed, 17),
  // The name the Field gives you.
  given: pick(["Plenty", "Constant", "Gladly"], s.seed, 19),
});
export const first = (name: string) => name.split(" ")[0];

export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const chance = (s: Life, tag: string) => yearRoll(s, "faith:" + tag);
export const lucky = (s: Life, tag: string, odds: number) =>
  chance(s, tag) * 100 < odds;
export const percent = (n: number) => Math.round(Math.min(90, Math.max(5, n)));
// Some people can fill a room. It never needs saving, because it never changes.
export const gift = (s: Life) => 0.5 + roll(s.seed, "faith:gift");
// A situation only exists in some lives, and arrives in its own time.
export function arises(s: Life, key: string, odds: number, yearly: number) {
  return (
    !s.belief?.seen.includes(key) &&
    roll(s.seed, "faith:" + key) < odds &&
    chance(s, key) < yearly
  );
}

export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export const cheer = (s: Life, by: number) => {
  s.mood = clamp(s.mood + by);
};
export function begin(s: Life): Belief {
  return (s.belief ??= {
    since: s.age,
    rank: 0,
    step: s.age,
    faith: 40,
    standing: 20,
    heat: 0,
    crowd: 0,
    pot: 0,
    take: "little",
    past: [],
    deeds: [],
    seen: [],
    due: [],
  });
}
export function shift(
  s: Life,
  by: Partial<Record<"faith" | "standing" | "heat", number>>,
) {
  const b = begin(s);
  for (const [key, n] of Object.entries(by)) {
    const k = key as keyof typeof by;
    b[k] = clamp(Math.round(b[k] + n));
  }
}
export function gather(s: Life, by: number) {
  const b = begin(s);
  b.crowd = Math.min(maxCrowd, Math.max(0, Math.round(b.crowd + by)));
}
export function fund(s: Life, by: number) {
  const b = begin(s);
  b.pot = Math.min(maxPot, Math.max(0, Math.round(b.pot + by)));
}
export function deed(s: Life, key: string, name?: string) {
  const b = begin(s);
  if (b.deeds.length < 200)
    b.deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const did = (s: Life, key: string) =>
  s.belief?.deeds.find((d) => d.key === key);
export const since = (s: Life, key: string) => {
  const d = did(s, key);
  return d ? s.age - d.age : -1;
};
export function due(s: Life, key: string, years: number) {
  const b = begin(s);
  if (b.due.length < 20 && !b.due.some((d) => d.key === key))
    b.due.push({ key, age: s.age + years });
}
export const on = (s: Life, ...list: Road[]) =>
  !!s.belief?.road && list.includes(s.belief.road);
export const been = (s: Life, road: Road) =>
  on(s, road) || !!s.belief?.past.some((p) => p.road === road);
export const yearsOn = (s: Life) => (s.belief ? s.age - s.belief.since : 0);

// Every child you have a record of, wherever they live.
export function kids(s: Life, warm: number, load = 0, key?: string) {
  if (!s.track || s.age < 18) return;
  beginRaising(s);
  for (const c of brood(s)) {
    if (c.kid.guest?.left !== undefined) continue;
    kidShift(s, c, { warm, load });
    if (key) kidDeed(s, c, key);
  }
}
export const kidsAt = (s: Life, from: number, to: number) => {
  if (!s.memories.some((k) => k.includes(":arrival:")) && !s.raising) return [];
  beginRaising(s);
  return brood(s).filter(
    (c) => c.age >= from && c.age <= to && c.kid.guest?.left === undefined,
  );
};

// You eat and sleep there, and nothing you own is only yours.
export const communal = (s: Life) => !!s.belief?.live && !away(s);
export const vocation = (s: Life) => !!s.belief?.full && !away(s);
export const beliefHome = (s: Life) =>
  !communal(s)
    ? undefined
    : s.belief!.road === "cloister"
      ? "A room in the Quiet House"
      : "A bunk at the Bright Field";
export function roadName(s: Life, road = s.belief?.road) {
  if (!road) return "";
  return road === "own" ? (s.belief!.creed?.name ?? "") : roads[road].name;
}
export function title(s: Life) {
  const b = s.belief;
  if (!b?.road) return "";
  if (b.road === "own") return `Founder of ${b.creed!.name}`;
  if (b.road === "stage")
    return ["Healer", "Healer", "Healer", "Broadcaster"][b.rank];
  return roads[b.road].ranks[b.rank];
}
const flockPay = [0, 0, 2900, 4300, 6600];
const oldGroupPay = 5200;
// Monthly money in your hand. Living in pays nothing, because nothing costs anything.
export function beliefIncome(s: Life) {
  const b = s.belief;
  if (!b?.road || away(s) || s.dropout || s.age >= s.end) return 0;
  if (b.live) return 0;
  if (b.road === "against") return [0, 350, 1500][b.rank];
  if (!b.full) {
    // Something on the side. The tin doesn’t mind who you work for in the week.
    return b.road === "stage" || b.road === "own"
      ? Math.round(Math.min(700, takings(s) * 0.4) / 10) * 10
      : 0;
  }
  const gross =
    b.road === "flock"
      ? flockPay[b.rank]
      : b.road === "group"
        ? oldGroupPay
        : Math.min(takes[b.take].cap, takings(s) * takes[b.take].share);
  return Math.round(takeHome(s, gross) / 10) * 10;
}
// What comes in each month, before anybody asks where it goes.
export function takings(s: Life) {
  const b = s.belief!;
  const each =
    b.road === "stage"
      ? 0.6
      : { tin: 2.5, tenth: 14, all: 32 }[b.creed?.ask ?? "tin"];
  return Math.round(b.crowd * each);
}

export function obstacle(s: Life, live: boolean) {
  if (s.dropout) return "Return to town first.";
  if (away(s)) return "Not from here.";
  if (s.business || s.empire?.firm) return "Sell or close your business first.";
  if (serving(s) || inOffice(s) || seated(s))
    return "Finish your term in office first.";
  if (!s.rank && (s.track === "tech" || s.track === "trade"))
    return "Finish your training first.";
  if (s.late?.place) return "They’d have to carry you up the stairs.";
  if (!live) return "";
  if (s.age < 24) return "They ask people to be 24 before they move in.";
  if (s.mortgage !== undefined) return "Sell your flat in Money first.";
  if (s.rentals?.units.length) return "Sell your rental properties first.";
  return "";
}
export function setOut(s: Life, road: Road) {
  const b = begin(s);
  if (b.road) depart(s, "called");
  Object.assign(b, { road, since: s.age, step: s.age, rank: 0, heat: 0 });
  b.standing = 20;
  b.crowd = road === "stage" ? 30 : road === "own" ? 3 : 0;
  b.pot = 0;
  b.take = "little";
  delete b.fraud;
  if (road !== "own") delete b.creed;
}
// Give up the day job. The old career stays on file, like any other gap.
export function takeUp(s: Life) {
  const b = s.belief!;
  if (s.age < retirementAge) {
    if (s.course) delete s.course;
    if (s.degree) s.degree.paused = true;
    loseJob(s);
    s.used.push("careerChange", "raise");
  }
  b.full = true;
  if (s.age < retirementAge) s.job = title(s);
}
export function moveIn(s: Life) {
  // Nobody runs a home from a room with a stool in it.
  leaveHome(s);
  takeUp(s);
  s.belief!.live = true;
  s.home = "Temporary room";
  changeHome(s);
}
export function standDown(s: Life) {
  const b = s.belief;
  if (!b) return;
  if (b.full && s.age < retirementAge && !s.pay && s.job === title(s))
    s.job = "Unemployed";
  delete b.full;
  delete b.live;
}
export function depart(s: Life, how: Exit, text?: string) {
  const b = s.belief;
  if (!b?.road) return;
  standDown(s);
  // Keep the first years and the last ones if somebody can’t settle.
  if (b.past.length >= 40) b.past.splice(20, 1);
  b.past.push({
    road: b.road,
    from: b.since,
    to: s.age,
    rank: b.rank,
    crowd: b.crowd,
    how,
  });
  // The year after a place like that has its own surprises.
  if (b.road === "group" && b.rank && how !== "ruined") due(s, "cereal", 1);
  delete b.road;
  delete b.clock;
  delete b.fraud;
  b.rank = 0;
  b.crowd = 0;
  b.pot = 0;
  b.heat = 0;
  b.since = b.step = s.age;
  if (text) note(s, text);
}
export function raise(s: Life, rank: number) {
  const b = s.belief!;
  b.rank = Math.min(rank, roads[b.road!].ranks.length - 1);
  b.step = s.age;
  if (b.full && s.age < retirementAge) s.job = title(s);
}
// A crime other people’s money makes possible. The police find it the way they find anything else.
export function swindle(s: Life, heat = 8) {
  const c = beginCrime(s);
  c.heat = clamp(c.heat + heat);
  remember(c, "fraud", s.age);
}

// Another story may have moved you, employed you or locked you up. The record follows.
export function reconcileBelief(s: Life) {
  const b = s.belief;
  if (!b?.road || (!b.full && !b.live)) return;
  const elsewhere =
    away(s) ||
    !!s.dropout ||
    serving(s) ||
    !!s.late?.place ||
    s.job === homeJob ||
    (b.road === "cloister" && s.dating) ||
    (s.age < retirementAge && s.pay > 0);
  const moved =
    b.live && (s.mortgage !== undefined || s.home !== "Temporary room");
  if (!elsewhere && !moved) {
    if (s.age < retirementAge) s.job = title(s);
    return;
  }
  if (b.live) {
    const loved = b.road === "cloister" && s.dating;
    depart(
      s,
      away(s) ? "scandal" : loved ? "love" : "called",
      b.road === "cloister"
        ? "Your room at the Quiet House was swept out by the afternoon. They kept your cup."
        : "Your bunk at the Bright Field went to somebody else. So did your jumper.",
    );
    return;
  }
  const { road } = b;
  standDown(s);
  if (road === "flock") {
    b.rank = 1;
    b.step = s.age;
    note(
      s,
      "You handed back the key to the bellhouse. It’s the size of a spoon, and your pocket still hangs as if it’s there.",
    );
  } else if (road === "group") {
    depart(
      s,
      "handed on",
      "The Bright Field chose somebody else to sit at the top. They’ve kept your chair, and put a plant on it.",
    );
  } else
    note(
      s,
      `You can’t give ${roadName(s)} all your time any more. Somebody else is locking up.`,
    );
}
