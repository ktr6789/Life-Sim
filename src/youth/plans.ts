import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { clamp, familyParents } from "../relationships/shared";
import { classmate } from "../secondary";
import { yearRoll } from "../storyMix";
import { vary, lately } from "../wording";
import {
  change,
  did,
  mark,
  note,
  plans,
  reputation,
  scores,
  wins,
  type Plan,
} from "./state";
export const canPlan = (s: Life) =>
  s.age >= 5 &&
  s.age < 18 &&
  !away(s) &&
  s.energy >= 20 &&
  !s.used.includes("youth:menu") &&
  Object.keys(options(s)).length > 0;
export function options(s: Life) {
  const names: Partial<Record<Plan, string>> = {};
  const stage = wins(s, "plan");
  if (stage < 3)
    names.plan = [
      "Draw up a quiet room for school",
      "Get signatures for the quiet room",
      "Face the board for your quiet room",
    ][stage];
  if (s.age >= 10) {
    names.hustle = [
      "Sell sweets out of your bag",
      "Take over the lunch queue",
      "Run the second tuckshop",
    ][Math.min(2, wins(s, "hustle"))];
    names.coverStory = "Talk your way out of chores";
    if (!did(s, "peace") && !did(s, "rival", 1))
      names.rival = "Challenge " + classmate(s) + " for top marks";
    if (did(s, "rival") && !did(s, "peace"))
      names.peace = "Call off the rivalry";
  }
  if (s.age >= 13) {
    if (!did(s, "bolt")) names.bolt = "Leave home for a night";
    names.rebel = wins(s, "rebel")
      ? "Hold another illegal school disco"
      : "Hold a school disco without permission";
    if (!did(s, "crush", 1) && wins(s, "crush") < 2)
      names.crush = did(s, "crush")
        ? "Ask Darcy to the dance"
        : "Ask Darcy out for chips";
  }
  return names;
}
export function menu(s: Life): Choice {
  const optionsById: Record<string, string> = {};
  for (const [id, label] of Object.entries(options(s)))
    optionsById["youth:" + id] = label;
  optionsById["youth:back"] = "Maybe later";
  return {
    title: "Growing up",
    text:
      (reputation(s) ? "People know you as " + reputation(s) + ". " : "") +
      "One plan a year · 20 energy. A good pitch can still fall flat. " +
      (s.age < 10
        ? "More plans open at 10."
        : "Getting caught can cost marks or trust at home."),
    options: optionsById,
  };
}
export function pursue(s: Life, key: Plan) {
  const n = wins(s, key);
  const parent = s.people[familyParents(s)[0]];
  const rival = classmate(s);
  const odds =
    0.48 +
    Math.min(0.26, scores(s)[plans[key]] * 0.045) +
    (key === "plan" || key === "rival" ? s.skill / 400 : 0);
  const won = yearRoll(s, "youth:" + key) < odds;
  let text = "";
  switch (key) {
    case "bolt":
      text = won
        ? "You turned up at " +
          s.people.friend.name +
          "’s door in your school things. Their family called home. You slept in the spare bed and went back after breakfast."
        : "You got as far as the bus stop. A neighbour sat with you until someone came to walk you home.";
      parent.trust = clamp(parent.trust - (parent.strict ? 9 : 4));
      if (won) change(s, "rock", 8);
      break;
    case "plan":
      text = won
        ? [
            "You drew a quiet room with six chairs and a rule against asking what’s wrong.",
            "You got ninety names. The caretaker signed twice and found a room.",
            "The board gave you the old uniform shop. On opening day all six chairs filled up.",
          ][n]
        : vary(s, [
            "The deputy sent your quiet room proposal back. “Where will we put the uniforms?”",
            "The board ran out of time after a long discussion about clocks.",
            "Your quiet room file went missing. The secretary lent you a stapler and a look of sympathy.",
          ]);
      if (won) {
        change(s, "star", 4);
        if (n === 2) {
          s.mood = clamp(s.mood + 12);
          mark(s, 5);
        }
      }
      break;
    case "hustle":
      if (won) {
        const profit = 20 + Math.min(n, 4) * 35;
        s.cash += profit;
        text =
          vary(s, [
            "You sold out before assembly.",
            "Darcy did deliveries on a scooter.",
            "The lunch queue bent round the bike shed.",
          ]) +
          " You cleared $" +
          profit +
          ".";
      } else {
        text = vary(s, [
          "The deputy confiscated your entire stock. A faint smell of mint hung about the office.",
          "Darcy opened a cheaper stall next door. You ate the stock.",
          "Your sweets melted into one sweet. Nobody had that kind of money.",
        ]);
        parent.trust = clamp(parent.trust - 6);
      }
      break;
    case "coverStory":
      text = won
        ? vary(s, [
            "They believed the extra homework. You slept till dinner.",
            "Your imaginary study group earned you a free afternoon.",
          ])
        : vary(s, [
            "The school rang back. You washed every window twice.",
            "You forgot the name of your imaginary tutor. Back to the sink.",
          ]);
      if (won) s.energy = clamp(s.energy + 15);
      else parent.trust = clamp(parent.trust - 10);
      break;
    case "rebel":
      text = won
        ? vary(s, [
            "The gym shook till nine. Even the skeleton danced.",
            "Darcy brought a mirror ball. Monday’s assembly was unusually festive.",
          ])
        : vary(s, [
            "The lights came on halfway through the first dance. You spent a week doing catch-up work.",
            "A teacher arrived with the key and forty parents. Detention ate your revision week.",
          ]);
      change(s, "thorn", won ? 7 : 3);
      if (!won) mark(s, -5);
      break;
    case "crush":
      text = won
        ? n
          ? "Darcy said yes to the dance. You wore matching socks by accident."
          : "Darcy held your hand under the table. You ate the chips left-handed."
        : n
          ? "Darcy wanted to go with somebody else. You gave the tickets away."
          : "Darcy said no, very quietly. The whole bus heard.";
      s.mood = clamp(s.mood + (won ? 10 : -6));
      break;
    case "rival":
      text = won
        ? vary(s, [
            rival + " demanded a recount. You won by two instead of one.",
            rival + " took the silver certificate and folded it into a dart.",
          ])
        : rival + " beat you and refused a rematch. “Find another hobby.”";
      mark(s, won ? 4 : -2);
      s.skill = clamp(s.skill + (won ? 5 : 2));
      break;
    case "peace":
      text = won
        ? rival +
          " shook your hand and produced a terrifying set of revision notes."
        : rival +
          " declined the handshake. You stopped checking the rankings anyway.";
      if (won) mark(s, 5);
      break;
  }
  if (!won && !lately(s, "You went home early.", 4) && key === "plan")
    text += " You went home early.";
  s.energy -= 20;
  s.used.push("youth:menu");
  (s.youth ??= []).push({ age: s.age, key, pick: won ? 0 : 1 });
  note(s, text);
}
