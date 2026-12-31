import type { Life, Choice } from "./life";
import { localPay } from "./relocation";
import { money, clamp } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { income } from "./workload";
export const careers: Record<string, [string, number][]> = {
  nursing: [
    ["Registered nurse", 5300],
    ["Senior nurse", 6300],
    ["Nurse educator", 7400],
    ["Nursing director", 8800],
  ],
  planning: [
    ["Town planner", 5400],
    ["Senior planner", 6600],
    ["Planning manager", 7900],
    ["Planning director", 9600],
  ],
  law: [
    ["Junior solicitor", 5200],
    ["Solicitor", 6700],
    ["Senior solicitor", 8300],
    ["Legal director", 9900],
  ],
  radio: [
    ["Radio assistant", 3600],
    ["Radio producer", 4600],
    ["Presenter", 6100],
    ["Station manager", 7900],
  ],
  boats: [
    ["Boatbuilding assistant", 3900],
    ["Boatbuilder", 4900],
    ["Yard supervisor", 6300],
    ["Yard manager", 7600],
  ],
  marine: [
    ["Field assistant", 4100],
    ["Marine biologist", 5400],
    ["Research lead", 7200],
    ["Research director", 8900],
  ],
  finance: [
    ["Finance assistant", 4300],
    ["Budget analyst", 5500],
    ["Finance manager", 7100],
    ["Finance director", 8700],
  ],
  education: [
    ["Community tutor", 4400],
    ["Programme teacher", 5300],
    ["Head of learning", 6800],
    ["College director", 8200],
  ],
  tech: [
    ["Engineering student", 1650],
    ["Junior developer", 4900],
    ["Software engineer", 6900],
    ["Senior engineer", 9200],
  ],
  trade: [
    ["Apprentice electrician", 2900],
    ["Electrician", 5200],
    ["Site supervisor", 6600],
    ["Project manager", 8000],
  ],
  food: [
    ["Barista", 3400],
    ["Shift leader", 4100],
    ["Café manager", 5200],
    ["Area manager", 6700],
  ],
  // Opens with a doctorate. See student/.
  academic: [
    ["Associate lecturer", 4300],
    ["Lecturer", 5600],
    ["Senior lecturer", 7100],
    ["Professor", 9300],
  ],
  // Uniformed careers start with a year of training. See service/.
  police: [
    ["Police recruit", 3300],
    ["Constable", 5000],
    ["Sergeant", 6200],
    ["Inspector", 7600],
    ["Superintendent", 9300],
    ["Police commissioner", 13500],
  ],
  army: [
    ["Army recruit", 3100],
    ["Private", 4300],
    ["Sergeant", 5700],
    ["Captain", 7300],
    ["Colonel", 9600],
    ["General", 13000],
  ],
  fire: [
    ["Recruit firefighter", 3300],
    ["Firefighter", 5000],
    ["Station officer", 6300],
    ["District officer", 7500],
    ["Assistant chief", 9100],
    ["Chief fire officer", 12500],
  ],
  ambulance: [
    ["Student paramedic", 3200],
    ["Paramedic", 5000],
    ["Senior paramedic", 6000],
    ["Area manager", 7300],
    ["Operations director", 9000],
    ["Chief of ambulance", 12000],
  ],
  security: [
    ["Security guard", 3700],
    ["Security supervisor", 4800],
    ["Head of security", 6700],
    ["Security director", 8800],
  ],
};

// These careers need a university degree instead of part-time college.
export const graduateTracks = ["nursing", "planning", "law"] as const;
// Recruitment, a doctorate and life after the uniform open these, never part-time college.
const ownEntry = [
  "police",
  "army",
  "fire",
  "ambulance",
  "security",
  "academic",
];

export type Course = {
  track: string;
  started: number;
  fee: number;
  qualified: boolean;
};
export type PastJob = { track: string; from: number; rank: number };
const entry = (track: string) =>
  track === "tech" || track === "trade" ? 1 : 0;
