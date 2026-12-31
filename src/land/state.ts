import { current as overseas } from "../abroad/state";
import { communal } from "../belief/state";
import { arrest } from "../crime/law";
import {
  away,
  begin as beginCrime,
  remember,
  shift,
  type Offence,
} from "../crime/state";
import type { Life } from "../life";
import { atHome } from "../homeLife/state";
import { children, type ChildId } from "../relationships/parenting";
import {
  clamp,
  currentHousing,
  farmhouse,
  money,
  sharesHome,
} from "../relationships/shared";
import { changeHome } from "../neighbours";
import { retirementAge } from "../retirementWork";
import { roll, yearRoll } from "../storyMix";
import { vary } from "../wording";
import {
  bankers,
  bankWays,
  barons,
  baronWays,
  beasts,
  beastWays,
  farmer,
  farms,
  foes,
  grudges,
  hands,
  handWays,
  kinds,
  type Kind,
} from "./kinds";

export const ways = [
  "bought",
  "left",
  "married",
  "won",
  "squat",
  "earned",
  "none",
] as const;
export type Way = (typeof ways)[number];
export const plans = ["rest", "soft", "usual", "hard"] as const;
export type Plan = (typeof plans)[number];
export const ends = [
  "sold",
  "baron",
  "mine",
  "foreclosed",
  "burned",
  "charged",
  "heir",
  "gave",
  "walked",
  "evicted",
  "split",
  "boots",
  "lost",
] as const;
export type End = (typeof ends)[number];
export type Beast = {
  name: string;
  way: number;
  love: number;
  since: number;
  gone?: number;
};
export type Farm = {
  kind: Kind;
  name: string;
  way: Way;
  from: number;
  step: number;
  // How good the ground is, out of 100.
  soil: number;
  // Owed to the bank, and owed across the fence.
  debt: number;
  owed: number;
  // Today’s price against an ordinary year’s, as a percentage.
  price: number;
  // Dry years in a row.
  dry: number;
  blocks: number;
  plan: Plan;
  // Everything made or lost since you started.
  made: number;
  // Years spent somewhere else.
  empty: number;
  beast: Beast;
  // Who’s learning it from you.
  heir?: ChildId;
  // You rent somewhere in town and drive out to it.
  town?: true;
};
export type Past = {
  kind: Kind;
  name: string;
  way: Way;
  from: number;
  to: number;
  how: End;
  made: number;
  beast: string;
  blocks: number;
};
const standing = ["next", "gone", "dead", "friend"] as const;
const hired = ["none", "in", "gone", "dead", "partner"] as const;
export type Land = {
  since: number;
  // What you know, from doing it.
  craft: number;
  // Seasons spent on other people’s farms.
  seasons: number;
  foe: {
    name: string;
    way: number;
    feud: number;
    as: (typeof standing)[number];
  };
  hand: {
    name: string;
    way: number;
    bond: number;
    as: (typeof hired)[number];
  };
  bank: { name: string; way: number; faith: number };
  // How much of the valley belongs to somebody else.
  baron: { name: string; way: number; grip: number };
  // How much each child wants it.
  keen: Partial<Record<ChildId, number>>;
  on?: Farm;
  past: Past[];
  deeds: { key: string; age: number; name?: string }[];
  seen: string[];
  due: { key: string; age: number }[];
  last?: number;
};

const whole = (n: unknown, max = 100, min = 0): n is number =>
  Number.isSafeInteger(n) && (n as number) >= min && (n as number) <= max;
const only = (o: unknown, keys: string) =>
  !!o &&
  typeof o === "object" &&
  !Array.isArray(o) &&
  Object.keys(o).every((k) => keys.split(" ").includes(k));
const from = (table: object, k: unknown) =>
  typeof k === "string" && Object.hasOwn(table, k);
const word = (x: unknown) =>
  typeof x === "string" && x.length > 0 && x.length <= 80;
const list = (x: unknown, max: number, ok: (k: any) => boolean) =>
  Array.isArray(x) && x.length <= max && x.every(ok);
