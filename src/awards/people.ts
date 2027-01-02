import { brood, did as kidDid } from "../raising/state";
import { grandchildren } from "../relationships/grandchildren";
import { children } from "../relationships/parenting";
import {
  common,
  everMarried,
  has,
  knows,
  longest,
  rare,
  secret,
  top,
  weddings,
  type AwardGroup,
} from "./shared";

const years = (f: { since: number; over?: { age: number } }, age: number) =>
  (f.over?.age ?? age) - f.since;

export const love: AwardGroup = {
  id: "love",
  name: "Love",
  art: "heart",
  awards: [
    common("wed", "Said yes", "Get married.", "gift", (s) => everMarried(s)),
    common(
      "silver",
      "Silver",
      "Stay with one person for twenty-five years.",
      "star",
      (s) => longest(s) >= 25,
    ),
    top(
      "gold",
      "Gold",
      "Stay with one person for fifty years.",
      "trophy",
      (s) => longest(s) >= 50,
    ),
    rare(
      "cake",
      "You like the cake",
      "Get married three times.",
      "champagne",
      (s) => weddings(s) >= 3,
    ),
    common(
      "window",
      "By the window",
      "Leave somebody at the altar.",
      "person-simple-run",
      (s) => s.loveLife?.tally.altars,
    ),
    common(
      "middle",
      "The middle of the bed",
      "Spend fifteen years single on purpose.",
      "bed",
      (s) => (s.loveLife?.ways.single ?? 0) >= 15,
    ),
    secret(
      top(
        "feast",
        "Feed them anyway",
        "Be left at the altar, and throw the party regardless.",
        "fork-knife",
        (s) => has(s.loveLife?.deeds, "feast"),
      ),
    ),

    rare(
      "object",
      "Speak now",
      "Stop somebody’s wedding and leave with them.",
      "church",
      (s) => has(s.loveLife?.deeds, "objected"),
    ),
    secret(
      rare(
        "oilrig",
        "There was no oil rig",
        "Lose your heart and savings to somebody who didn’t exist.",
        "ghost",
        (s) => has(s.loveLife?.deeds, "fooled"),
      ),
    ),
  ],
};
export const people: AwardGroup = {
  id: "people",
  name: "Family and friends",
  art: "users-three",
  awards: [
    common(
      "host",
      "An extra chair",
      "Offer your friend the spare room.",
      "couch",
      (s) => s.helped,
    ),
    common(
      "grown",
      "Out of the door",
      "See a child of yours reach 18.",
      "suitcase-rolling",
      (s) => children(s).some((c) => c.age >= 18),
    ),
    common(
      "chosen",
      "After months of visits",
      "Adopt a child.",
      "baby-carriage",
      (s) => knows(s, "adopt:solo") || knows(s, "adopt:joint"),
    ),
    common(
      "fridays",
      "Fridays are taken",
      "Become a grandparent.",
      "smiley",
      (s) => grandchildren(s).length,
    ),
    rare(
      "speaking",
      "Back on speaking terms",
      "Win back a child who’d stopped speaking to you.",
      "phone",
      (s) => s.raising && brood(s).some((c) => kidDid(c, "came back")),
    ),

    rare(
      "comic",
      "The act is you",
      "Raise a comedian with only one subject.",
      "microphone-stage",
      (s) =>
        Object.values(s.raising?.kids ?? {}).some((k) => k.turn === "comic"),
    ),
    secret(
      top(
        "generation",
        "Family tree",
        "Play a third generation.",
        "tree",
        (s) => (s.lineage?.generation ?? 1) >= 3,
      ),
    ),
    common(
      "oldfriend",
      "Thirty years of this",
      "Keep a friend you made as an adult for thirty years.",
      "coffee",
      (s) =>
        s.friends?.mates.some(
          (m) => !m.gone && m.met >= 18 && s.age - m.met >= 30,
        ),
    ),
    common(
      "feud",
      "With great attention",
      "Keep one feud going for twenty years.",
      "sword",
      (s) => s.friends?.foes.some((f) => years(f, s.age) >= 20),
    ),
    rare(
      "sworn",
      "Sworn friends",
      "Turn an enemy into a friend.",
      "handshake",
      (s) => s.friends?.foes.some((f) => f.over?.how === "friends"),
    ),
    top(
      "ward",
      "Your name on a form",
      "Bring up a friend’s child as your own.",
      "house-line",
      (s) => has(s.friends?.deeds, "ward"),
    ),
    secret(
      top(
        "tontine",
        "Last one left",
        "Outlive all your friends and win the tin.",
        "coins",
        (s) => has(s.friends?.deeds, "won tontine", "tontine bar"),
      ),
    ),
  ],
};
