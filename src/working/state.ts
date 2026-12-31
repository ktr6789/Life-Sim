import { careers } from "../careers";
import { away } from "../crime/state";
import { atHome } from "../homeLife/state";
import { employers } from "../invest";
import { loseJob } from "../justice";
import type { Life } from "../life";
import { serving as inOffice } from "../politics/state";
import { inlaw } from "../loveLife/state";
import { children } from "../relationships/parenting";
import { clamp } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { isBranch } from "../service/state";
import { roll, yearRoll } from "../storyMix";
import { teams } from "../team";

// Uninvited work stories start here. The first years are for finding the toilets.
export const firstYear = 21;
export const ways = {
  climber: {
    name: "Climb",
    text: "Every room has a more useful person in it. Better promotion odds, fewer friends.",
    edge: 10,
  },
  coaster: {
    name: "Coast",
    text: "Do enough, and find out exactly how much that is. More energy, worse odds, and somebody may look.",
    edge: -12,
  },
  craft: {
    name: "Do it properly",
    text: "Get very good at the thing itself. Skills grow each year. Nobody claps, or promotes you for it.",
    edge: -5,
  },
  saint: {
    name: "Look after people",
    text: "Cover shifts, remember birthdays. People love you and hand you things. Costs energy.",
    edge: -3,
  },
  snake: {
    name: "Play dirty",
    text: "Copy people in. Best promotion odds, and one day somebody compares notes.",
    edge: 13,
  },
  union: {
    name: "Be the union rep",
    text: "Know the rule book better than the people who wrote it. Colleagues trust you. Your boss books rooms without telling you.",
    edge: -6,
  },
  hopper: {
    name: "Keep moving on",
    text: "A new employer every three years, with a small signing bonus and nobody who remembers your birthday.",
    edge: 2,
  },
  workaholic: {
    name: "Live there",
    text: "First in, last out. Good odds and a little extra pay. It costs energy, stress and whoever’s waiting at home.",
    edge: 9,
  },
} as const;
export type Way = keyof typeof ways;
export const aims = [
  "feud",
  "great",
  "corner",
  "mutiny",
  "exit",
  "walkout",
  "nothing",
] as const;
export type Aim = (typeof aims)[number];
export const roles = ["boss", "rival", "mate", "kid"] as const;
export type Role = (typeof roles)[number];
const fates = ["here", "behind", "moved", "sacked", "dead"] as const;
export type Fate = (typeof fates)[number];
export type Colleague = {
  role: Role;
  // What they were to you before they became your boss.
  was?: Role;
  name: string;
  track: string;
  from: number;
  bond: number;
  now: Fate;
};
const exits = ["sacked", "quit", "laidoff", "lost"] as const;
export type Exit = (typeof exits)[number];
export type Deed = { key: string; age: number; name?: string };
export type Working = {
  way?: Way;
  // The age you started working that way.
  since?: number;
  years: Partial<Record<Way, number>>;
  // Years in ordinary jobs, and years looking for one.
  served: number;
  idle: number;
  // The career the current colleagues belong to.
  track: string;
  joined: number;
  // How well work thinks of you, and how much of you still turns up. Both 0 to 100.
  standing: number;
  spark: number;
  people: Colleague[];
  aim?: { kind: Aim; since: number; steps: number; slips: number };
  out?: { since: number; how: Exit };
  // Nobody in the trade will hire you before this age.
  black?: number;
  // The year somebody vouched for you, and the year your next review got easier.
  word?: number;
  nod?: number;
  due: { key: string; age: number }[];
  deeds: Deed[];
  seen: string[];
  last?: number;
};

const whole = (n: unknown, max: number, min = 0): n is number =>
  Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
const record = (o: unknown): o is Record<string, unknown> =>
  !!o && typeof o === "object" && !Array.isArray(o);
const only = (o: unknown, keys: string) =>
  record(o) && Object.keys(o).every((k) => keys.split(" ").includes(k));
const text = (t: unknown, max = 40) =>
  typeof t === "string" && t.length > 0 && t.length <= max;
