import type { Life } from "../life";
import { children } from "../relationships/parenting";
import {
  common,
  everMarried,
  has,
  knows,
  over,
  rare,
  reached,
  secret,
  sentence,
  top,
  type AwardGroup,
} from "./shared";

const doctor = (s: Life) => s.medic?.post !== undefined || !!s.medic?.lastPost;
// Ways of living that take years. Fourteen of them don’t fit in most lives.
const paths = [
  "sea",
  "orbit",
  "spy",
  "eye",
  "haul",
  "press",
  "tv",
  "chef",
  "odd",
  "lab",
  "fashion",
  "medic",
  "teach",
  "land",
  "politics",
  "service",
  "empire",
  "con",
  "belief",
  "quest",
  "good",
  "market",
  "crime",
  "abroad",
  "student",
  "homeLife",
  "boxing",
  "acting",
  "band",
  "pitch",
  "rescue",
] as const satisfies (keyof Life)[];

export const whole: AwardGroup = {
  id: "whole",
  name: "A whole life",
  art: "hourglass-medium",
  awards: [
    common(
      "end",
      "The last page",
      "Reach the end of a life.",
      "book-open",
      (s) => s.age === s.end,
    ),
    common(
      "contented",
      "No complaints",
      "End a life in very good spirits.",
      "smiley",
      (s) => over(s) && s.mood >= 90,
    ),
    common(
      "pennies",
      "Spent it all",
      "End a life with less than $100.",
      "coins",
      (s) => over(s) && s.cash < 100,
    ),
    common(
      "unwed",
      "Never did",
      "Live past 60 and never marry.",
      "house-simple",
      (s) => over(s) && s.age >= 60 && !everMarried(s),
    ),
    rare(
      "ninety",
      "Ninety candles",
      "Live to 90.",
      "cookie",
      (s) => s.age >= 90,
    ),
    rare(
      "purpose",
      "A decade well spent",
      "Have ten fulfilling years in one life.",
      "flower",
      (s) => (s.personality?.years ?? 0) >= 10,
    ),
    rare(
      "goal",
      "Made it happen",
      "Complete a personal ambition.",
      "star",
      (s) => s.memories.some((k) => /^aim:[^:]+:(friends|public)$/.test(k)),
    ),
    rare(
      "challenge",
      "Against the clock",
      "Complete a challenge by its deadline.",
      "flag-checkered",
      (s) => s.challenge?.won !== undefined,
    ),
    top(
      "riches",
      "Easy come",
      "Be worth over $3 million, and end with under $1,000.",
      "wallet",
      (s) => over(s) && s.rich && s.cash < 1000,
    ),
    top(
      "fullhouse",
      "A full house",
      "At the end, have a partner, two children and an old friend.",
      "house-line",
      (s) =>
        over(s) &&
        s.dating &&
        children(s).filter((c) => c.age >= 18).length >= 2 &&
        s.friends?.mates.some((m) => !m.gone && s.age - m.met >= 20),
    ),
    top(
      "restless",
      "What haven’t you done?",
      "Follow fourteen very different paths in one life.",
      "path",
      (s) => paths.filter((k) => s[k] !== undefined).length >= 14,
    ),
    common(
      "comedian",
      "Instead of bowls",
      "Take up stand-up comedy in old age.",
      "microphone-stage",
      (s) => has(s.late?.deeds, "comic"),
    ),
    rare(
      "library",
      "Still owe it a book",
      "Save the library in old age.",
      "books",
      (s) => has(s.late?.deeds, "saved library"),
    ),
    secret(
      rare(
        "minibus",
        "Back by tea",
        "Steal a minibus and take your friends to the sea.",
        "van",
        (s) => has(s.late?.deeds, "minibus"),
      ),
    ),

    common(
      "short",
      "A short story",
      "Die before you turn 50.",
      "flower",
      (s) => over(s) && s.age < 50,
    ),
  ],
};
// Two things that shouldn’t belong to the same person.
export const odd: AwardGroup = {
  id: "odd",
  name: "Odd combinations",
  art: "magnifying-glass",
  awards: [
    secret(
      top(
        "double",
        "Double feature",
        "Release both a game and a single in one life.",
        "game-controller",
        (s) => s.music?.catalogue.length && knows(s, "friend:release"),
      ),
    ),
    top(
      "twouniforms",
      "Two hats, both issued",
      "Serve in two different uniformed services.",
      "fire-truck",
      (s) =>
        new Set([
          ...(s.service?.past.map((p) => p.branch) ?? []),
          ...(s.service ? [s.service.branch] : []),
        ]).size >= 2,
    ),
    top(
      "pardon",
      "I beg your pardon",
      "Be both a prisoner and prime minister.",
      "gavel",
      (s) => s.politics?.best === 4 && sentence(s),
    ),
    top(
      "landsea",
      "Land, sea and sky",
      "Farm, go to sea and go to space in one life.",
      "planet",
      (s) =>
        (s.land?.on || s.land?.past.length) &&
        s.sea?.trips &&
        s.orbit?.trips.length,
    ),
    secret(
      top(
        "bothbenches",
        "Both sides of the court",
        "Be a legal director with a criminal record.",
        "scales",
        (s) => reached(s, "law") && s.crime?.record.length,
      ),
    ),
    secret(
      top(
        "insidejob",
        "An inside job",
        "Serve in the police and run a criminal crew.",
        "police-car",
        (s) =>
          s.crime?.seen.includes("boss") &&
          s.service?.past.some((p) => p.branch === "police"),
      ),
    ),
    secret(
      top(
        "fullservice",
        "The full service",
        "Work as a doctor and as an undertaker.",
        "first-aid-kit",
        (s) =>
          doctor(s) &&
          (s.odd?.trade === "firm" ||
            s.odd?.exits.some((e) => ["firm", "sold", "chain"].includes(e))),
      ),
    ),
    secret(
      top(
        "secondopinion",
        "A second opinion",
        "Pretend to be a doctor, and also be one.",
        "pill",
        (s) =>
          doctor(s) &&
          s.medic?.route !== "fake" &&
          s.con?.past.some((p) => p.kind === "doctor"),
      ),
    ),
    secret(
      rare(
        "bothends",
        "Both ends of town",
        "Sleep rough and be a millionaire, in either order.",
        "buildings",
        (s) => knows(s, "drift:street") && (s.rich || s.cash >= 1000000),
      ),
    ),
    secret(
      rare(
        "bothdoors",
        "Both sides of the door",
        "Win a rent strike and own a rental.",
        "key",
        (s) =>
          has(s.roof?.history, "strike") && (s.rentals?.units.length ?? 0) > 0,
      ),
    ),
    secret(
      top(
        "hardtime",
        "Hard time, soft centre",
        "Serve a prison sentence and win a star for your cooking.",
        "chef-hat",
        (s) => sentence(s) && (s.chef?.star || s.chef?.exits.includes("star")),
      ),
    ),
  ],
};
