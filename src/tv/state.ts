import type { Life } from "../life";
import { away } from "../crime/state";
import { elsewhere } from "../land/state";
import { current } from "../abroad/state";
import { atSea } from "../sea/state";
import { offWorld } from "../orbit/state";
import { giveUpWork } from "../orbit/effects";
import { serving } from "../politics/state";
import { loseJob } from "../justice";
import { brood, minor, shift } from "../raising/state";
import { localPay } from "../relocation";
import { retirementAge } from "../retirementWork";
import { clamp } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";

// Name, monthly pay, and the craft, trust and fame each job asks for.
export const posts = {
  runner: ["Television runner", 1900, 0, 0, 0],
  weather: ["Weather presenter", 2900, 5, 0, 0],
  reporter: ["Television reporter", 3400, 15, 0, 0],
  foreign: ["Foreign correspondent", 4700, 30, 20, 0],
  sofa: ["Breakfast presenter", 6200, 25, 0, 22],
  quiz: ["Game show host", 8200, 20, 0, 40],
  anchor: ["News anchor", 9000, 45, 45, 30],
  chat: ["Chat show host", 10400, 40, 25, 50],
  maker: ["Television producer", 3800, 35, 0, 0],
} as const;
export type Post = keyof typeof posts;
// Jobs with a programme to lose. The ratings matter in these.
export const shows: Post[] = ["sofa", "quiz", "anchor", "chat"];
export const routes = {
  runner: "fetching the coffee",
  course: "a six-week course",
  weather: "pointing at the weather",
  paper: "a newspaper",
  army: "the army",
  office: "politics",
  known: "being famous already",
};
export type Route = keyof typeof routes;
export const stations = {
  twelve: ["Channel Twelve", "Roz Tilbury"],
  coast: ["Coastline Television", "Bevan Tidy"],
  public: ["the National Service", "Augusta Flint"],
} as const;
// Three sorts of rival. Each life gets one, and each wants something different.
export const rivals = {
  charmer: "Tarquin Sholto",
  grafter: "Delia Onslow",
  snake: "Stellan Rook",
} as const;
export type Rival = keyof typeof rivals;
export const juniors = ["Emre Caddick", "Calla Amberley"] as const;
export const camera = "Halina Brodzki";
// A place, what sort of war it is, and who gets you through it.
export const wars = {
  osk: ["Osk", "a city under siege", "Ilyan Dresk"],
  tavar: ["the Tavar coast", "militias who sell hostages", "Nour Sabeth"],
  velland: ["Velland", "a war the government calls roadworks", "Petrik Osho"],
} as const;
export type War = keyof typeof wars;
export const dirts = {
  faked: "a scene you staged",
  leak: "what you told the papers about a colleague",
  freebie: "the kitchen you were given",
  cruel: "what you did to a guest",
  fixer: "the name you gave up in captivity",
} as const;
export type Dirt = keyof typeof dirts;
export const hows = {
  left: "walked out of the building with a pot plant",
  swept: "left television for another life",
  dropped: "were dropped when the ratings went",
  sacked: "were sacked over a scandal",
  replaced: "were replaced by somebody younger",
  sold: "sold your production company",
  bust: "lost your production company",
  retired: "said goodnight for the last time",
  home: "came home from the wars for good",
  lost: "were killed while reporting from a war",
} as const;
export type How = keyof typeof hows;
export const steps = ["sight", "hurt", "cell", "file"] as const;
export type Trip = {
  age: number;
  war: War;
  way: "embed" | "fixer" | "roof";
  step: (typeof steps)[number];
  sight: string;
  // Questions answered in captivity so far.
  cell: number;
};
export type Tv = {
  from: number;
  route: Route;
  post?: Post;
  moved: number;
  // Full years in this job, and in television altogether.
  years: number;
  total: number;
  jobs: Post[];
  craft: number;
  trust: number;
  name: number;
  ratings: number;
  strain: number;
  rival: number;
  junior: number;
  crew: number;
  // Jobs you beat your rival to, and jobs they beat you to.
  score: [number, number];
  until?: number;
  worked?: number;
  tripped?: number;
  // Nobody will give you a big job until this age.
  cold?: number;
  trained: boolean;
  trips: number;
  held: number;
  hurt: number;
  fixers: Partial<Record<War, { bond: number; fate?: "lost" | "here" }>>;
  // The picture people remember you for, and whether you showed it.
  shot?: { war: War; age: number; shown: boolean };
  dirt: Dirt[];
  done: string[];
  seen: { key: string; age: number; answer: number }[];
  exits: { age: number; post: Post; how: How }[];
  firm?: { till: number; hits: number };
  trip?: Trip;
};
export const dials = [
  "craft",
  "trust",
  "name",
  "ratings",
  "strain",
  "rival",
  "junior",
  "crew",
] as const;

export const here = (s: Life) =>
  s.age >= 18 &&
  s.age < s.end &&
  !away(s) &&
  !elsewhere(s) &&
  !current(s) &&
  !atSea(s) &&
  !offWorld(s) &&
  !serving(s);