export const mostDebt = 400000;
export const mostOwed = 60000;
export const most = 20;
const childIds = ["child", "second"];
export function validLand(s: Life) {
  const l = s.land;
  // The house comes with the land, and nobody has a farmhouse and a flat.
  if (
    s.home === farmhouse &&
    s.age < s.end &&
    (!fieldsOf(s) || !!l?.on?.town || s.mortgage !== undefined)
  )
    return false;
  if (l === undefined) return true;
  const age = (n: unknown) => whole(n, s.age, 18);
  const sum = (n: unknown) => Number.isSafeInteger(n);
  const o = l?.on;
  return (
    s.age >= 18 &&
    only(
      l,
      "since craft seasons foe hand bank baron keen on past deeds seen due last",
    ) &&
    age(l.since) &&
    whole(l.craft) &&
    whole(l.seasons, 120) &&
    only(l.foe, "name way feud as") &&
    word(l.foe.name) &&
    whole(l.foe.way, grudges.length - 1) &&
    whole(l.foe.feud) &&
    standing.includes(l.foe.as) &&
    only(l.hand, "name way bond as") &&
    word(l.hand.name) &&
    whole(l.hand.way, handWays.length - 1) &&
    whole(l.hand.bond) &&
    hired.includes(l.hand.as) &&
    only(l.bank, "name way faith") &&
    word(l.bank.name) &&
    whole(l.bank.way, bankWays.length - 1) &&
    whole(l.bank.faith) &&
    only(l.baron, "name way grip") &&
    word(l.baron.name) &&
    whole(l.baron.way, baronWays.length - 1) &&
    whole(l.baron.grip) &&
    only(l.keen, childIds.join(" ")) &&
    Object.values(l.keen).every((n) => whole(n)) &&
    (o === undefined ||
      (only(
        o,
        "kind name way from step soil debt owed price dry blocks plan made empty beast heir town",
      ) &&
        (o.town === undefined || (o.town === true && o.way !== "none")) &&
        from(kinds, o.kind) &&
        word(o.name) &&
        ways.includes(o.way) &&
        (o.way === "none") === !!farmer(o.kind).landless &&
        age(o.from) &&
        whole(o.step, 4) &&
        whole(o.soil) &&
        whole(o.debt, mostDebt) &&
        whole(o.owed, mostOwed) &&
        whole(o.price, 300, 20) &&
        whole(o.dry, 20) &&
        whole(o.blocks, 5, 1) &&
        plans.includes(o.plan) &&
        sum(o.made) &&
        whole(o.empty, 10) &&
        only(o.beast, "name way love since gone") &&
        word(o.beast.name) &&
        whole(o.beast.way, beastWays.length - 1) &&
        whole(o.beast.love) &&
        age(o.beast.since) &&
        (o.beast.gone === undefined || age(o.beast.gone)) &&
        (o.heir === undefined || childIds.includes(o.heir)))) &&
    list(
      l.past,
      most,
      (p) =>
        only(p, "kind name way from to how made beast blocks") &&
        from(kinds, p.kind) &&
        word(p.name) &&
        ways.includes(p.way) &&
        age(p.from) &&
        age(p.to) &&
        p.from <= p.to &&
        ends.includes(p.how) &&
        sum(p.made) &&
        word(p.beast) &&
        whole(p.blocks, 5, 1),
    ) &&
    list(
      l.deeds,
      200,
      (d) =>
        only(d, "key age name") &&
        word(d.key) &&
        age(d.age) &&
        (d.name === undefined || word(d.name)),
    ) &&
    list(l.seen, 200, word) &&
    new Set(l.seen).size === l.seen.length &&
    list(
      l.due,
      30,
      (d) => only(d, "key age") && word(d.key) && whole(d.age, 130, 18),
    ) &&
    (l.last === undefined || age(l.last))
  );
}

export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
// Saves from before the story mix, and the shared starter life, only get what they start themselves.
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const chance = (s: Life, tag: string) =>
  yearRoll(s, `land:${tag}:${s.land?.past.length ?? 0}`);
