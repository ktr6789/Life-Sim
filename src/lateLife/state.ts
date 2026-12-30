import type { Life } from "../life";
import { away, cast as crimeCast } from "../crime/state";
import { atHome, leaveHome, rival } from "../homeLife/state";
import { loseJob } from "../justice";
import { changeHome } from "../neighbours";
import { serving } from "../politics/state";
import { children, type ChildId } from "../relationships/parenting";
import { clamp } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { cast as serviceCast } from "../service/state";
import { roll, yearRoll } from "../storyMix";

export const lateAge = 60;
export const careAge = 68;
// What sort of old person you’ve decided to be.
export const ways = {
  menace: "Be a menace",
  romantic: "Be a romantic",
  miser: "Hold on to every cent",
  rebel: "Make trouble for the people in charge",
  recluse: "See nobody",
  head: "Run the family",
  rover: "Keep moving",
};
export type Way = keyof typeof ways;
export const places = ["child", "council", "private", "bolt"] as const;
export type Place = {
  kind: (typeof places)[number];
  since: number;
  // The child you live with.
  id?: ChildId;
  // You still own the flat.
  flat?: boolean;
  // How the other people there see you, 0 to 100.
  standing: number;
  // 0 a resident, 1 on the committee, 2 in the chair.
  post: number;
  racket?: boolean;
};
export type Carer = {
  name: string;
  since: number;
  // Decided when they start. You only find out by looking.
  bent: boolean;
  taken: number;
};
export const jobs = ["turn", "fake", "vault"] as const;
export type Job = { kind: (typeof jobs)[number]; since: number; ready: number };
export const sends = ["plain", "party", "grand", "sea", "secret"] as const;
export const wheres = ["home", "sea", "ward", "crowd"] as const;
export const lastWords = [
  "love",
  "joke",
  "past",
  "money",
  "sorry",
  "none",
] as const;
export const notices = ["true", "lies", "short"] as const;
export type Wishes = {
  send?: (typeof sends)[number];
  where?: (typeof wheres)[number];
  words?: (typeof lastWords)[number];
  notice?: (typeof notices)[number];
};
export type Deed = { key: string; age: number; name?: string };
export type Late = {
  since: number;
  way?: Way;
  // Full years spent each way.
  ways: Partial<Record<Way, number>>;
  // Strength, forgetting, and how far other people leave you in charge. 0 to 100.
  body: number;
  fog: number;
  say: number;
  // How each child feels about you, once they’re grown.
  warm: Partial<Record<ChildId, number>>;
  place?: Place;
  carer?: Carer;
  job?: Job;
  // Whoever a tribunal put in charge of your money.
  guard?: { name: string; id?: ChildId; since: number };
  wishes: Wishes;
  // Sealed until the funeral.
  letters: Deed[];
  deeds: Deed[];
  seen: string[];
  // Scenes that must come next.
  due: string[];
  last?: number;
};

const whole = (n: unknown, max = 100) =>
  Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max;
const only = (o: object, keys: string) =>
  !Array.isArray(o) && Object.keys(o).every((k) => keys.split(" ").includes(k));
const within = (list: readonly string[], x: unknown) =>
  x === undefined || (typeof x === "string" && list.includes(x));
