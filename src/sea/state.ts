import type { Life } from "../life";
import { clamp } from "../relationships/shared";
import { elsewhere } from "../land/state";

export const berths = {
  fish: [
    "Deckhand on a trawler",
    "Little Mercy",
    "The freezer door still bears the teeth marks of a seal.",
    "Your share depends on the catch.",
    4800,
    13,
  ],
  liner: [
    "Cabin staff on a cruise ship",
    "Queen of Tuesday",
    "She once carried sheep. The lifts still stop at Fodder.",
    "A happy crew shares the tips.",
    4200,
    6,
  ],
  freight: [
    "Cargo ship hand",
    "Good Credit",
    "There’s a whole tram welded into the mess. Nobody ever came for it.",
    "The long run pays a quarter more.",
    5400,
    10,
  ],
  dive: [
    "Salvage crew",
    "Second Opinion",
    "The brass bell came off the tug that used to tow her.",
    "One trip in five can treble your pay. Heavy wear.",
    4600,
    19,
  ],
  yacht: [
    "Steward on a rich idler’s yacht",
    "Tax Year",
    "Her first owner lost her over a game of bowls.",
    "Pristine paint earns a bonus.",
    5400,
    8,
  ],
  run: [
    "Run away as a stowaway",
    "Spare Penny",
    "A boy once lived a month in the piano crate.",
    "Work off your passage. No pay on the first trip.",
    3800,
    9,
  ],
  contraband: [
    "Smuggler",
    "Sunday Best",
    "A judge bought her at a customs auction. Twice.",
    "Each run risks a fraud charge (35%).",
    10500,
    12,
  ],
} as const;
export type Berth = keyof typeof berths;
export const kinds = Object.keys(berths) as Berth[];
export const ranks = [
  "new hand",
  "watch leader",
  "first officer",
  "captain",
  "owner",
];
export const post = (rank: number) => (rank < 2 ? "a " : "the ") + ranks[rank];
export const ends = {
  wreck: "lost the ship",
  fleet: "put a fleet to sea",
  love: "came ashore for love",
  harbour: "retired to the harbour",
  ghost: "came home after being declared dead",
  prison: "went to prison",
  quit: "handed back the key",
  dismissed: "lost the berth to Skeggs",
};
export type End = keyof typeof ends;
export type Sea = {
  kind: Berth;
  from: number;
  last: number;
  sailed: number;
  trips: number;
  rank: number;
  hull: number;
  crew: number;
  shore: number;
  stay: boolean;
  charged: boolean;
  end: End | null;
  until: number;
  // The last year you spent nine months away.
  away?: number;
  seen: { key: string; age: number; answer: number }[];
};
export const ship = (q: Sea) => berths[q.kind][1];
export const canSail = (s: Life) =>
  s.age >= 16 && s.age < s.end && !elsewhere(s) && !s.sea?.end;
// Nine months at sea leaves no room for a job, a cause or a pursuit on land.
export const atSea = (s: Life) => s.sea?.away === s.age;
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function finish(s: Life, end: End, text: string, mood: number) {
  const q = s.sea!;
  // Whatever the court decides after this, the sea part’s already over.
  q.charged = false;
  q.end = end;
  q.until = s.age;
  note(s, text, mood);
}
export function crew(s: Life, by: number) {
  const q = s.sea!;
  q.crew = clamp(q.crew + by);
  if (!q.crew) {
    if (q.rank === 4) {
      q.crew = 35;
      s.cash -= 12000;
      note(
        s,
        "Everyone walked. A relief crew cost you $12,000. They wanted it in advance.",
        -8,
      );
    } else if (q.rank) {
      q.rank--;
      q.crew = 30;
      note(s, "Skeggs took your stripes. You unpicked them yourself.", -6);
    } else
      finish(
        s,
        "dismissed",
        "Skeggs stood on the gangway with your bag. Your shoes were in a carrier bag of their own.",
        -10,
      );
  }
}
