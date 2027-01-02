import type { Life } from "../life";
import { clamp, familyParents } from "../relationships/shared";

export const labels = {
  focus: "Focus",
  stress: "Stress",
  endurance: "Endurance",
  happiness: "Happiness",
  sadness: "Sadness",
  loneliness: "Loneliness",
  confidence: "Confidence",
  anger: "Anger",
  reasoning: "Reasoning",
  memory: "Memory",
  creativity: "Creativity",
  software: "Software",
  writing: "Writing",
  cooking: "Cooking",
  medicine: "Medicine",
  law: "Law",
  repairs: "Repairs",
  selling: "Selling",
  leading: "Leadership",
  teaching: "Teaching",
  performing: "Performing",
  driving: "Driving",
  money: "Money sense",
  charm: "Charm",
  listening: "Listening",
  strength: "Strength",
  coordination: "Coordination",
  swimming: "Swimming",
  flexibility: "Flexibility",
};
export type Detail = keyof typeof labels;
// Saved bit positions follow this order. Append new keys at the end.
export const keys = Object.keys(labels) as Detail[];
const bit = (key: Detail) => 1 << keys.indexOf(key);
const normal: Partial<Record<Detail, number>> = {
  stress: 20,
  happiness: 60,
  sadness: 12,
  loneliness: 15,
  confidence: 45,
  anger: 10,
};
export const feeling = (key: Detail) => normal[key] !== undefined;
const physical: Detail[] = [
  "strength",
  "coordination",
  "swimming",
  "flexibility",
  "endurance",
];
const abilities = keys.filter((k) => !feeling(k));
const abilityMask = abilities.reduce((bits, k) => bits | bit(k), 0);
type Change = { key: Detail; delta: number; why: string; age: number };
export type Traits = {
  values: Record<Detail, number>;
  used: number;
  found: number;
  recent: Change[];
};

// A separate stream keeps the rest of the life identical when a detail is added.
function roll(seed: number, key: string) {
  let n = seed | 0;
  for (const c of key) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return (n ^ (n >>> 16)) >>> 0;
}
const baseline = (seed: number, k: Detail) =>
  normal[k] ?? 10 + (roll(seed, k) % 36);
function gifts(seed: number) {
  const first = roll(seed, "gift") % abilities.length;
  const second =
    (first + 1 + (roll(seed, "other") % (abilities.length - 1))) %
    abilities.length;
  return bit(abilities[first]) | bit(abilities[second]);
}
export function newTraits(seed: number): Traits {
  const values = {} as Traits["values"];
  for (const k of keys) values[k] = baseline(seed, k);
  return { values, used: 0, found: 0, recent: [] };
}
export const discoveries = (t: Traits) =>
  abilities.filter((k) => t.found & bit(k));
export function strongest(t: Traits) {
  return [...abilities].sort((a, b) => t.values[b] - t.values[a]);
}
export function traitStory(s: Life) {
  const t = s.traits;
  if (!t) return [];
  const k = strongest(t)[0];
  const gift = discoveries(t)[0];
  return [
    ...(t.values[k] >= 65
      ? [
          `Your strongest suit was ${labels[k].toLowerCase()} (${t.values[k]}/100).`,
        ]
      : []),
    ...(gift && (k !== gift || t.values[k] < 65)
      ? [`You found you had a knack for ${labels[gift].toLowerCase()}.`]
      : []),
  ];
}

