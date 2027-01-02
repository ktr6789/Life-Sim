import type { Life } from "../life";
import { inside } from "../crime/state";
import { elsewhere } from "../land/state";
import { offWorld } from "../orbit/state";
import { atSea } from "../sea/state";
import { clamp, money } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";

export const looks = {
  coats: ["Big coats", "big coats", "loud"],
  shirts: ["Plain shirts", "plain shirts", "plain"],
  curtains: ["Old curtains", "dresses cut from old curtains", "loud"],
  pockets: ["Pockets", "more pockets than anybody needs", "plain"],
} as const;
export type Look = keyof typeof looks;
export const lookIds = Object.keys(looks) as Look[];
export const factories = {
  boyle: ["Boyle’s mill", "ordinary prices", 1],
  coop: ["Amara’s co-op", "costs a quarter more", 1.25],
  unit: ["Unit 9", "costs 40% less, and nobody’s been inside", 0.6],
} as const;
export type Factory = keyof typeof factories;
export const places = {
  stall: "a market stall",
  shop: "Minute Hems",
  house: "the House of Sant",
} as const;
export type Place = keyof typeof places;
export const rules = {
  body: "Nobody discusses your body",
  paper: "You read every contract",
  paid: "Nobody gets you for nothing",
} as const;
export type Rule = keyof typeof rules;
export const titles = ["own", "button", "nobody"] as const;
export type Title = (typeof titles)[number];
export const sizes = ["small", "full", "show"] as const;
export type Size = (typeof sizes)[number];

// Each of these can happen to you. The ones in `last` close the whole path, until you go back.
export const ends = {
  quiet: "put the scissors in a drawer and learnt where the drawer was",
  broke: "went broke and sold the mannequins as a set",
  closed: "closed the label while it could still pay everybody",
  fled: "lost a business partner and most of a bank account on the same Tuesday",
  sold: "sold your own name and had to introduce yourself as somebody else",
  cashed: "sold the label and kept your name",
  scandal: "shut the label after what happened in Unit 9",
  handed: "gave the label to the workroom that had been running it anyway",
  museum: "gave a coat to the museum, where you aren’t allowed to touch it",
  fakes:
    "spent your last working years making very good fakes of your own coats",
  daughter:
    "became the Daughter in Larch and Daughter, and banned the tape measure",
  dropped: "were dropped by an agency, by postcard",
  lastwalk: "took a last walk down a runway and didn’t hurry",
  modelled: "stopped modelling and sat down",
};
export type End = keyof typeof ends;
export const last = ["quiet", "handed", "museum", "fakes", "daughter"] as const;
const closing = (e: End) => last.some((l) => l === e);

export const whos = [
  "agent",
  "rival",
  "cutter",
  "critic",
  "partner",
  "muse",
] as const;
export type Who = (typeof whos)[number];
export type Season = {
  age: number;
  look: Look;
  size: Size;
  way: "read" | "own" | "copy";
  hit: boolean;
};
export type Label = {
  title: Title;
  from: number;
  factory: Factory;
  seasons: number;
  hits: number;
  owing: boolean;
  last?: Season;
  partner?: { from: number; skim: number; checked?: number };
};
export type Model = {
  agency: "none" | "larch" | "glass";
  book: number;
  debt: number;
  rules: Rule[];
  on: boolean;
  last?: number;
  asked?: number;
};
export type Fashion = {
  from: number;
  craft: number;
  name: number;
  ties: Record<Who, number>;
  model?: Model;
  place?: Place;
  sewn?: number;
  label?: Label;
  sold?: { age: number; price: number; back?: number };
  exits: { how: End; age: number }[];
  deeds: { key: string; age: number; answer: number }[];
  end?: End;
};

const pick = (s: Life, tag: string, list: string[]) =>
  list[Math.floor(roll(s.seed, "fashion:who:" + tag) * list.length)];
