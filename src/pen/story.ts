import type { Life } from "../life";
import { alive, book, did, subjects, title, type Pen } from "./state";

const count = (n: number, thing: string) =>
  `${n} ${n === 1 ? thing : thing + "s"}`;
// What a life in writing came to. The first that fits is the one people remember.
const legacies: [
  (q: Pen, s: Life) => unknown,
  you: string,
  obituary: string,
][] = [
  [
    (q) => q.books.filter((b) => b.prize).length,
    "You won the Long Lamp. You read by it.",
    "Won the Long Lamp, and thanked the onions.",
  ],
  [
    (q) => did(q, "halfseat"),
    "You and your oldest friend wrote each other down.",
    "Wrote a book about a friend, and was the best thing in the friend’s.",
  ],
  [
    (q) => did(q, "string", 0),
    "Your best book has somebody else’s name on it as well.",
    "Shared a book with an editor, and always said that the quiet parts were hers.",
  ],
  [
    (q) => q.books.filter((b) => b.truth).length >= 4,
    "You told the truth about everybody, in alphabetical order.",
    "Told the truth about everybody, and was asked to fewer parties each year.",
  ],
  [
    (q) => q.books.length >= 5,
    "You wrote a whole shelf.",
    "Wrote a whole shelf. It had to be a strong one.",
  ],
  [
    (q) => did(q, "word", 1),
    "Your last book had gaps in it, and people read those too.",
    "Wrote a last, short book with gaps in it. The gaps are the best part.",
  ],
  [
    (q) => (q.drawer?.pages ?? 0) >= 60 && q.books.length,
    "There’s a book in your bottom drawer that nobody’s read.",
    "Left a book in the bottom drawer. It’s better than the others.",
  ],
  [
    (q) => q.ghosts >= 8,
    "You wrote a lot of famous books. You can’t say which.",
    "Wrote a great many famous books, and isn’t on any of them.",
  ],
  [
    (q) => q.burnt >= 2,
    "You burnt more than you kept.",
    "Burnt more than most people write.",
  ],
  [
    (q, s) =>
      (["mum", "dad"] as const).some(
        (id) => book(q, id) && !alive(s, id) && did(q, "margins"),
      ),
    "You wrote your family down before you’d forgotten how they laughed.",
    "Wrote the family down, and got the laugh right in the second edition.",
  ],
  [
    (q) => q.books.length === 1,
    "You had one long book in you, and you got it out.",
    "Wrote one long book, and was asked about the next one for life.",
  ],
  [
    (q) => q.books.length,
    "You wrote books. Some of them are still on a shelf somewhere, facing out.",
    "Wrote books, and would turn them to face outwards in shops.",
  ],
  [
    (q) => q.drawer,
    "You wrote a book and never showed anybody.",
    "Wrote a book and never told anybody. It was under the takeaway menus.",
  ],
];
const legacy = (s: Life) => s.pen && legacies.find(([fits]) => fits(s.pen!, s));

export function penNote(s: Life) {
  const w = s.pen?.work;
  return w ? `Writing ${title(w)}` : null;
}
export function penStories(s: Life) {
  const q = s.pen;
  if (!q) return [];
  const out = q.books.map(
    (b) =>
      `Long book at ${b.out} · ${subjects[b.about]} · ${b.sold.toLocaleString("en-AU")} sold${b.prize ? " · the Long Lamp" : ""}${b.self ? " · you printed it yourself" : ""}.`,
  );
  if (q.ghosts)
    out.push(`You wrote ${count(q.ghosts, "book")} for other people.`);
  if (q.burnt) out.push(`You burnt ${count(q.burnt, "book")}.`);
  if (did(q, "ladder") || did(q, "pell", 0))
    out.push("You got Albert Pell his chapter back.");
  const end = legacy(s);
  if (end) out.push(end[1]);
  return out;
}
export const penObituary = (s: Life) => legacy(s)?.[2] ?? null;