// The first ID opens the activity. Only doing the work earns practice.
type Activity = [
  open: string,
  action: RegExp,
  reason: string,
  trains: Detail[],
  bonus?: Detail,
];
export const activities: Activity[] = [
  [
    "study",
    /^study$/,
    "after class",
    ["reasoning", "focus", "memory"],
    "focus",
  ],
  [
    "practice",
    /^practice$/,
    "your course",
    ["memory", "focus", "reasoning"],
    "memory",
  ],
  ["apply", /^apply$/, "job hunting", ["charm"], "charm"],
  ["raise", /^raise$/, "your review", ["leading", "charm"], "leading"],
  [
    "visit",
    /^visit$|^friend:/,
    "time with a friend",
    ["listening", "charm"],
    "listening",
  ],
  [
    "run",
    /^run$|^race:(pair|time)$/,
    "running",
    ["endurance", "coordination", "flexibility"],
  ],
  ["game", /^game$|^build$/, "your game", ["software", "creativity"]],
  [
    "health",
    /^well:pool$/,
    "the pool",
    ["swimming", "endurance", "flexibility"],
  ],
  ["health", /^well:walk$/, "weekly walks", ["endurance"]],
  ["boxing", /^box:/, "boxing", ["strength", "coordination"]],
  ["football", /^kick:/, "the pitch", ["strength", "coordination"]],
  ["basketball", /^hoop:/, "the court", ["coordination", "endurance"]],
  ["chef:home", /^chef:/, "the kitchen", ["cooking", "coordination"]],
  ["land:home", /^land:/, "the farm", ["repairs", "strength"]],
  ["odd:home", /^odd:/, "odd jobs", ["repairs"]],
  ["lab:home", /^lab:/, "the lab", ["reasoning", "focus"]],
  ["medic:home", /^medic:/, "your rounds", ["medicine", "listening"]],
  ["clinic", /^clinic:/, "the legal clinic", ["law", "reasoning"]],
  ["teach:home", /^teach:/, "the classroom", ["teaching", "listening"]],
  ["transport", /^car:licence$/, "driving lessons", ["driving"]],
  ["deliver", /^deliver$/, "deliveries", ["driving"]],
  ["haul:home", /^haul:/, "the road", ["driving", "focus"]],
  ["newsroom:home", /^newsroom:/, "reporting", ["writing", "listening"]],
  ["books", /^book:/, "your book", ["writing", "creativity"]],
  ["pen:home", /^pen:/, "writing", ["writing", "creativity"]],
  ["acting", /^role:/, "acting", ["performing", "memory"]],
  ["market:home", /^market:bet:/, "the markets", ["money", "reasoning"]],
  [
    "business",
    /^firm:(open|900|1200|1600)$/,
    "your business",
    ["selling", "money", "leading"],
  ],
  ["jobs", /^hire:/, "an interview", ["charm"]],
  ["university", /^uni:(pay|borrow)$/, "university", ["memory", "reasoning"]],
  ["assignment", /^assignment/, "an assignment", ["leading"]],
];
export function rebate(s: Life, id: string) {
  if (!s.traits) return;
  const k = activities.find(([open, , , , bonus]) => bonus && open === id)?.[4];
  const threshold = 40,
    amount = 4;
  if (k && s.traits.values[k] >= threshold)
    return {
      amount,
      text: `${labels[k]} ${threshold}+ gives you ${amount} energy back.`,
    };
}
const debt = (s: Life) =>
  Math.max(0, -s.cash) + (s.tuitionDebt ?? 0) + (s.bank?.debt ?? 0);