const kid = (x: unknown) => x === undefined || x === "child" || x === "second";
export function validLate(s: Life) {
  const l = s.late;
  if (l === undefined) return true;
  if (!l || typeof l !== "object" || s.age < lateAge) return false;
  const age = (n: unknown) => whole(n, s.age) && (n as number) >= lateAge;
  const flag = (b: unknown) => b === undefined || b === true;
  const name = (n: unknown) =>
    typeof n === "string" && n.length > 0 && n.length <= 80;
  const list = (x: unknown, max: number) =>
    Array.isArray(x) &&
    x.length <= max &&
    x.every((k) => typeof k === "string" && k.length <= 60);
  const deeds = (x: unknown, max: number) =>
    Array.isArray(x) &&
    x.length <= max &&
    x.every(
      (d: Deed) =>
        !!d &&
        only(d, "key age name") &&
        name(d.key) &&
        age(d.age) &&
        (d.name === undefined || name(d.name)),
    );
  const p = l.place;
  return (
    only(
      l,
      "since way ways body fog say warm place carer job guard wishes letters deeds seen due last",
    ) &&
    age(l.since) &&
    within(Object.keys(ways), l.way) &&
    !!l.ways &&
    only(l.ways, Object.keys(ways).join(" ")) &&
    Object.values(l.ways).every((n) => whole(n, s.age - lateAge)) &&
    [l.body, l.fog, l.say].every((n) => whole(n)) &&
    !!l.warm &&
    only(l.warm, "child second") &&
    Object.values(l.warm).every((n) => whole(n)) &&
    (p === undefined ||
      (!!p &&
        only(p, "kind since id flat standing post racket") &&
        places.includes(p.kind) &&
        age(p.since) &&
        (p.kind === "child"
          ? p.id !== undefined &&
            kid(p.id) &&
            Array.isArray(s.memories) &&
            children(s).some((c) => c.id === p.id && c.age >= 18)
          : p.id === undefined) &&
        flag(p.flat) &&
        flag(p.racket) &&
        whole(p.standing) &&
        whole(p.post, 2) &&
        !s.dropout &&
        !away(s) &&
        (p.flat
          ? s.mortgage !== undefined
          : s.mortgage === undefined && s.home === "Temporary room"))) &&
    (l.carer === undefined ||
      (!!l.carer &&
        only(l.carer, "name since bent taken") &&
        name(l.carer.name) &&
        age(l.carer.since) &&
        typeof l.carer.bent === "boolean" &&
        whole(l.carer.taken, Number.MAX_SAFE_INTEGER))) &&
    (l.job === undefined ||
      (!!l.job &&
        only(l.job, "kind since ready") &&
        jobs.includes(l.job.kind) &&
        age(l.job.since) &&
        whole(l.job.ready, 3))) &&
    (l.guard === undefined ||
      (!!l.guard &&
        only(l.guard, "name id since") &&
        name(l.guard.name) &&
        kid(l.guard.id) &&
        age(l.guard.since))) &&
    !!l.wishes &&
    only(l.wishes, "send where words notice") &&
    within(sends, l.wishes.send) &&
    within(wheres, l.wishes.where) &&
    within(lastWords, l.wishes.words) &&
    within(notices, l.wishes.notice) &&
    deeds(l.letters, 10) &&
    deeds(l.deeds, 200) &&
    list(l.seen, 200) &&
    list(l.due, 20) &&
    (l.last === undefined || age(l.last))
  );
}

export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export const cheer = (s: Life, by: number) => {
  s.mood = clamp(s.mood + by);
};
export const tire = (s: Life, by: number) => {
  s.energy = Math.max(0, s.energy - by);
};
export const grown = (s: Life) => children(s).filter((c) => c.age >= 18);

// What a grown child thinks of you begins with the childhood they had.
function upbringing(s: Life, id: ChildId) {
  const c = children(s).find((x) => x.id === id)!;
  const home = (age: number) => age >= c.born && age < c.born + 18;
  const jail = (s.crime?.record ?? []).filter(
    (r) => r.years && home(r.age),
  ).length;
  return clamp(
    48 +
      5 * Math.min(6, c.stories + c.projects) -
      (s.memories.includes(id + ":missed") ? 18 : 0) -
      (c.maintenance || s.memories.includes(id + ":maintenance") ? 8 : 0) -
      12 * jail -
      (s.dropout ? 8 : 0) +
      (s.memories.includes("grand:" + id + ":fridays") ? 12 : 0) +
      (s.memories.includes("grand:" + id + ":tin") ? 4 : 0),
  );
}
export const warmth = (s: Life, id: ChildId) =>
  s.late?.warm[id] ?? upbringing(s, id);
