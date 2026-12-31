import { leftOut } from "./storyMix";
import type { Choice, Life } from "./life";
import { clamp, spendEnergy, withinEnergy } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { canSchedule } from "./workload";

type Option = {
  label: string;
  cost: number;
  reward: "mood" | "skill";
  gain: number;
  story: string;
};

const wait = 2;
const plans = {
  roof: {
    label: "Keep the sofa and build it a roof",
    cost: 20,
    reward: "skill",
    gain: 10,
    story:
      "You kept the orange sofa on Quill Street and drew it a small tin roof. The builder asked twice whether the drawing was a joke.",
    news: "The roof on Quill Street keeps the sofa dry. It also looks so much like a bus stop that the number 14 has started pulling in.",
    question: "The driver would like to know whether it is one.",
    replies: ["stop", "sign"],
  },
  bench: {
    label: "Swap the sofa for a proper bench",
    cost: 10,
    reward: "mood",
    gain: 8,
    story:
      "You swapped the Quill Street sofa for a sturdy bench. Dot gave it a long look and went home for a cushion.",
    news: "Orange cushions keep turning up on the Quill Street bench. Len has been sewing them from the old sofa covers. He asks you not to tell Dot.",
    question: "There are now more cushions than bench.",
    replies: ["box", "class"],
  },
  tree: {
    label: "Clear the corner and plant a pear tree",
    cost: 0,
    reward: "mood",
    gain: 4,
    story:
      "You planted a pear tree on the Quill Street corner. Dot took the sofa home. It went through her front door on the fifth try.",
    news: "The Quill Street tree grew nine pears. By morning there were eight. You have received six letters about it, and one of them was sticky.",
    question: "The street wants to know who gets the rest.",
    replies: ["rota", "crumble"],
  },
} as const;

const replies = {
  stop: {
    label: "Ask the bus company to make it official",
    cost: 10,
    reward: "skill",
    gain: 6,
    story:
      "The number 14 now stops at the orange sofa. Dot has seen three buses arrive and let every one of them go.",
  },
  sign: {
    label: "Put up a sign saying it isn’t a bus stop",
    cost: 0,
    reward: "mood",
    gain: 4,
    story:
      "Your sign on Quill Street says “Not a bus stop”. The number 14 now pulls in so people can read it.",
  },
  box: {
    label: "Put a dry box beside the bench",
    cost: 0,
    reward: "mood",
    gain: 4,
    story:
      "You put a cushion box beside the Quill Street bench. Dot left a note inside for whoever does the sewing. Len has it on his fridge.",
  },
  class: {
    label: "Set up a sewing afternoon on the corner",
    cost: 10,
    reward: "skill",
    gain: 6,
    story:
      "Eleven people came to sew on the Quill Street corner. Dot recognised Len’s stitching at once and saved him the seat beside her.",
  },
  rota: {
    label: "Pin a picking rota to the fence",
    cost: 0,
    reward: "skill",
    gain: 4,
    story:
      "You pinned a pear rota to the Quill Street fence. Someone calling themselves “the blackbird” has signed up for Tuesdays.",
  },
  crumble: {
    label: "Ask everyone over for one shared crumble",
    cost: 10,
    reward: "mood",
    gain: 6,
    story:
      "Eight pears made one crumble for all of Quill Street. Len brought a ninth and wouldn’t say where he got it.",
  },
} as const;

const options: Record<string, Option> = { ...plans, ...replies };

export type Corner = {
  job: number;
  age: number;
  plan: keyof typeof plans;
  settled?: number;
  reply?: keyof typeof replies;
};

const jobIndex = (s: Life) => s.pastJobs?.length ?? 0;
// Rank decides who’s offered this. A saved one stays valid if you start again lower down.
function senior(job: Pick<Life, "track" | "rank">) {
  return job.track === "planning" && job.rank >= 1;
}

