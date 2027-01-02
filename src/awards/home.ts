import { homeYears } from "../homeLife/state";
import { did as pawsDid } from "../paws/state";
import {
  common,
  has,
  knows,
  rare,
  secret,
  top,
  type AwardGroup,
} from "./shared";

export const home: AwardGroup = {
  id: "home",
  name: "Home and land",
  art: "house-line",
  awards: [
    common(
      "frontdoor",
      "Your own front door",
      "Buy a home.",
      "key",
      (s) => s.mortgage !== undefined,
    ),
    common(
      "lastpayment",
      "The last payment",
      "Pay off your mortgage.",
      "envelope-simple",
      (s) => s.mortgage === 0 || has(s.roof?.history, "paid"),
    ),
    common(
      "committee",
      "Any other business",
      "Chair your local committee or your building’s residents.",
      "users-three",
      (s) => s.homeLife?.post === 3 || has(s.roof?.history, "chair"),
    ),
    rare("rentstrike", "Not one cent", "Win a rent strike.", "megaphone", (s) =>
      has(s.roof?.history, "strike"),
    ),
    rare(
      "homemaker",
      "Life’s work",
      "Run a home for twenty years.",
      "cooking-pot",
      (s) => homeYears(s) >= 20,
    ),
    common(
      "harvests",
      "Ten harvests",
      "Hold the same farm for ten years.",
      "grains",
      (s) =>
        (s.land?.on && s.age - s.land.on.from >= 10) ||
        s.land?.past.some((p) => p.to - p.from >= 10),
    ),
    top(
      "valley",
      "Hats off at the gate",
      "Own five farms in the valley.",
      "tractor",
      (s) => has(s.land?.deeds, "valley"),
    ),
    secret(
      rare("goat", "The goat’s party", "Vote for a goat.", "farm", (s) =>
        has(s.land?.deeds, "goat member"),
      ),
    ),
    common(
      "wayback",
      "A way back",
      "Sleep rough, then get indoors with $20,000 saved.",
      "moon-stars",
      (s) => knows(s, "drift:street") && !s.dropout && s.cash >= 20000,
    ),
    common(
      "pet",
      "Room for one more",
      "Adopt a pet.",
      "paw-print",
      (s) => s.pets?.length,
    ),
    common(
      "oldpets",
      "The one at the end of the row",
      "Adopt two pets that are already old.",
      "dog",
      (s) => (s.pets?.filter((p) => p.old).length ?? 0) >= 2,
    ),
    secret(
      top(
        "mayor",
        "The only mayor anybody liked",
        "Have a statue put up to your pet.",
        "trophy",
        (s) => pawsDid(s.paws, "bust"),
      ),
    ),
    common(
      "summers",
      "The same two weeks",
      "Go back to the same holiday place ten times.",
      "waves",
      (s) => (s.summers?.went.length ?? 0) >= 10,
    ),
  ],
};