export function develop(before: Life, s: Life, id: string) {
  if (!before.traits || before.seed !== s.seed || id === "continueChild")
    return;
  if (id === "skipSchool") {
    s.traits = before.traits;
    return;
  }
  if (!s.traits || before.traits === s.traits) return;
  const t = s.traits;
  const birthday = s.age > before.age;
  const talents = gifts(s.seed);
  function change(key: Detail, by: number, why: string) {
    const old = t.values[key];
    const delta = clamp(old + by) - old;
    if (!delta) return;
    t.values[key] += delta;
    t.recent = [
      { key, delta, why, age: s.age },
      ...t.recent.filter((c) => c.key !== key),
    ].slice(0, 6);
  }
  function practise(list: Detail[], why: string) {
    for (const k of list) {
      t.used |= bit(k);
      const gift = !!(talents & bit(k));
      const fresh = gift && !(t.found & bit(k));
      if (fresh) t.found |= bit(k);
      change(
        k,
        Math.ceil((100 - t.values[k]) / 16) + (fresh ? 10 : gift ? 1 : 0),
        why,
      );
    }
  }
  const spent = !birthday && s.energy < before.energy;
  const activity = activities.find(([, pattern]) => pattern.test(id));
  // A quote or a trade can be free. Count only the first one each year.
  const freeWork =
    activity &&
    /^(market:bet:|firm:)/.test(id) &&
    !(t.used & bit(activity[3][0]));
  if ((spent || freeWork) && activity) {
    practise(activity[3], activity[2]);
    if (id === "uni:pay" || id === "uni:borrow") {
      const track = s.degree?.track ?? before.degree?.track;
      if (track === "nursing" || track === "law")
        practise([track === "law" ? "law" : "medicine"], activity[2]);
    }
    const refund = rebate(before, id);
    if (refund) s.energy += refund.amount;
  }
  if (birthday) t.recent = t.recent.filter((c) => c.age >= s.age - 1);
  for (let age = before.age + 1; age <= s.age; age++) {
    const routine = before.wellness?.routine;
    if (routine === "pool" || routine === "walk") {
      const exercise = activities.find(([, pattern]) =>
        pattern.test("well:" + routine),
      )!;
      practise(exercise[3], exercise[2]);
    }
    for (const k of keys) {
      const diff = baseline(s.seed, k) - t.values[k];
      if (feeling(k))
        t.values[k] += Math.sign(diff) * Math.ceil(Math.abs(diff) / 4);
      else if (!(t.used & bit(k)) && diff < 0)
        t.values[k] -= Math.min(-diff, physical.includes(k) ? 3 : 1);
    }
    if (
      age >= 6 &&
      !(t.used & bit("listening")) &&
      s.people.friend.closeness < 35 &&
      !s.dating
    )
      change("loneliness", 10, "a quiet year");
    if (before.workload?.hours === 50) change("stress", 12, "long hours");
    t.used = 0;
  }
  const mood = s.mood - before.mood;
  if (mood)
    change("happiness", mood, mood > 0 ? "a lift in mood" : "a dip in mood");
  if (mood <= -5) change("anger", 4, "a bad day");
  if (spent && activity?.[3].includes("listening"))
    change("loneliness", -8, activity[2]);
  if (debt(s) > debt(before)) change("stress", 8, "more debt");
  if (
    familyParents(s).some(
      (k) => s.people[k].lostAt > before.age && s.people[k].lostAt <= s.age,
    ) ||
    s.loveLife?.matches.some(
      (m, i) => m.how === "died" && before.loveLife?.matches[i]?.how !== "died",
    )
  ) {
    change("sadness", 35, "a bereavement");
    change("loneliness", 15, "a bereavement");
  }
  if (
    id === "vows:quiet" ||
    id === "vows:hall" ||
    s.loveLife?.matches.some(
      (m, i) =>
        m.wed !== undefined && before.loveLife?.matches[i]?.wed === undefined,
    )
  ) {
    change("happiness", 20, "your wedding");
    change("loneliness", -15, "your wedding");
  }
  if (
    s.crime?.record
      .slice(before.crime?.record.length ?? 0)
      .some((r) => r.years > 0)
  ) {
    change("stress", 25, "a prison sentence");
    change("sadness", 15, "a prison sentence");
  }
  if (
    s.rank > before.rank ||
    s.memories
      .slice(before.memories.length)
      .some((m) => m.startsWith("clinic:won:")) ||
    s.log.slice(before.log.length).some((e) => /^You (won|beat)\b/.test(e.text))
  ) {
    change("confidence", 12, s.rank > before.rank ? "a promotion" : "a win");
  }
}

const whole = (n: number, max = 100) =>
  Number.isInteger(n) && n >= 0 && n <= max;
const record = (v: unknown, size: number) =>
  v !== null &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v).length === size;
export function validTraits(s: Life) {
  const t = s.traits;
  return (
    t === undefined ||
    (s.seed !== 42 &&
      record(t, 4) &&
      record(t.values, keys.length) &&
      keys.every((k) => whole(t.values[k])) &&
      whole(t.used, 2 ** keys.length - 1) &&
      !(t.used & ~abilityMask) &&
      whole(t.found, 2 ** keys.length - 1) &&
      !(t.found & ~gifts(s.seed)) &&
      Array.isArray(t.recent) &&
      t.recent.length <= 6 &&
      t.recent.every(
        (c) =>
          record(c, 4) &&
          whole(c.age, s.age) &&
          keys.includes(c.key) &&
          Number.isInteger(c.delta) &&
          !!c.delta &&
          Math.abs(c.delta) <= 100 &&
          typeof c.why === "string" &&
          c.why.length > 0 &&
          c.why.length <= 40,
      ))
  );
}
