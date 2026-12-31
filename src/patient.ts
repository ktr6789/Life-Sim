import { leftOut } from "./storyMix";
import type { Choice, Life } from "./life";
import { clamp, spendEnergy, withinEnergy } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { canSchedule } from "./workload";

const plans = {
  rota: {
    label: "Draw up a family rota so everyone can come",
    cost: 20,
    reward: "skill",
    gain: 10,
    story:
      "Before Ivo went home, you sat down with his family to divide up Sunday lunch. His sons took the shopping and the dishes. Ivo kept the ladle.",
    news: "Everyone came on Sundays. Then Ivo wanted a turn at the washing up with his youngest. “That’s when he tells me things. We’d put my name in the wrong box.”",
    trials: ["card", "meeting"],
  },
  pairs: {
    label: "Plan lunches for two so Ivo can cook alone",
    cost: 10,
    reward: "mood",
    gain: 8,
    story:
      "You helped Ivo invite one son at a time for Sunday lunch when he got home. He could still cook for two in his little blue pot.",
    news: "Ivo loved having each son to himself. Then his granddaughter asked about the empty chairs. “She thought she’d done something wrong.”",
    trials: ["invite", "call"],
  },
} as const;

const trials = {
  card: {
    label: "Add a card families can revise",
    cost: 0,
    reward: "mood",
    gain: 4,
    story:
      "You put a card in each going-home folder. The first family wrote their jobs in pencil and rubbed out three before they left.",
  },
  meeting: {
    label: "Run a meeting to practise trading jobs",
    cost: 10,
    reward: "skill",
    gain: 6,
    story:
      "At your first family meeting, a couple swapped seats to argue for each other’s favourite chore. Both wanted the garden.",
  },
  invite: {
    label: "Add a guest list to the going-home form",
    cost: 0,
    reward: "skill",
    gain: 4,
    story:
      "You added a guest list to the ward form. The first patient put her upstairs neighbour at the top. Nobody had thought to ask about him.",
  },
  call: {
    label: "Host a call for relatives who missed the meeting",
    cost: 10,
    reward: "mood",
    gain: 6,
    story:
      "You tried a family call on speakerphone. A small voice asked if visits still included bedtime stories. Grandpa read the first page right there.",
  },
} as const;

const options = { ...plans, ...trials };

export type Patient = {
  job: number;
  age: number;
  plan: keyof typeof plans;
  trial?: keyof typeof trials;
};

const jobIndex = (s: Life) => s.pastJobs?.length ?? 0;
// Rank decides who’s offered this. A saved one stays valid if you start again lower down.
function senior(job: Pick<Life, "track" | "rank">) {
  return job.track === "nursing" && job.rank >= 1;
}

export function validPatient(s: Life) {
  const p = s.patient;
  if (p === undefined) return true;
  if (!p || !Number.isInteger(p.job)) return false;
  const job = p.job === jobIndex(s) ? s : s.pastJobs?.[p.job];
  return (
    !!job &&
    job.track === "nursing" &&
    Number.isInteger(p.age) &&
    p.age >= 18 &&
    p.age + 1 < retirementAge &&
    p.age <= s.age &&
    typeof p.plan === "string" &&
    Object.hasOwn(plans, p.plan) &&
    (p.trial === undefined ||
      (p.age < s.age && plans[p.plan].trials.some((id) => id === p.trial)))
  );
}

function outcome(plan: Patient["plan"], trial: keyof typeof trials) {
  return plans[plan].news + " " + trials[trial].story;
}

export function patientStories(s: Life) {
  const p = s.patient;
  if (!p) return [];

  const first = plans[p.plan].story;
  return p.trial ? [first, outcome(p.plan, p.trial)] : [first];
}

export function patientSummary(s: Life) {
  const p = s.patient;
  if (!p || p.job !== jobIndex(s) || s.age >= retirementAge) return;
  if (p.trial) return trials[p.trial].story;
  if (!canSchedule(s))
    return "Ivo’s ward review can wait until you return to nursing.";
  if (s.age === p.age)
    return "Look in Work after your next birthday for Ivo’s ward review.";
}

export function patientOffer(s: Life): Choice | null {
  if (leftOut(s, "patient")) return null;
  if (!senior(s) || !canSchedule(s)) return null;
  const p = s.patient;
  if (
    p
      ? p.job !== jobIndex(s) || p.trial || p.age >= s.age
      : s.age + 1 >= retirementAge
  )
    return null;
  let choice: Choice = p
    ? {
        title: "Ivo at the ward review",
        text:
          "At a ward review by video, Ivo tells the nurses how Sunday lunch turned out. " +
          plans[p.plan].news +
          " The nurses have time to try one change for the next family. Which would you suggest?",
        options: {},
      }
    : {
        title: "Sunday lunch with Ivo",
        text: "Your patient Ivo is going home. His sons want to take over Sunday lunch. “I want them all round the table,” he says. “I also want them out of my kitchen.” He’s happy to try either compromise. If you stay in nursing, check Work next year.",
        options: {},
      };
  const ids = p ? plans[p.plan].trials : (["rota", "pairs"] as const);
  for (const id of ids) {
    const { label, cost, reward, gain } = options[id];
    const amount = clamp(s[reward] + gain) - s[reward];
    const unit = reward === "skill" && amount !== 1 ? "skills" : reward;
    const key = "patient:" + id;
    choice.options[key] =
      label +
      " · " +
      (cost ? cost + " energy" : "free") +
      " · +" +
      amount +
      " " +
      unit;
    choice = withinEnergy(s, choice, key, cost, "“" + label + "”");
  }
  choice.options["patient:later"] = "Leave it for now · free";
  return choice;
}

export function patientAction(s: Life, id: string) {
  const offer = patientOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  if (id === "patient:later") return true;
  const key = id.slice("patient:".length) as keyof typeof options;
  const option = options[key];
  if (s.patient) {
    const trial = key as keyof typeof trials;
    s.patient.trial = trial;

    s.log.push({ age: s.age, text: outcome(s.patient.plan, trial) });
  } else {
    const plan = key as Patient["plan"];
    s.patient = { job: jobIndex(s), age: s.age, plan };

    s.log.push({ age: s.age, text: option.story });
  }
  spendEnergy(s, option.cost);
  s[option.reward] = clamp(s[option.reward] + option.gain);
  return true;
}
