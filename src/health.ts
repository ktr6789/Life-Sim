import { away } from "./crime/state";
import type { Choice, Life } from "./life";
import { city, clamp, familyParents, money } from "./relationships/shared";
import { retirementAge } from "./retirementWork";

import {
  type Hearing,
  validHearing,
  hearingCost,
  hearingSummary,
  hearingAction,
  hearingOptions,
  hearingPending,
  hearingYear,
} from "./hearing";
const stages = [
  "well",
  "sore",
  "waiting",
  "seen",
  "clinic",
  "help",
  "adjusted",
  "recovered",
] as const;
export type Wellness = {
  hearing?: Hearing;
  stage: (typeof stages)[number];
  routine: "none" | "walk" | "pool";
};
const initial: Wellness = { stage: "well", routine: "none" };
const pool = 60,
  clinic = 80;
const fee = (s: Life) => (city(s) === "Sydney" ? 120 : 90);
export function validWellness(s: Life) {
  const w = s.wellness;
  return (
    w === undefined ||
    (!!w &&
      s.age >= 18 &&
      validHearing(s) &&
      stages.includes(w.stage) &&
      ["none", "walk", "pool"].includes(w.routine))
  );
}
export function healthCost(s: Life) {
  return (
    hearingCost(s) +
    (s.wellness?.routine === "pool" ? pool : 0) +
    (s.wellness?.stage === "clinic" ? clinic : 0)
  );
}
export function needsCare(s: Life) {
  return hearingPending(s) || wristCare(s);
}
function wristCare(s: Life) {
  return s.wellness?.stage === "sore" || s.wellness?.stage === "seen";
}
function helper(s: Life) {
  if (s.dating) return s.people.peer;
  const id = familyParents(s).find((id) => s.age < s.people[id].lostAt);
  return s.people[id ?? "friend"];
}
const status = {
  well: "No current symptoms.",
  sore: "Your wrist aches when you carry things. Check appointment options.",
  waiting: "Your free appointment is next year.",
  seen: "The clinic identified a wrist strain. Choose support for the coming year.",
  adjusted: "Your workplace has arranged lighter duties for a year.",
  help: "Someone close is helping with errands this year.",
  clinic: "You have a year of paid rehabilitation.",
  recovered: "Your wrist is comfortable again.",
};
export function healthSummary(s: Life) {
  const w = s.wellness ?? initial;
  const summary =
    (w.hearing && w.stage === "well" ? "" : status[w.stage]) +
    (w.hearing ? " " + hearingSummary(s) : "") +
    (w.routine === "walk"
      ? " Weekly walks."
      : w.routine === "pool"
        ? " Pool membership."
        : "") +
    (["sore", "waiting", "seen"].includes(w.stage)
      ? " Unresolved pain costs 20 energy each birthday."
      : "");
  return summary.trimStart();
}
export function healthPlan(s: Life): Choice {
  const w = s.wellness ?? initial;
  const options = hearingOptions(s, fee(s));
  if (w.stage === "sore" || w.stage === "waiting") {
    if (s.cash >= fee(s))
      options["well:now"] = "See a clinician now · " + money(fee(s));
    if (w.stage === "sore")
      options["well:wait"] = "Book a free appointment next year";
  }
  if (w.stage === "seen" || w.stage === "clinic") {
    if (s.energy >= 20)
      options["well:help"] =
        "Plan errands with " + helper(s).name + " · 20 energy";
    if (s.pay > 0 && s.age < retirementAge)
      options["well:adjusted"] = "Arrange lighter duties · free";
    if (w.stage === "seen")
      options["well:clinic"] =
        "Rehabilitation · " + money(clinic) + "/mo for one year";
    else options["well:cancel"] = "Cancel paid care";
  }
  if (w.routine !== "walk")
    options["well:walk"] =
      "Weekly walks · free · +2 fitness, −10 energy yearly";
  if (w.routine !== "pool")
    options["well:pool"] =
      "Join the pool · " + money(pool) + "/mo · +4 fitness yearly";
  if (w.routine !== "none") options["well:stop"] = "Stop my routine";
  options["well:back"] = "Back to life";
  return {
    title: "Health and routines",
    text:
      healthSummary(s) +
      " Routines replace each other. Monthly costs " +
      money(healthCost(s)) +
      ".",
    options,
  };
}
const routineLines: Record<string, string> = {
  "well:walk":
    "You started a weekly walk. You know every dog on the route and none of the owners.",
  "well:pool":
    "Pool membership came with a towel the size of a napkin. The slow lane is faster than you expected.",
  "well:stop": "You stopped your routine and got your mornings back.",
};
export function chooseCare(s: Life, id: string) {
  if (s.age < 18 || !Object.hasOwn(healthPlan(s).options, id)) return false;
  if (id === "well:back") return true;
  const w = (s.wellness ??= { ...initial });
  if (!hearingAction(s, id, fee(s)))
    switch (id) {
      case "well:walk":
        w.routine = "walk";
        break;
      case "well:pool":
        w.routine = "pool";
        break;
      case "well:stop":
        w.routine = "none";
        break;
      case "well:now":
        s.cash -= fee(s);
        w.stage = "seen";
        break;
      case "well:wait":
        w.stage = "waiting";
        break;
      case "well:help": {
        const person = helper(s);
        person.trust = clamp(person.trust + 5);
        s.energy -= 20;
        w.stage = "help";
        s.memories.push("health:help");
        break;
      }
      case "well:clinic":
        w.stage = "clinic";
        break;
      case "well:cancel":
        w.stage = "seen";
        break;
      case "well:adjusted":
        w.stage = "adjusted";
        break;
    }
  s.log.push({ age: s.age, text: routineLines[id] ?? healthSummary(s) });
  return true;
}
export function healthYear(s: Life) {
  hearingYear(s);
  if (
    (!s.wellness || s.wellness.stage === "well") &&
    s.seed % 3 === 2 &&
    s.age === 36 + (s.seed % 16)
  ) {
    const w = (s.wellness ??= { ...initial });
    w.stage = "sore";
    s.log.push({
      age: s.age,
      text: away(s)
        ? "Your wrist has started to hurt. You do most things with the other hand."
        : "A sore wrist made carrying the shopping difficult. Open Health and routines in your profile.",
    });
  }
  const w = s.wellness;
  if (!w) return;
  if (w.routine === "pool") s.fitness = clamp(s.fitness + 4);
  if (w.routine === "walk") {
    s.fitness = clamp(s.fitness + 2);
    s.energy = Math.max(0, s.energy - 10);
  }
  if (w.stage === "waiting") {
    w.stage = "seen";
    s.log.push({ age: s.age, text: status.seen });
  }
  if (["help", "clinic", "adjusted"].includes(w.stage)) {
    w.stage = "recovered";
    s.log.push({
      age: s.age,
      text: "You carried the groceries home without the old ache. Your recovery plan has ended.",
    });
  } else if (wristCare(s)) s.energy = Math.max(0, s.energy - 20);
}
