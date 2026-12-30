import type { Business } from "./business";
import type { Choice, Life } from "./life";
import { clamp, money } from "./relationships/shared";

export const minaShare = 30;
export const partnerWage = 2400;
const hallCost = 150;
const story = "firm:mina:";

export type Partner = {
  // Tideway's trading years when Mina bought in.
  since: number;
  hall?: "ask" | "yes" | "no" | "done";
};
const joined =
  "Mina became your partner in Tideway. She signed the papers, then went back to finish the stairs.";
const kept =
  "You took your share and left Tideway to Mina. She kept the floor polisher and your terrible logo.";
const hall = {
  yes: {
    now: "You backed Mina’s promise. The Seagull Players got a clean hall and you got two seats behind a pillar.",
    later:
      "The Seagull Players thanked Tideway in the programme, just under the raffle. Mina had it framed.",
  },
  no: {
    now: "Mina rang the Seagull Players and called it off. You both agreed that nobody says yes for Tideway alone.",
    later:
      "Mina turned down a bad contract because she’d promised to ask you first. You’d have said no too.",
  },
};

export function validPartner(b: Business) {
  const p = b.mina;
  return (
    p === undefined ||
    (!!p &&
      b.staffed &&
      !b.stake &&
      !b.managed &&
      Number.isInteger(p.since) &&
      p.since >= 2 &&
      p.since <= b.years &&
      (p.hall === undefined ||
        (p.since < b.years && ["ask", "yes", "no", "done"].includes(p.hall))))
  );
}
// Mina pays the value of her share after her money goes in, so nobody gains on the day.
function buyIn(b: Business) {
  return Math.floor(((b.cash + b.due) * minaShare) / (100 - minaShare));
}
export function canPartner(b: Business) {
  return (
    !b.mina && b.staffed && !b.stake && !b.managed && b.years >= 2 && b.cash > 0
  );
}
export function partnerPlan(b: Business, wages: number): Choice {
  return {
    title: "Mina has a proposal",
    text:
      `Mina knows every client, their dogs and which alarm code is somebody’s birthday. She wants to buy ${minaShare}% of Tideway for ${money(buyIn(b))}, which goes into the business. ` +
      `Your share of its cash stays worth about the same today. Her wages drop from ${money(wages)} to ${money(partnerWage)} a year and she gets ${minaShare}% of any money you take out. ` +
      "You’ll run Tideway together, so you can’t end her shifts or bring in an outside investor. If you leave, she keeps it going.",
    options: {
      "firm:partner": `Make Mina a partner · keep ${100 - minaShare}%`,
      "firm:review": "Keep Mina on her current wage",
    },
  };
}
export function partnerTerms(b: Business) {
  if (b.mina?.hall !== "ask") return "";
  return `Mina has promised the Seagull Players a free clean of their hall before opening night. Back her for ${money(hallCost)} from Tideway, or ask her to call it off. `;
}
export function partnerOptions(b: Business, canPay: (n: number) => boolean) {
  const options: Record<string, string> = {};
  if (b.mina?.hall !== "ask") return options;
  if (canPay(hallCost))
    options["firm:hall"] = "Back Mina’s promise · " + money(hallCost);
  options["firm:nohall"] = "Ask her to call it off · free";
  return options;
}
function remember(s: Life, fact: string) {
  if (!s.memories.includes(story + fact)) s.memories.push(story + fact);
}
// Applies firm:partner, firm:hall and firm:nohall. Returns the journal text.
export function changePartner(s: Life, b: Business, id: string) {
  if (id === "firm:partner") {
    b.cash += buyIn(b);
    b.mina = { since: b.years };
    remember(s, "partner");
    return joined;
  }
  if (!b.mina) return "";
  const answer = id === "firm:hall" ? "yes" : "no";
  if (answer === "yes") b.cash -= hallCost;
  b.mina.hall = answer;
  remember(s, answer);
  return hall[answer].now;
}
export function leaveToMina(s: Life) {
  remember(s, "kept");
  return kept;
}
// Called after a trading year has been counted.
export function partnerYear(s: Life, b: Business) {
  const p = b.mina;
  if (!p) return;
  if (p.hall === "yes" || p.hall === "no") {
    if (p.hall === "yes") s.mood = clamp(s.mood + 8);
    else s.skill = clamp(s.skill + 5);
    s.log.push({ age: s.age, text: hall[p.hall].later });
    p.hall = "done";
  } else if (p.hall === "ask") {
    p.hall = "done";
    remember(s, "alone");
    s.log.push({
      age: s.age,
      text: "Mina cleaned the Seagull Players’ hall on her day off and left the receipt for the bleach on your dashboard.",
    });
  } else if (!p.hall && b.years > p.since && s.age < s.end) {
    if (["yes", "no", "alone"].some((k) => s.memories.includes(story + k)))
      return;
    p.hall = "ask";
    s.log.push({
      age: s.age,
      text: "Mina has promised somebody a free clean. She’d like to tell you before it’s on the posters. See Work → Manage Tideway.",
    });
  }
}
export function partnerStories(s: Life) {
  const has = (fact: string) => s.memories.includes(story + fact);
  return [
    ...(has("partner") ? [joined] : []),
    ...(has("yes") ? [hall.yes.now] : []),
    ...(has("no") ? [hall.no.now] : []),
    ...(has("kept") ? [kept] : []),
  ];
}
