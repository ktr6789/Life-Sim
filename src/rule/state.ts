import { away } from "../crime/state";
import type { Life } from "../life";
import { current } from "../abroad/state";
import {
  cast,
  note,
  primeMinister,
  shift,
  type Listed,
  type Politics,
} from "../politics/state";
import { clamp } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";

export const posts = {
  treasury: "Treasury",
  justice: "Justice",
  health: "Health",
  foreign: "Foreign affairs",
  whip: "Party manager",
};
export type Post = keyof typeof posts;
export const postIds = Object.keys(posts) as Post[];

// Ambition is 1 to 3. Anybody at 3 has already measured your curtains.
export const people = {
  farr: ["Ottilie Farr", "reads every footnote", 3],
  loomis: ["Gareth Loomis", "has never finished a sandwich", 1],
  boateng: ["Ama Boateng", "laughs first and remembers longest", 3],
  selwyn: ["Tariq Selwyn", "irons his shoelaces", 2],
  halabi: ["Nasrin Halabi", "answers letters by hand", 1],
  benedek: ["Laszlo Benedek", "has a theory about you", 2],
  pyke: ["Greta Pyke", "keeps a boat nobody has seen", 3],
  orr: ["Alasdair Orr", "cries at brass bands", 1],
  ellery: ["Constance Ellery", "has outlasted five leaders", 2],
  tate: ["Winston Tate", "sells himself beautifully", 3],
  lindahl: ["Roswitha Lindahl", "used to drive a crane", 2],
  rival: ["", "has wanted your job since school", 3],
} as const;
export type PersonId = keyof typeof people;
const personIds = Object.keys(people) as PersonId[];
export const nameOf = (s: Life, id: PersonId) =>
  id === "rival" ? cast(s).rival : people[id][0];

// Who leads each party when it isn't you, and the three independents’ spokeswoman.
export const leaders: Record<Listed | "free", string> = {
  common: "Delia Marsden",
  enterprise: "Auberon Fisk",
  green: "Willow Ashdown",
  order: "Bruno Stack",
  free: "Edie Lockhart",
};
export const commander = "Viktor Brandt";

export const ways = {
  fixer: [
    "Do deals",
    "laws pass more easily",
    "You lead by corridor. Nothing is ever refused, only moved to Thursday.",
  ],
  crusader: [
    "Pick a fight and win it",
    "big wins, tired ministers",
    "You lead from the front. Your ministers follow, eating when they can.",
  ],
  steady: [
    "Keep the lights on",
    "bad news hurts less",
    "You lead like a good plumber. Nobody thinks about you until the water stops.",
  ],
  hammer: [
    "Frighten them",
    "fewer plots, colder rooms",
    "You lead by silence. People have started knocking on doors that are open.",
  ],
} as const;
export type Way = keyof typeof ways;

export const levers = ["courts", "press", "guard", "vote"] as const;
export type Lever = (typeof levers)[number];
export const hows = {
  voted: "lost an election",
  knifed: "were brought down by your own side",
  went: "left on your own terms",
  quit: "left before the end",
  ousted: "were thrown out by a crowd",
  coup: "were thrown out by your own guard",
  exiled: "fled the country",
  handed: "gave power back",
  jailed: "were arrested in office",
  died: "died in office",
} as const;
export type How = keyof typeof hows;
export const assets = ["ports", "water", "post"] as const;
export type Asset = (typeof assets)[number];
export const reformIds = [
  "rents",
  "early",
  "fortune",
  "flat",
  "mercy",
  "stern",
  "fourday",
] as const;
export type ReformId = (typeof reformIds)[number];