// The same people stay for one life. Who they are, and what they’re like, differs between lives.
export const cast = (s: Life) => ({
  agent: "Leocadia Larch",
  glass: "Dorian Glass",
  sant: "Raimundo Sant",
  cutter: "Bettany Crumb",
  rival: pick(s, "rival", ["Xanthe Bligh", "Lazlo Finch"]),
  critic: pick(s, "critic", ["Sidonie Prynne", "Evander Tidy"]),
  partner: pick(s, "partner", ["Rafe Coulter", "Genevieve Stubbs"]),
  muse: pick(s, "muse", ["Calypso Lowe", "Leander Salter"]),
  client: "Calliope Dane",
  amara: "Amara Diallo",
  boyle: "Temperance Boyle",
  fake: "Gulliver Tolley",
  vess: "Torquil Vess",
  tabitha: "Tabitha Moon",
});
export type Cast = ReturnType<typeof cast>;
export const first = (name: string) => name.split(" ")[0];
export const crooked = (s: Life) => roll(s.seed, "fashion:books") < 0.5;
export const taste = (s: Life) =>
  roll(s.seed, "fashion:taste") < 0.5 ? "loud" : "plain";
// What people will want this year, and what it looks like from the bus.
export const wanted = (s: Life) =>
  lookIds[Math.floor(yearRoll(s, "fashion:wanted") * lookIds.length)];
export const streetOdds = 67;
export function street(s: Life): Look {
  const real = wanted(s);
  if (yearRoll(s, "fashion:street") * 100 < streetOdds) return real;
  const rest = lookIds.filter((l) => l !== real);
  return rest[Math.floor(yearRoll(s, "fashion:wrong") * rest.length)];
}
export const muse = (s: Life) =>
  did(s, "ask") !== undefined && s.fashion!.ties.muse >= 60;

export const here = (s: Life) =>
  s.age >= 18 && s.age < s.end && !atSea(s) && !offWorld(s) && !elsewhere(s);
export const canFashion = here;
export const chance = (s: Life, tag: string) =>
  yearRoll(s, "fashion:" + tag) * 100;
export const did = (s: Life, key: string) =>
  s.fashion?.deeds.find((d) => d.key === key)?.answer;
export const exited = (s: Life, how: End) =>
  !!s.fashion?.exits.some((e) => e.how === how);
// The name over the door. Once yours is sold, you can’t use it for anything with a hem.
export const nameLost = (f: Fashion) => !!f.sold && f.sold.back === undefined;
export const titled = (s: Life, l: Label) =>
  ({ own: s.name, button: "Third Button", nobody: "Nobody in Particular" })[
    l.title
  ];
export function begin(s: Life): Fashion {
  return (s.fashion ??= {
    from: s.age,
    craft: 0,
    name: 0,
    ties: {
      agent: 50,
      rival: 50,
      cutter: 50,
      critic: 50,
      partner: 50,
      muse: 50,
    },
    exits: [],
    deeds: [],
  });
}
export const note = (s: Life, text: string, mood = 0) => {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
};
export function leave(s: Life, how: End, mood = 0) {
  const f = s.fashion!;
  f.exits.push({ how, age: s.age });
  if (how === "lastwalk" || how === "modelled") f.model!.on = false;
  else if (how !== "fled" && how !== "dropped") delete f.label;
  if (closing(how)) {
    if (f.model) f.model.on = false;
    f.end = how;
  }
  note(s, "You " + ends[how] + ".", mood);
}

