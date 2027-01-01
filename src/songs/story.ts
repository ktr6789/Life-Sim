import type { Life } from "../life";
import { did, roles, type Muse } from "./state";

const count = (n: number, thing: string) =>
  `${n} ${n === 1 ? thing : thing + "s"}`;
// What a life in music came to. The first that fits is the one people remember.
const legacies: [
  (q: Muse, s: Life) => unknown,
  you: string,
  obituary: string,
][] = [
  [
    (q) => did(q, "skip"),
    "You were discovered, a little late.",
    "Made a record that sold four hundred copies, and was found in a skip, and then by everybody.",
  ],
  [
    (q) => did(q, "timetables", 0),
    "You put Emrys Toll’s name on forty-one tunes, and yours on none.",
    "Saved forty-one tunes written on bus timetables, and made sure people knew whose they were.",
  ],
  [
    (q) => did(q, "stadium", 0),
    "Forty thousand people once changed key for you.",
    "Once sang in the wrong key, and forty thousand people moved over to it.",
  ],
  [
    (q) => did(q, "margaret")?.won === false,
    "Your best-known song turned out to be somebody else’s.",
    "Was well known for a song called ‘Margaret’, in brackets.",
  ],
  [
    (q) => did(q, "harp", 1),
    "You became Lucan Roux.",
    "Ran a record label like a family. The family has asked not to comment.",
  ],
  [
    (q) => q.ears >= 100,
    "The music took your hearing, and you’d had a good look at it first.",
    "Played until the sound went, and could still tell you who was flat.",
  ],
  [
    (q) => did(q, "whiskers"),
    "You wrote the one about the cat food.",
    "Wrote songs about love, death and the sea, and the one everybody knows, about cat food.",
  ],
  [
    (q) => q.hits >= 4,
    "You had an ear for other people.",
    "Ran a label over a dentist and found half the people you’ve heard of.",
  ],
  [
    (q) => q.years.teacher >= 12,
    "Half the street can play something because of you.",
    "Taught half the street to play. The other half moved.",
  ],
  [
    (q) => q.years.producer >= 12,
    "You spent your best years behind the glass, saying “one more”.",
    "Said “one more” to a generation of singers, and was usually right.",
  ],
  [
    (q) => q.folded,
    "You had a record label and then you didn’t.",
    "Once owned a record label, and nine hundred nice covers.",
  ],
  [
    (q) => did(q, "farewell", 1),
    "You gave five farewell concerts and meant one of them.",
    "Retired from music five times.",
  ],
  [
    (q, s) => q.from <= s.age - 20 && s.music!.catalogue.length >= 8,
    "You kept making songs, and somebody always wanted one.",
    "Kept making songs, whether or not anybody had asked.",
  ],
];
const legacy = (s: Life) =>
  s.muse && legacies.find(([fits]) => fits(s.muse!, s));

export function museNote(s: Life) {
  const q = s.muse;
  return !q || q.role === "artist" || q.role === "free" ? null : roles[q.role];
}
export function museStories(s: Life) {
  const q = s.muse;
  if (!q) return [];
  const out: string[] = [];
  if (q.stopped) out.push(`You stopped playing live at ${q.stopped.age}.`);
  if (q.years.producer)
    out.push(
      `You produced other people’s records for ${count(q.years.producer, "year")}.`,
    );
  if (q.years.label)
    out.push(
      `You ran a label for ${count(q.years.label, "year")}. Hits · ${q.hits}.`,
    );
  if (q.years.teacher)
    out.push(`You taught music for ${count(q.years.teacher, "year")}.`);
  if (did(q, "rowf", 0))
    out.push("You went to a concert with Mr Abbott every year, in row F.");
  if (did(q, "ramp", 0)) out.push("You bought Hob his last van.");
  if (did(q, "quiet", 0))
    out.push("You cancelled a year of music to get well.");
  const end = legacy(s);
  if (end) out.push(end[1]);
  return out;
}
export const museObituary = (s: Life) => legacy(s)?.[2] ?? null;
