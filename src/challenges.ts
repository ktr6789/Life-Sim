import type { Life, start } from "./life";
import { money } from "./relationships/shared";

export const targets = {
  gig: {
    name: "First billing",
    goal: "Release a duo single and play live together.",
    min: 18,
    by: 19,
  },
  game: {
    name: "Three builds",
    goal: "Finish and release your game with a friend.",
    min: 20,
    by: 20,
  },
  bank: {
    name: "Rainy day",
    goal: "Hold $30,000 in bank deposits after subtracting bank loans.",
    min: 19,
    by: 22,
  },
  school: {
    name: "Full marks",
    goal: "Choose a school-leaver path that awards a scholarship.",
    min: 18,
    by: 18,
  },
};
export type Target = keyof typeof targets;
export type Challenge = { code: string; won?: number };
export function parseCode(code: string) {
  if (typeof code !== "string" || code.length > 40) return null;
  const fields = /^Y1-([a-z]+)-(\d\d)-(0|[1-9]\d{0,9})-(tight|full)$/.exec(
    code,
  );
  if (!fields || !Object.hasOwn(targets, fields[1])) return null;
  const target = fields[1] as Target;
  const by = Number(fields[2]),
    seed = Number(fields[3]);
  if (
    by < targets[target].min ||
    by > (target === "school" ? 18 : 65) ||
    seed > 0xffffffff
  )
    return null;
  return { target, by, seed, tight: fields[4] === "tight" };
}
export function validChallenge(s: Life) {
  const c = s.challenge;
  if (c === undefined) return true;
  const setup = c && parseCode(c.code);
  return (
    !!setup &&
    setup.seed === s.seed &&
    (c.won === undefined ||
      (Number.isInteger(c.won) &&
        c.won >= targets[setup.target].min &&
        c.won <= setup.by &&
        c.won <= s.age))
  );
}
export function createRun(code: string, create: typeof start) {
  const setup = parseCode(code);
  if (!setup) throw Error("Check the challenge code.");
  const { target, tight, seed } = setup;
  const life = create(
    seed,
    "Alex Park",
    target === "school" ? 0 : 18,
    "both",
    undefined,
    tight ? "tight" : "steady",
  );
  if (tight) life.cash = 0;
  life.challenge = { code };
  life.log.push({ age: life.age, text: challengeSummary(life)! });
  return life;
}
function progress(s: Life, key: Target): [boolean, string] {
  switch (key) {
    case "game":
      return [s.memories.includes("friend:release"), s.project + "/3 builds"];
    case "gig":
      return [
        s.memories.includes("music:duoStage"),
        s.music?.catalogue.some((r) => r.duo)
          ? "Duo single released"
          : "Record with a friend",
      ];
    case "bank": {
      const amount = (s.bank?.balance ?? 0) - (s.bank?.debt ?? 0);
      return [amount >= 30000, money(amount) + " in net deposits"];
    }
    case "school":
      return [
        s.memories.includes("school:award"),
        "Aim for 80 in a matching subject",
      ];
  }
}
export function challengeSummary(s: Life) {
  if (!s.challenge) return null;
  const { code, won } = s.challenge;
  const { target, by } = parseCode(code)!;
  const info = targets[target];
  const state =
    won !== undefined
      ? "Completed at " + won
      : s.age > by
        ? "Deadline passed at " + by
        : "By age " + by + " · " + progress(s, target)[1];
  return info.name + " · " + state + ". " + info.goal;
}
export function checkRun(s: Life) {
  const c = s.challenge;
  if (!c || c.won !== undefined) return;
  const { target, by } = parseCode(c.code)!;
  if (s.age <= by && progress(s, target)[0]) {
    c.won = s.age;
    s.log.push({
      age: s.age,
      text:
        "Challenge completed · " + targets[target].name + " at " + s.age + ".",
    });
  } else if (s.age > by && !s.memories.includes("challenge:expired")) {
    s.memories.push("challenge:expired");
    s.log.push({
      age: s.age,
      text:
        "Deadline passed for " +
        targets[target].name +
        ". You can keep playing or try again in Challenges.",
    });
  }
}
