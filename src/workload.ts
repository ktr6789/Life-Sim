import type { Life, Choice } from "./life";
import { clamp, money } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { rentalIncome } from "./rentals";
import { payslip, takeHome } from "./lifestyle/wages";
import { officePay, serving } from "./politics/state";

const weeks = [30, 40, 50] as const;
type Hours = (typeof weeks)[number];
export type Workload = { hours: Hours; strain: number; burned: boolean };
export function validWorkload(s: Life) {
  const w = s.workload;
  return (
    w === undefined ||
    (!!w &&
      weeks.includes(w.hours) &&
      Number.isInteger(w.strain) &&
      w.strain >= 0 &&
      w.strain <= 6 &&
      typeof w.burned === "boolean")
  );
}
export function canSchedule(s: Life) {
  return (
    s.age >= 18 &&
    s.age < retirementAge &&
    !serving(s) &&
    s.pay > 0 &&
    !(!s.rank && (s.track === "tech" || s.track === "trade"))
  );
}
// Keep the contractual rate unchanged so changing hours never compounds a raise.
// Office pay replaces the day job. Quotes for other jobs pass their own base.
export function income(
  s: Life,
  base?: number,
  hours = s.workload?.hours ?? 40,
) {
  const own = base === undefined;
  if (base === undefined) {
    const office = officePay(s);
    if (office !== undefined) return takeHome(s, office);
    base = s.pay;
  }
  if (s.age >= retirementAge) return base;
  return takeHome(s, beforeTax(s, base, hours, own));
}
function beforeTax(s: Life, base: number, hours: number, own: boolean) {
  const percent =
    hours === 30 ? 75 : hours === 40 ? 100 : s.workload?.burned ? 110 : 125;
  return payslip(s, Math.round((base * percent) / 100), own);
}
export const grossPay = (s: Life) =>
  officePay(s) ??
  (s.age >= retirementAge
    ? s.pay
    : beforeTax(s, s.pay, s.workload?.hours ?? 40, true));
export function workSummary(s: Life) {
  const w = s.workload;
  if (!w) return "";
  const status = w.burned
    ? "Burnout · reduce hours to recover."
    : w.strain
      ? "Long hours are wearing you down."
      : "Work feels manageable.";
  return (canSchedule(s) ? w.hours + " hours a week. " : "") + status;
}
export function schedulePlan(s: Life, costs: number): Choice {
  const options: Record<string, string> = {};
  const current = s.workload?.hours ?? 40;
  for (const h of weeks) {
    if (h === current) continue;
    const pay = income(s, undefined, h);
    const net = pay + rentalIncome(s) - costs;
    options["hours:" + h] =
      h +
      " hours · " +
      money(pay) +
      "/mo · " +
      money(Math.abs(net)) +
      (net < 0 ? " short" : " left");
  }
  return {
    title: "Weekly hours",
    text:
      (workSummary(s) || "40 hours a week.") +
      " Pay changes immediately. At your next birthday a 30-hour week gives 15 extra energy. A 50-hour week costs 20 energy and builds strain faster alongside study or a solo business. Burnout costs another 20 energy and cuts the overtime premium to 10%. Regular hours ease strain. Shorter hours help faster.",
    options: { ...options, "hours:back": "Keep my hours" },
  };
}
export function setHours(s: Life, id: string) {
  if (!canSchedule(s)) return false;
  if (id === "hours:back") return true;
  const hours = weeks.find((h) => "hours:" + h === id);
  if (!hours || hours === (s.workload?.hours ?? 40)) return false;
  s.workload = {
    hours,
    strain: s.workload?.strain ?? 0,
    burned: s.workload?.burned ?? false,
  };
  s.log.push({
    age: s.age,
    text:
      "You arranged a " +
      hours +
      "-hour week. Your monthly pay is " +
      money(income(s)) +
      ".",
  });
  return true;
}
export function workloadYear(s: Life) {
  const w = s.workload;
  if (!w) return;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const resting = !s.pay || s.age >= retirementAge;
  if (resting) w.hours = 40;
  if (w.hours === 50) {
    const busy =
      s.used.includes("uni:studied") ||
      s.course?.started === s.age - 1 ||
      s.used.includes("careerChange") ||
      (!!s.business && !s.business.staffed);
    const limit = 3 + (s.seed % 3) + (s.skill >= 60 ? 1 : 0);
    w.strain = Math.min(6, w.strain + (busy ? 2 : 1));
    s.energy = clamp(s.energy - 20);
    if (!w.burned && w.strain >= limit) {
      w.burned = true;
      if (!s.memories.includes("work:burnout")) s.memories.push("work:burnout");
      note(
        "You hit burnout. You turned down extra shifts halfway through the week. Check Weekly hours in Work to ease the pressure.",
      );
    } else if (!w.burned)
      note(
        "The long hours followed you home. You caught yourself checking the roster over dinner. You can cut back in Work.",
      );
  } else {
    if (w.hours === 30) s.energy = clamp(s.energy + 15);
    w.strain = Math.max(0, w.strain - (resting || w.hours === 30 ? 2 : 1));
    if (!w.strain && w.burned) {
      w.burned = false;
      if (!s.memories.includes("work:recovered"))
        s.memories.push("work:recovered");
      note(
        "You recovered from burnout. On Sunday you finished a book without checking the time.",
      );
    }
  }
  if (w.burned) {
    s.energy = clamp(s.energy - 20);
    s.mood = clamp(s.mood - 5);
  }
}