export function warm(s: Life, by: number, id?: ChildId) {
  for (const c of grown(s))
    if (!id || c.id === id)
      begin(s).warm[c.id] = clamp(Math.round(warmth(s, c.id) + by));
}
export function begin(s: Life): Late {
  return (s.late ??= {
    since: s.age,
    ways: {},
    body: clamp(Math.round(45 + s.fitness / 2)),
    fog: 0,
    say: 90,
    warm: {},
    wishes: {},
    letters: [],
    deeds: [],
    seen: [],
    due: [],
  });
}
export function shift(
  s: Life,
  changes: Partial<Record<"body" | "fog" | "say", number>>,
) {
  const l = begin(s);
  for (const [key, by] of Object.entries(changes)) {
    const k = key as keyof typeof changes;
    l[k] = clamp(Math.round(l[k] + by));
  }
}
export function deed(s: Life, key: string, name?: string) {
  const l = begin(s);
  if (l.deeds.length < 200)
    l.deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const did = (s: Life, key: string) =>
  s.late?.deeds.find((d) => d.key === key);
export function due(s: Life, key: string) {
  const l = begin(s);
  if (!l.due.includes(key) && l.due.length < 20) l.due.push(key);
}
export const chance = (s: Life, tag: string) => yearRoll(s, "late:" + tag);
export const wins = (s: Life, tag: string, odds: number) =>
  chance(s, tag) * 100 < odds;
export const percent = (n: number) => Math.round(Math.min(90, Math.max(5, n)));
export function arises(s: Life, key: string, odds: number, yearly: number) {
  return (
    !s.late?.seen.includes(key) &&
    roll(s.seed, "late:" + key) < odds &&
    chance(s, key) < yearly
  );
}
// Saves from before the story mix, and the shared starter life, keep the old age they were promised.
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const forgetful = (s: Life) =>
  mixed(s) && roll(s.seed, "late:fog") < 0.42;

const pick = <T>(list: T[], seed: number, step: number) =>
  list[Math.floor(seed / step) % list.length];
export const cast = (s: Life) => ({
  driver: pick(["Walter Pym", "Nev Papas", "Stan Lomax"], s.seed, 1),
  hands: pick(["Dot Harrigan", "Ines Caldeira", "Peg Roper"], s.seed, 2),
  talker: pick(["Bernard Quill", "Cress Holt", "Lionel Abara"], s.seed, 5),
  carer: pick(["Marisol", "Tadeusz", "Bonnie", "Kelvin"], s.seed, 3),
  manager: pick(["Ms Thrupp", "Mr Lovelace", "Ms Dainty"], s.seed, 7),
  resident: pick(["Alma Voss", "Hector Bray", "Winnie Sato"], s.seed, 11),
  home: pick(["Larkfield", "The Willows", "Seaview"], s.seed, 13),
  town: pick(["Port Callow", "Mercy Bay", "Dunmarra"], s.seed, 17),
});

// The person who most wants to discuss your future.
export function kin(s: Life) {
  const [c] = grown(s).sort((a, b) => warmth(s, a.id) - warmth(s, b.id));
  return c
    ? { id: c.id as ChildId | undefined, name: c.name, who: c.name }
    : {
        id: undefined,
        name: "Desmond",
        who: s.sibling ? "Your nephew Desmond" : "Desmond, a sort of cousin,",
      };
}
export const favourite = (s: Life) =>
  grown(s).sort((a, b) => warmth(s, b.id) - warmth(s, a.id))[0];

// The oldest grudge this life can offer.
export function nemesis(s: Life): { name: string; why: string; ex?: boolean } {
  const bitter = s.exes?.find((e) => e.temper === "bitter");
  const ex =
    bitter &&
    (bitter.id === (s.connections?.active ?? "original")
      ? s.people.peer.name
      : s.connections?.others.find((o) => o.id === bitter.id)?.person.name);
  if (s.crime?.rank && !s.crime.seen.includes("killing"))
    return {
      name: crimeCast(s).rival,
      why: "tried to take everything you’d built",
    };
  if (s.homeLife?.seen.includes("rival"))
    return { name: rival(s), why: "ran the street against you for years" };
  if (s.service?.deeds.some((d) => d.key === "took" || d.key === "reported"))
    return {
      name: serviceCast(s).crook,
      why: "taught you what an envelope was",
    };
  if (ex && !s.dating)
    return { name: ex, why: "told the whole court", ex: true };
  return {
    name: pick(["Gordon Tibbs", "Maureen Fitch", "Roland Skey"], s.seed, 19),
    why: s.memories.includes("fairGame")
      ? "told everyone at the school fair that your game was theirs"
      : "sat behind you at school and never let you forget it",
  };
}
// A baby you placed with another family stays in the journal, so the reunion can be real.
export const placed = (s: Life) =>
  s.log.find((e) => e.text.startsWith("You chose a family for the baby."));
export const placedName = (s: Life) =>
  pick(["Ellery", "Frankie", "Morgan"], s.seed, 23);

// Things you’ve never told the people they’d matter to.
export function secrets(s: Life) {
  const list: { key: string; what: string }[] = [];
  const told = (key: string) =>
    !!did(s, "told:" + key) || !!s.late?.letters.some((d) => d.key === key);
  const add = (key: string, what: string) => {
    if (!told(key)) list.push({ key, what });
  };
  if (s.lovers?.affair || s.lovers?.flings) add("affair", "the affair");
  if (s.crime?.open.length) add("crime", "the crimes nobody solved");
  if (
    s.service?.deeds.some((d) =>
      ["quiet", "took", "recanted", "inquiry:story", "inquiry:blame"].includes(
        d.key,
      ),
    )
  )
    add("service", "what you signed in uniform");
  if (s.politics?.dirt.length) add("politics", "how you really won");
  if (placed(s) && !did(s, "found")) add("baby", "the baby you gave up");
  if (did(s, "job:won")) add("job", "where the money came from");
  return list;
}

// Homes that aren’t a lease. The saved home stays “Temporary room” unless you kept the flat.
export function placeName(s: Life) {
  const p = s.late?.place;
  if (!p) return null;
  const c = cast(s);
  return {
    child: `${children(s).find((x) => x.id === p.id)?.name}’s back room`,
    council: `${c.home} council home`,
    private: `${c.home} House`,
    bolt: `Room above the bait shop, ${c.town}`,
  }[p.kind];
}
export function placePhrase(s: Life) {
  const p = s.late?.place;
  if (!p) return "";
  if (p.kind === "bolt")
    return `in a room above the bait shop in ${cast(s).town}`;
  return (p.kind === "child" ? "in " : "at ") + placeName(s);
}
export const privateFee = 5200;
export function placeRate(s: Life, kind: Place["kind"]) {
  if (kind === "council")
    return Math.round((Math.max(0, s.pay) * 0.8) / 10) * 10;
  return { child: 600, private: privateFee, bolt: 950 }[kind];
}
export const placeCost = (s: Life) =>
  s.late?.place ? placeRate(s, s.late.place.kind) : 0;
export const carerFee = 1100;
// Homes have their own staff, so a paid carer only comes to a home of your own.
export const lateCost = (s: Life) => (s.late?.carer ? carerFee : 0);
export const inCare = (s: Life) =>
  s.late?.place?.kind === "council" || s.late?.place?.kind === "private";

export function movePlace(s: Life, kind: Place["kind"], id?: ChildId) {
  const l = begin(s);
  if (atHome(s)) leaveHome(s);
  if (s.age < retirementAge && s.pay) loseJob(s);
  const flat = s.mortgage !== undefined;
  l.place = {
    kind,
    since: s.age,
    standing: 30,
    post: 0,
    ...(id ? { id } : {}),
    ...(flat ? { flat: true } : {}),
  };
  if (kind !== "bolt") delete l.carer;
  if (!flat) s.home = "Temporary room";
  changeHome(s);
}
export function leavePlace(s: Life) {
  const p = s.late?.place;
  if (!p) return;
  delete s.late!.place;
  if (!p.flat) {
    s.home = "Studio";
    changeHome(s);
  }
}
// Other stories can move you too. The record follows wherever they put you.
export function reconcileLate(s: Life) {
  const l = s.late!;
  const p = l.place;
  if (away(s) || s.dropout) {
    delete l.place;
    delete l.carer;
    return;
  }
  if (!p) return;
  if (serving(s) || (s.pay > 0 && s.age < retirementAge)) {
    // A new job or a seat in parliament means a lease in town again.
    leavePlace(s);
    return;
  }
  if (p.flat && s.mortgage === undefined && s.home === "Studio") {
    delete p.flat;
    s.home = "Temporary room";
  } else if (p.flat ? s.mortgage === undefined : s.home !== "Temporary room")
    delete l.place;
}
// Money you can still move without asking anyone.
export const free = (s: Life) => !s.late?.guard;
