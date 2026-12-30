import type { Choice, Life } from "../life";
import { money } from "../relationships/shared";
import {
  crewAction,
  crewBirthday,
  crewOptions,
  crimeYear as crewYear,
} from "./crew";
import {
  heirBirthday,
  kinAction,
  kinBirthday,
  kinLines,
  kinStories,
  kinYear,
  validKin,
} from "./family";
import { doJob, jobOptions, jobPlan, nextJob } from "./jobs";
import { answerCharge, investigation } from "./law";
import {
  officeAction,
  officeBirthday,
  officeOption,
  officePlan,
  officeStories,
  officeYear,
  validScheme,
  workBirthday,
} from "./office";
import { goHome, prisonAction, prisonBirthday } from "./prison";
import {
  runAction,
  runActions,
  runBirthday,
  runPlan,
  runStories,
  runYear,
  validRun,
} from "./run";
import { validShadow } from "./shadow";
import {
  cast,
  inside,
  offences,
  onRun,
  rackets,
  validCrime as validRecord,
} from "./state";
import { wrongAction, wrongBirthday, wrongStories } from "./victim";

export { away, inside, onRun, recentRecord, type Crime } from "./state";
export type { Shadow } from "./shadow";
export { inheritCrime } from "./family";
export { runActions };
export { prisonActions, prisonPlan } from "./prison";

export const validCrime = (s: Life) =>
  validRecord(s) &&
  validRun(s) &&
  validScheme(s) &&
  validKin(s) &&
  validShadow(s);

export function crimeActions(s: Life): Record<string, string> {
  return {
    ...(canOffend(s) ? { crime: "Street life" } : {}),
    ...officeOption(s),
  };
}
export const crimeMenu = (s: Life, id: string) =>
  id === "crime:run" ? runPlan(s) : officePlan(s);
export function crimeYear(s: Life) {
  officeYear(s);
  kinYear(s);
  runYear(s);
  crewYear(s);
}
export function crimeDeath(s: Life) {
  const r = s.crime?.run;
  return inside(s)
    ? "You died in prison at " + s.age + "."
    : r
      ? `You died at ${s.age} as ${r.name}. The name on the grave was somebody else’s idea.`
      : null;
}
// Things other people do to you, and what your workplace asks of you. A life saved before
// the story mix existed keeps the years it was promised, unless it already has one of these.
export const wrongedBirthday = (s: Life) =>
  s.missing || s.shadow ? (workBirthday(s) ?? wrongBirthday(s)) : null;

export function canOffend(s: Life) {
  return s.age >= 14 && s.age < s.end && !inside(s);
}
export function streetLife(s: Life): Choice {
  const c = s.crime;
  const { boss, crew, mate, police } = cast(s);
  const lines: string[] = [];
  if (!c || (!c.jobs && !c.rank))
    lines.push(
      s.age < 18
        ? "You know someone who’d pay for stolen headphones. Getting caught means the police and your family."
        : "There are quicker ways to make money. Getting caught can cost you your job, your home and years of your life.",
    );
  else {
    if (c.left !== undefined) lines.push("You’ve been out of it.");
    else if (c.rank === 3) lines.push(`You run ${crew}.`);
    else if (c.rank === 2) lines.push(`You’re second in charge to ${boss}.`);
    else if (c.rank === 1) lines.push(`You work for ${boss} and ${crew}.`);
    else lines.push("You work alone.");
    if (c.run) lines.push(`You’re on the run as ${c.run.name}.`);
    lines.push(...kinLines(s));
    lines.push(
      c.heat >= 60
        ? `${police} has your photo on the wall.`
        : c.heat >= 30
          ? `${police} has been asking about you.`
          : "The police aren’t paying you much attention.",
    );
    if (c.stash) lines.push(`You have ${money(c.stash)} hidden.`);
    if (c.rackets.length)
      lines.push(
        "Running: " + c.rackets.map((r) => rackets[r].name).join(", ") + ".",
      );
    if (c.rank === 3)
      lines.push(
        c.loyalty >= 60
          ? "The crew would do anything for you."
          : c.loyalty >= 35
            ? "The crew is with you for now."
            : "The crew has started talking behind your back.",
      );
    else if (c.mate === "in" && c.jobs >= 2)
      lines.push(
        c.loyalty >= 40
          ? `${mate} has your back.`
          : `You’re not sure about ${mate}.`,
      );
    const next = nextJob(s);
    if (next) lines.push(next);
  }
  if (s.energy < 20) lines.push("You’re too tired for a job this year.");
  return {
    title: "Street life",
    text: lines.join(" "),
    options: {
      ...jobOptions(s),
      ...crewOptions(s),
      "crime:back": "Back to life",
    },
  };
}

