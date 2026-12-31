import { communal } from "../belief/state";
import { away as jailed } from "../crime/state";
import { atHome } from "../homeLife/state";
import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { serving } from "../politics/state";
import { brood, present, shift as shiftKid } from "../raising/state";
import { children } from "../relationships/parenting";
import { clamp, familyParents, parentLabel } from "../relationships/shared";
import { localPay } from "../relocation";
import { retirementAge } from "../retirementWork";
import { roll, yearRoll } from "../storyMix";

// Everybody on the long way up, and what they’re like about it.
export const ways = {
  book: ["By the book", "There’s a checklist, and you’ve initialled it."],
  glory: ["For the glory", "Somebody has to be on the stamp."],
  science: ["For the science", "The window’s nice. The worms are the point."],
  crew: ["The crew first", "Nobody goes up alone, or comes down alone."],
} as const;
export type Way = keyof typeof ways;
export const wayIds = Object.keys(ways) as Way[];

// What you were before. The Office likes some of it more than the rest.
export const roots = {
  service: [
    42,
    "They like a uniform. It means you’ve already been shouted at.",
  ],
  science: [42, "They like a scientist. You read the instructions."],
  study: [34, "They like a degree. They’ve got a drawer for them."],
  trade: [34, "They like a trade. Most of space is plumbing."],
  sea: [
    34,
    "They like a sailor. You’ve already lived in a tin with people you can’t leave.",
  ],
  nerve: [
    10,
    "You’ve got no degree, no trade and no uniform. There’s a box for that. It’s a small box.",
  ],
} as const;
export type Root = keyof typeof roots;

export const posts = {
  corps: {
    titles: ["Trainee astronaut", "Astronaut", "Senior astronaut"],
    pay: [5600, 7000, 8800],
  },
  chair: { titles: ["Director of the Space Office"], pay: [11500] },
  control: {
    titles: ["Flight controller", "Senior flight controller"],
    pay: [4700, 6200],
  },
  upward: {
    titles: ["Launch technician", "Launch supervisor"],
    pay: [5600, 7600],
  },
} as const;
export type Post = keyof typeof posts;

export const kinds = {
  orbit: "aboard Perch",
  ice: "at Halfway Station",
  hop: "in an Upward capsule",
} as const;
export type Kind = keyof typeof kinds;
export const hows = ["well", "rough", "bad"] as const;
export type How = (typeof hows)[number];

export const ends = {
  hung: "hung up the suit",
  chair: "retired from running the Space Office",
  voice: "took off the headset at mission control",
  grounded: "were grounded for good",
  shame: "were thrown out of the astronaut corps",
  ice: "chose the ice, and stopped asking about the sky",
  shares: "sold your share of Upward",
  nearly: "settled for having nearly gone",
  quit: "stopped looking up",
  lost: "didn’t come back",
} as const;
export type End = keyof typeof ends;

export const meters = [
  "ready",
  "favour",
  "crew",
  "body",
  "fame",
  "tibby",
  "baxter",
] as const;
export type Meter = (typeof meters)[number];
export type Trip = { kind: Kind; age: number; how: How };
export type Aboard = {
  kind: "orbit" | "ice";
  step: number;
  // How much is broken, and how much got done.
  wear: number;
  work: number;
  // Which of the two is up there with you.
  with: "tibby" | "baxter" | "both" | "none";
  did: string[];
};
export type Orbit = {
  from: number;
  way?: Way;
  post?: Post;
  rank: number;
  since: number;
  ready: number;
  favour: number;
  crew: number;
  body: number;
  fame: number;
  tibby: number;
  baxter: number;
  tries: number;
  // The last years you did something about it, asked for a seat and were asked for a decision.
  last?: number;
  asked?: number;
  told?: number;
  // The year a rocket with your name on it leaves.
  seat?: number;
  aboard?: Aboard;
  trips: Trip[];
  seen: { key: string; age: number; answer: number }[];
  due: { key: string; age: number }[];
  deeds: { key: string; age: number }[];
  end?: { how: End; age: number };
};
export const youngest = 18;
export const oldest = 45;

export const begin = (s: Life): Orbit =>
  (s.orbit ??= {
    from: s.age,
    rank: 0,
    since: s.age,
    ready: 10,
    favour: 20,
    crew: 40,
    body: clamp(Math.round(40 + s.fitness / 2)),
    fame: 0,
    tibby: 45,
    baxter: 30,
    tries: 0,
    trips: [],
    seen: [],
    due: [],
    deeds: [],
  });

