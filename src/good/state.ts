import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { clamp } from "../relationships/shared";
import { scenes } from "./scenes";

export const causes = {
  mask: [
    "Wear a mask on night patrol",
    "the night patrol",
    "Walk night staff home",
    0,
    20,
    "You waited at the last stop. A cleaner took your arm for the walk under the bridge.",
  ],
  kitchen: [
    "Run a street kitchen",
    "the street kitchen",
    "Cook on the pavement",
    120,
    12,
    "You fed the queue. The last man brought his own mustard.",
  ],
  gift: [
    "Put your name on a clinic",
    "the clinic",
    "Pay for another ward",
    25000,
    4,
    "They put your name above the beds. You can read it lying down.",
  ],
  leak: [
    "Blow the whistle on stolen wages",
    "the wages inquiry",
    "Check the payslips",
    0,
    16,
    "You found an unpaid quarter of an hour on every slip. It came to six years.",
  ],
  march: [
    "Protest full time for the night bus",
    "the night bus campaign",
    "Camp outside the depot",
    0,
    28,
    "You woke at five to the sound of empty buses going out to work.",
  ],
  room: [
    "Take people in",
    "the spare bed scheme",
    "Give up your bed",
    300,
    10,
    "You slept on the floor. In the morning a stranger had put a cushion under your head.",
  ],
  secret: [
    "Help in secret",
    "the unsigned envelopes",
    "Clear a stranger’s bill",
    200,
    6,
    "The cashier stamped PAID. The space for a name stayed empty.",
  ],
} as const;
export type Kind = keyof typeof causes;
export const kinds = Object.keys(causes) as Kind[];
export const motives = {
  love: "You wanted somebody to get home in one piece.",
  guilt: "You remembered walking past.",
  applause: "You liked the sound of a room clapping.",
  tax: "You wanted a smaller tax bill.",
};
export type Why = keyof typeof motives;
export const ends = {
  saint: "had a statue put up in your honour",
  exposed: "lost the cause when the books came out",
  burnt: "burnt out",
  prison: "went to prison over it",
  handed: "left it in Glynis’s hands",
  forgotten: "slipped out of the story",
  boss: "became the sort of boss you used to fight",
};
export type End = keyof typeof ends;
export interface Good {
  kind: Kind;
  why: Why;
  from: number;
  last: number;
  worked: number;
  years: number;
  reach: number;
  strain: number;
  dirt: number;
  trust: number;
  charged: boolean;
  end: End | null;
  until: number;
  seen: { key: string; age: number; answer: number }[];
}
export const canGood = (s: Life) =>
  s.age >= 16 && s.age < s.end && !elsewhere(s) && !s.good?.end;
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function finish(s: Life, end: End, line: string) {
  const g = s.good!;
  g.end = end;
  g.until = s.age;
  g.charged = false;
  note(s, line, end === "saint" ? 8 : end === "handed" ? 5 : -4);
}
export function settle(s: Life) {
  const g = s.good!;
  if (g.dirt === 100)
    finish(
      s,
      "exposed",
      "The paper printed both sets of figures. Even the correction made the front page.",
    );
  else if (g.strain === 100)
    finish(
      s,
      "burnt",
      "You sat down to do up a shoelace. An hour later the other one was still loose. You rang round and cancelled everything.",
    );
  else if (!g.reach)
    finish(
      s,
      "forgotten",
      g.kind === "secret"
        ? "One by one the letters stopped. You used the last stamp on a birthday card."
        : "The last meeting was you and a bowl of mints. You took the bowl home.",
    );
}
export function goodStories(s: Life) {
  const g = s.good;
  if (!g) return [];
  return [
    "You took up " +
      causes[g.kind][1] +
      " at " +
      g.from +
      ". " +
      motives[g.why],
    ...(g.end ? ["You " + ends[g.end] + " at " + g.until + "."] : []),
    ...g.seen
      .filter((d) => scenes[d.key].group === "later")
      .map((d) => scenes[d.key].answers[d.answer][2]),
  ];
}
export function goodNotice(s: Life) {
  const g = s.good;
  if (g?.kind === "secret" && g.years)
    return "An unsigned envelope turned up for the collection.";
  return g?.years
    ? "Worked on " +
        causes[g.kind][1] +
        (g.end
          ? " and " +
            ends[g.end]
              .replace("your honour", "their honour")
              .replace("you used", "they used")
          : "") +
        "."
    : null;
}
