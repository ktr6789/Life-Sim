import type { Life, Choice } from "./life";
import { careers, changeCareer } from "./careers";
import { city, money } from "./relationships/shared";
import { closeSibling } from "./relationships/siblings";
import { classReference } from "./secondary";
import { retirementAge } from "./retirementWork";
import { employers } from "./invest";
import { localPay } from "./relocation";
import { outlook } from "./news";
import { mentorReference } from "./team";
import { income } from "./workload";
import { recentRecord } from "./crime/state";
import { serving } from "./politics/state";
export function reference(s: Life) {
  if (
    s.incident?.releaseAge &&
    !s.memories.includes("hall:rehired") &&
    s.memories.includes("repair:placement")
  )
    return "The workshop supervisor";
  const mentor = mentorReference(s);
  if (mentor) return mentor;
  return s.people.friend.trust >= 45
    ? s.people.friend.name
    : (closeSibling(s) ?? classReference(s));
}
const jobs = {
  radio: {
    question:
      "A guest joins just as your recorded interview fails. What would you put on air?",
    answers: {
      music: "Fill the segment with a playlist",
      guest: "Ask the guest for their story live",
    },
    best: "guest",
    sample: (s: Life) => !!(s.channel?.posts || s.music?.catalogue.length),
    evidence: "A public Dayline post or single",
  },
  boats: {
    question: "A customer’s hatch won’t close after a refit. How do you start?",
    answers: {
      measure: "Check the hinges and measure the frame",
      replace: "Order a new hatch immediately",
    },
    best: "measure",
    sample: (s: Life) =>
      s.memories.some((k) => k.startsWith("child:build:")) ||
      s.track === "trade",
    evidence: "Trade experience or a family building project",
  },
  education: {
    question: "One learner finishes long before the group. What next?",
    answers: {
      worksheet: "Give everyone another identical sheet",
      peer: "Invite them to demonstrate a different solution",
    },
    best: "peer",
    sample: (s: Life) =>
      s.memories.includes("mentor") || s.memories.includes("class:won"),
    evidence: "Mentoring or a class showcase win",
  },
  food: {
    question:
      "The lunchtime queue is spilling into the street and the till is slow. Where do you put a spare person?",
    answers: {
      queue: "Take orders in the queue and explain the delay",
      clean: "Start tomorrow’s stock count",
    },
    best: "queue",
    sample: (s: Life) =>
      s.memories.includes("shifts") || s.memories.includes("fairFood"),
    evidence: "Bakery shifts or a fair food stall",
  },
};
type Track = keyof typeof jobs;
export type Application = {
  track: Track;
  stage: "details" | "interview" | "offer";
  prepared?: boolean;
  answer?: string;
};
const tracks = Object.keys(jobs) as Track[];
const bonus = 1200;
const back = { "hire:back": "Back to life" };
export function canBrowse(s: Life) {
  return (
    s.age >= 24 &&
    s.age < retirementAge &&
    !serving(s) &&
    !!s.track &&
    !s.course &&
    !s.degree &&
    !s.used.includes("careerChange") &&
    !s.used.includes("jobs")
  );
}
function openings(s: Life) {
  const closed = (s.seed + s.age) % tracks.length;
  return tracks.filter(
    (track, i) =>
      track !== s.track &&
      !(track === "education" && recentRecord(s)) &&
      i !== closed &&
      (outlook(s).level >= 0 || i !== (closed + 1) % tracks.length),
  );
}
function pay(s: Life, track: Track) {
  return localPay({ ...s, track }, careers[track][0][1]);
}
function result(s: Life, a: Application) {
  const job = jobs[a.track];
  const proof = job.sample(s) ? 15 : 0;
  const answer =
    a.answer === "auto"
      ? Math.min(15, Math.floor(s.skill / 3))
      : a.answer === job.best
        ? 15
        : 0;
  const score =
    s.skill + proof + answer + (reference(s) ? 10 : 0) + (a.prepared ? 15 : 0);
  const threshold =
    30 -
    outlook(s).level * 5 +
    ((s.seed + s.age + tracks.indexOf(a.track)) % 6);
  return { accepted: score >= threshold, strong: score >= threshold + 20 };
}
export function listings(s: Life, a?: Application): Choice {
  const options: Record<string, string> = {};
  if (!a) {
    for (const t of openings(s))
      options["hire:" + t] =
        careers[t][0][0] + " · " + money(income(s, pay(s, t))) + "/mo";
    return {
      title: "Local job board",
      text:
        city(s) +
        " · " +
        outlook(s).conditions +
        ". Listings change yearly. Pay reflects your current hours. Browse freely and interview once a year without leaving your job.",
      options: { ...options, ...back },
    };
  }
  const t = a.track,
    job = jobs[t];
  const title = employers[t],
    base = pay(s, t);
  const ref = reference(s);
  if (a.stage === "details") {
    if (s.energy >= 20) {
      options["hire:apply"] = "Interview · 20 energy";
      options["hire:auto"] = "Simulate interview · 20 energy";
    }
    if (s.energy >= 40)
      options["hire:prepare"] = "Prepare and interview · 40 energy";
    return {
      title,
      application: a,
      text:
        careers[t][0][0] +
        " in " +
        city(s) +
        ". Skills " +
        s.skill +
        ". " +
        (ref ? "Reference from " + ref + ". " : "No reference. ") +
        job.evidence +
        (job.sample(s) ? " strengthens your application." : " would help.") +
        " Preparation and answers also count. You need 20 energy to apply. Simulation uses your skills.",
      options: { ...options, ...back },
    };
  }
  if (a.stage === "interview") {
    for (const [key, text] of Object.entries(job.answers))
      options["hire:" + key] = text;
    return {
      title: "Interview at " + title,
      application: a,
      text: job.question,
      options: { ...options, ...back },
    };
  }
  const strong = result(s, a).strong;
  options["hire:accept"] = "Accept · " + money(income(s, base)) + "/mo";
  if (s.workload?.hours !== 30)
    options["hire:short"] =
      "Accept 30 hours · " + money(income(s, base, 30)) + "/mo";
  options["hire:negotiate"] = "Request a " + money(bonus) + " bonus and accept";
  return {
    title: "Job offer",
    application: a,
    text:
      title +
      " offers you the role of " +
      careers[t][0][0] +
      ". " +
      (strong
        ? "Your interview went well. There’s room for a signing bonus."
        : "The panel has a backup candidate. Pushing for a bonus will cost you this offer.") +
      " Declining keeps your current situation.",
    options: { ...options, "hire:back": "Decline the offer" },
  };
}
export function applyForRole(
  s: Life,
  id: string,
  a: Application | undefined,
  appoint: (s: Life) => void,
) {
  if (id === "hire:back") return true;
  if (a && !openings(s).includes(a.track)) return false;
  if (!Object.hasOwn(listings(s, a).options, id)) return false;
  if (!a || a.stage === "details") {
    if (!canBrowse(s)) return false;
    if (!a) {
      s.choice = listings(s, { track: id.slice(5) as Track, stage: "details" });
      return true;
    }
    s.used.push("jobs");
    const prepared = id === "hire:prepare";
    s.energy -= prepared ? 40 : 20;
    if (id !== "hire:auto") {
      s.choice = listings(s, { ...a, stage: "interview", prepared });
      return true;
    }
  } else if (!s.used.includes("jobs")) return false;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const team = employers[a.track];
  if (a.stage !== "offer") {
    const offer: Application = { ...a, stage: "offer", answer: id.slice(5) };
    if (result(s, offer).accepted) s.choice = listings(s, offer);
    else
      note(
        team +
          " chose another applicant. Try a course, work sample or prepared interview next year.",
      );
    return true;
  }
  const outcome = result(s, a);
  if (!outcome.accepted) return false;
  const negotiate = id === "hire:negotiate";
  if (negotiate && !outcome.strong) {
    note(
      team + " gave the job to the next candidate after your bonus request.",
    );
    return true;
  }
  if (id === "hire:short")
    s.workload = {
      hours: 30,
      strain: s.workload?.strain ?? 0,
      burned: s.workload?.burned ?? false,
    };
  changeCareer(s, a.track, appoint);
  s.used.push("careerChange", "raise");
  if (negotiate) s.cash += bonus;
  note(
    "You joined " +
      team +
      " on " +
      (s.workload?.hours ?? 40) +
      " hours a week." +
      (negotiate ? " Your signing bonus was " + money(bonus) + "." : ""),
  );
  return true;
}
