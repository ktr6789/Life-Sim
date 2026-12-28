import type { Choice, Life } from "./life";
import { trainedSkill, trainingLabel } from "./training";

const bakery = {
  label: "Return to the bakery",
  text: "The corner bakery has a wedding order for three hundred rolls. Can you cover the weekend or show the new starter how to shape them?",
  paid: "Cover the early shifts",
  teach: "Train the new starter",
  paidStory:
    "You packed three hundred rolls at the bakery for $500. The couple sent back a photo of the last one, split between them.",
  teachStory:
    "You showed the new starter at the bakery how to tuck the seam underneath. By the second batch you couldn’t tell your rolls from their first tray.",
};

const school = {
  label: "Return to coaching",
  text: "Your old primary school is bringing back Saturday sport. They need someone to run the opening weekend or help a volunteer lead their first session.",
  paid: "Run the opening weekend",
  teach: "Coach the volunteer",
  paidStory:
    "You earned $500 running Saturday sport at your old primary school. The kids made you promise to keep the backwards relay on the programme.",
  teachStory:
    "You taught a volunteer at your old primary school to let the quietest kid invent a warm-up. Soon the whole team was walking like crabs.",
};

function workplace(s: Life) {
  if (s.memories.includes("shifts")) return bakery;
  if (s.memories.includes("tutor")) return school;
}

export function weekendMemory(s: Life) {
  const place = workplace(s);
  if (s.memories.includes("weekend:paid")) return place?.paidStory;
  if (s.memories.includes("weekend:teach")) return place?.teachStory;
}

export function weekendOffer(s: Life): Choice | null {
  const place = workplace(s);
  if (!place || weekendMemory(s)) return null;
  return {
    title: place.label,
    text: place.text + " You can help once for 20 energy.",
    options: {
      "weekend:paid": place.paid + " · $500",
      "weekend:teach":
        place.teach + " · " + trainingLabel(s.skill, "weekend:teach"),
      "weekend:later": "Decide later",
    },
  };
}

export function finishWeekend(s: Life, id: string) {
  if (id === "weekend:later") return true;
  if (s.energy < 20 || !weekendOffer(s)) return false;
  if (id === "weekend:paid") s.cash += 500;
  else if (id === "weekend:teach") s.skill = trainedSkill(s.skill, id);
  else return false;
  s.energy -= 20;
  s.memories.push(id);
  s.log.push({ age: s.age, text: weekendMemory(s)! });
  return true;
}