export function validWorking(s: Life) {
  const w = s.working;
  if (w === undefined) return true;
  const age = (n: unknown) => whole(n, s.age, 18);
  const maybe = (n: unknown, ok: (n: unknown) => boolean) =>
    n === undefined || ok(n);
  const list = (l: unknown, max: number, ok: (x: any) => boolean) =>
    Array.isArray(l) && l.length <= max && l.every(ok);
  const track = (t: unknown) =>
    typeof t === "string" && Object.hasOwn(careers, t) && !isBranch(t);
  return (
    s.age >= 18 &&
    only(
      w,
      "way since years served idle track joined standing spark people aim out black word nod due deeds seen last",
    ) &&
    maybe(w.way, (k) => typeof k === "string" && Object.hasOwn(ways, k)) &&
    (w.way === undefined) === (w.since === undefined) &&
    maybe(w.since, age) &&
    record(w.years) &&
    Object.entries(w.years).every(
      ([k, n]) => Object.hasOwn(ways, k) && whole(n, s.age),
    ) &&
    whole(w.served, s.age) &&
    whole(w.idle, s.age) &&
    // Lives saved after leaving a uniform could keep its name here. They still load.
    typeof w.track === "string" &&
    Object.hasOwn(careers, w.track) &&
    age(w.joined) &&
    whole(w.standing, 100) &&
    whole(w.spark, 100) &&
    list(
      w.people,
      80,
      (p) =>
        only(p, "role was name track from bond now") &&
        roles.includes(p.role) &&
        maybe(p.was, (r) => roles.includes(r as Role)) &&
        text(p.name) &&
        track(p.track) &&
        age(p.from) &&
        whole(p.bond, 100) &&
        fates.includes(p.now),
    ) &&
    // Only one person can hold each part at a time.
    roles.every(
      (r) =>
        w.people.filter((p) => p.role === r && p.now === "here").length <= 1,
    ) &&
    maybe(
      w.aim,
      (a) =>
        only(a, "kind since steps slips") &&
        aims.includes(w.aim!.kind) &&
        age(w.aim!.since) &&
        whole(w.aim!.steps, 10) &&
        whole(w.aim!.slips, 3),
    ) &&
    maybe(
      w.out,
      (o) =>
        only(o, "since how") && age(w.out!.since) && exits.includes(w.out!.how),
    ) &&
    maybe(w.black, (n) => whole(n, s.age + 6, 18)) &&
    [w.word, w.nod, w.last].every((n) => maybe(n, age)) &&
    list(
      w.due,
      30,
      (d) => only(d, "key age") && text(d.key) && whole(d.age, 130, 18),
    ) &&
    list(
      w.deeds,
      200,
      (d) =>
        only(d, "key age name") &&
        text(d.key) &&
        age(d.age) &&
        maybe(d.name, (n) => text(n)),
    ) &&
    list(w.seen, 300, (k) => text(k)) &&
    new Set(w.seen).size === w.seen.length
  );
}

// Holding a seat, keeping house, prison and the road all come with their own stories.
const elsewhere = (s: Life) =>
  inOffice(s) || away(s) || !!s.dropout || atHome(s);
// Whether an ordinary job is paying you, at any age.
export const employed = (s: Life) =>
  s.pay > 0 &&
  !elsewhere(s) &&
  !isBranch(s.track) &&
  careers[s.track]?.[s.rank]?.[0] === s.job;
export const onJob = (s: Life) =>
  employed(s) && s.age >= 18 && s.age < retirementAge && s.age < s.end;
export const idle = (s: Life) =>
  s.job === "Unemployed" &&
  !s.pay &&
  !elsewhere(s) &&
  !isBranch(s.track) &&
  Object.hasOwn(careers, s.track) &&
  s.age < retirementAge &&
  s.age < s.end;
// Saves from before the story mix, and the shared starter life, are left in peace.
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;

export const note = (s: Life, line: string) =>
  s.log.push({ age: s.age, text: line });
export const first = (name: string) => name.split(" ")[0];
export const chance = (s: Life, tag: string) => yearRoll(s, "work:" + tag);
export const wins = (s: Life, tag: string, odds: number) =>
  chance(s, tag) * 100 < odds;