export function crimeAction(s: Life, id: string): boolean {
  if (id === "crime:back") return true;
  const [, verb, arg = "", style = ""] = id.split(":");
  if (verb === "run") return runAction(s, id);
  if (verb === "off" || verb === "work") return officeAction(s, id);
  if (verb === "kin" || verb === "heir") return kinAction(s, id);
  if (verb === "vic") return wrongAction(s, arg);
  if (verb === "law") return answerCharge(s, id);
  if (verb === "in") return prisonAction(s, id);
  if (verb === "out") return goHome(s, id);
  if (verb === "plan" || verb === "go") {
    if (!canOffend(s)) return false;
    if (verb === "go") return doJob(s, arg, style);
    s.choice = jobPlan(s, arg);
    return !!s.choice;
  }
  return crewAction(s, id);
}

// Inside or on the run, that life replaces every other birthday decision.
export function crimeBirthday(s: Life): Choice | null {
  if (inside(s)) return prisonBirthday(s);
  if (onRun(s)) return runBirthday(s);
  if (s.choice || s.age < 18) return s.choice;
  return (
    investigation(s) ??
    heirBirthday(s) ??
    officeBirthday(s) ??
    kinBirthday(s) ??
    crewBirthday(s)
  );
}

export function crimeStories(s: Life) {
  return [
    ...ownStories(s),
    ...runStories(s),
    ...kinStories(s),
    ...officeStories(s),
    ...wrongStories(s),
  ];
}
function ownStories(s: Life) {
  const c = s.crime;
  if (!c) return [];
  const { boss, crew, rival } = cast(s);
  const lines: string[] = [];
  if (c.seen.includes("tempted") && c.jobs === 1)
    lines.push("You drove a car one night and never asked what was in it.");
  else if (c.earned && (c.jobs >= 3 || c.earned >= 10000))
    lines.push(`You made ${money(c.earned)} from crime.`);
  else if (c.jobs) lines.push("You broke the law and mostly got away with it.");
  if (c.seen.includes("teen"))
    lines.push("The police cautioned you as a teenager.");
  if (c.seen.includes("boss") && !c.seen.includes("heir"))
    lines.push(`You ran ${crew} after ${boss} died.`);
  else if ((c.rank && c.rank < 3) || c.seen.includes("fall"))
    lines.push(`You worked for ${boss} and ${crew}.`);
  if (c.seen.includes("killing"))
    lines.push(
      c.record.some((r) => r.kind === "killing")
        ? `You had ${rival} killed and went to prison for it.`
        : `You had ${rival} killed. The case was never solved.`,
    );
  if (c.seen.includes("grass"))
    lines.push("You gave evidence against people who trusted you.");
  if (c.seen.includes("fall:taken"))
    lines.push(`You took the blame for a van that belonged to ${boss}.`);
  for (const r of c.record)
    lines.push(
      `At ${r.age} you were convicted of ${offences[r.kind].charge}` +
        (r.years
          ? ` and sentenced to ${r.years} ${r.years === 1 ? "year" : "years"}.`
          : " and given community work."),
    );
  if (c.inside) lines.push("You died in prison.");
  else if (c.left !== undefined && c.jobs >= 3)
    lines.push(`You walked away from it at ${c.left}.`);
  if (c.seen.includes("amends"))
    lines.push("You tried to make amends to someone you hurt.");
  return lines;
}
