import type { Life } from "../life";
import { money } from "../relationships/shared";
import { kinds, type Kind } from "./kinds";
import { first, type End, type Past } from "./state";

const was: Record<Kind, string> = {
  grift: "sold shares in things that weren’t there",
  doctor: "practised medicine without having learned any",
  pilot: "were a pilot, everywhere but in the air",
  heir: "came home to a family that had never met you",
  forger: "painted old masters, in a shed",
  seer: "passed on messages from the dead, at so much an hour",
  guru: "taught people to breathe, and charged them for it",
  suitor: "got engaged for a living",
  spy: "wrote down what your friends said, for people without names",
  double: "had two families, and one coat",
};
const how: Record<End, (p: Past) => string> = {
  free: () => "Nobody ever found out.",
  caught: () => "You were charged.",
  prison: () => "You went to prison for it.",
  exposed: () => "It all came out.",
  clean: (p) => `In the end you told ${p.mark} yourself.`,
  became: (p) =>
    ({
      grift: "Then you went to work for the other side.",
      doctor: "Then you learned how, and did it properly.",
      pilot: "Then you learned to fly.",
      heir: "They’d known all along, and they kept you.",
      forger: "Then you signed your own name.",
      seer: "Then you stopped talking, and listened.",
      guru: "Then you found that some of it was true.",
      suitor: `Then you tore up the ticket, and stayed near ${p.mark}.`,
      spy: "Then you changed sides, and stayed.",
      double: "Then you introduced them, and they got on.",
    })[p.kind],
  conned: () => "The whole time, somebody was doing it to you.",
  left: () => "You stopped before the end.",
};
const lines: Record<string, (name: string) => string> = {
  bridge: () => "You sold a government a bridge that wasn’t there.",
  pim: (n) => `You took ${n}’s pension, and he asked for the bag back.`,
  "page forty": () => "You once saved a man’s life, with a book.",
  "bed six": (n) => `You wear ${n}’s scarf, and don’t say why.`,
  chart: (n) => `You changed one number on ${n}’s chart.`,
  three: () => "You told her granddaughter what the number was.",
  border: () => "You led eight people over a border, in a hat.",
  "real captain": () =>
    "You were flown home by somebody whose form you’d filled in.",
  duck: () => "You opened twenty-six birthday presents that weren’t yours.",
  "real heir": () => "You told the real one what their mother was like.",
  mouse: () => "There’s a mouse under the boat in Room nine.",
  "mine all along": () => "Your fakes now sell under your own name.",
  "told the mother": () =>
    "You told a frightened mother that you couldn’t see anything.",
  "found boy": () => "You said “water”, and you were right.",
  "said water": () => "You said “water”, and you were wrong.",
  "joan signed": (n) => `You had ${n} sign something, and she drew a sun.`,
  jilted: (n) => `You left ${n} on the morning of the wedding.`,
  committee: () =>
    "You’re honorary treasurer to seven people that you were engaged to.",
  railway: (n) => `${n} went to prison for a word that you’d made up.`,
  "gate opened": (n) => `You went down to the gate, when ${n} came.`,
  wilf: () => "You stood at the back of Wystan’s wedding.",
  "sold chum": (n) => `You gave the police ${n}’s real name.`,
  "bus stations": (n) =>
    `You and ${n}, who’d hunted you for years, looked at bus stations together.`,
  "sat with": (n) => `You sat with ${n} at the end, for nine days.`,
  list: (n) => `You wrote to ${n} to say which bits had been true.`,
  "last dance": () => "You did one last one, and it took nine minutes.",
  robin: () => "You posted a crook’s money back, $400 at a time.",
  film: () => "They made a film about you. You walked past in it.",
  "was conned": () => "You lent $2,000 to somebody with a boat.",
  "boat came in": () => "You once lent $2,000 to a stranger, and got it back.",
  crab: () => "You were the doctor at a wedding that you hadn’t been asked to.",
};
export function conStories(s: Life) {
  const c = s.con;
  if (!c) return [];
  const out = c.past
    .filter((p) => p.how !== "left" || p.to > p.from)
    .map(
      (p) =>
        `As ${p.name}, you ${was[p.kind]}${p.taken ? ` and took ${money(p.taken)}` : ""}. ${how[p.how](p)}`,
    );
  if (c.on?.step)
    out.push(
      `You ${s.age >= s.end ? "died" : "are living"} as ${c.on.name}. You ${was[c.on.kind]}.`,
    );
  for (const d of c.deeds)
    if (Object.hasOwn(lines, d.key)) {
      const line = lines[d.key](d.name ?? "somebody");
      if (!out.includes(line)) out.push(line);
    }
  return out.slice(0, 16);
}

// For the obituary: what’s on the stone, and one thing about it.
export function conFacts(s: Life) {
  const c = s.con;
  if (!c) return [];
  const real = c.past.filter((p) => p.how !== "left");
  const last = c.on?.step ? c.on : real.at(-1);
  if (!last) return [];
  const found = real.some((p) =>
    ["caught", "prison", "exposed", "clean", "became"].includes(p.how),
  );
  const wrong = c.on?.step || c.stone === "alias";
  const stone =
    c.stone === "both"
      ? `The stone says ${s.name}, and under that it says ${last.name}, and there’s one date.`
      : wrong
        ? `The name on the stone is ${last.name}. There was never anybody called that.`
        : found
          ? `The stone says ${s.name}. Somebody’s written “allegedly” underneath, in chalk, and it’s been let stay.`
          : `The stone says ${s.name}. A wreath came for ${last.name}, and nobody knew where to put it.`;
  const has = (key: string) => c.deeds.filter((d) => d.key === key).at(-1);
  const friend = has("bus stations");
  const extra = friend
    ? `${friend.name}, of the police, retired, brought eggs.`
    : has("mouse")
      ? "Is survived by a mouse, under a boat, in Room nine."
      : has("committee")
        ? "Seven people came with the same ring on."
        : has("wilf")
          ? "A tall man at the back held up a tea towel."
          : has("bridge")
            ? "Leaves a bridge."
            : has("sat with")
              ? `Was somebody else, for nine days, for ${has("sat with")!.name}, who’d asked for them.`
              : real.some((p) => p.how === "became")
                ? "Was, in the end, more or less who they’d said."
                : real.length >= 3
                  ? `Was ${real.length} other people, all of them good company.`
                  : last.mark
                    ? `${first(typeof last.mark === "string" ? last.mark : last.mark.name)} wasn’t told.`
                    : "";
  return [stone, extra].filter(Boolean);
}