export const percent = (n: number) => Math.round(Math.min(92, Math.max(5, n)));
export function arises(s: Life, key: string, odds: number, yearly: number) {
  return (
    !s.working?.seen.includes(key) &&
    roll(s.seed, "work:" + key) < odds &&
    chance(s, key) < yearly
  );
}

const pools: Record<Role, string[]> = {
  boss: [
    "Gwen Pollard",
    "Dermot Lyle",
    "Sunita Rao",
    "Barry Stoddart",
    "Imelda Cross",
    "Howard Penn",
    "Yusuf Karan",
    "Lorraine Tiller",
    "Magnus Eide",
    "Philippa Dunne",
    "Terrence Obi",
    "Judith Marlowe",
  ],
  rival: [
    "Fergus Vane",
    "Portia Lang",
    "Damien Kroll",
    "Saskia Thorne",
    "Julian Peake",
    "Bronwyn Slate",
    "Anders Holm",
    "Celeste Marr",
    "Rupert Ainge",
    "Delphine Cobb",
  ],
  mate: [
    "Olly Trent",
    "Farida Haddad",
    "Dougal Reid",
    "Shona Blythe",
    "Marek Novak",
    "Tansy Wills",
    "Benji Okoro",
    "Rhona Pike",
    "Cyrus Bell",
    "Lupe Santos",
  ],
  kid: [
    "Toby Marsh",
    "Anouk Perrin",
    "Zeke Lowry",
    "Hattie Grove",
    "Idris Vaughan",
    "Poppy Lund",
    "Kieran Fogg",
    "Suki Tanaka",
    "Wilf Ames",
    "Dani Croft",
  ],
};
const others = [
  "Pell and Daughter",
  "the Harbour Group",
  "Ostler’s",
  "Fennimore and Sons",
  "Bright Lane",
  "the Lowther Trust",
];
// Your first employer is the one everybody knows. After that you’ve moved on.
export function workplace(s: Life) {
  const moves = (s.working?.people ?? []).filter(
    (p) => p.role === "boss" && p.track === s.track && p.now === "behind",
  ).length;
  return moves
    ? others[(s.seed + moves) % others.length]
    : (employers[s.track] ?? "work");
}
// Years worked, unless you’ve changed employer and only spent the last of them here.
export const given = (s: Life, firm: string) =>
  mixed(s) && others.includes(firm)
    ? "the last of your working years"
    : `${s.working!.served} years`;
export const who = (s: Life, role: Role) =>
  s.working?.people.find((p) => p.role === role && p.now === "here");
export function hire(s: Life, role: Role): Colleague {
  const w = s.working!;
  const before = who(s, role);
  if (before) before.now = "moved";
  const taken = new Set(
    [
      s.name,
      s.sibling?.name ?? "",
      ...Object.values(s.people).map((p) => p.name),
      ...children(s).map((c) => c.name),
      ...w.people.map((p) => p.name),
    ].map(first),
  );
  // Work doesn’t borrow a name from your in-laws, your friends or the couple you have dinner with.
  const met = new Set(taken);
  if (mixed(s))
    for (const n of [
      ...(s.dating ? [inlaw(s)] : []),
      ...(s.friends?.mates ?? []).map((m) => m.name),
      "Philippa",
    ])
      met.add(first(n));
  // The boss in Workplace team is the first one you meet.
  const opening = teams[s.track]?.[1];
  const known =
    role === "boss" && !w.people.some((p) => p.track === s.track)
      ? opening
      : undefined;
  const all = pools[role];
  const from = Math.floor(
    roll(s.seed, "work:" + role + w.people.length) * all.length,
  );
  const order = [...all.slice(from), ...all.slice(0, from)];
  const person: Colleague = {
    role,
    name:
      known && !taken.has(known)
        ? known
        : (order.find((n) => !met.has(first(n))) ??
          order.find((n) => !taken.has(first(n))) ??
          order[0]),
    track: s.track,
    from: s.age,
    bond: { boss: 45, rival: 25, mate: 60, kid: 50 }[role],
    now: "here",
  };
  w.people.push(person);
  // Forget the people you barely knew before the ones you might meet again.
  if (w.people.length > 60)
    w.people.splice(
      w.people.findIndex((p) => p.now !== "here"),
      1,
    );
  return person;
}
export function part(s: Life, role: Role, now: Fate) {
  const p = who(s, role);
  if (p) p.now = now;
  if (role !== "kid" && onJob(s)) hire(s, role);
}
// Someone you knew in another part is now in charge of you.
export function promoteOver(s: Life, role: Role) {
  const p = who(s, role);
  if (!p) return;
  const old = who(s, "boss");
  if (old) old.now = "moved";
  p.was = p.role;
  p.role = "boss";
  if (role !== "kid") hire(s, role);
}
const ordinary = (track: string) =>
  Object.hasOwn(careers, track) && !isBranch(track);
