import type { Life, Choice } from "./life";
import { clamp, money } from "./relationships/shared";
import { campus } from "./secondary";
const subjects = {
  tech: "Computing",
  trade: "Design and technology",
  food: "Hospitality",
};
type Subject = keyof typeof subjects;
const keys = Object.keys(subjects) as Subject[];
export type Report = Record<Subject, number> & { focus?: Subject };
const scholarship = 1800;
export function validReport(s: Life) {
  const r = s.report;
  return (
    r === undefined ||
    (!!r &&
      s.age >= 12 &&
      keys.every(
        (key) => Number.isInteger(r[key]) && r[key] >= 0 && r[key] <= 100,
      ) &&
      (r.focus === undefined || keys.includes(r.focus)))
  );
}
function marks(s: Life): Report {
  const start = 50 + (s.seed % 5);
  return s.report ?? { tech: start, trade: start, food: start };
}
export function summary(s: Life) {
  const r = marks(s);
  const average = Math.round((r.tech + r.trade + r.food) / 3);
  return (
    "Average " +
    average +
    "%. " +
    keys.map((k) => subjects[k] + " " + r[k] + "%").join(" · ") +
    "." +
    (s.age < 18 && r.focus ? " Focus · " + subjects[r.focus] + "." : "")
  );
}
export function subjectPlan(s: Life): Choice {
  const r = marks(s);
  const options: Record<string, string> = {};
  for (const key of keys)
    if (key !== r.focus) options["focus:" + key] = "Focus on " + subjects[key];
  options["focus:later"] = "Keep my timetable";
  return {
    title: "High school subjects",
    text:
      summary(s) +
      " Choose a focus for 4 points each year. Studying after class adds 2 to every subject. Score 80% to receive " +
      money(scholarship) +
      " on the matching path. Computing and design also give one year of credit.",
    options,
  };
}
export function selectSubject(s: Life, id: string) {
  if (
    s.age < 12 ||
    s.age >= 18 ||
    s.used.includes("subjects") ||
    !Object.hasOwn(subjectPlan(s).options, id)
  )
    return false;
  if (id === "focus:later") return true;
  const focus = id.slice(6) as Subject;
  s.report = { ...marks(s), focus };
  s.used.push("subjects");
  s.log.push({
    age: s.age,
    text: "You chose " + subjects[focus] + " as your main subject.",
  });
  return true;
}
export function schoolResults(s: Life) {
  if (s.age < 12 || s.age >= 18) return;
  const r = marks(s);
  s.report = r;
  const revision =
    (s.used.includes("study") ? 2 : 0) +
    (s.used.includes("budget:class") ? 2 : 0);
  const bonus = campus(s)?.subject;
  for (const key of keys)
    r[key] = clamp(
      r[key] + revision + (key === r.focus ? 4 : 0) + (key === bonus ? 2 : 0),
    );
  if (s.age === 17) {
    if (s.memories.includes("coding")) r.tech = clamp(r.tech + 5);
    if (s.memories.includes("shifts")) r.food = clamp(r.food + 5);
    if (s.memories.includes("tutor")) r.trade = clamp(r.trade + 5);
  }
}
function qualifies(s: Life, key: Subject) {
  return !!s.report && s.report[key] >= 80;
}
export function schoolOffers(s: Life, base: Choice): Choice {
  const awards = keys.filter((k) => qualifies(s, k)).map((k) => subjects[k]);
  return {
    ...base,
    text:
      base.text +
      " " +
      summary(s) +
      (awards.length
        ? " Scholarship of " +
          money(scholarship) +
          " for " +
          awards.join(" or ") +
          ". Matching engineering or trade study qualifies at 21."
        : ""),
  };
}
export function award(s: Life, key: Subject) {
  if (
    s.age !== 18 ||
    s.track ||
    !qualifies(s, key) ||
    s.memories.includes("school:award")
  )
    return;
  s.cash += scholarship;
  s.memories.push("school:award");
  s.log.push({
    age: s.age,
    text:
      "Your " +
      subjects[key] +
      " result earned a " +
      money(scholarship) +
      " scholarship.",
  });
}
export function qualificationAge(s: Life) {
  return s.memories.includes("school:award") ? 21 : 22;
}
