import type { Life } from "./life";
import { clamp } from "./relationships/shared";

export const retirementAge = 65;
export const contractFee = 1200;
const jobs: Record<
  string,
  { offer: string; paid: string; mentor: string; reply: string }
> = {
  nursing: {
    offer: "The nursing school needs a guest tutor.",
    paid: "You ran a workshop on making patients feel heard.",
    mentor: "You helped a new nurse settle into the night shift.",
    reply:
      "The nurse you mentored welcomed a new colleague with your favourite tea.",
  },
  planning: {
    offer: "The planning office is mapping old walking routes.",
    paid: "You marked the shortcuts everyone used but no map showed.",
    mentor: "You taught a planner to lead a neighbourhood walk.",
    reply: "A former trainee sent you a photo of the reopened footpath.",
  },
  law: {
    offer: "Your old firm wants its forms in plain English.",
    paid: "You cut a nine-page form down to one. Nobody could remember what the other eight were for.",
    mentor: "You helped a new solicitor prepare for their first hearing.",
    reply:
      "The solicitor you mentored won a case and sent you the parking ticket they got that day.",
  },
  radio: {
    offer: "The station wants to digitise its archives.",
    paid: "You restored the sound of the station’s first broadcast.",
    mentor: "You trained a presenter to interview callers on air.",
    reply: "Your former trainee sent a recording of their first live show.",
  },
  boats: {
    offer: "The boatyard has a ferry to restore.",
    paid: "You rebuilt a retired ferry’s cabin for school visits.",
    mentor: "You taught a new boatbuilder to bend timber.",
    reply: "Your apprentice named a skiff after your first workshop.",
  },
  marine: {
    offer: "A field team needs another pair of hands.",
    paid: "You mapped a thriving new seagrass bed.",
    mentor: "You helped a field assistant run their first shoreline survey.",
    reply: "Your trainee sent a photo of the seagrass returning.",
  },
  finance: {
    offer: "Your old firm needs practice accounts for new staff.",
    paid: "You wrote a set of accounts for an imaginary circus. The elephants ate most of the budget.",
    mentor:
      "You helped a trainee analyst explain a theatre budget to the cast.",
    reply:
      "Your trainee sent you a programme. The cast gave the accounts team a credit.",
  },
  education: {
    offer: "The college wants help with a new adult literacy course.",
    paid: "You returned to college to write a reading course built around local bus timetables.",
    mentor:
      "You mentored a new tutor named Sal through their first night class.",
    reply:
      "Sal sent you a class photo. Three former students now teach there too.",
  },
  trade: {
    offer: "The old crew is fitting lights at the library.",
    paid: "You took a short contract lighting the new library. You stayed until dusk to see the reading lamps come on.",
    mentor:
      "You mentored an apprentice named Kit. You took turns sitting in every library chair until the reading lamps cast no shadows on the page.",
    reply:
      "A message from Kit arrived with a photo of a left-handed reader. “We put a lamp on each side this time.”",
  },
  food: {
    offer: "Your old café is opening a stall at the ferry wharf.",
    paid: "You took a short contract setting up a café stall. By the second ferry you could call out half the orders before anyone spoke.",
    mentor:
      "You mentored a new barista named Tess. You showed her how to keep six orders straight by lining up the cups like passengers on the wharf.",
    reply:
      "You got a message from Tess. “I trained our new starter today. He calls it the ferry queue.”",
  },
  tech: {
    offer: "Your old team is launching a new journey planner.",
    paid: "You took a short contract testing the journey planner. You caught a route that expected passengers to swim across the harbour.",
    mentor:
      "You mentored a junior developer named Minh. You rode the bus together to find out why the journey planner kept missing a stop.",
    reply:
      "A message from Minh came with a screenshot. “The stop is back. Now we show which side of the road to wait on, too.”",
  },
};

export function retirementStory(s: Life) {
  if (s.memories.includes("retire:paid")) return jobs[s.track]?.paid;
  if (s.memories.includes("retire:mentor")) return jobs[s.track]?.mentor;
}

export function canReturnToWork(s: Life) {
  return (
    Object.hasOwn(jobs, s.track) && !s.homeLife?.never && !retirementStory(s)
  );
}

export function retirementOffer(s: Life, role: string) {
  return `Your last role was ${role}. ${jobs[s.track].offer} You can return once for 20 energy. Mentoring is unpaid. Your retirement income stays the same either way.`;
}

export function finishRetirementWork(s: Life, id: string) {
  if (id === "retire:later") return true;
  if (s.energy < 20 || !canReturnToWork(s)) return false;
  if (id === "retire:paid") s.cash += contractFee;
  else if (id === "retire:mentor") s.mood = clamp(s.mood + 5);
  else return false;
  s.energy -= 20;
  s.memories.push(id);
  s.log.push({ age: s.age, text: retirementStory(s)! });
  return true;
}

export function mentorReply(s: Life) {
  if (
    !s.memories.includes("retire:mentor") ||
    s.memories.includes("retire:reply") ||
    !Object.hasOwn(jobs, s.track)
  )
    return;
  s.memories.push("retire:reply");
  s.log.push({ age: s.age, text: jobs[s.track].reply });
}