export const canTv = (s: Life) =>
  here(s) && !!s.track && (!!s.tv || s.age <= 60);
export const onTv = (s: Life) =>
  !!s.tv?.post && s.job === posts[s.tv.post][0] && s.age < retirementAge;
export const chance = (s: Life, key: string) => 100 * yearRoll(s, "tv:" + key);
const pick = <T>(s: Life, key: string, list: readonly T[]) =>
  list[Math.floor(roll(s.seed, "tv:" + key) * list.length)];
export const station = (s: Life) =>
  stations[pick(s, "station", ["twelve", "coast", "public"] as const)];
export const rivalKind = (s: Life) =>
  pick(s, "rival", ["charmer", "grafter", "snake"] as const);
export const rivalName = (s: Life) => rivals[rivalKind(s)];
export const juniorName = (s: Life) => pick(s, "junior", juniors);
// Two of the three wars happen in any one life.
export function warsOf(s: Life): War[] {
  const quiet = pick(s, "peace", ["osk", "tavar", "velland"] as const);
  return (Object.keys(wars) as War[]).filter((w) => w !== quiet);
}
export const first = (name: string) => name.split(" ")[0];
export const signed = (n: number) => (n > 0 ? "+" + n : "−" + -n);

export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function atHome(s: Life, by: number) {
  if (!s.dating) return;
  const p = s.people.peer;
  p.trust = clamp(p.trust + by);
  p.closeness = clamp(p.closeness + Math.round(by / 2));
}
export function withKids(s: Life, by: number) {
  for (const c of brood(s).filter(minor))
    shift(s, c, { warm: by, trust: Math.round(by / 2) });
}
export function move(
  m: Tv,
  by: Partial<Record<(typeof dials)[number], number>>,
) {
  for (const k of dials) if (by[k]) m[k] = clamp(m[k] + by[k]!);
}
export function soil(m: Tv, kind: Dirt) {
  if (!m.dirt.includes(kind)) m.dirt.push(kind);
}
export function begin(s: Life, route: Route): Tv {
  return (s.tv ??= {
    from: s.age,
    route,
    moved: s.age,
    years: 0,
    total: 0,
    jobs: [],
    craft: 5,
    trust: 40,
    name: 0,
    ratings: 50,
    strain: 0,
    rival: 45,
    junior: 50,
    crew: 50,
    score: [0, 0],
    trained: false,
    trips: 0,
    held: 0,
    hurt: 0,
    fixers: {},
    dirt: [],
    done: [],
    seen: [],
    exits: [],
  });
}
export function take(s: Life, post: Post, share = 1, term = 3) {
  const m = s.tv!;
  if (!onTv(s)) giveUpWork(s);
  m.post = post;
  m.moved = s.age;
  m.years = 0;
  m.ratings = 50;
  if (!m.jobs.includes(post)) m.jobs.push(post);
  if (post === "runner" || post === "maker") delete m.until;
  else m.until = s.age + term;
  if (post !== "maker") delete m.firm;
  s.job = posts[post][0];
  s.pay = localPay(s, Math.round((posts[post][1] * share) / 50) * 50);
}
export function leave(s: Life, how: How, line: string, mood = 0) {
  const m = s.tv!;
  if (onTv(s)) loseJob(s);
  m.exits.push({ age: s.age, post: m.post!, how });
  delete m.post;
  delete m.until;
  delete m.firm;
  m.years = 0;
  note(s, line, mood);
}
// Another path hired you, or took you somewhere without a studio.
export function reconcileTv(s: Life) {
  const m = s.tv!;
  if (s.age >= s.end) return;
  if (m.trip && !here(s)) delete m.trip;
  if (m.post && (!onTv(s) || !here(s))) {
    if (m.firm) s.cash += worth(m);
    leave(
      s,
      "swept",
      `You left ${station(s)[0]}. Your mug stayed on the shelf in the newsroom for years.`,
    );
  }
}
export function tvYear(s: Life) {
  const m = s.tv;
  if (!m || s.age >= s.end) return;
  delete m.trip;
  const idle = (m.worked ?? 0) < s.age - 1 && (m.tripped ?? 0) < s.age - 1;
  if (m.tripped !== s.age - 1) m.strain = clamp(m.strain - 4);
  if (m.strain >= 50) {
    s.mood = clamp(s.mood - 4);
    atHome(s, -4);
    withKids(s, -2);
  }
  if (!m.post) {
    m.name = clamp(m.name - 2);
    return;
  }
  if (!onTv(s) && s.age < retirementAge) return reconcileTv(s);
  if (!here(s)) return reconcileTv(s);
  if (s.age >= retirementAge) {
    m.post === "maker" ? sell(s) : leave(s, "retired", farewell(s), 3);
    return;
  }
  m.years++;
  m.total++;
  if (m.firm) {
    m.firm.till -= 15;
    if (m.firm.till < 0)
      leave(
        s,
        "bust",
        "The production company ran out of money. The bailiffs took the edit suite and, for reasons of their own, the biscuits.",
        -10,
      );
    return;
  }
  if (idle) m.name = clamp(m.name - 1);
  if (!shows.includes(m.post)) return;
  m.ratings = clamp(m.ratings - (idle ? 9 : 3));
  const junior = juniorName(s);
  if (m.ratings < 25 && chance(s, "axe") < 55)
    leave(
      s,
      "dropped",
      `${station(s)[1]} took you to lunch at a place with tablecloths. You were dropped before the soup.`,
      -10,
    );
  else if (
    s.age >= 46 &&
    m.years >= 3 &&
    m.ratings < 50 &&
    chance(s, "young") < 16
  )
    leave(
      s,
      "replaced",
      m.junior >= 65
        ? `The station gave your chair to ${junior}. They rang you before it was announced, and cried more than you did.`
        : `The station gave your chair to ${junior}. You found out from a bus. The advertisement was eleven metres long.`,
      -10,
    );
  else if (m.until === s.age - 1)
    note(
      s,
      "Your contract ran out. Nobody mentioned it, so you kept turning up and they kept paying you.",
    );
}
export function worth(m: Tv) {
  return Math.max(0, m.firm!.till) * 1000 + m.firm!.hits * 18000;
}
export function sell(s: Life) {
  const sum = worth(s.tv!);
  s.cash += sum;
  leave(
    s,
    "sold",
    `You sold the production company for $${sum.toLocaleString("en-AU")}. The new owners renamed it after a fruit.`,
    5,
  );
}
function farewell(s: Life) {
  const m = s.tv!;
  if (!shows.includes(m.post!))
    return `You retired from ${station(s)[0]}. There was a cake in the shape of a television. Nobody under thirty knew what it was.`;
  return m.trust >= 65
    ? "You said goodnight for the last time. People stood up in their own living rooms. Several wrote to tell you so."
    : m.trust < 35
      ? "You said goodnight for the last time. The switchboard took nine calls. Seven were about the football."
      : "You said goodnight for the last time, and meant it. Then you had to sit very still until the light went off.";
}

