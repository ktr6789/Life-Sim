import { enacted } from "./parliament";
import { hasBursary, spendBursary } from "./clinic";
import type { Life, Choice } from "./life";
import { clamp, money } from "./relationships/shared";
import { changeCareer, graduateTracks, offer } from "./careers";
import { retirementAge } from "./retirementWork";

const programmes = {
  nursing: {
    name: "Nursing",
    campus: "Grove University",
    fee: 2400,
    units: [
      "You practised listening to patients in a simulated ward.",
      "You shadowed a community nurse on home visits.",
      "Your ward placement ended with a thank-you card from the night team.",
    ],
  },
  planning: {
    name: "Urban planning",
    campus: "Hillside Institute",
    fee: 3600,
    units: [
      "You mapped the walk from the station to the nearest school.",
      "You interviewed shopkeepers about the proposed bus lane.",
      "You presented a new town square design at a public meeting.",
    ],
  },
  law: {
    name: "Law",
    campus: "Quayside Law School",
    fee: 3600,
    units: [
      "You learned to find the one sentence that mattered in a forty-page lease.",
      "You argued a practice case about a runaway shopping trolley. The trolley won.",
      "You sat beside a duty solicitor for a week and carried the heavier folders.",
    ],
  },
};
type Field = keyof typeof programmes;
export type Degree = {
  track: Field;
  credits: number;
  last: number;
  paused: boolean;
};
export function validUniversity(s: Life) {
  const d = s.degree;
  const debt = s.tuitionDebt ?? 0;
  return (
    Number.isSafeInteger(debt) &&
    debt >= 0 &&
    debt % 600 === 0 &&
    (d === undefined ||
      (!!d &&
        Object.hasOwn(programmes, d.track) &&
        Number.isInteger(d.credits) &&
        d.credits >= 1 &&
        d.credits <= 3 &&
        typeof d.paused === "boolean" &&
        Number.isInteger(d.last) &&
        d.last >= 18 &&
        d.last <= s.age &&
        !s.course))
  );
}
export const repayment = (s: Life) => Math.min(100, (s.tuitionDebt ?? 0) / 12);
export function degreeDue(s: Life) {
  return !!s.degree && !s.degree.paused && s.degree.last < s.age;
}
export function tuitionYear(s: Life) {
  if (s.tuitionDebt) {
    s.tuitionDebt -= 12 * repayment(s);
    if (!s.tuitionDebt)
      s.log.push({
        age: s.age,
        text: "Your final tuition repayment came out this year.",
      });
  }
  if (s.degree && s.age === retirementAge) {
    s.log.push({
      age: s.age,
      text: "Retirement ended your university place. Any outstanding tuition is still due.",
    });
    delete s.degree;
  }
}
function mark(s: Life, track: Field) {
  const r = s.report;
  if (!r) return 0;
  if (track === "law") return Math.round((r.tech + r.trade + r.food) / 3);
  return track === "planning" ? r.trade : r.food;
}
function fee(s: Life, track: Field) {
  return (
    programmes[track].fee * (mark(s, track) >= 80 ? 0.5 : 1) -
    (enacted(s, "tuition") ? 600 : 0) -
    (track === "law" && hasBursary(s) ? 600 : 0)
  );
}
function eligible(s: Life, track: Field) {
  return (
    !s.memories.includes("degree:" + track) &&
    // A course that threw you out won’t have you back for a while.
    !(s.student?.shut?.track === track && s.age < s.student.shut.until) &&
    (track === "nursing" || mark(s, track) >= 70 || s.skill >= 40)
  );
}
export function universityOption(s: Life) {
  if (s.degree)
    return s.degree.credits === 3
      ? "Graduate job offer"
      : s.degree.paused
        ? "Resume degree"
        : "Continue degree";
  if (
    s.age < 18 ||
    s.age > retirementAge - 3 ||
    s.course ||
    !s.track ||
    s.used.includes("careerChange") ||
    s.used.includes("uni:studied") ||
    (!s.rank && (s.track === "tech" || s.track === "trade"))
  )
    return;
  if (graduateTracks.some((track) => !s.memories.includes("degree:" + track)))
    return "Compare degrees";
}
const back = { "uni:back": "Back to life" };
export function degreePlan(s: Life, selection?: Field): Choice {
  const d = s.degree;
  const track = d?.track ?? selection;
  const options: Record<string, string> = {};
  if (!track) {
    for (const key of graduateTracks)
      if (eligible(s, key))
        options["uni:" + key] =
          programmes[key].name + " · " + money(fee(s, key)) + " per year";
    return {
      title: "Part-time university",
      text: "Three study years alongside work. Grove University offers open entry to nursing. Hillside Institute requires 70 in design and technology or 40 skills for urban planning. Quayside Law School requires a school average of 70 or 40 skills. A school mark of 80 in hospitality or design halves the matching fees, and an average of 80 halves law fees. Finish before retirement at 65.",
      options: { ...options, ...back },
    };
  }
  const programme = programmes[track];
  const cost = fee(s, track);
  let text =
    programme.name +
    " · " +
    (d?.credits ?? 0) +
    " of 3 years complete. Graduate role · " +
    offer(s, track) +
    ". ";
  if (track === "law")
    text +=
      "Law students can take a case at the community legal clinic in Things to do each year. " +
      (hasBursary(s) ? "Your clinic bursary is included below. " : "");
  if (d?.credits === 3) {
    text +=
      "You earned the degree. Keep your current work or accept the new role.";
    options["uni:take"] = "Accept graduate job";
    options["uni:decline"] = "Keep current career";
  } else {
    text +=
      "Each study year costs " +
      money(cost) +
      " and 20 energy. Borrowing adds this fee to your interest-free tuition debt. Repay up to $100 a month from the next birthday, even if you leave. ";
    if (d?.last === s.age) text += "You can study again next year.";
    else if (s.energy < 20) text += "Come back with 20 energy.";
    else {
      if (s.cash >= cost) options["uni:pay"] = "Pay tuition · " + money(cost);
      options["uni:borrow"] = "Borrow tuition · " + money(cost);
    }
    if (d) {
      if (!d.paused) options["uni:pause"] = "Pause studies · keep credits";
      options["uni:withdraw"] = "Withdraw · lose credits and keep debt";
    }
  }
  return {
    title: programme.campus,
    text,
    degreeTrack: track,
    options: { ...options, ...back },
  };
}
export function debtPlan(s: Life): Choice {
  return {
    title: "Clear tuition debt?",
    text:
      "Use " +
      money(s.tuitionDebt ?? 0) +
      " from savings to end monthly repayments.",
    options: { "uni:clear": "Pay off tuition", ...back },
  };
}
export function attend(
  s: Life,
  id: string,
  selection: Field | undefined,
  appoint: (s: Life) => void,
) {
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (id === "uni:back") return true;
  if (id === "uni:clear") {
    if (!s.tuitionDebt || s.cash < s.tuitionDebt) return false;
    s.cash -= s.tuitionDebt;
    s.tuitionDebt = 0;
    note("You paid off your tuition debt early.");
    return true;
  }
  if (
    !universityOption(s) ||
    (selection &&
      (!Object.hasOwn(programmes, selection) ||
        (!eligible(s, selection) && !s.degree))) ||
    !Object.hasOwn(degreePlan(s, selection).options, id)
  )
    return false;
  const chosen = graduateTracks.find((track) => id === "uni:" + track);
  if (chosen) {
    s.choice = degreePlan(s, chosen);
    return true;
  }
  const d = s.degree;
  if (id === "uni:pause" && d) {
    d.paused = true;
    note("You took leave from university. Resume through Work.");
    return true;
  }
  if (id === "uni:withdraw") {
    delete s.degree;
    note("You left university. Any tuition debt remains due.");
    return true;
  }
  if (d && (id === "uni:take" || id === "uni:decline")) {
    if (id === "uni:take") changeCareer(s, d.track, appoint);
    else note("You kept your degree and declined the graduate job.");
    delete s.degree;
    s.used.push("careerChange");
    return true;
  }
  const track = d?.track ?? selection;
  if (!track) return false;
  const cost = fee(s, track);
  if (id === "uni:borrow") s.tuitionDebt = (s.tuitionDebt ?? 0) + cost;
  else s.cash -= cost;
  if (track === "law") spendBursary(s);
  s.energy -= 20;
  s.used.push("uni:studied");
  s.skill = clamp(s.skill + 8);
  const credits = (d?.credits ?? 0) + 1;
  s.degree = { track, last: s.age, credits, paused: false };
  const p = programmes[track];
  note(
    p.units[credits - 1] +
      " " +
      (id === "uni:borrow" ? "You borrowed " : "You paid ") +
      money(cost) +
      " for tuition.",
  );
  if (credits === 3) {
    s.memories.push("degree:" + track);
    note(
      "You graduated from " +
        p.campus +
        " in " +
        p.name +
        ". Review the offer in Work.",
    );
  }
  return true;
}
export function degreeStory(s: Life) {
  return graduateTracks
    .filter((k) => s.memories.includes("degree:" + k))
    .map((k) => programmes[k].name + " degree · " + programmes[k].campus + ".");
}
