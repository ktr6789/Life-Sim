import type { Life } from "../life";
import { clubs, did, roles, type Pitch } from "./state";

const count = (n: number, thing: string) =>
  `${n} ${n === 1 ? thing : thing + "s"}`;
// What a life in football came to. The first that fits is the one people remember.
const legacies: [
  string,
  (q: Pitch, s: Life) => unknown,
  you: string,
  obituary: string,
][] = [
  [
    "banned",
    (q) => q.stopped?.how === "ban",
    "You were banned from football for life over a derby.",
    "Was banned from football for life, and never once said it was unfair.",
  ],
  [
    "rule",
    (q) => did(q, "rule"),
    "Children stopped heading the ball because of what you said in a church.",
    "Said the thing about heading in a church full of centre-halves. Children don’t do it now.",
  ],
  [
    "won",
    (q) => q.won >= 3,
    "You were one of the great managers, and still are in two pubs.",
    "Won the league as a manager more than twice, in the same coat.",
  ],
  [
    "goal",
    (q) => did(q, "penalty")?.won,
    "You scored the penalty.",
    "Scored the penalty. Yes, that one.",
  ],
  [
    "missed",
    (q) => did(q, "penalty")?.won === false,
    "You missed the penalty.",
    "Missed the penalty, and was asked about it on every bus for the rest of time.",
  ],
  [
    "kids",
    (q) => q.years.youth >= 12,
    "Half the town was once in your under-sixteens.",
    "Taught half the town to pass, on Tuesdays, in the rain.",
  ],
  [
    "sacked",
    (q) => q.sacked >= 3,
    "You were sacked three times and kept all the mugs.",
    "Was sacked by three football clubs and had a mug from each.",
  ],
  [
    "voice",
    (q) => q.years.voice >= 10,
    "You talked about football for longer than you played it.",
    "Explained football to the nation from a stool.",
  ],
  [
    "title",
    (q) => q.won,
    "You won the league as a manager.",
    "Won the league once as a manager, with the wrong speech.",
  ],
  [
    "knee",
    (q) => q.stopped?.how === "knee",
    "Your knee ended it before you did.",
    "Played until the knee said otherwise.",
  ],
];
const legacy = (s: Life) =>
  s.pitch && legacies.find(([, fits]) => fits(s.pitch!, s));

export function pitchNote(s: Life) {
  const q = s.pitch;
  if (!q) return null;
  if (q.club) return `You manage ${clubs[q.club.id].name}`;
  return q.role === "player" || q.role === "free" ? null : roles[q.role];
}
// Life story, in the order it happened.
export function pitchStories(s: Life) {
  const q = s.pitch;
  if (!q) return [];
  const out: string[] = [];
  if (q.caps) out.push(`You played for the national side ${q.caps} times.`);
  if (q.stopped && q.stopped.how !== "ban")
    out.push(`You stopped playing football at ${q.stopped.age}.`);
  if (q.years.boss)
    out.push(
      `You managed for ${count(q.years.boss, "season")}. Titles · ${q.won}. Sackings · ${q.sacked}.`,
    );
  if (q.years.youth)
    out.push(`You coached under-sixteens for ${count(q.years.youth, "year")}.`);
  if (did(q, "thursdays", 0))
    out.push("On Thursdays you were Orla Stokes’s physio.");
  if (did(q, "bench", 0))
    out.push(
      "You sat next to Bex Lorne for one summer. She’d learned it from you.",
    );
  if (did(q, "gas", 0)) out.push("You once paid a whole team’s wages.");
  const end = legacy(s);
  if (end) out.push(end[2]);
  return out;
}
export const pitchObituary = (s: Life) => legacy(s)?.[3] ?? null;
