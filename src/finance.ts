import { leftOut } from "./storyMix";
import type { Choice, Life } from "./life";
import { clamp, spendEnergy, withinEnergy } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { canSchedule } from "./workload";

const plans = {
  bus: {
    label: "Book coaches home",
    task: "Checking routes",
    cost: 10,
    reward: "mood",
    decision:
      "You put late coaches in the lantern festival budget. Six acts agreed to share one stage.",
    outcome:
      "At the lantern festival the last bus pulled away with every seat full. Through the windows you could see a whole row of paper moons.",
  },
  stage: {
    label: "Add a stage and finish earlier",
    task: "Reworking the programme",
    cost: 20,
    reward: "skill",
    decision:
      "You budgeted for a second lantern festival stage and moved the closing parade to dusk.",
    outcome:
      "On the lantern festival’s second stage a school band played the parade out to the bus stop. Every player made it home before dark.",
  },
} as const;
const gain = 8;
export type Festival = {
  job: number;
  age: number;
  plan: keyof typeof plans;
  settled?: number;
};
const currentJob = (s: Life) => s.pastJobs?.length ?? 0;
// Rank decides who’s offered this. A saved one stays valid if you start again lower down.
function analyst(job: Pick<Life, "track" | "rank">) {
  return job.track === "finance" && job.rank >= 1;
}
export function validFestival(s: Life) {
  const f = s.festival;
  if (f === undefined) return true;
  if (!f || !Number.isInteger(f.job)) return false;
  const job = f.job === currentJob(s) ? s : s.pastJobs?.[f.job];
  return (
    !!job &&
    job.track === "finance" &&
    Number.isInteger(f.age) &&
    f.age >= 25 &&
    f.age < retirementAge &&
    f.age <= s.age &&
    typeof f.plan === "string" &&
    Object.hasOwn(plans, f.plan) &&
    (f.settled === undefined ||
      (Number.isInteger(f.settled) &&
        f.settled >= f.age + 2 &&
        f.settled <= s.age &&
        f.settled < retirementAge))
  );
}
export function festivalOffer(s: Life): Choice | null {
  if (leftOut(s, "festival")) return null;
  if (s.festival || !analyst(s) || s.age < 25 || !canSchedule(s)) return null;
  let choice: Choice = {
    title: "The lantern festival budget",
    text:
      "The lantern festival organisers want two stages. Families want a ride home after the parade. The grant covers one extra stage or late coaches. Your own money stays put. " +
      (s.age + 2 < retirementAge
        ? "The festival opens in two years. Stay in finance for the result. Gains stop at 100."
        : "You retire before opening day, so there is no later gain."),
    options: {},
  };
  for (const [key, p] of Object.entries(plans)) {
    const id = "festival:" + key;
    choice.options[id] =
      p.label +
      " · " +
      p.cost +
      " energy" +
      (s.age + 2 < retirementAge
        ? " · up to +" +
          gain +
          " " +
          (p.reward === "skill" ? "skills" : "mood") +
          " at opening"
        : "");
    choice = withinEnergy(s, choice, id, p.cost, p.task);
  }
  choice.options["festival:later"] = "Decide later · free";
  return choice;
}
export function festivalAction(s: Life, id: string) {
  const offer = festivalOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  if (id === "festival:later") return true;
  const plan = id.slice("festival:".length) as Festival["plan"];
  spendEnergy(s, plans[plan].cost);
  s.festival = { job: currentJob(s), age: s.age, plan };
  s.log.push({ age: s.age, text: plans[plan].decision });
  return true;
}
export function festivalYear(s: Life) {
  const f = s.festival;
  if (
    !f ||
    f.settled ||
    f.job !== currentJob(s) ||
    s.age < f.age + 2 ||
    !canSchedule(s)
  )
    return;
  const { reward, outcome } = plans[f.plan];
  f.settled = s.age;
  s[reward] = clamp(s[reward] + gain);
  s.log.push({ age: s.age, text: outcome });
}
export function festivalSummary(s: Life) {
  const f = s.festival;
  if (!f || f.job !== currentJob(s) || s.age >= retirementAge) return;
  if (f.settled) return plans[f.plan].outcome;
  if (f.age + 2 >= retirementAge) return plans[f.plan].decision;
  if (!canSchedule(s))
    return "The festival report can wait until you return to finance.";
  return (
    plans[f.plan].decision +
    " Check your journal at " +
    Math.max(s.age + 1, f.age + 2) +
    "."
  );
}
export function festivalStories(s: Life) {
  const f = s.festival;
  if (!f) return [];
  const { decision, outcome } = plans[f.plan];
  return f.settled ? [decision, outcome] : [decision];
}
