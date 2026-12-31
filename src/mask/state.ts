import { current as overseas } from "../abroad/state";
import { communal, vocation } from "../belief/state";
import { arrest } from "../crime/law";
import { away, begin as beginCrime, remember, shift } from "../crime/state";
import { atHome } from "../homeLife/state";
import { loseJob } from "../justice";
import type { Life } from "../life";
import { serving } from "../politics/state";
import { children } from "../relationships/parenting";
import {
  clamp,
  contacts,
  familyParents,
  known,
  money,
  type Contact,
} from "../relationships/shared";
import { endRelationship } from "../relationships/romance";
import { retirementAge } from "../retirementWork";
import { isBranch } from "../service/state";
import { roll, yearRoll } from "../storyMix";
import {
  chums,
  chumWays,
  firsts,
  hunters,
  hunterWays,
  kinds,
  lasts,
  lie,
  marks,
  markWays,
  posts,
  type Kind,
  type MarkWay,
} from "./kinds";

// What people ask you, and the three answers you might have given.
export const topics = {
  father: ["sea", "surgeon", "prison"],
  school: ["nuns", "ship", "tutor"],
  scar: ["dog", "duel", "oven"],
  kin: ["twin", "nobody", "sisters"],
} as const;
export type Topic = keyof typeof topics;
export type Told = {
  topic: Topic;
  said: string;
  to: string;
  age: number;
  // Whether somebody has already come back and asked again.
  asked?: true;
};
const ends = [
  "free",
  "caught",
  "prison",
  "exposed",
  "clean",
  "became",
  "conned",
  "left",
] as const;
export type End = (typeof ends)[number];
export type Mark = { name: string; way: MarkWay; love: number };
export type On = {
  kind: Kind;
  name: string;
  from: number;
  step: number;
  // How badly the story is wearing, out of 100.
  fray: number;
  taken: number;
  mark: Mark;
  told: Told[];
  // A notebook of what you’ve said to whom. Useful to you, and to anybody who finds it.
  book?: true;
};
export type Past = {
  kind: Kind;
  name: string;
  from: number;
  to: number;
  how: End;
  taken: number;
  mark: string;
  way: MarkWay;
};
const standings = ["in", "gone", "turned", "inside"] as const;
export type Con = {
  since: number;
  // How good a liar you are.
  gift: number;
  // How near the investigator is, and how fond of you.
  close: number;
  warm: number;
  chum: {
    name: string;
    way: number;
    bond: number;
    as: (typeof standings)[number];
  };
  hunter: { name: string; way: number; post: number };
  on?: On;
  past: Past[];
  // People at home who’ve been told.
  knows: Contact[];
  // What you turned into, when you stopped pretending.
  sham?: { kind: Kind; from: number; pay: number };
  deeds: { key: string; age: number; name?: string }[];
  seen: string[];
  due: { key: string; age: number }[];
  last?: number;
  stone?: "own" | "alias" | "both";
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
const vast = Number.MAX_SAFE_INTEGER;
export function validCon(s: Life) {
  const c = s.con;
  if (c === undefined) return true;
  const age = (n: unknown) => whole(n, s.age, 18);
  const taken = (n: unknown) => whole(n, vast);
  return (
    s.age >= 18 &&
    only(
      c,
      "since gift close warm chum hunter on past knows sham deeds seen due last stone",
    ) &&
    age(c.since) &&
    [c.gift, c.close, c.warm].every((n) => whole(n)) &&
    only(c.chum, "name way bond as") &&
    word(c.chum.name) &&
    whole(c.chum.way, chumWays.length - 1) &&
    whole(c.chum.bond) &&
    standings.includes(c.chum.as) &&
    only(c.hunter, "name way post") &&
    word(c.hunter.name) &&
    whole(c.hunter.way, hunterWays.length - 1) &&
    whole(c.hunter.post, posts.length - 1) &&
    (c.on === undefined ||
      (only(c.on, "kind name from step fray taken mark told book") &&
        from(kinds, c.on.kind) &&
        word(c.on.name) &&
        age(c.on.from) &&
        whole(c.on.step, 4) &&
        whole(c.on.fray) &&
        taken(c.on.taken) &&
        only(c.on.mark, "name way love") &&
        word(c.on.mark.name) &&
        from(markWays, c.on.mark.way) &&
        whole(c.on.mark.love) &&
        list(
          c.on.told,
          Object.keys(topics).length,
          (t) =>
            only(t, "topic said to age asked") &&
            from(topics, t.topic) &&
            (topics[t.topic as Topic] as readonly string[]).includes(t.said) &&
            word(t.to) &&
            age(t.age) &&
            (t.asked === undefined || t.asked === true),
        ) &&
        new Set(c.on.told.map((t) => t.topic)).size === c.on.told.length &&
        (c.on.book === undefined || c.on.book === true))) &&
    list(
      c.past,
      most,
      (p) =>
        only(p, "kind name from to how taken mark way") &&
        from(kinds, p.kind) &&
        word(p.name) &&
        age(p.from) &&
        age(p.to) &&
        p.from <= p.to &&
        ends.includes(p.how) &&
        taken(p.taken) &&
        word(p.mark) &&
        from(markWays, p.way),
    ) &&
    list(c.knows, contacts.length, (k) => contacts.includes(k)) &&
    new Set(c.knows).size === c.knows.length &&
    (c.sham === undefined ||
      (only(c.sham, "kind from pay") &&
        from(kinds, c.sham.kind) &&
        age(c.sham.from) &&
        whole(c.sham.pay, 100000))) &&
    list(
      c.deeds,
      200,
      (d) =>
        only(d, "key age name") &&
        word(d.key) &&
        age(d.age) &&
        (d.name === undefined || word(d.name)),
    ) &&
    list(c.seen, 200, word) &&
    new Set(c.seen).size === c.seen.length &&
    list(
      c.due,
      30,
      (d) => only(d, "key age") && word(d.key) && whole(d.age, 130, 18),
    ) &&
    (c.last === undefined || age(c.last)) &&
    (c.stone === undefined || ["own", "alias", "both"].includes(c.stone))
  );
}
// How many lies one life has room for.
export const most = 30;

export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
// Saves from before the story mix, and the shared starter life, only get what they start themselves.
export const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
export const chance = (s: Life, tag: string) =>
  yearRoll(s, `mask:${tag}:${s.con?.past.length ?? 0}`);
export const wins = (s: Life, tag: string, odds: number) =>
  chance(s, tag) * 100 < odds;
export const percent = (n: number) => Math.round(Math.min(92, Math.max(5, n)));
export const arises = (s: Life, key: string, odds: number, yearly: number) =>
  !s.con?.seen.includes(key) &&
  roll(s.seed, "mask:" + key) < odds &&
  chance(s, key) < yearly;

// Whether you’ve met the person who’s after you now, rather than the one before.
export const metHunter = (s: Life) =>
  !!s.con?.deeds.some(
    (d) => d.key === "met" && (!d.name || d.name === s.con!.hunter.name),
  );
// A lie needs people who don’t know you. Prison, the road, a commune, another country and a care home all do.
export const elsewhere = (s: Life) =>
  away(s) || communal(s) || !!s.dropout || !!s.late?.place || !!overseas(s);
export const available = (s: Life) =>
  s.age >= 18 && s.age < s.end && !elsewhere(s);

const taken = (s: Life) =>
  new Set(
    [
      s.name,
      s.sibling?.name ?? "",
      ...Object.values(s.people).map((p) => p.name),
      ...children(s).map((c) => c.name),
    ].map((n) => n.split(" ")[0]),
  );
// Starts somewhere the seed chooses and takes the first name that’s free.
function pick(
  s: Life,
  tag: string,
  all: readonly string[],
  met: string[] = [],
) {
  const at = Math.floor(roll(s.seed, "mask:" + tag) * all.length);
  const order = [...all.slice(at), ...all.slice(0, at)];
  const used = taken(s);
  return (
    order.find((n) => !used.has(n.split(" ")[0]) && !met.includes(n)) ??
    order[0]
  );
}
const some = (s: Life, tag: string, n: number) =>
  Math.floor(roll(s.seed, "mask:" + tag) * n);
export function begin(s: Life): Con {
  return (s.con ??= {
    since: s.age,
    gift: 20 + some(s, "gift", 20),
    close: 0,
    warm: 20,
    chum: {
      name: pick(s, "chum", chums),
      way: some(s, "chumWay", chumWays.length),
      bond: 50,
      as: "in",
    },
    hunter: {
      name: pick(s, "hunter", hunters),
      way: some(s, "hunterWay", hunterWays.length),
      post: 1,
    },
    past: [],
    knows: [],
    deeds: [],
    seen: [],
    due: [],
  });
}
export const first = (name: string) => name.split(" ")[0];
export function start(s: Life, kind: Kind) {
  const c = begin(s);
  const n = c.past.length;
  const met = c.past.flatMap((p) => [p.name, p.mark]);
  const ways = Object.keys(markWays) as MarkWay[];
  // Two families need somebody on the other side who means it.
  const way =
    kind === "double" ? "loves" : ways[some(s, "way" + n, ways.length)];
  const called = pick(
    s,
    "last" + n,
    lasts,
    lasts.filter((l) => met.some((m) => m.endsWith(l))),
  );
  c.on = {
    kind,
    name: (lie(kind).title ?? pick(s, "first" + n, firsts)) + " " + called,
    from: s.age,
    step: 0,
    fray: 10,
    taken: 0,
    mark: { name: pick(s, "mark" + n, marks, met), way, love: 40 },
    told: [],
  };
  // Somebody new comes along, if the last one didn’t work out.
  if (c.chum.as !== "in")
    c.chum = {
      name: pick(s, "chum" + n, chums, [
        c.chum.name,
        ...c.deeds.flatMap((d) => d.name ?? []),
      ]),
      way: some(s, "chumWay" + n, chumWays.length),
      bond: 45,
      as: "in",
    };
  // Somebody who’s retired doesn’t sit outside in the cold. The file goes to the next one along.
  if (
    c.seen.includes("retired") &&
    !c.deeds.some((d) => d.key === "new file")
  ) {
    deed(s, "new file", c.hunter.name);
    c.hunter = {
      name: pick(s, "hunter2", hunters, [c.hunter.name]),
      way: some(s, "hunterWay2", hunterWays.length),
      post: 0,
    };
    c.close = 0;
    c.warm = 20;
  }
  delete c.sham;
  return c.on;
}
export function deed(s: Life, key: string, name?: string) {
  const c = begin(s);
  if (c.deeds.length < 200)
    c.deeds.push({ key, age: s.age, ...(name ? { name } : {}) });
}
export const did = (s: Life, key: string) =>
  s.con?.deeds.filter((d) => d.key === key).at(-1);
export function later(s: Life, key: string, years: number) {
  const c = begin(s);
  if (
    c.due.length < 30 &&
    !c.seen.includes(key) &&
    !c.due.some((d) => d.key === key)
  )
    c.due.push({ key, age: Math.min(130, s.age + years) });
}
export const add = (n: number, by = 0) => clamp(Math.round(n + by));

// The chance of it all coming out at the next birthday. The same number is shown and rolled.
export function risk(s: Life) {
  const c = s.con;
  if (!c?.on || !c.on.step) return 0;
  return Math.round(
    Math.min(
      75,
      Math.max(1, (c.on.fray - 30) * 0.6 + Math.max(0, c.close - 30) * 0.4),
    ),
  );
}
// What’s against you in court, before any lawyer.
export const evidence = (s: Life) => {
  const c = s.con!;
  return Math.round(
    Math.min(
      90,
      Math.max(
        20,
        40 +
          c.close / 4 +
          (c.on?.book ? 18 : 0) -
          c.gift / 8 -
          (c.warm >= 60 ? 15 : 0),
      ),
    ),
  );
};
// Money by deception interests the ordinary police as well, sometimes years later.
export function offend(s: Life, heat: number) {
  const kind = lie(s.con!.on!.kind).offence;
  const c = beginCrime(s);
  shift(c, { heat });
  if (!c.open.some((o) => o.kind === kind && s.age - o.age < 3))
    remember(c, kind, s.age);
}
export function take(s: Life, amount: number) {
  const on = s.con?.on;
  s.cash += amount;
  if (!on || amount <= 0) return;
  on.taken += amount;
  offend(s, Math.min(12, 2 + Math.round(amount / 8000)));
}

// A job you could be sacked from, or could swap for another.
export const employed = (s: Life) =>
  s.pay > 0 &&
  s.age < retirementAge &&
  !serving(s) &&
  !isBranch(s.track) &&
  !vocation(s) &&
  !atHome(s);
export const canSwap = (s: Life) =>
  s.age < retirementAge - 2 &&
  !!s.track &&
  !serving(s) &&
  !isBranch(s.track) &&
  !vocation(s) &&
  !atHome(s) &&
  !s.degree &&
  !s.course &&
  !(["tech", "trade"].includes(s.track) && s.rank === 0) &&
  !s.used.includes("careerChange");

const trust = (s: Life, who: Contact, by: number) => {
  s.people[who].trust = add(s.people[who].trust, by);
};
const parents = (s: Life) =>
  familyParents(s).filter((id) => s.people[id].lostAt > s.age);
// Everybody who hadn’t been told finds out at once.
export function disgrace(s: Life, by = 1) {
  const c = begin(s);
  for (const id of [...parents(s), "friend"] as Contact[])
    trust(s, id, Math.round((c.knows.includes(id) ? -4 : -12) * by));
  if (!s.dating) return;
  const knew = c.knows.includes("peer");
  trust(s, "peer", Math.round((knew ? -6 : -20) * by));
}
export const confidants = (s: Life) =>
  (["friend", "peer", ...parents(s)] as Contact[]).filter(
    (id) =>
      known(s, id) && (id !== "peer" || s.dating) && !s.con?.knows.includes(id),
  );
const secondHalf = "They’d met. They’d compared photographs.";
// Every lie stops in one place, whoever stops it.
export function finish(s: Life, how: End) {
  const c = begin(s);
  const on = c.on;
  if (!on) return;
  if (c.past.length >= most) c.past.shift();
  c.past.push({
    kind: on.kind,
    name: on.name,
    from: on.from,
    to: s.age,
    how,
    taken: on.taken,
    mark: on.mark.name,
    way: on.mark.way,
  });
  delete c.on;
  c.due = c.due.filter((d) => d.key !== "exposed");
  const h = c.hunter;
  if (how === "caught" && h.post < posts.length - 1) h.post++;
  else if (how === "free" && c.close >= 40 && h.post > 0) h.post--;
  c.close = Math.round(c.close / (how === "free" ? 2 : 4));
  const peer = s.people.peer;
  if (["caught", "exposed"].includes(how)) {
    disgrace(s);
    if (
      s.dating &&
      (on.kind === "double"
        ? peer.trust < 60
        : on.kind === "suitor"
          ? peer.trust < 45 && !c.knows.includes("peer")
          : peer.trust < 20)
    )
      endRelationship(
        s,
        on.kind === "double"
          ? `${peer.name} and ${on.mark.name} came to see you together. ${secondHalf} Neither of them was crying, and you’d have preferred it.`
          : on.kind === "suitor"
            ? `${peer.name} read about the hotel. Then ${peer.name} read about the ring. They packed for you, and folded everything.`
            : `“I don’t know which of you I’ve been living with,” said ${peer.name}. They took the cases, and left you the good name.`,
      );
    if (employed(s) && wins(s, "sacked", 45)) {
      loseJob(s);
      note(
        s,
        "Somebody put the newspaper on your desk, open at the page. Your job was gone by lunch.",
      );
    }
  }
  if (how === "left") return;
  const soon = (key: string) => 6 + some(s, key + c.past.length, 14);
  const comes = (key: string, odds: number) =>
    roll(s.seed, "mask:comes:" + key + c.past.length) < odds;
  if (on.step >= 2) {
    if (comes("own", 0.85))
      later(
        s,
        "after-" + on.kind,
        soon("own") + (on.kind === "doctor" ? 18 : 5),
      );
    if (comes("mark", 0.75))
      later(
        s,
        how === "conned" ? "again" : "after-" + on.mark.way,
        soon("mark"),
      );
  }
  if (c.warm >= 45 && comes("hunter", 0.8)) later(s, "retired", soon("hunter"));
  if (on.taken > 20000 && comes("film", 0.45))
    later(s, "film", 12 + soon("film"));
  if (comes("pupil", 0.4)) later(s, "pupil", 8 + soon("pupil"));
}
// Charged under your own name. The rest belongs to crime/law.ts.
export function charge(s: Life) {
  const c = s.con!;
  const kind = c.on?.kind ?? c.past.at(-1)!.kind;
  const strength = evidence(s);
  const amount = c.on?.taken ?? 0;
  beginCrime(s);
  if (amount || !s.crime!.open.length)
    remember(s.crime!, lie(kind).offence, s.age);
  finish(s, "caught");
  arrest(s, lie(kind).offence, strength);
}

// Runs after every action, so whatever else happens to you happens to the lie as well.
export function reconcileCon(s: Life) {
  const c = s.con;
  if (!c || s.age >= s.end) return;
  const on = c.on;
  if (on && s.crime?.case) finish(s, "caught");
  else if (on && elsewhere(s)) {
    const home = !!s.late?.place;
    finish(s, home ? "free" : "left");
    note(
      s,
      home
        ? `The home has you down as ${on.name}. It was the name on the letter you had in your hand. Nobody has asked, and it’s on your door now.`
        : `Nobody was being ${on.name} any more. Somebody else has got the post, and it’s piling up.`,
    );
  } else if (on?.kind === "double" && !s.dating) {
    finish(s, "left");
    note(
      s,
      `You’ve only got one family now, and it’s ${on.mark.name}. You’ve kept both sets of keys. There’s nothing left to lie about, and it’s very quiet in the car.`,
    );
  }
  if (c.sham && elsewhere(s)) delete c.sham;
  c.knows = c.knows.filter((k) => k !== "peer" || s.dating);
  // A conviction, whenever it finally came.
  const p = c.past.at(-1);
  if (p?.how === "caught") {
    const r = s.crime?.record.at(-1);
    if (r && r.years > 0 && r.age >= p.to && r.kind === lie(p.kind).offence) {
      p.how = "prison";
      const back = Math.min(Math.max(0, s.cash), Math.round(p.taken * 0.4));
      s.cash -= back;
      if (back)
        note(
          s,
          `The court gave ${money(back)} of it back to the people it had come from. There was a list. You’d forgotten some of them.`,
        );
    }
  }
}
