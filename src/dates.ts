import type { Life } from "./life";
import { clamp } from "./relationships/shared";
import { datingStart } from "./relationships/romance";

const plans = [
  {
    id: "date:picnic",
    title: "Pack a harbour picnic",
    cost: 0,
    hint: "I'd love to spend an afternoon by the water.",
    invitation:
      "I packed us a picnic this time. Want to see where those ferries go after dark?",
    followUp:
      "You watched the last ferry pull away. This time you could trace the whole route by the lights.",
    story: (name: string) =>
      `You and ${name} ate sandwiches on the seawall and guessed where each ferry was going.`,
  },
  {
    id: "date:pottery",
    title: "Take a pottery class",
    cost: 60,
    hint: "I haven't made anything out of clay since school.",
    invitation:
      "I found that crooked mug at the back of the cupboard. Breakfast on the balcony?",
    followUp:
      "The mug still wobbled on the saucer. You folded a corner of the paper underneath it and shared the crossword.",
    story: (name: string) =>
      `${name} made a lopsided mug. You made a matching saucer, entirely by accident.`,
  },
  {
    id: "date:stars",
    title: "Visit the observatory",
    cost: 36,
    hint: "Have you ever seen the rings of Saturn?",
    invitation:
      "There's a meteor shower tonight. Can you bring a blanket up to the roof?",
    followUp:
      "You counted six shooting stars before the clouds rolled in. You stayed up there talking until dawn.",
    story: (name: string) =>
      `You saw Saturn through the telescope. ${name} went back to the end of the queue for another look.`,
  },
];

const favourite = (s: Life) => plans[s.seed % plans.length];
const firstPlan = (s: Life) =>
  plans.find((plan) => s.memories.includes(plan.id));

export function returnInvitation(s: Life): Life["choice"] {
  if (!s.dating || s.energy < 20 || s.memories.includes("date:answered"))
    return null;
  const plan = firstPlan(s);
  if (!plan) return null;
  return {
    title: "My turn to plan",
    text: `${s.people.peer.name} texts. "${plan.invitation}"`,
    options: {
      "date:return": "Go together (free, 20 energy)",
      "date:pass": "Pass this time",
    },
  };
}

export function anniversary(s: Life) {
  const start = datingStart(s);
  if (!s.dating || start === null) return null;
  const years = s.age - start;
  if (years < 1 || (years !== 1 && years % 5 !== 0)) return null;
  return {
    id: "date:anniversary",
    years,
    title: `Celebrate ${years} ${years === 1 ? "year" : "years"} together at home (free)`,
    text:
      years === 1
        ? `You and ${s.people.peer.name} tried to recreate your first dinner. The sauce split, but you both remembered exactly what the other ordered.`
        : `After ${years} years together, you and ${s.people.peer.name} wrote down your favourite moment from each year over dinner. You picked the same one twice.`,
  };
}

export function datePlans(s: Life): Life["choice"] {
  const options: Record<string, string> = {};
  const special = anniversary(s);
  if (special) options[special.id] = special.title;
  for (const plan of plans) {
    if (!plan.cost || plan.cost <= s.cash)
      options[plan.id] =
        plan.title + (plan.cost ? " ($" + plan.cost + ")" : " (free)");
  }
  options["date:cancel"] = "Decide later";
  return {
    title: "Plan a date",
    text: `${s.people.peer.name} says, "${favourite(s).hint}" A date uses 20 energy. Prices cover both of you.`,
    options,
  };
}

export function finishDate(s: Life, id: string) {
  if (id === "date:cancel") return true;
  if (!s.dating) return false;
  const returning = id === "date:return" || id === "date:pass";
  const plan = returning ? firstPlan(s) : plans.find((p) => p.id === id);
  const special = id === "date:anniversary" ? anniversary(s) : null;
  const peer = s.people.peer;
  let text: string;
  if (special) text = special.text;
  else if (plan) text = returning ? plan.followUp : plan.story(peer.name);
  else return false;
  if (returning) s.memories.push("date:answered");
  if (id === "date:pass") {
    s.log.push({
      age: s.age,
      text: `You couldn't make it. ${s.people.peer.name} offered to save the idea for another day.`,
    });
    return true;
  }
  const cost = returning ? 0 : (plan?.cost ?? 0);
  if ((cost > 0 && cost > s.cash) || s.energy < 20) return false;
  if (special) s.memories.push("anniversary:" + special.years);
  else if (!firstPlan(s)) s.memories.push(id);
  s.cash -= cost;
  s.energy -= 20;
  s.used.push("date");
  peer.closeness = clamp(peer.closeness + 25);
  const matched = !returning && plan === favourite(s);
  if (matched) peer.trust = clamp(peer.trust + 6);
  s.log.push({
    age: s.age,
    text: text + (matched ? ' "Exactly what I had in mind."' : ""),
  });
  return true;
}