export const overhead = (f: Fashion) => 2500 + f.name * 120;
export const price = (s: Life) => {
  const f = s.fashion!,
    l = f.label!;
  const full = 30000 + f.name * 6000 + l.hits * 10000;
  return Math.round(
    full * (l.title === "own" ? 1 : 0.6) * (did(s, "vess") === 0 ? 1.1 : 1),
  );
};
// Ostrander wears a name out. The longer they have it, the less they want for it.
export const backPrice = (s: Life) => {
  const { price: paid, age } = s.fashion!.sold!;
  return Math.max(
    15000,
    Math.round(
      paid *
        Math.max(0.2, 1.1 - 0.1 * (s.age - age)) *
        (did(s, "tabitha") === 0 ? 0.7 : 1),
    ),
  );
};
export function fashionYear(s: Life) {
  const f = s.fashion;
  if (!f || f.end || s.age >= s.end) return;
  const c = cast(s);
  const m = f.model;
  if (m?.on) {
    if (m.agency === "glass" && m.debt < 20000)
      m.debt += m.rules.includes("paper") ? 200 : 700;
    const idle = m.last === undefined || m.last < s.age - 1;
    if (idle || (s.age >= 32 && s.age < 45)) m.book = Math.max(0, m.book - 4);
    if (s.age === 45 && m.book > 0) {
      m.book = clamp(m.book + 15);
      note(
        s,
        "The agencies have opened a board called Classics, for anybody over 45. Your picture was already on it.",
      );
    }
    if (!m.book && m.agency === "larch") {
      m.agency = "none";
      leave(s, "dropped", -3);
    }
  }
  const l = f.label;
  if (!l) {
    f.name = Math.max(0, f.name - 1);
    return;
  }
  // You can’t mind a shop from a cell or a cliff. The workroom keeps it ticking over.
  if (!here(s)) {
    f.name = Math.max(0, f.name - 4);
    return;
  }
  f.name = Math.max(0, f.name - (l.last?.age === s.age - 1 ? 1 : 5));
  const p = l.partner;
  if (
    p &&
    crooked(s) &&
    p.skim > 0 &&
    did(s, "ledger") === undefined &&
    s.age - p.from >= 5 &&
    chance(s, "flit") < 25
  ) {
    const gone = Math.min(20000, Math.max(0, Math.floor(s.cash * 0.3)));
    s.cash -= gone;
    delete l.partner;
    f.ties.partner = 0;
    note(
      s,
      `${c.partner} has gone to Portugal with ${money(gone)} of yours and the good stapler. The accounts go back years. So does the boat.`,
      -8,
    );
    leave(s, "fled");
  }
  s.cash -= overhead(f);
  if (s.cash >= 0) l.owing = false;
  else if (l.owing) leave(s, "broke", -10);
  else {
    l.owing = true;
    note(
      s,
      "The label owes money all over town. If you’re still below zero next birthday, they’ll come for the mannequins.",
      -3,
    );
  }
}

export function fashionNote(s: Life) {
  const f = s.fashion;
  if (!f) return null;
  if (f.end) return "The scissors are in a drawer";
  if (f.label) return `You run ${titled(s, f.label)}`;
  if (f.model?.on) return "You’re a model";
  return f.place ? `You sew at ${places[f.place]}` : "Between seasons";
}
export function fashionNotice(s: Life) {
  const f = s.fashion;
  if (!f) return null;
  const how = [...f.exits].reverse().find((e) => e.how !== "dropped")?.how;
  const lines = [
    f.label
      ? `Ran a label called ${titled(s, f.label)}.`
      : f.exits.some((e) => e.how !== "dropped")
        ? "Worked in fashion."
        : f.model
          ? "Was a model."
          : "Could sew.",
  ];
  if (did(s, "set") !== undefined)
    lines.push("One year everybody dressed the way you’d said they would.");
  if (f.sold?.back) lines.push("Sold a name, and bought it back.");
  if (how) lines.push(`You ${ends[how]}.`);
  return lines.join(" ");
}
const told: Record<string, [string, string?, string?]> = {
  set: ["One year, everybody dressed the way you’d said they would."],
  copy: ["You copied a whole collection and put your label in it."],
  measure: [
    "You told a client that the dress was wrong and you weren’t.",
    "You walked out of a casting, and seven people came with you.",
    "You made a casting office apologise in writing.",
  ],
  unit9: [
    "You went inside Unit 9, and then you got everybody out of it.",
    "You told a reporter that you hadn’t known about Unit 9.",
  ],
  credit: [
    "You said whose coat it was, out loud, in the House of Sant.",
    "You hid your initials in a coat that somebody else took the bow for.",
  ],
  ledger: [
    "You caught your business partner with a hand in the till.",
    "You had your business partner arrested over a boat.",
    "You found your business partner stealing, and asked for half.",
  ],
};
export function fashionStories(s: Life) {
  const f = s.fashion;
  if (!f) return [];
  const lines = [`You went into fashion at ${f.from}.`];
  for (const d of f.deeds) {
    const line = Object.hasOwn(told, d.key) && told[d.key][d.answer];
    if (line) lines.push(line);
  }
  for (const e of f.exits) lines.push(`At ${e.age} you ${ends[e.how]}.`);
  if (f.sold?.back)
    lines.push(`At ${f.sold.back} you bought your own name back.`);
  if (f.label && s.age >= s.end)
    lines.push(`${titled(s, f.label)} was still open.`);
  return [...new Set(lines)];
}
