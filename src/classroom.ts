import { leftOut } from "./storyMix";
import type { Choice, Life } from "./life";
import { clamp, spendEnergy, withinEnergy } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { canSchedule } from "./workload";

const lessons = {
  audio: {
    label: "Record the walk together",
    cost: 10,
    reward: "mood",
    gain: 8,
    lesson:
      "You walked the route with Nell, recording each turn. Back in class she paused the recording to write one line at a time.",
    letter:
      "Nell sent a recording of two voices giving directions. She and a new learner shared a pair of headphones and took turns at the microphone.",
  },
  map: {
    label: "Build a street map from scraps",
    cost: 20,
    reward: "skill",
    gain: 10,
    lesson:
      "You and Nell cut streets out of old envelopes. She slid a paper bus along each street as she wrote the directions.",
    letter:
      "Nell sent a photo from the bus depot. She had made a tabletop town for trainee drivers to practise detours. Your paper bus was still in service.",
  },
} as const;

export type Classroom = {
  job: number;
  age: number;
  method: keyof typeof lessons;
  replied: boolean;
};

const jobIndex = (s: Life) => s.pastJobs?.length ?? 0;
// Rank decides who’s offered this. A saved one stays valid if you start again lower down.
function teacher(job: Pick<Life, "track" | "rank">) {
  return job.track === "education" && job.rank >= 1;
}

export function validClassroom(s: Life) {
  const entry = s.classroom;
  if (entry === undefined) return true;
  if (!entry || !Number.isInteger(entry.job)) return false;
  const job = entry.job === jobIndex(s) ? s : s.pastJobs?.[entry.job];
  return (
    !!job &&
    job.track === "education" &&
    Number.isInteger(entry.age) &&
    entry.age >= 18 &&
    entry.age < retirementAge &&
    entry.age <= s.age &&
    typeof entry.method === "string" &&
    Object.hasOwn(lessons, entry.method) &&
    typeof entry.replied === "boolean" &&
    (!entry.replied || (entry.age < s.age && entry.age + 1 < retirementAge))
  );
}

function reply(entry: Classroom) {
  return (
    lessons[entry.method].letter +
    " You wrote back to thank her for passing the lesson on."
  );
}

export function classroomStories(s: Life) {
  const entry = s.classroom;
  if (!entry) return [];
  const lines: string[] = [lessons[entry.method].lesson];
  if (entry.replied) lines.push(reply(entry));
  return lines;
}

export function classroomSummary(s: Life) {
  const entry = s.classroom;
  if (!entry || entry.job !== jobIndex(s) || s.age >= retirementAge) return;
  if (entry.replied) return lessons[entry.method].letter;
  if (!canSchedule(s))
    return "News from Nell can wait until you return to teaching.";
  if (entry.age === s.age && s.age + 1 < retirementAge)
    return "Check Work for news from Nell after your next birthday.";
}

export function classroomOffer(s: Life): Choice | null {
  if (leftOut(s, "classroom")) return null;
  if (!teacher(s) || !canSchedule(s)) return null;
  const entry = s.classroom;
  if (entry) {
    if (entry.job !== jobIndex(s) || entry.replied || entry.age >= s.age)
      return null;
    return {
      title: "A letter from Nell",
      text: lessons[entry.method].letter,
      options: {
        "lesson:reply": "Write back to thank her · free",
        "lesson:later": "Reply later",
      },
    };
  }
  let choice: Choice = {
    title: "Help Nell with directions",
    text:
      "Nell drives a bus and takes your evening writing class. She knows every turn in town, but her page is blank. “How do I get the route out of my head?” Pick one lesson or leave it for free. " +
      (s.age + 1 < retirementAge
        ? "Check Work next year for news if you stay in teaching."
        : "You retire before next year's letters arrive."),
    options: {},
  };
  for (const [id, lesson] of Object.entries(lessons)) {
    const { reward, cost, label, gain } = lesson;
    const amount = clamp(s[reward] + gain) - s[reward];
    const key = "lesson:" + id;
    choice.options[key] =
      label +
      " · " +
      cost +
      " energy · +" +
      amount +
      " " +
      (reward === "skill" && amount !== 1 ? "skills" : reward);
    choice = withinEnergy(
      s,
      choice,
      key,
      cost,
      id === "audio" ? "Recording the walk" : "Making a map",
    );
  }
  choice.options["lesson:later"] = "Decide later";
  return choice;
}

export function classroomAction(s: Life, id: string) {
  const offer = classroomOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  if (id === "lesson:later") return true;
  if (s.classroom) {
    s.classroom.replied = true;
    s.log.push({ age: s.age, text: reply(s.classroom) });
  } else {
    const method = id.slice("lesson:".length) as Classroom["method"];
    const { cost, reward, gain, lesson } = lessons[method];
    spendEnergy(s, cost);
    s[reward] = clamp(s[reward] + gain);
    s.classroom = { job: jobIndex(s), age: s.age, method, replied: false };
    s.log.push({ age: s.age, text: lesson });
  }
  return true;
}
