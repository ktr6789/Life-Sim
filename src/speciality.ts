import type { Choice, Life } from "./life";
import { clamp } from "./relationships/shared";
import { canSchedule } from "./workload";

const fields = {
  access: {
    track: "tech",
    name: "Accessibility",
    skill: 4,
    mood: 8,
    title: "The talking ticket",
    brief:
      "The theatre map reads out forty identical buttons to a screen reader user.",
    action: "Label the seats",
    story:
      "You gave every button a row and seat number. A regular booked the aisle seat beside her sister without calling the box office.",
  },
  security: {
    track: "tech",
    name: "Security",
    skill: 10,
    mood: 2,
    title: "Locked out at dawn",
    brief:
      "The bakery opens at five. Only the owner can approve a sign-in and her phone is missing.",
    action: "Rehearse account recovery",
    story:
      "You ran a lost phone drill with the bakers. The next time the owner left hers on a bus, the bread orders still went out by six.",
  },
  solar: {
    track: "trade",
    name: "Solar",
    skill: 8,
    mood: 4,
    title: "A sunny firing",
    brief:
      "The pottery co-op has new rooftop panels but still fires its pots after dark.",
    action: "Time the firing for midday",
    story:
      "You matched the kiln timer to the midday sun. The potters gave you a mug with a tiny roof for a lid.",
  },
  heritage: {
    track: "trade",
    name: "Heritage wiring",
    skill: 2,
    mood: 10,
    title: "The last waltz",
    brief:
      "The old ballroom opens for one dance before the building becomes a museum.",
    action: "Restore the ballroom lights",
    story:
      "You brought the chandelier back to life. Two dancers pointed out the very spot where they met under it fifty years ago.",
  },
};

// Promotions and rehires keep the same job index. A career change appends to pastJobs.
export type Speciality = {
  job: number;
  id: keyof typeof fields;
  done: boolean;
};
const jobIndex = (s: Life) => s.pastJobs?.length ?? 0;
function current(s: Life) {
  return s.specialities?.find((entry) => entry.job === jobIndex(s));
}
export function validSpecialities(s: Life) {
  const records = s.specialities;
  if (records === undefined) return true;
  if (!Array.isArray(records)) return false;
  const jobs = [...(s.pastJobs ?? []), s];
  return records.every((entry, i) => {
    if (
      !entry ||
      !Number.isInteger(entry.job) ||
      typeof entry.id !== "string" ||
      !Object.hasOwn(fields, entry.id) ||
      typeof entry.done !== "boolean"
    )
      return false;
    const job = jobs[entry.job];
    return (
      // Going back to the bottom keeps what you know, so the rank can be lower now.
      job?.track === fields[entry.id].track &&
      (i === 0 || entry.job > records[i - 1].job)
    );
  });
}

function gains(skill: number, mood: number) {
  return `+${skill} ${skill === 1 ? "skill" : "skills"}, +${mood} mood`;
}

function introduction(id: Speciality["id"]) {
  return "You specialised in " + fields[id].name + ".";
}
export function specialityStories(s: Life) {
  return (s.specialities ?? []).map(
    ({ id, done }) => introduction(id) + (done ? " " + fields[id].story : ""),
  );
}
export function specialitySummary(s: Life) {
  const entry = current(s);
  if (!entry || s.rank < 2 || !canSchedule(s)) return;
  return (
    fields[entry.id].name +
    " specialist · " +
    (entry.done ? "Job complete" : "One job available for 20 energy")
  );
}

export function specialityOffer(s: Life): Choice | null {
  if (
    !canSchedule(s) ||
    s.rank < 2 ||
    (s.track !== "tech" && s.track !== "trade")
  )
    return null;
  const entry = current(s);
  if (entry) {
    if (entry.done || s.energy < 20) return null;
    const f = fields[entry.id];
    return {
      title: f.title,
      text: f.brief,
      options: {
        "special:finish":
          f.action +
          " · 20 energy · " +
          gains(
            clamp(s.skill + f.skill) - s.skill,
            clamp(s.mood + f.mood) - s.mood,
          ),
        "special:later": "Decide later",
      },
    };
  }
  const options: Choice["options"] = {};
  for (const [id, f] of Object.entries(fields)) {
    if (f.track === s.track)
      options["special:" + id] =
        f.name + " · " + f.action + " · " + gains(f.skill, f.mood);
  }
  options["special:later"] = "Stay a generalist";
  return {
    title: "Choose a speciality",
    text: "Choose once for this career to unlock one optional job for 20 energy. Gains stop at 100. Pay and promotion rules stay the same. Generalists can choose later.",
    options,
  };
}

export function specialityAction(s: Life, id: string) {
  if (id === "special:later") return true;
  const offer = specialityOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  const entry = current(s);
  if (entry) {
    const f = fields[entry.id];
    entry.done = true;
    s.energy -= 20;
    s.skill = clamp(s.skill + f.skill);
    s.mood = clamp(s.mood + f.mood);
    s.log.push({ age: s.age, text: f.story });
  } else {
    const field = id.slice("special:".length) as Speciality["id"];
    (s.specialities ??= []).push({ job: jobIndex(s), id: field, done: false });
    s.log.push({ age: s.age, text: introduction(field) });
  }
  return true;
}