export const wins = (s: Life, tag: string, odds: number) =>
  chance(s, tag) * 100 < odds;
export const percent = (n: number) => Math.round(Math.min(90, Math.max(5, n)));
export const arises = (s: Life, key: string, odds: number, yearly: number) =>
  !s.land?.seen.includes(key) &&
  roll(s.seed, "land:" + key) < odds &&
  chance(s, key) < yearly;
export const add = (n: number, by = 0) => clamp(Math.round(n + by));

// You can’t milk anything from prison, the road, a commune, another country or a care home.
export const elsewhere = (s: Life) =>
  away(s) || communal(s) || !!s.dropout || !!s.late?.place || !!overseas(s);
export const available = (s: Life) =>
  s.age >= 18 && s.age < s.end && !elsewhere(s);

const some = (s: Life, tag: string, n: number) =>
  Math.floor(roll(s.seed, "land:" + tag) * n);
function pick(
  s: Life,
  tag: string,
  all: readonly string[],
  met: string[] = [],
) {
  const at = some(s, tag, all.length);
  const order = [...all.slice(at), ...all.slice(0, at)];
  return order.find((n) => !met.includes(n)) ?? order[0];
}
export function begin(s: Life): Land {
  return (s.land ??= {
    since: s.age,
    craft: 10 + some(s, "craft", 15),
    seasons: 0,
    foe: {
      name: pick(s, "foe", foes),
      way: some(s, "foeWay", grudges.length),
      feud: 40,
      as: "next",
    },
    hand: {
      name: pick(s, "hand", hands),
      way: some(s, "handWay", handWays.length),
      bond: 50,
      as: "none",
    },
    bank: {
      name: pick(s, "bank", bankers),
      way: some(s, "bankWay", bankWays.length),
      faith: 50,
    },
    baron: {
      name: pick(s, "baron", barons),
      way: some(s, "baronWay", baronWays.length),
      grip: 15 + some(s, "grip", 25),
    },
    keen: {},
    past: [],
    deeds: [],
    seen: [],
    due: [],
  });
}
export const first = (name: string) => name.split(" ")[0];
export const landless = (o: Pick<Farm, "kind">) => !!farmer(o.kind).landless;
export const fieldsOf = (s: Life) =>
  s.land?.on && Object.hasOwn(kinds, s.land.on.kind) && !landless(s.land.on)
    ? s.land.on
    : undefined;