export function begin(s: Life): Working {
  if (!s.working)
    s.working = {
      years: {},
      served: 0,
      idle: 0,
      // A uniform is a life of its own, not an ordinary trade.
      track: ordinary(s.track) ? s.track : "food",
      joined: s.age,
      standing: 50,
      spark: 70,
      people: [],
      due: [],
      deeds: [],
      seen: [],
    };
  sync(s);
  return s.working;
}
// Jobs are won and lost in many parts of the game. This catches up with whatever happened.
export function sync(s: Life) {
  const w = s.working;
  if (!w) return;
  if (idle(s)) {
    w.out ??= { since: s.age, how: "lost" };
    delete w.aim;
    return;
  }
  if (!onJob(s)) return;
  if (w.out || w.track !== s.track) {
    startAfresh(s);
    delete w.out;
    delete w.black;
  }
  for (const role of ["boss", "rival", "mate"] as const)
    if (!who(s, role)) hire(s, role);
}
export function startAfresh(s: Life) {
  const w = s.working!;
  for (const p of w.people) if (p.now === "here") p.now = "behind";
  if (w.track !== s.track) w.spark = Math.max(w.spark, 60);
  // A uniform is a life of its own, so the last ordinary trade stays.
  if (ordinary(s.track)) w.track = s.track;
  w.joined = s.age;
  w.standing = Math.round((w.standing + 50) / 2);
  delete w.aim;
  w.due = w.due.filter((d) => !d.key.startsWith("aim-"));
}
export function bond(s: Life, role: Role, by: number) {
  const p = who(s, role);
  if (p) p.bond = clamp(Math.round(p.bond + by));
}
export function move(s: Life, standing: number, spark = 0) {
  const w = s.working!;
  w.standing = clamp(Math.round(w.standing + standing));
  w.spark = clamp(Math.round(w.spark + spark));
}
export function deed(s: Life, key: string, name?: string) {
  const { deeds } = s.working!;
  if (deeds.length < 200)
    deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const did = (s: Life, key: string) =>
  s.working?.deeds.find((d) => d.key === key);
export function later(s: Life, key: string, years: number) {
  const { due } = s.working!;
  if (due.length < 30) due.push({ key, age: s.age + years });
}
export function strain(s: Life, by: number) {
  const m = (s.mind ??= {
    stress: 0,
    struggling: false,
    waiting: false,
    reason: "hours",
  });
  m.stress = Math.min(10, Math.max(0, m.stress + by));
}
export function goOut(s: Life, how: Exit) {
  if (!onJob(s)) return;
  const w = s.working!;
  loseJob(s);
  w.out = { since: s.age, how };
  delete w.aim;
}

// What the rest of the game asks about.
export const shunned = (s: Life) =>
  s.working?.black !== undefined && s.age < s.working.black;
// Somebody’s good word lasts into the next year.
export const vouched = (s: Life) =>
  s.working?.word !== undefined && s.age - s.working.word <= 1;
export const nodYears = 2;
// How the way you work moves the odds of a promotion.
export function edge(s: Life) {
  const w = s.working;
  if (!w || !onJob(s)) return 0;
  return Math.round(
    (w.way ? ways[w.way].edge : 0) +
      (w.standing - 50) / 8 +
      (w.nod !== undefined && s.age - w.nod < nodYears ? 12 : 0),
  );
}
export const mainWay = (s: Life) => {
  const [best] = Object.entries(s.working?.years ?? {}).sort(
    (a, b) => b[1] - a[1],
  ) as [Way, number][];
  return best && best[1] >= 5 ? best : undefined;
};