type Reason = { text: string; by: number };
export type Minister = { id: PersonId; loyalty: number };
export type Term = {
  from: number;
  way?: Way;
  cabinet: Record<Post, Minister>;
  // People you sacked. They sit behind you now.
  sacked: PersonId[];
  // Approval last birthday, what has moved it since, and last year’s account of it.
  mark: number;
  why: Reason[];
  last?: { by: number; why: Reason[] };
  debt: number;
  partner?: { party: Listed | "free"; trust: number };
  iron: Lever[];
  guard: number;
  loot: number;
  throne?: number;
  heir?: string;
};
export type Reign = {
  from: number;
  to: number;
  how: How;
  way?: Way;
  iron: number;
  loot: number;
  throne?: boolean;
  // How people saw you on the way out.
  voice: number;
  by?: string;
};
export type Plot = { votes: number; risk: number };
export type After = {
  kind: "library" | "talks" | "envoy" | "quiet";
  from: number;
  n: number;
  done?: boolean;
};
export type Deed = { key: string; pick: number; age: number };
export type Rule = {
  on?: Term;
  past: Reign[];
  // Steps of tax above or below what you found.
  tax: number;
  reforms: { id: ReformId; age: number; gone?: boolean }[];
  sold: Asset[];
  deeds: Deed[];
  told?: number;
  plot?: Plot;
  hung?: { lead: number; was: Politics["power"] };
  after?: After;
};

export const ruleRoll = (s: Life, tag: string) => yearRoll(s, "rule:" + tag);
// Scenes that turn up on their own stay out of older saves and the shared starter life.
export const uninvited = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const begin = (s: Life): Rule =>
  (s.rule ??= { past: [], tax: 0, reforms: [], sold: [], deeds: [] });
export const canRule = (s: Life) =>
  s.age >= 18 &&
  s.age < s.end &&
  !away(s) &&
  !current(s) &&
  ((s.politics?.role ?? 0) > 0 || !!s.rule?.past.length || !!s.rule?.on);
export const governing = (s: Life) => primeMinister(s) && !!s.rule?.on;

export function skill(s: Life, id: PersonId, post: Post) {
  const r = roll(s.seed, `rule:skill:${id}:${post}`);
  return r < 0.3 ? 1 : r < 0.72 ? 2 : 3;
}
export const skillWord = ["", "out of their depth", "sound", "brilliant"];
export const ambitionWord = [
  "",
  "wants to be home by six",
  "wants a bigger job",
  "wants your job",
];
export const loyaltyWord = (n: number) =>
  n >= 70
    ? "would take a bullet, or at least a phone call"
    : n >= 45
      ? "is loyal enough"
      : n >= 28
        ? "has gone quiet"
        : "is counting votes";
const starting = (s: Life, id: PersonId) =>
  40 +
  Math.floor(roll(s.seed, "rule:loyal:" + id) * 32) -
  (people[id][2] - 1) * 5;
// Three people who could do a job. None of them has one already.
export function candidates(s: Life, post: Post) {
  const on = s.rule!.on!;
  const busy = postIds.map((p) => on.cabinet[p]?.id);
  return personIds
    .filter((id) => !busy.includes(id) && !on.sacked.includes(id))
    .sort(
      (a, b) =>
        roll(s.seed, `rule:${on.from}:${post}:${a}`) -
        roll(s.seed, `rule:${on.from}:${post}:${b}`),
    )
    .slice(0, 3);
}
export const hire = (s: Life, id: PersonId): Minister => ({
  id,
  loyalty: starting(s, id),
});
export const members = (on: Term) =>
  postIds.map((post) => ({ post, ...on.cabinet[post] }));
export function lean(on: Term, by: number, post?: Post) {
  for (const p of post ? [post] : postIds)
    on.cabinet[p].loyalty = clamp(Math.round(on.cabinet[p].loyalty + by));
}
export const loyalty = (on: Term) =>
  Math.round(members(on).reduce((n, m) => n + m.loyalty, 0) / postIds.length);
// Whoever is likeliest to come for you.
export function plotter(on: Term) {
  return members(on)
    .filter((m) => people[m.id][2] >= 2)
    .sort((a, b) => a.loyalty - b.loyalty)[0];
}