export function validCorner(s: Life) {
  const c = s.corner;
  if (c === undefined) return true;
  if (!c || !Number.isInteger(c.job)) return false;
  const job = c.job === jobIndex(s) ? s : s.pastJobs?.[c.job];
  return (
    !!job &&
    job.track === "planning" &&
    Number.isInteger(c.age) &&
    c.age >= 18 &&
    c.age + wait < retirementAge &&
    c.age <= s.age &&
    typeof c.plan === "string" &&
    Object.hasOwn(plans, c.plan) &&
    (c.settled === undefined ||
      (Number.isInteger(c.settled) &&
        c.settled >= c.age + wait &&
        c.settled <= s.age &&
        c.settled < retirementAge)) &&
    (c.reply === undefined ||
      (c.settled !== undefined &&
        plans[c.plan].replies.some((id) => id === c.reply)))
  );
}

function reward(s: Life, { reward, gain }: Option) {
  s[reward] = clamp(s[reward] + gain);
}

export function cornerOffer(s: Life): Choice | null {
  if (leftOut(s, "corner")) return null;
  if (!senior(s) || !canSchedule(s)) return null;
  const c = s.corner;
  if (
    c
      ? c.job !== jobIndex(s) || !c.settled || c.reply
      : s.age + wait >= retirementAge
  )
    return null;
  let choice: Choice = c
    ? {
        title: "Word from Quill Street",
        text: plans[c.plan].news + " " + plans[c.plan].question,
        options: {},
      }
    : {
        title: "The sofa on Quill Street",
        text: "Someone has left an orange sofa on a scrap of council land. Dot sits there every afternoon and says it’s the only rest on the hill. Len says it’s a sofa. You have fourteen letters for it and fourteen against. Len wrote one of each, the second after trying it. The council pays for the work. If you stay in planning, news reaches your journal in two years. Gains arrive then and stop at 100.",
        options: {},
      };
  for (const id of c ? plans[c.plan].replies : Object.keys(plans)) {
    const { label, cost, reward, gain } = options[id];
    const amount = c ? clamp(s[reward] + gain) - s[reward] : gain;
    const unit = reward === "skill" && amount !== 1 ? "skills" : reward;
    const key = "corner:" + id;
    choice.options[key] =
      label +
      " · " +
      (cost ? cost + " energy" : "free") +
      " · " +
      (c ? "+" : "up to +") +
      amount +
      " " +
      unit +
      (c ? "" : " in two years");
    choice = withinEnergy(s, choice, key, cost, "“" + label + "”");
  }
  choice.options["corner:later"] = "Decide later · free";
  return choice;
}

export function cornerAction(s: Life, id: string) {
  const offer = cornerOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  if (id === "corner:later") return true;
  const key = id.slice("corner:".length);
  const option = options[key];
  spendEnergy(s, option.cost);
  if (s.corner) {
    s.corner.reply = key as Corner["reply"];
    reward(s, option);
  } else
    s.corner = { job: jobIndex(s), age: s.age, plan: key as Corner["plan"] };
  s.log.push({ age: s.age, text: option.story });
  return true;
}

export function cornerYear(s: Life) {
  const c = s.corner;
  if (
    !c ||
    c.settled ||
    c.job !== jobIndex(s) ||
    s.age < c.age + wait ||
    !canSchedule(s)
  )
    return;
  c.settled = s.age;
  reward(s, plans[c.plan]);
  s.log.push({ age: s.age, text: plans[c.plan].news });
}

export function cornerSummary(s: Life) {
  const c = s.corner;
  if (!c || c.job !== jobIndex(s) || s.age >= retirementAge) return;
  if (c.reply) return replies[c.reply].story;
  if (!canSchedule(s))
    return "Quill Street can wait until you return to planning.";
  if (!c.settled)
    return (
      plans[c.plan].story +
      " Check your journal at " +
      Math.max(s.age + 1, c.age + wait) +
      "."
    );
}

export function cornerStories(s: Life) {
  const c = s.corner;
  if (!c) return [];
  const { story, news } = plans[c.plan];
  return [
    story,
    ...(c.settled ? [news] : []),
    ...(c.reply ? [replies[c.reply].story] : []),
  ];
}