function currentJob(s: Life): PastJob {
  return {
    track: s.track,
    from:
      s.track === "security"
        ? Math.min(s.service?.door ?? 0, s.rank)
        : s.pastJobs?.length
          ? entry(s.track)
          : 0,
    rank: s.rank,
  };
}
export function careerPath(s: Life) {
  if (s.homeLife?.never) return ["At home"];
  return [...(s.pastJobs ?? []), currentJob(s)].flatMap(
    (job) =>
      careers[job.track]?.slice(job.from, job.rank + 1).map(([role]) => role) ??
      [],
  );
}
export function validCareer(s: Life) {
  const c = s.course;
  return (
    (s.pastJobs === undefined ||
      (Array.isArray(s.pastJobs) &&
        s.pastJobs.every(
          (j) =>
            j &&
            Object.hasOwn(careers, j.track) &&
            Number.isInteger(j.from) &&
            j.from >= 0 &&
            Number.isInteger(j.rank) &&
            j.rank >= j.from &&
            j.rank < careers[j.track].length,
        ))) &&
    (c === undefined ||
      (!!c &&
        Object.hasOwn(careers, c.track) &&
        c.track !== s.track &&
        Number.isInteger(c.started) &&
        c.started >= 24 &&
        c.started <= s.age &&
        [600, 1200].includes(c.fee) &&
        typeof c.qualified === "boolean"))
  );
}
function tuition(s: Life) {
  return s.memories.includes("race:help") ||
    s.memories.some((m) => m.startsWith("aim:") && m.endsWith(":public"))
    ? 600
    : 1200;
}
export function studyDue(s: Life) {
  return !!s.course && s.course.started < s.age && s.age < retirementAge;
}
export function studyOption(s: Life) {
  if (s.degree) return;
  if (s.age < 24 || s.age >= retirementAge) return;
  if (s.course)
    return s.course.qualified ? "Review job offer" : "Continue retraining";
  if (s.age < retirementAge - 1 && !s.used.includes("careerChange"))
    return "Change careers";
}
export function offer(s: Life, track: string) {
  const [title, base] = careers[track][entry(track)];
  return (
    title + " · " + money(income(s, localPay({ ...s, track }, base))) + "/mo"
  );
}
export function coursePlan(s: Life): Choice {
  const options: Record<string, string> = {};
  const c = s.course;
  let text: string;
  if (!c) {
    const fee = tuition(s);
    text =
      "Study alongside work. Pay " +
      money(fee) +
      " and spend 20 energy for each of two units in different years. Then choose whether to switch. " +
      (fee === 600
        ? "Community scholarship applied. "
        : "Volunteer at the 5K or complete a public ambition for half fees. ") +
      "Offers show local starting pay. Finish before retirement at 65.";
    for (const track of Object.keys(careers))
      if (
        !graduateTracks.some((t) => t === track) &&
        !ownEntry.includes(track) &&
        track !== s.track &&
        s.cash >= fee &&
        s.energy >= 20
      )
        options["learn:" + track] = offer(s, track) + " · Enrol " + money(fee);
  } else {
    text = offer(s, c.track) + ". ";
    if (c.qualified) {
      text +=
        "You passed the placement. You can keep your current role until you accept. Switching starts at the advertised rank.";
      options["learn:accept"] = "Take the job";
    } else {
      text +=
        s.age === c.started
          ? "Your placement opens next year."
          : "Finish your placement for " + money(c.fee) + " and 20 energy.";
      if (s.age > c.started && s.cash >= c.fee && s.energy >= 20)
        options["learn:placement"] = "Complete placement · " + money(c.fee);
    }
    options["learn:withdraw"] = c.qualified
      ? "Decline the offer"
      : "Withdraw · no refund";
  }
  options["learn:later"] = "Decide later";
  return { title: "Part-time college", text, options };
}

export function changeCareer(
  s: Life,
  track: string,
  appoint: (s: Life) => void,
) {
  if (!s.homeLife?.never) (s.pastJobs ??= []).push(currentJob(s));
  if (s.portfolio?.firm) s.portfolio.issuer ??= s.track;
  // You can’t keep studying for a job you now have.
  if (s.course?.track === track) delete s.course;
  s.track = track;
  s.rank = entry(track);
  s.memories = s.memories.filter((m) => m !== "review:pending");
  appoint(s);
}
export function study(s: Life, id: string, appoint: (s: Life) => void) {
  if (!studyOption(s) || !Object.hasOwn(coursePlan(s).options, id))
    return false;
  if (id === "learn:later") return true;
  const c = s.course;
  const log = (text: string) => s.log.push({ age: s.age, text });
  if (!c) {
    const track = id.slice(6);
    s.course = { track, started: s.age, fee: tuition(s), qualified: false };
    s.energy -= 20;
    s.cash -= s.course.fee;
    log(
      "You started a part-time course for a new role as " +
        careers[track][entry(track)][0] +
        ". Return to Work next year for placement.",
    );
  } else if (id === "learn:placement") {
    s.cash -= c.fee;
    s.energy -= 20;
    c.qualified = true;
    s.skill = clamp(s.skill + 10);
    log("You completed your placement. You have an offer in Work.");
  } else {
    if (id === "learn:accept") {
      changeCareer(s, c.track, appoint);
    } else log("You left the college route and kept your current plans.");
    delete s.course;
    s.used.push("careerChange");
  }
  return true;
}
