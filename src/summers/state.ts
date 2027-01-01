import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { offWorld } from "../orbit/state";
import { companion } from "../pets";
import { bond, brood, near, present, shift } from "../raising/state";
import { clamp, familyParents, known } from "../relationships/shared";
import { atSea } from "../sea/state";
import { roll, yearRoll } from "../storyMix";
import { scenes } from "./scenes";

// One place, every summer, for as long as there is one.
export const places = {
  bay: {
    name: "Wrack Bay",
    about: "Twelve chalets on a cliff that’s falling into the sea",
    fee: 500,
    yours: "chalet five",
    next: "chalet six",
    spare: "chalet eight",
    shade: "a windbreak",
    jump: "off the harbour wall",
    steps: "down to the water",
    jar: "a jar of sand",
    catch: "There’s a cliff in the small print.",
    price: 14000,
    host: "Morwenna",
    full: "Morwenna Garraway",
    help: "Carry rocks up for the sea wall",
    give: "Pay for a lorry of rocks",
  },
  lake: {
    name: "Lake Ombre",
    about: "A campsite beside a lake with a village at the bottom of it",
    fee: 200,
    yours: "pitch nineteen",
    next: "pitch twenty",
    spare: "pitch eleven",
    shade: "a windbreak",
    jump: "off the end of the jetty",
    steps: "up to the tap",
    jar: "a jar of lake",
    catch: "There’s a water company in the small print.",
    price: 6000,
    host: "Emil",
    full: "Emil Falk",
    help: "Collect names against the water company",
    give: "Pay towards the lawyer",
  },
  hotel: {
    name: "the Hotel Miramonte",
    about: "A grand hotel in the hills, if you don’t look up",
    fee: 900,
    yours: "room twelve",
    next: "room fourteen",
    spare: "room eight",
    shade: "a parasol",
    jump: "into the deep end with the lights off",
    steps: "up to the front door",
    jar: "the little bell from the front desk",
    catch: "There’s a bucket in the small print.",
    price: 22000,
    host: "Celestine",
    full: "Celestine Vasseur",
    help: "Go up and mend the roof",
    give: "Pay for some slates",
  },
};
export type Place = keyof typeof places;
export const groups = ["friend", "peer", "kids", "folks"] as const;
export type Group = (typeof groups)[number];
export const parties = ["solo", ...groups, "all"] as const;
export type Party = (typeof parties)[number];
// A partner’s name is kept, because next summer you may bring another one.
export type Visit = { age: number; who: Group[]; peer?: string };
export type Deed = { key: string; age: number; answer: number; won?: boolean };
export type Summers = {
  place: Place;
  went: Visit[];
  // How much is left of it, and how much of it is yours.
  edge: number;
  yours: number;
  deeds: Deed[];
  // Your age when you bought your own corner of it.
  own?: number;
  // Who you’ve booked for every year, without having to ask.
  every?: Party;
  gone?: { age: number; how: "lost" | "sold" };
};
export const youngest = 18,
  tiring = 15,
  slot = "holiday";

export const canSummer = (s: Life) =>
  s.age >= youngest &&
  s.age < s.end &&
  !elsewhere(s) &&
  !atSea(s) &&
  !offWorld(s);
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export const chance = (s: Life, tag: string) => yearRoll(s, "same:" + tag);
// Works through the whole list before a line comes round again.
export const pick = (s: Life, tag: string, lines: string[]) =>
  lines[(s.age + Math.floor(roll(s.seed, "same:" + tag) * 97)) % lines.length];
export const did = (q: Summers | undefined, key: string, answer?: number) =>
  q?.deeds.find(
    (d) => d.key === key && (answer === undefined || d.answer === answer),
  );
export const latest = (q: Summers) => q.went.at(-1)!;
export const first = (q: Summers) => q.went[0].age;
// You’re there this year, so things can happen to you there.
export const there = (s: Life, q: Summers) => latest(q).age === s.age;
export const partner = (s: Life) =>
  s.dating && known(s, "peer") ? s.people.peer : null;
export const alive = (s: Life, id: "mum" | "dad", age = s.age) =>
  s.people[id].lostAt > age;
export const folks = (s: Life, age = s.age) =>
  familyParents(s).filter((id) => alive(s, id, age));
// Still speaking to you, and allowed to come.
export const kids = (s: Life) =>
  brood(s).filter(
    (c) =>
      c.age >= 0 &&
      near(c) &&
      !c.kid.gone &&
      (c.age < 18 ? present(s, c) : bond(s, c) >= 35),
  );
export const dog = (s: Life) => {
  const pet = companion(s);
  return pet?.pet.kind === "dog" ? pet.name : null;
};
export const callParent = (s: Life, id: "mum" | "dad") =>
  s.lineage ? "parent" : id;

