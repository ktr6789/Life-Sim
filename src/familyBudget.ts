import type { Choice, Life } from "./life";
import { clamp, money } from "./relationships/shared";

export const allowances = { tight: 20, steady: 100, roomy: 200 };
export type Budget = keyof typeof allowances;
export function familyBudget(s: Life): Budget {
  return s.memories.includes("budget:tight")
    ? "tight"
    : s.memories.includes("budget:roomy")
      ? "roomy"
      : "steady";
}
const lesson = 80,
  deposit = 100;
export function availableExtras(s: Life) {
  const total = allowances[familyBudget(s)];
  const spent =
    (s.used.includes("budget:pocket") ? 20 : 0) +
    (s.used.includes("budget:save") ? deposit : 0) +
    (s.used.includes("budget:lesson") ? lesson : 0);
  return Math.max(0, total - spent);
}
function saved(s: Life) {
  return (
    deposit *
    s.memories.filter((key) => key.startsWith("budget:deposit:")).length
  );
}
export function budgetSummary(s: Life) {
  return (
    money(availableExtras(s)) +
    " of " +
    money(allowances[familyBudget(s)]) +
    " left for family extras this year. " +
    money(saved(s)) +
    " set aside for your 18th birthday."
  );
}
export function extrasPlan(s: Life): Choice {
  const remaining = availableExtras(s);
  const options: Record<string, string> = {};
  const topUp = Math.max(0, lesson - remaining);
  if (!s.used.includes("budget:class")) {
    if (s.energy >= 20 && s.cash >= topUp)
      options["budget:lesson"] =
        "Small group lesson · 20 energy · " +
        money(lesson - topUp) +
        " from family" +
        (topUp ? " + " + money(topUp) + " from you" : "");
    if (s.energy >= 40)
      options["budget:library"] = "Library study circle · 40 energy · free";
  }
  if (!s.used.includes("budget:save") && remaining >= deposit)
    options["budget:save"] = "Set aside " + money(deposit) + " for graduation";
  return {
    title: "Family extras",
    text:
      budgetSummary(s) +
      " Your family also uses this money for pocket money. Unused funds reset each birthday. Take one class per year for 3 skills" +
      (s.age >= 12 ? " and 2 marks in each subject next birthday" : "") +
      ". Lessons cost " +
      money(lesson) +
      ". The library offers the same help for free.",
    options: { ...options, "budget:back": "Back to life" },
  };
}
export function spendExtras(s: Life, id: string) {
  if (s.age < 6 || s.age >= 18 || !Object.hasOwn(extrasPlan(s).options, id))
    return false;
  if (id === "budget:back") return true;
  let text: string;
  if (id === "budget:save") {
    s.memories.push("budget:deposit:" + s.age);
    text =
      "Your family put away " +
      money(deposit) +
      ". You now have " +
      money(saved(s)) +
      " waiting for you at 18.";
  } else {
    const paid = id === "budget:lesson";
    const own = paid ? Math.max(0, lesson - availableExtras(s)) : 0;
    s.cash -= own;
    s.energy -= paid ? 20 : 40;
    s.skill = clamp(s.skill + 3);
    s.used.push("budget:class");
    text = paid
      ? "At a small group lesson, you worked out how to measure a tree by its shadow." +
        (own ? " You chipped in " + money(own) + "." : "")
      : "At the library study circle you traded spelling tricks and learnt to check your own sums.";
  }
  s.used.push(id);
  s.log.push({ age: s.age, text });
  return true;
}
export function payGraduation(s: Life) {
  const amount = saved(s);
  if (!amount) return;
  s.cash += amount;
  s.log.push({
    age: s.age,
    text:
      "Your family handed over " + money(amount) + " in graduation savings.",
  });
}
