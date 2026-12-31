import type { Choice, Life } from "./life";
import { spendEnergy, withinEnergy } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { leftOut } from "./storyMix";
import { canSchedule } from "./workload";

const plans = {
  labels: {
    label: "Keep both labels and make the window copy larger",
    cost: 10,
    story:
      "You kept the twin labels at the ferry lost-property office. Dot fed the printer a roll of yellow paper for the big window copies.",
    result:
      "A boy read “red gumboot” from the ferry queue. He came back wearing the other one. Dot says they fitted, just.",
  },
  photos: {
    label: "Replace the spare label with a photo for the window",
    cost: 20,
    story:
      "You changed the ferry lost-property program to print a photo for the window. Dot cleared a corner of her desk for portraits.",
    result:
      "A girl spotted her stuffed goose in the window photos. Dot had listed it as a duck. The girl accepted a written apology.",
  },
};
const replies = {
  staff: {
    label: "Give Dot room for the real stories",
    cost: 5,
    story:
      "You made space under each exhibit for Dot to write how it got home. She asked for a little more space under the tuba.",
    card: "Dot sends a postcard from the ferry wharf. The whole back is in Dot’s handwriting, right down to the bit under the stamp. It’s the end of the tuba story.",
  },
  visitors: {
    label: "Let visitors invent captions",
    cost: 5,
    story:
      "You printed blank cards for visitors to caption the exhibits. By lunch the tuba had three previous lives.",
    card: "Dot sends a postcard from the ferry wharf. Someone has added a speech bubble in pencil to the tuba. “I asked for a toot. They put me on a boat.”",
  },
};
const postcardAfter = 4;
export type OldProgram = {
  job: number;
  age: number;
  plan: keyof typeof plans;
  reply?: { age: number; id: keyof typeof replies };
};
const jobIndex = (s: Life) => s.pastJobs?.length ?? 0;
// Rank decides who’s offered this. A saved one stays valid if you start again lower down.
function engineer(job: Pick<Life, "track" | "rank">) {
  return job.track === "tech" && job.rank >= 2;
}
export function validOldProgram(s: Life) {
  const p = s.oldProgram;
  if (p === undefined) return true;
  if (!p || !Number.isInteger(p.job)) return false;
  const job = p.job === jobIndex(s) ? s : s.pastJobs?.[p.job];
  const workingAge = (age: number) =>
    Number.isInteger(age) &&
    age >= 18 &&
    age <= s.age &&
    age < retirementAge &&
    age < s.end;
  if (
    !job ||
    job.track !== "tech" ||
    !workingAge(p.age) ||
    p.age + 1 >= retirementAge ||
    typeof p.plan !== "string" ||
    !Object.hasOwn(plans, p.plan)
  )
    return false;
  const r = p.reply;
  return (
    r === undefined ||
    (!!r &&
      workingAge(r.age) &&
      r.age > p.age &&
      typeof r.id === "string" &&
      Object.hasOwn(replies, r.id))
  );
}

function introduction(s: Life) {
  const field = s.specialities?.find((entry) => entry.job === jobIndex(s))?.id;
  const lines = [
    "You inherit the old program at the ferry lost-property office. Nobody dares switch it off. It prints every label twice. Dot sticks one on the item and the spare in the window so passengers on the last boat can look after she’s gone home.",
  ];
  if (s.memories.includes("friend:release"))
    lines.push(
      "Dot played the game you released with " +
        s.people.friend.name +
        ". She’d like the same big lettering.",
    );
  if (field === "access")
    lines.push(
      "Your Accessibility training comes in handy. You try reading the labels from the queue.",
    );
  if (field === "security")
    lines.push(
      "With your Security background, you check that names and phone numbers stay off the window copies.",
    );
  lines.push(
    "Bigger labels are easy to read but leave room for fewer items. Photos show the details but Dot has to take each one. You’ll hear how it went next year.",
  );
  return lines.join(" ");
}

export function oldProgramOffer(s: Life): Choice | null {
  if (leftOut(s, "oldProgram")) return null;
  if (!engineer(s) || !canSchedule(s)) return null;
  const p = s.oldProgram;
  if (
    p
      ? p.job !== jobIndex(s) || p.reply || s.age <= p.age
      : s.age + 1 >= retirementAge
  )
    return null;
  let choice: Choice = {
    title: p ? "Dot’s exhibition" : "The spare label",
    text: p
      ? plans[p.plan].result +
        " Dot is putting on an exhibition of things that found their way home. She has kept every window copy. Who gets to tell the stories?"
      : introduction(s),
    options: {},
  };
  for (const [key, { label, cost }] of Object.entries(p ? replies : plans)) {
    const id = "program:" + key;
    choice.options[id] = label + " · " + cost + " energy";
    choice = withinEnergy(s, choice, id, cost, "“" + label + "”");
  }
  choice.options["program:later"] = "Decide later · free";
  return choice;
}
export function oldProgramAction(s: Life, id: string) {
  const offer = oldProgramOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  if (id === "program:later") return true;
  const key = id.slice("program:".length);
  let option;
  if (s.oldProgram) {
    const reply = key as keyof typeof replies;
    s.oldProgram.reply = { age: s.age, id: reply };
    option = replies[reply];
  } else {
    const plan = key as OldProgram["plan"];
    s.oldProgram = { job: jobIndex(s), age: s.age, plan };
    option = plans[plan];
  }
  spendEnergy(s, option.cost);
  s.log.push({ age: s.age, text: option.story });
  return true;
}

// Dot sends news on fixed birthdays even if the player leaves the job.
export function oldProgramYear(s: Life) {
  const p = s.oldProgram;
  if (!p) return;
  if (s.age === p.age + 1)
    s.log.push({ age: s.age, text: plans[p.plan].result });
  if (p.reply && s.age === p.reply.age + postcardAfter)
    s.log.push({ age: s.age, text: replies[p.reply.id].card });
}
export function oldProgramStories(s: Life) {
  const p = s.oldProgram;
  if (!p) return [];
  const lines = [plans[p.plan].story];
  const lastBirthday = Math.min(s.age, s.end - 1);
  if (lastBirthday > p.age) lines.push(plans[p.plan].result);
  if (p.reply) {
    const reply = replies[p.reply.id];
    lines.push(reply.story);
    if (lastBirthday >= p.reply.age + postcardAfter) lines.push(reply.card);
  }
  return lines;
}
export function oldProgramSummary(s: Life) {
  const p = s.oldProgram;
  if (!p || p.job !== jobIndex(s) || !canSchedule(s)) return;
  if (p.reply) return replies[p.reply.id].story;
  if (s.age === p.age)
    return "Dot will send news from the ferry wharf next birthday. Check Work then.";
}
