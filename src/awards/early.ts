import { did, wins } from "../youth/state";
import {
  common,
  has,
  knows,
  rare,
  secret,
  top,
  type AwardGroup,
} from "./shared";

export const early: AwardGroup = {
  id: "early",
  name: "Growing up",
  art: "student",
  awards: [
    common(
      "chalk",
      "Under the fig tree",
      "Draw a map or race track on your first day at school.",
      "tree",
      (s) => knows(s, "map") || knows(s, "race"),
    ),
    common(
      "bolt",
      "Back by breakfast",
      "Run away from home for a night.",
      "person-simple-run",
      (s) => did(s, "bolt"),
    ),
    common(
      "darcy",
      "Left-handed chips",
      "Ask Darcy out and get a yes.",
      "heart",
      (s) => wins(s, "crush"),
    ),
    common(
      "tuckshop",
      "Mint in the corridors",
      "Turn a profit on school sweets twice.",
      "cookie",
      (s) => wins(s, "hustle") >= 2,
    ),
    rare(
      "award",
      "Honour roll",
      "Accept a school scholarship.",
      "scroll",
      (s) => knows(s, "school:award"),
    ),
    rare(
      "quietroom",
      "Six chairs",
      "Get the board to open a quiet room at school.",
      "house-simple",
      (s) => wins(s, "plan") >= 3,
    ),
    common(
      "degree",
      "After hours",
      "Complete a part-time university degree.",
      "graduation-cap",
      (s) => s.memories.some((k) => k.startsWith("degree:")),
    ),
    common("first", "Favourite chair", "Graduate with a first.", "books", (s) =>
      s.student?.past.some((p) => p.how === "first"),
    ),
    rare(
      "expelled",
      "They want the lanyard back",
      "Get thrown out of university.",
      "student",
      (s) => s.student?.past.some((p) => p.how === "expelled"),
    ),
    top(
      "doctorate",
      "Four people have read it",
      "Finish a doctorate.",
      "book-open",
      (s) => s.student?.doctor !== undefined,
    ),
    rare(
      "clear",
      "Paid in full",
      "Be born into debt and get your family out.",
      "receipt",
      (s) => s.birthright?.status === "clear",
    ),
    top(
      "crown",
      "Mind the ferries",
      "Be born royal and take the throne.",
      "crown",
      (s) => s.birthright?.status === "crown",
    ),
    secret(
      top(
        "minister",
        "Conscience for hire",
        "Bring down a minister with a student essay.",
        "pen-nib",
        (s) => has(s.student?.deeds, "minister fell"),
      ),
    ),
  ],
};