export const chance = (s: Life, tag: string) => yearRoll(s, "orbit:" + tag);
export const has = (s: Life, tag: string, odds: number) =>
  roll(s.seed, "orbit:" + tag) < odds;
export const percent = (n: number) => Math.round(Math.min(95, Math.max(3, n)));
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function add(o: Orbit, key: Meter, by: number) {
  o[key] = clamp(Math.round(o[key] + by));
}
export function deed(s: Life, key: string) {
  const o = s.orbit!;
  if (o.deeds.length < 200) o.deeds.push({ key, age: s.age });
}
export const did = (o: Orbit | undefined, key: string) =>
  o?.deeds.find((d) => d.key === key);
// A promise. The same one can only be waiting once.
export function later(s: Life, key: string, years: number) {
  const o = s.orbit!;
  if (!o.due.some((d) => d.key === key) && o.due.length < 60)
    o.due.push({ key, age: s.age + years });
}
export const flights = (o: Orbit, kind?: Kind) =>
  o.trips.filter((t) => (kind ? t.kind === kind : t.kind !== "ice"));
export const flown = (o: Orbit) => flights(o, "orbit").length > 0;
// The other two are only ever lost because of something you were there for.
export const around = (o: Orbit, who: "tibby" | "baxter") =>
  !did(o, "lost:" + who) && !did(o, "left:" + who);
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;

// Off the planet, or at the bottom of it, this minute.
export const aloft = (s: Life) => !!s.orbit?.aboard && s.age < s.end;
// Most of the year went on it, even though you’re back.
export const tripThisYear = (s: Life) =>
  s.orbit?.trips.find((t) => t.age === s.age && t.kind !== "hop");
export const offWorld = (s: Life) => aloft(s) || !!tripThisYear(s);
// For other paths, which only need to say where you’ve been.
export const whereabouts = (s: Life) =>
  (s.orbit?.aboard?.kind ?? tripThisYear(s)?.kind) === "ice"
    ? "at the bottom of the world"
    : "in orbit";

export const title = (o: Orbit) =>
  o.post ? posts[o.post].titles[o.rank] : undefined;
// Another story can hire you, sack you or marry you to a farm. The job title says who won.
export const onStaff = (s: Life) =>
  !!s.orbit?.post && s.job === title(s.orbit) && s.age < retirementAge;
export function setPost(s: Life, post: Post, rank = 0) {
  const o = s.orbit!;
  if (o.post !== post) o.since = s.age;
  o.post = post;
  o.rank = Math.min(rank, posts[post].titles.length - 1);
  s.job = title(o)!;
  s.pay = localPay(s, posts[post].pay[o.rank]);
}

export const canOrbit = (s: Life) =>
  s.age >= youngest &&
  s.age < s.end &&
  !!s.track &&
  !elsewhere(s) &&
  !s.orbit?.end;
// Prison, the road, a commune and a care home are no place for a letter from the Office.
export const reachable = (s: Life) =>
  s.age < s.end && !jailed(s) && !communal(s) && !s.dropout && !s.late?.place;

// The Office opens its doors once every four years.
export const intake = (s: Life) => (s.age + (s.seed % 4)) % 4 === 0;
export const nextIntake = (s: Life) => {
  let age = Math.max(s.age, 21);
  while ((age + (s.seed % 4)) % 4) age++;
  return age;
};
export const expecting = (s: Life) => children(s).some((c) => c.age < 0);
export const housed = (s: Life) => !atHome(s) && !serving(s);

export const livingParent = (s: Life) =>
  s.lineage
    ? undefined
    : familyParents(s).find((id) => s.age < s.people[id].lostAt);
export const parentName = (s: Life) => {
  const id = livingParent(s);
  return id && parentLabel(s, id);
};
export const littleOnes = (s: Life) =>
  brood(s).filter((c) => present(s, c) && c.age >= 1);
export const grownOnes = (s: Life) =>
  brood(s).filter(
    (c) => c.age >= 20 && c.kid.gone === undefined && !c.kid.guest,
  );
export function kids(s: Life, warm: number, trust = 0) {
  for (const c of brood(s))
    if (c.kid.guest?.left === undefined) shiftKid(s, c, { warm, trust });
}
export function finish(s: Life, how: End) {
  const o = s.orbit!;
  o.end = { how, age: s.age };
  delete o.post;
  delete o.seat;
  delete o.aboard;
  o.rank = 0;
  // What you were promised as part of the job goes with it. Secrets don’t.
  o.due = o.due.filter((d) => /^(out|after|letter):/.test(d.key));
  if (how !== "lost") later(s, "after:" + how, 20);
}
