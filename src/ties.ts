import type { Life } from "./life";
import { luck } from "./luck";
import { clamp, known } from "./relationships/shared";
import { canSchedule } from "./workload";

// How the person closest to you lives with something that takes up your life (D72).
// They raise it after a few years and again later. They can say no, and your answer counts every year.
export type Tie = {
  age: number;
  who: "peer" | "friend";
  answer: "time" | "along" | "refused" | "alone";
};
export type Voice = {
  // The prefix of the path’s own choices.
  id: string;
  asks: (name: string) => string;
  invite: (name: string) => string;
  came: (name: string) => string;
  refused: (name: string) => string;
};
const again = 6,
  evening = 10,
  missed = 3;
const strained = "tie:strain";
const answers = ["time", "along", "refused", "alone"];
// A partner, or your oldest friend when you’re single.
const closest = (s: Life) =>
  s.dating && known(s, "peer") ? ("peer" as const) : ("friend" as const);

export const validTie = (s: Life, tie: Tie | undefined, from: number) =>
  tie === undefined ||
  (!!tie &&
    Number.isInteger(tie.age) &&
    tie.age >= from &&
    tie.age <= s.age &&
    ["peer", "friend"].includes(tie.who) &&
    answers.includes(tie.answer));
export function tieMenu(
  s: Life,
  tie: Tie | undefined,
  ready: boolean,
  voice: Voice,
): { text: string[]; options: Record<string, string> } {
  const who = closest(s);
  if (!ready || (tie && tie.who === who && s.age < tie.age + again))
    return { text: [], options: {} };
  const { name } = s.people[who];
  const key = voice.id + ":tie:";
  return {
    text: [`${voice.asks(name)} ${name} might say no if you ask for company.`],
    options: {
      [key + "time"]:
        `Keep a night a week for ${name} · ${evening} energy a year`,
      [key + "along"]: voice.invite(name),
      [key + "alone"]: `Tell ${name} this is who you are`,
    },
  };
}
export function answerTie(s: Life, answer: string, voice: Voice): Tie {
  const who = closest(s);
  const person = s.people[who];
  const { name } = person;
  const came = luck(s, 93) < person.trust;
  const result =
    answer === "along" && !came ? "refused" : (answer as Tie["answer"]);
  person.trust = clamp(person.trust + (result === "alone" ? -5 : 3));
  s.log.push({
    age: s.age,
    text: {
      time: `You kept one night a week free for ${name}. The first was awkward. The second ran late.`,
      along: voice.came(name),
      refused: voice.refused(name),
      alone: `You told ${name} this is who you are. ${name} said, “I know,” and found something to wash up.`,
    }[result],
  });
  return { age: s.age, who, answer: result };
}
export function tieYear(s: Life, tie: Tie | undefined, ready: boolean) {
  if (!ready) return;
  const who = closest(s);
  const person = s.people[who];
  const answer = tie?.who === who ? tie.answer : undefined;
  const change = { time: 3, along: 4, refused: -1, alone: -4 };
  const by = answer ? change[answer] : -2;
  // Several pastimes at once are still one complaint a year.
  if (by > 0 || !s.used.includes(strained)) {
    person.closeness = clamp(person.closeness + by);
    if (by < 0) s.used.push(strained);
  }
  if (answer === "time") s.energy = clamp(s.energy - evening);
}

// Weeks away don’t fit around a full-time job.
const clashes = (s: Life) => canSchedule(s) && (s.workload?.hours ?? 40) > 30;
export const workCost = (s: Life) =>
  clashes(s) ? ` · −${missed} skills at work` : "";
export const workHint = (s: Life) =>
  clashes(s)
    ? ` Time off from a full-time job costs you ${missed} skills. A 30-hour week avoids that.`
    : "";
export function missWork(s: Life) {
  if (clashes(s)) s.skill = clamp(s.skill - missed);
}