// The first time you run the country, and every time after that.
export function take(s: Life) {
  const r = begin(s);
  if (r.on || !primeMinister(s)) return r.on;
  const p = s.politics!;
  delete r.plot;
  delete r.after;
  const on = {
    from: s.age,
    cabinet: {},
    sacked: [],
    mark: p.voice,
    why: [],
    debt: 0,
    iron: [],
    guard: 50,
    loot: 0,
  } as unknown as Term;
  r.on = on;
  for (const post of postIds)
    on.cabinet[post] = hire(s, candidates(s, post)[0]);
  return on;
}
// Moves your approval and remembers what did it.
export function approve(s: Life, by: number, text: string) {
  const on = s.rule?.on;
  const p = s.politics!;
  if (by < 0 && on?.way === "steady") by = Math.round(by * 0.7);
  const before = p.voice;
  shift(p, { voice: by });
  const moved = p.voice - before;
  if (!on || !moved) return;
  const old = on.why.find((w) => w.text === text);
  if (old) old.by += moved;
  else if (on.why.length < 20) on.why.push({ text, by: moved });
}
export const signed = (n: number) => (n > 0 ? "+" + n : "−" + Math.abs(n));
// A short account of the year, biggest thing first.
export function account(s: Life) {
  const on = s.rule!.on!;
  const now = on.why.length ? on.why : on.last?.why;
  if (!now?.length) return "Nothing much has moved it yet.";
  return (
    (on.why.length ? "This year · " : "Last year · ") +
    [...now]
      .sort((a, b) => Math.abs(b.by) - Math.abs(a.by))
      .slice(0, 3)
      .map((w) => `${w.text} ${signed(w.by)}`)
      .join(", ") +
    "."
  );
}

export function close(s: Life, how: How, by?: string) {
  const r = s.rule;
  const on = r?.on;
  if (!r || !on) return;
  r.past.push({
    from: on.from,
    to: s.age,
    how,
    ...(on.way ? { way: on.way } : {}),
    iron: on.iron.length,
    loot: on.loot,
    ...(on.throne !== undefined ? { throne: true } : {}),
    voice: s.politics!.voice,
    ...(by ? { by } : {}),
  });
  delete r.on;
  if (on.heir && ["died", "handed", "went"].includes(how)) {
    s.politics!.chief = on.heir;
    note(s, `${on.heir} has your office now. They kept the lamp.`);
  }
}
// Office can end in a dozen places that know nothing about any of this. Work out what happened.
export function sync(s: Life) {
  const r = s.rule;
  const p = s.politics;
  if (!r || !p) return;
  if (!p.role || p.role > 2 || p.party === "own" || p.party === "none")
    delete r.plot;
  if (!r.on) return;
  if (primeMinister(s)) {
    // Giving the powers back in the politics menu gives these back too.
    if (p.grip < 2) {
      delete r.on.throne;
      r.on.iron = r.on.iron.filter((k) => p.grip && k !== "vote");
    }
    return;
  }
  const now = s.log.filter((e) => e.age === s.age).map((e) => e.text);
  const lost = p.results.at(-1);
  close(
    s,
    p.seen.includes("toppled") && s.crime?.case?.kind === "tyranny"
      ? "ousted"
      : away(s)
        ? "jailed"
        : now.some((t) => t.startsWith("They voted you out before"))
          ? "knifed"
          : lost?.age === s.age && p.power !== "lead"
            ? "voted"
            : "quit",
  );
}
export const deed = (s: Life, key: string) =>
  s.rule?.deeds.find((d) => d.key === key);
export const picked = (s: Life, key: string, pick: number) =>
  deed(s, key)?.pick === pick;
export const lastReign = (s: Life) => s.rule?.past.at(-1);
export const reigned = (s: Life) =>
  (s.rule?.past ?? []).reduce((n, x) => n + x.to - x.from, 0);