// Who you could take this year, and how many that makes besides you.
export function guests(s: Life) {
  const count: Partial<Record<Party, number>> = { solo: 0 };
  if (s.people.friend.trust >= 30) count.friend = 1;
  if (partner(s)) count.peer = 1;
  if (kids(s).length) count.kids = kids(s).length;
  if (folks(s).length) count.folks = folks(s).length;
  const able = groups.filter((g) => count[g]);
  if (able.length > 1) count.all = able.reduce((n, g) => n + count[g]!, 0);
  return count;
}
export const fee = (q: Pick<Summers, "place" | "own">, heads: number) =>
  q.own === undefined
    ? Math.round(places[q.place].fee * (1 + heads * 0.4))
    : 150 + heads * 50;

// The one who started it, then whoever comes after.
export const old = (q: Summers) => !did(q, "young") && !did(q, "keys");
// The child next door. She was six the summer you met.
export const beeAge = (s: Life, q: Summers) =>
  did(q, "next") ? 6 + s.age - did(q, "next")!.age : 0;
export const heir = (s: Life, q: Summers) =>
  beeAge(s, q) >= 20 ? "Bee" : "Young " + places[q.place].host;
export function host(s: Life, q: Summers) {
  const { host: n } = places[q.place];
  const keys = did(q, "keys");
  const name = old(q)
    ? n
    : keys
      ? heir({ ...s, age: keys.age } as Life, q)
      : "Young " + n;
  const man = q.place === "lake" && name !== "Bee";
  return man
    ? { name, they: "he", them: "him", their: "his" }
    : { name, they: "she", them: "her", their: "her" };
}
// What being there does for the people you took.
export function warm(s: Life, who: Group[], by: number) {
  const { friend } = s.people;
  if (who.includes("friend")) {
    friend.closeness = clamp(friend.closeness + by);
    friend.trust = clamp(friend.trust + by);
  }
  if (who.includes("peer")) {
    const p = partner(s);
    if (p) p.closeness = clamp(p.closeness + by);
  }
  if (who.includes("kids"))
    for (const c of kids(s)) shift(s, c, { warm: by, trust: by / 2 });
  if (who.includes("folks"))
    for (const id of folks(s))
      s.people[id].closeness = clamp(s.people[id].closeness + by);
}

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validSummers(s: Life) {
  const q = s.summers;
  if (q === undefined) return true;
  if (
    !q ||
    typeof q !== "object" ||
    typeof q.place !== "string" ||
    !Object.hasOwn(places, q.place) ||
    !Array.isArray(q.went) ||
    !q.went.length ||
    !Array.isArray(q.deeds)
  )
    return false;
  let at = youngest - 1,
    last = youngest - 1;
  const ok =
    q.went.every((v) => {
      const fine =
        !!v &&
        whole(v.age, at + 1, s.age) &&
        Array.isArray(v.who) &&
        v.who.every((g, i) => groups.includes(g) && v.who.indexOf(g) === i) &&
        (v.who.includes("peer")
          ? typeof v.peer === "string" && v.peer.length <= 60
          : v.peer === undefined);
      at = v?.age;
      return fine;
    }) &&
    [q.edge, q.yours].every((n) => whole(n, 0, 100)) &&
    (q.own === undefined || whole(q.own, q.went[0].age, s.age)) &&
    (q.every === undefined || parties.includes(q.every)) &&
    (q.gone === undefined ||
      (!!q.gone &&
        whole(q.gone.age, q.went.at(-1)!.age, s.age) &&
        ["lost", "sold"].includes(q.gone.how) &&
        q.every === undefined));
  return (
    ok &&
    // At most one scene a year, each once, and nothing comes back before its time.
    q.deeds.every((d, i) => {
      if (
        !d ||
        typeof d.key !== "string" ||
        !Object.hasOwn(scenes, d.key) ||
        !whole(d.age, last + 1, s.age) ||
        !whole(d.answer, 0, 2) ||
        ![undefined, true, false].includes(d.won) ||
        q.deeds.findIndex((e) => e?.key === d.key) !== i
      )
        return false;
      last = d.age;
      const { after, at: only, post } = scenes[d.key];
      if (only && only !== q.place) return false;
      // You have to have been there, unless it came in the post.
      if (!post && !q.went.some((v) => v.age === d.age)) return false;
      if (!after) return true;
      const cause = q.deeds.find((e) => e.key === after.key);
      return (
        !!cause &&
        cause.age + after.years <= d.age &&
        (after.answers?.includes(cause.answer) ?? true)
      );
    })
  );
}
