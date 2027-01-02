import { thingIds } from "../rich/state";
import { common, has, rare, secret, top, type AwardGroup } from "./shared";

export const money: AwardGroup = {
  id: "money",
  name: "Money",
  art: "coins",
  awards: [
    common(
      "lentils",
      "Lentils again",
      "Scrape by for ten years.",
      "carrot",
      (s) => (s.living?.years[0] ?? 0) >= 10,
    ),
    common(
      "landlord",
      "Somebody’s landlord",
      "Own three rentals at once.",
      "buildings",
      (s) => (s.rentals?.units.length ?? 0) >= 3,
    ),
    rare(
      "million",
      "Seven figures",
      "Have a million dollars in cash.",
      "money-wavy",
      (s) => s.cash >= 1000000,
    ),
    common(
      "bankrupt",
      "Nothing to declare",
      "Go bankrupt.",
      "wallet",
      (s) => s.living?.broke !== undefined,
    ),
    common(
      "folded",
      "In front of everybody",
      "Take your own company into bankruptcy.",
      "storefront",
      (s) => s.empire?.history.some((line) => line.includes("bankruptcy")),
    ),
    top(
      "listed",
      "Ring the bell",
      "List your company on the stock market.",
      "chart-line-up",
      (s) => s.empire?.firm?.stage === "listed",
    ),

    common(
      "blown",
      "It was a sure thing",
      "Lose everything on the markets.",
      "poker-chip",
      (s) => s.market?.end === "blown",
    ),
    secret(
      top(
        "rightonce",
        "Right, once, in public",
        "Bet against everybody’s home loans and win.",
        "house-line",
        (s) => has(s.market?.deeds, "famous"),
      ),
    ),
    top(
      "tenmillion",
      "Eight figures",
      "Be worth ten million dollars.",
      "crown",
      (s) => (s.rich?.peak ?? 0) >= 10000000,
    ),
    top(
      "gaveitaway",
      "Kept a good knife",
      "Give away a fortune.",
      "hand-heart",
      (s) => s.rich?.end?.how === "gave",
    ),
    top(
      "riseagain",
      "Did you miss me?",
      "Lose a fortune and get it back.",
      "hourglass-medium",
      (s) => has(s.rich?.deeds, "back"),
    ),
    secret(
      top(
        "oneofeach",
        "One of each",
        "Own everything the very rich can buy, all at once.",
        "gift",
        (s) => s.rich && thingIds.every((id) => s.rich!.own[id]),
      ),
    ),
  ],
};