export function tvNote(s: Life) {
  const m = s.tv;
  if (!m) return null;
  return m.post
    ? posts[m.post][0] + " at " + (m.firm ? "your own company" : station(s)[0])
    : s.age >= retirementAge
      ? "Retired from television"
      : "Off air";
}
export function tvStories(s: Life) {
  const m = s.tv;
  if (!m) return [];
  const out = [
    `You got into television at ${m.from} through ${routes[m.route]}.`,
  ];
  const jobs = m.jobs.map((p) => {
    const name = posts[p][0].toLowerCase();
    return (/^[aeiou]/.test(name) ? "an " : "a ") + name;
  });
  if (jobs.length > 1)
    out.push(`You were ${jobs.slice(0, -1).join(", ")} and ${jobs.at(-1)}.`);
  if (m.trips)
    out.push(
      `You went to war ${m.trips === 1 ? "once" : m.trips + " times"} with a camera.` +
        (m.held ? " You were held captive, and came home." : ""),
    );
  for (const w of Object.keys(m.fixers) as War[]) {
    const fate = m.fixers[w]!.fate;
    if (fate === "lost")
      out.push(
        `${wars[w][2]} worked for you in ${wars[w][0]}, and never came back.`,
      );
    if (fate === "here") out.push(`You got ${wars[w][2]} out of a war.`);
  }
  if (m.shot)
    out.push(
      m.shot.shown
        ? `You showed the picture from ${wars[m.shot.war][0]}.`
        : `You had the picture from ${wars[m.shot.war][0]}, and didn’t show it.`,
    );
  for (const e of m.exits)
    if (e.how !== "left" && e.how !== "swept")
      out.push(`At ${e.age} you ${hows[e.how]}.`);
  const [you, them] = m.score;
  if (you + them > 2)
    out.push(
      `You and ${rivalName(s)} went for the same jobs ${you + them} times. You got ${you}.`,
    );
  return out;
}
export const tvTrade = (s: Life) =>
  s.tv && s.tv.total >= 8
    ? `worked in television for ${s.tv.total} years`
    : null;
export function tvNotice(s: Life) {
  const m = s.tv;
  if (!m?.jobs.length) return null;
  const last = m.exits.at(-1);
  const top = [...m.jobs].sort((a, b) => posts[b][1] - posts[a][1])[0];
  return [
    posts[top][0] + ".",
    m.trips >= 3
      ? `Reported from ${m.trips} tours of other people’s wars.`
      : "",
    m.trust >= 70 && m.name >= 40
      ? "People believed what you told them."
      : m.trust < 25
        ? "People watched, and checked elsewhere."
        : "",
    last && !["left", "swept"].includes(last.how)
      ? "You " + hows[last.how] + "."
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}
