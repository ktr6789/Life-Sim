import type { Life, Choice } from "./life";
import { clamp, familyParents, money } from "./relationships/shared";
import { petLoss } from "./pets";

export type Mind = {
  stress: number;
  struggling: boolean;
  waiting: boolean;
  reason: "grief" | "hours" | "arrears" | "rest";
};
const calm: Mind = {
  stress: 0,
  struggling: false,
  waiting: false,
  reason: "rest",
};
const fee = 180;
export function validMind(s: Life) {
  const m = s.mind;
  return (
    m === undefined ||
    (!!m &&
      s.age >= 18 &&
      Number.isInteger(m.stress) &&
      m.stress >= 0 &&
      m.stress <= 10 &&
      typeof m.waiting === "boolean" &&
      typeof m.struggling === "boolean" &&
      ["grief", "hours", "arrears", "rest"].includes(m.reason))
  );
}
export function mindSummary(s: Life) {
  const m = s.mind ?? calm;
  const feeling =
    m.reason === "grief"
      ? "You’re dealing with grief. "
      : m.reason === "hours"
        ? "Long hours are weighing on you. "
        : m.reason === "arrears"
          ? "Unpaid bills are on your mind. "
          : "";
  return (
    "Stress " +
    m.stress +
    "/10. " +
    (m.stress ? feeling : "") +
    (m.struggling ? "It’s been hard to switch off for a while. " : "") +
    (m.waiting ? "Free appointment next birthday. " : "")
  );
}
export function supportMenu(s: Life): Choice {
  const m = s.mind ?? calm;
  const options: Record<string, string> = {};
  if (!s.used.includes("mind")) {
    if (s.energy >= 20) {
      options["mind:talk"] = "Talk to " + s.people.friend.name + " · 20 energy";
      if (s.dating)
        options["mind:partner"] =
          "Talk to " + s.people.peer.name + " · 20 energy";
    }
    if (m.stress && !m.waiting) {
      options["mind:book"] = "Book a free counselling session next birthday";
      if (s.cash >= fee)
        options["mind:now"] = "See a counsellor now · " + money(fee);
    }
  }
  return {
    title: "Emotional wellbeing",
    text:
      mindSummary(s) +
      "Choose support once a year. Talking builds trust. A hobby or holiday can ease pressure at your next birthday. Sustained high stress affects mood and pauses quiet-year skips.",
    options: { ...options, "mind:back": "Back to life" },
  };
}
function ease(s: Life, m: Mind, amount: number) {
  m.stress = Math.max(0, m.stress - amount);
  if (m.struggling && m.stress <= 2) {
    m.struggling = false;
    s.log.push({
      age: s.age,
      text: "You got halfway through a novel before you realised you hadn’t checked the clock. The pressure was easing.",
    });
  }
}
function session(s: Life, m: Mind) {
  m.waiting = false;
  s.log.push({
    age: s.age,
    text: "You talked with a counsellor about the part of the week you dread. Together you made a plan for that afternoon.",
  });
  ease(s, m, 4);
}
export function supportAction(s: Life, id: string) {
  if (s.age < 18 || !Object.hasOwn(supportMenu(s).options, id)) return false;
  if (id === "mind:back") return true;
  const m = (s.mind ??= { ...calm });
  s.used.push("mind");
  if (id === "mind:book") {
    m.waiting = true;
    s.log.push({
      age: s.age,
      text: "You booked a free counselling appointment for next year.",
    });
  } else if (id === "mind:now") {
    s.cash -= fee;
    session(s, m);
  } else {
    const person = id === "mind:partner" ? s.people.peer : s.people.friend;
    person.trust = clamp(person.trust + 4);
    s.energy -= 20;
    s.mood = clamp(s.mood + 4);
    s.log.push({
      age: s.age,
      text:
        m.stress && m.reason === "grief"
          ? person.name +
            " listened while you told the same favourite story twice."
          : "You and " +
            person.name +
            " sat on the steps and talked until the streetlights came on.",
    });
    ease(s, m, 2);
  }
  return true;
}
export function wellbeingYear(s: Life) {
  if (s.age >= s.end) return;
  const grief =
    !!petLoss(s) ||
    familyParents(s).some((id) => s.people[id].lostAt === s.age);
  const hours = s.workload?.hours === 50;
  const arrears = s.cash < 0;
  if (!grief && !hours && !arrears && !s.mind) return;
  const m = (s.mind ??= { ...calm });
  const previous = m.stress;
  m.reason = grief ? "grief" : arrears ? "arrears" : hours ? "hours" : "rest";
  const load = (grief ? 3 : 0) + (hours ? 2 : 0) + (arrears ? 2 : 0);
  m.stress = Math.min(10, m.stress + load);
  const respite = s.used.includes("hobby") || s.used.includes("holiday");
  ease(s, m, (load ? 0 : s.workload?.hours === 30 ? 2 : 1) + (respite ? 1 : 0));
  if (m.waiting) session(s, m);
  if (!m.struggling && previous >= 6 && m.stress >= 6) {
    m.struggling = true;
    s.log.push({
      age: s.age,
      text: "Even on quiet days your thoughts kept racing. Open Emotional wellbeing in your profile for support.",
    });
  }
  if (m.struggling && !s.workload?.burned && !grief) s.mood = clamp(s.mood - 3);
}