export function newBeast(s: Life): Beast {
  const l = begin(s);
  const met = [
    ...l.past.map((p) => p.beast),
    ...(l.on ? [l.on.beast.name] : []),
    ...l.deeds.flatMap((d) => d.name ?? []),
  ];
  const n = l.past.length + (l.on ? 10 : 0);
  return {
    name: pick(s, "beast" + n, beasts, met),
    way: some(s, "beastWay" + n, beastWays.length),
    love: 40,
    since: s.age,
  };
}
export function start(
  s: Life,
  kind: Kind,
  way: Way,
  set: Partial<Pick<Farm, "debt" | "soil">> = {},
) {
  const l = begin(s);
  // Somebody else has the place next door by now.
  if (l.foe.as !== "next" && l.past.length)
    l.foe = {
      name: pick(s, "foe" + l.past.length, foes, [l.foe.name]),
      way: some(s, "foeWay" + l.past.length, grudges.length),
      feud: 35,
      as: "next",
    };
  l.on = {
    kind,
    name:
      kind === "poach"
        ? "the wood"
        : kind === "guns"
          ? "the ditches"
          : nextFarm(s),
    way,
    from: s.age,
    step: 0,
    soil: set.soil ?? 40,
    debt: set.debt ?? 0,
    owed: 0,
    price: 100,
    dry: 0,
    blocks: 1,
    plan: "usual",
    made: 0,
    empty: 0,
    beast: newBeast(s),
  };
  if (l.bank.faith < 40) l.bank.faith = 40;
  return l.on;
}
// The place you’d get next. It’s already up there, falling down.
export function nextFarm(s: Life) {
  const past = begin(s).past;
  return pick(
    s,
    "farm" + past.length,
    farms,
    past.map((p) => p.name),
  );
}
export function deed(s: Life, key: string, name?: string) {
  const l = begin(s);
  if (l.deeds.length < 200)
    l.deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const did = (s: Life, key: string) =>
  s.land?.deeds.filter((d) => d.key === key).at(-1);
export function later(s: Life, key: string, years: number) {
  const l = begin(s);
  if (
    l.due.length < 30 &&
    !l.seen.includes(key) &&
    !l.due.some((d) => d.key === key)
  )
    l.due.push({ key, age: Math.min(130, s.age + years) });
}

// What it would fetch on an ordinary day. A squatter owns nothing until the years are up.
export const worth = (s: Life) => {
  const o = s.land?.on;
  return !o || landless(o) || o.way === "squat" || o.way === "married"
    ? 0
    : 58000 + o.step * 5000 + o.soil * 200 + (o.blocks - 1) * 30000;
};
export const equity = (s: Life) =>
  s.age >= s.end || !s.land?.on
    ? 0
    : Math.max(0, worth(s) - s.land.on.debt - s.land.on.owed);
// Pays what it can, and the rest goes on the slate with whoever will have it.
export function pay(s: Life, amount: number) {
  const o = s.land?.on;
  if (amount <= 0) {
    s.cash -= amount;
    return 0;
  }
  const cash = Math.min(amount, Math.max(0, s.cash));
  s.cash -= cash;
  const short = amount - cash;
  if (!o || landless(o) || !short) return 0;
  if (["squat", "married"].includes(o.way))
    o.owed = Math.min(mostOwed, o.owed + short);
  else o.debt = Math.min(mostDebt, o.debt + short);
  return short;
}

export const working = (s: Life) =>
  s.pay > 0 && s.age < retirementAge && !atHome(s);
export const helped = (s: Life) =>
  ["in", "partner"].includes(s.land?.hand.as ?? "none");
export const wage = 7500;

// What a farmhouse costs a month to run: rates, wood, the generator and the roof. There’s no rent.
export function farmCost(s: Life) {
  const o = fieldsOf(s);
  if (!o) return 0;
  const house =
    o.way === "squat"
      ? 150
      : o.way === "married"
        ? 300
        : 900 + 60 * (o.blocks - 1) - (sharesHome(s) ? 250 : 0);
  // Lives from before the economy was rebalanced pay about half as much again for everything.
  return Math.round((house * (s.living ? 1 : 1.5)) / 10) * 10 + driving(s);
}
// Somebody has to get to the job, or get out to the farm.
export const drive = 150;
const driving = (s: Life) => (working(s) ? drive : 0);
export const farmDrive = (s: Life) => (fieldsOf(s) ? drive : 0);

// How much a child wants it. Some are born looking at the road.
export const keenness = (s: Life, id: ChildId) =>
  s.land?.keen[id] ?? 15 + some(s, "keen:" + id, 45);
export function coax(s: Life, id: ChildId, by: number) {
  begin(s).keen[id] = add(keenness(s, id), by);
}
export const willing = 55;
export const heirs = (s: Life) =>
  children(s)
    .filter((c) => c.age >= 18 && keenness(s, c.id) >= willing)
    .sort((x, y) => keenness(s, y.id) - keenness(s, x.id));

// The law only knows what crime/ tells it.
export function offend(s: Life, kind: Offence, heat: number) {
  const c = beginCrime(s);
  shift(c, { heat });
  if (!c.open.some((o) => o.kind === kind && s.age - o.age < 3))
    remember(c, kind, s.age);
}
export function charge(s: Life, kind: Offence, evidence: number) {
  offend(s, kind, 8);
  if (s.land?.on) finish(s, "charged");
  arrest(s, kind, evidence);
}

export function finish(s: Life, how: End) {
  const l = begin(s);
  const o = l.on;
  if (!o) return;
  if (l.past.length >= most) l.past.shift();
  l.past.push({
    kind: o.kind,
    name: o.name,
    way: o.way,
    from: o.from,
    to: s.age,
    how,
    made: o.made,
    beast: o.beast.name,
    blocks: o.blocks,
  });
  delete l.on;
  if (l.hand.as === "in" || l.hand.as === "partner") l.hand.as = "none";
  l.due = l.due.filter((d) => !d.key.startsWith("now-"));
  if (how === "boots" || s.age - o.from < 3) return;
  const comes = (key: string, odds: number) =>
    roll(s.seed, `land:comes:${key}${l.past.length}`) < odds;
  const soon = (key: string) => 6 + some(s, key + l.past.length, 14);
  if (!landless(o) && comes("end", 0.85)) later(s, "after-" + how, soon("end"));
  if (comes("kind", 0.7)) later(s, "after-" + o.kind, 4 + soon("kind"));
  if (comes("beast", 0.4)) later(s, "after-beast", 5 + soon("beast"));
  if (l.hand.bond >= 60 && did(s, "hired") && comes("hand", 0.7))
    later(s, "after-hand", 5 + soon("hand"));
}
export const lent = (s: Life) => {
  const o = s.land!.on!;
  return o.debt + o.owed;
};

// The rent stops here. The first time, the journal says so.
export function moveIn(s: Life) {
  const o = fieldsOf(s)!;
  const was = currentHousing(s);
  const { name } = o;
  if (was === "together" && s.dating) deed(s, "both in", s.people.peer.name);
  s.home = farmhouse;
  changeHome(s);
  if (did(s, "moved in")?.name === name) return;
  deed(s, "moved in", name);
  const left = {
    studio: `You gave up the studio and moved out to ${name}. The agent wanted a forwarding address, and you had to draw a map.`,
    share: `You moved out of the flat with ${s.people.friend.name}, and up to ${name}. ${s.people.friend.name} gave you the kettle, on the grounds that you’d need it more.`,
    stay: `You moved out of the family home, and up to ${name}. You were given a box of tins, as if it were the moon.`,
    together: `You and ${s.people.peer.name} gave up the studio and moved out to ${name}. ${s.people.peer.name} chose the bedroom, and something in the wall objected.`,
    temporary: `You moved your two bags out of the temporary room, and in to ${name}. There’s a stove, a table, and a room you haven’t been able to open.`,
    owned: `You carried the last box out of the flat, and drove it up to ${name}.`,
    farm: "",
    big: `You left the big house to its echo, and moved out to ${name}, which has got four rooms, and you can account for all of them.`,
  }[was];
  note(
    s,
    left +
      (o.way === "squat"
        ? " There’s no rent, because there’s nobody to pay it to."
        : o.way === "married"
          ? " There’s no rent. There’s a jar on the dresser, and you’re expected to put something in it."
          : " There’s no rent.") +
      ` The house takes about ${money(farmCost(s))} a month to keep going.`,
  );
}
export function joinFarm(s: Life) {
  const { name } = s.people.peer;
  deed(s, "both in", name);
  if (!s.memories.includes("peer:home")) s.memories.push("peer:home");
  note(
    s,
    `${name} moved in to ${s.land!.on!.name} with nine boxes, one of them marked “not for the farm”. By the weekend it was propping the door open.`,
  );
}
// The land’s gone, and the house went with it.
function moveOut(s: Life) {
  const { name } = s.people.peer;
  const both =
    s.dating &&
    (s.land!.past.at(-1)?.way === "married" ||
      s.memories.some((k) => k === "vows:quiet" || k === "vows:hall") ||
      did(s, "both in")?.name === name);
  s.home = both ? "Studio with " + name : "Temporary room";
  changeHome(s);
  note(
    s,
    both
      ? `You and ${name} have rented a studio in town. Neither of you can sleep for the street lights.`
      : vary(s, [
          "You’ve taken a temporary room in town. You woke at five, with nothing to feed.",
          "You’ve got a temporary room over a shop. The boots are in the bath, because there isn’t a porch.",
          "You’re in a temporary room. It’s warm, and the tap works, and you can’t get used to either.",
        ]),
  );
}
// Runs after every action, so whatever else happens to you happens to the farm as well.
export function reconcileLand(s: Life) {
  const l = s.land;
  if (!l || s.age >= s.end) return;
  closeUp(s);
  if (elsewhere(s)) {
    if (s.home === farmhouse && !fieldsOf(s)) s.home = "Temporary room";
    return;
  }
  if (s.home === farmhouse) {
    if (!fieldsOf(s)) moveOut(s);
  } else if (fieldsOf(s) && !l.on!.town && s.mortgage === undefined) moveIn(s);
}
function closeUp(s: Life) {
  const l = s.land!;
  const o = l.on;
  if (!o) return;
  if (o.heir && !children(s).some((c) => c.id === o.heir)) delete o.heir;
  if (o.way === "married" && !s.dating) {
    const { beast, name } = o;
    finish(s, "split");
    note(
      s,
      `${name} was never yours. You’d thought about that a good deal lately. You left your boots in the porch, and ${beast.name} watched you walk as far as the road.`,
    );
    return;
  }
  // A care home has a window box.
  if (s.late?.place) {
    const child = heirs(s)[0];
    if (landless(o)) {
      finish(s, "walked");
      note(
        s,
        "You’ve given up nights. The staff have noticed that there’s always a smell of woodsmoke in your room, and that you know who comes in late.",
      );
    } else if (child) handOver(s, child.id, child.name);
    else {
      const got = equity(s);
      s.cash += got;
      const { name } = o;
      finish(s, "sold");
      note(
        s,
        `${name} was sold when you went into care.${got ? ` It left ${money(got)} after the debts.` : " The debts had all of it."} You asked who’d bought it, and they told you, and you said “oh”.`,
      );
    }
  }
}
export function handOver(s: Life, id: ChildId, name: string) {
  const o = s.land!.on!;
  deed(s, "heir", name);
  coax(s, id, 10);
  note(
    s,
    `You signed ${o.name} over to ${name}${o.debt ? `, and the ${money(o.debt)} that goes with it` : ""}. ${name} asked what time you usually got up. You told them. There was a pause.`,
  );
  finish(s, "heir");
}
// At the end it goes to whoever wants it, and if nobody does it goes under the hammer.
export function landEstate(s: Life) {
  const o = s.land?.on;
  if (!o) return;
  if (landless(o)) {
    finish(s, "boots");
    return;
  }
  const child = heirs(s)[0];
  const got = Math.max(0, worth(s) - o.debt - o.owed);
  if (child && got) {
    deed(s, "heir", child.name);
    s.land!.keen[child.id] = keenness(s, child.id);
    note(s, `${o.name} went to ${child.name}, who’d wanted it.`);
  } else {
    s.cash += got;
    note(
      s,
      `Nobody in the family wanted ${o.name}. ${o.way === "married" ? "It went back to the people it had come from." : got ? `It was auctioned on the front step, and came to ${money(got)}.` : "The bank had it."}`,
    );
  }
  finish(s, "boots");
}
// A child who wanted it starts where you stopped.
export function inheritLand(parent: Life, next: Life, id?: ChildId) {
  const p = parent.land?.past.at(-1);
  if (parent === next || !parent.land || !p || !id) return next;
  const mine =
    did(parent, "heir")?.name === next.name &&
    ["boots", "heir"].includes(p.how) &&
    !landless(p);
  if (!mine) return next;
  const l = begin(next);
  l.craft = 40;
  l.foe = { ...parent.land.foe };
  l.baron = { ...parent.land.baron };
  if (l.foe.as === "next") l.foe.feud = add(l.foe.feud, -10);
  start(next, p.kind, "left", { soil: 50, debt: 20000 });
  Object.assign(l.on!, { name: p.name, step: 2, blocks: p.blocks });
  deed(next, "born to it", parent.name);
  deed(next, "moved in", p.name);
  if (next.mortgage === undefined) {
    next.home = farmhouse;
    next.movedIn = next.age;
  }
  note(
    next,
    `${p.name} is yours now. ${parent.name}’s boots are still by the door. They’re your size, and you’d rather they weren’t.`,
  );
  return next;
}
