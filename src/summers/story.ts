import type { Life } from "../life";
import { did, first, latest, places, there, type Summers } from "./state";

// What all those summers came to. The first that fits is the one people remember.
const legacies: [
  (q: Summers) => unknown,
  you: (at: string, q: Summers) => string,
  obituary: (at: string, q: Summers) => string,
][] = [
  [
    (q) => did(q, "keys", 0),
    (at) => `You bought ${at}, and still wiped your feet.`,
    (at) => `Owned ${at}, and always asked before using the good mugs.`,
  ],
  [
    (q) => did(q, "layby", 0),
    (at) => `When ${at} had gone, you all met in a lay-by instead.`,
    () =>
      "Spent the same two weeks in a lay-by, long after there was anywhere to go.",
  ],
  [
    (q) => did(q, "canoe", 0),
    () => "You were a monster, for one afternoon.",
    () => "Was, for one afternoon, a lake monster. The pictures are very good.",
  ],
  [
    (q) => did(q, "envelope"),
    () => "You played one game of chess, a move a summer.",
    () =>
      "Had one game of chess on the go for years, at the rate of a move a summer.",
  ],
  [
    (q) => did(q, "mountain"),
    () => "You were there the day they found the mountain.",
    (at) => `Swore that there was a mountain behind ${at}, and there was.`,
  ],
  [
    (q) => did(q, "bell", 0),
    () => "You got two brothers on to the same step.",
    () => "Ended a forty-year silence, and then couldn’t get to sleep for it.",
  ],
  [
    (q) => did(q, "plaque"),
    () => "They put your bench up early, and you sat on it.",
    (at) =>
      `Had a memorial bench at ${at}, and was often to be found sitting on it.`,
  ],
  [
    (q) => did(q, "last", 0),
    (at) => `You were at ${at} on the last night.`,
    (at) => `Was at ${at} on the last night, and stayed to the end.`,
  ],
  [
    (q) => q.went.length >= 25,
    (at, q) => `You went to ${at} ${q.went.length} times.`,
    (at, q) =>
      `Went to ${at} ${q.went.length} times, and never once found the good towels.`,
  ],
  [
    (q) => q.gone,
    (at) => `You outlasted ${at}.`,
    (at) => `Could still draw you a map of ${at}, which isn’t there.`,
  ],
  [
    (q) => q.went.length >= 10,
    (at) => `There’s a hook at ${at} with your coat on it.`,
    (at) => `Left a coat on a hook at ${at}. They’ve kept it.`,
  ],
  [
    (q) => q.went.length <= 2,
    (at) => `You always meant to go back to ${at}.`,
    (at) => `Always meant to go back to ${at}.`,
  ],
  [
    () => true,
    (at) => `You could find the light switch in the dark at ${at}.`,
    (at) => `Knew where the light switch was at ${at}.`,
  ],
];
const legacy = (s: Life) =>
  s.summers && legacies.find(([fits]) => fits(s.summers!))!;

export function summerNote(s: Life) {
  const q = s.summers;
  if (!q || q.gone) return null;
  const { name } = places[q.place];
  return there(s, q)
    ? `You’re at ${name}`
    : `Last at ${name} at ${latest(q).age}`;
}
export function summerStories(s: Life) {
  const q = s.summers;
  if (!q) return [];
  const { name } = places[q.place];
  const n = q.went.length;
  const out = [
    `The same two weeks · ${name.replace("the ", "The ")} · ${n === 1 ? "1 summer" : n + " summers"}${n > 1 ? `, from ${first(q)} to ${latest(q).age}` : ` at ${first(q)}`}.`,
  ];
  if (q.gone)
    out.push(
      q.gone.how === "lost"
        ? `It went at ${q.gone.age}.`
        : `It was sold at ${q.gone.age}.`,
    );
  out.push(legacy(s)![1](name, q));
  return out;
}
export const summerObituary = (s: Life) => {
  const q = s.summers;
  return q ? legacy(s)![2](places[q.place].name, q) : null;
};
