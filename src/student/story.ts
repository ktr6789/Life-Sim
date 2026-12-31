import type { Life } from "../life";
import type { Kind } from "./people";
import { did, subjects, type Ending, type Student } from "./state";

const top = (st: Student) =>
  Object.entries(st.kinds).sort((a, b) => b[1] - a[1])[0] as
    [Kind, number] | undefined;
const were: Record<Kind, string> = {
  swot: "As a student, you were the one with a favourite chair in the library.",
  party: "As a student, you were known to every taxi in the city.",
  activist: "As a student, you were against it, whatever it was.",
  hustler: "As a student, you sold umbrellas in the rain you’d let in.",
  ghost: "As a student, you were on the register.",
  cheat: "As a student, you got excellent marks for other people’s work.",
  tyrant: "As a student, you were president of anything with a door.",
  mature: "You went back as a grown-up, with a flask, and sat at the front.",
};
const result: Record<Ending, (what: string) => string> = {
  first: (x) => `You got a first in ${x}.`,
  second: (x) => `You got a second in ${x}, like nearly everybody.`,
  third: (x) => `You got a third in ${x}, and it was enough.`,
  dropped: (x) => `You walked out of ${x} before the end.`,
  expelled: (x) => `You were thrown out of ${x}. They wanted the lanyard back.`,
};
const lines: Record<string, (name: string) => string> = {
  president: () =>
    "You were president of the students’ union, for a year, with a flag.",
  "saved service": () =>
    "You stood six thousand people on a lawn, in the rain, and they didn’t shout.",
  "won sit-in": () =>
    "You held a building for nine days and got the fees down.",
  "sold sit-in": () =>
    "You held a building for nine days, and came out with a voucher.",
  "carried out": () =>
    "You were carried out of a building at five in the morning, like a rug.",
  files: () => "You read the bursar’s files, and so did everybody else.",
  "essay business": () =>
    "You wrote other people’s essays, on both sides of everything.",
  "racket exposed": () => "A newspaper printed your essay on shame.",
  minister: () => "You wrote a minister’s conscience, for $1,500.",
  "minister fell": () => "You brought down a minister, with an essay.",
  "sat outside": (n) =>
    `You read a cereal packet to ${n} through a door, for three nights.`,
  "left it": (n) => `You walked past ${n}’s door about sixty times.`,
  blamed: (n) =>
    `You told a panel that ${n} had written your essay. It wasn’t true.`,
  "said sorry": (n) => `You said sorry to ${n}, in the end.`,
  "denied twice": (n) => `You told ${n} that you’d never met.`,
  loomis: () => "You reported Dr Loomis, with dates.",
  "loomis stood": () => "You stood up and said it, about Dr Loomis, out loud.",
  "own tree": () =>
    "There’s a tree with your dates on it. The second one’s wrong.",
  ball: () => "You once gave a ball in a car park, with one oyster.",
  prize: () => "Your name’s on a board, in gold, by some toilets.",
  honorary: () =>
    "They gave you a degree, in a hat, without your having to do it.",
  "honorary speech": () =>
    "They gave you a degree, and you told nine hundred graduates to leave.",
  stripped: (x) =>
    `They took your ${x} degree back. There’s a pale square on the wall.`,
  "norbert let": () =>
    "You were left a house by a man from an airing cupboard, and gave it to students.",
  "second sit-in": () =>
    "You were carried out of the same building twice, thirty years apart.",
  peace: (n) =>
    `You made it up with ${n}, who’d been frightened of you as well.`,
  doctor: (x) => `You wrote a doctorate on ${x}. Four people have read it.`,
  "gave up doctorate": (x) => `You very nearly wrote a doctorate on ${x}.`,
};
export function studentStories(s: Life) {
  const st = s.student;
  if (!st) return [];
  const out = st.past.map((p) => result[p.how](subjects[p.track]));
  const kind = top(st);
  if (kind && kind[1] >= 2) out.push(were[kind[0]]);
  for (const d of st.deeds)
    if (Object.hasOwn(lines, d.key)) {
      const line = lines[d.key](d.name ?? "somebody");
      if (!out.includes(line)) out.push(line);
    }
  return out.slice(0, 14);
}

// For the obituary. Two sentences at most, and only what happened.
export function studentFacts(s: Life) {
  const st = s.student;
  if (!st) return [];
  const has = (key: string) => did(s, key);
  const kind = top(st);
  const back = st.past.find((p) => p.from >= 45);
  return [
    has("stripped")
      ? `Held, and then didn’t hold, a degree in ${has("stripped")!.name}.`
      : "",
    has("doctor")
      ? `Was the world’s leading authority on ${has("doctor")!.name}. The other one’s in Norway.`
      : "",
    has("minister fell") ? "Brought down a minister, with an essay." : "",
    has("second sit-in")
      ? "Was carried out of the same building twice, thirty years apart."
      : has("won sit-in") || has("carried out")
        ? "Once held a building for nine days, over the fees."
        : "",
    has("honorary") || has("honorary speech")
      ? "Was given a degree by the university they’d left without one."
      : st.past.some((p) => p.how === "expelled")
        ? "Was asked to leave university, and to return the lanyard."
        : "",
    has("president")
      ? "Was president of the students’ union, and didn’t mention it more than daily."
      : "",
    back ? `Went to university at ${back.from}, and sat at the front.` : "",
    has("blamed") && !has("said sorry") && !has("paid back")
      ? `Is not missed by ${has("blamed")!.name}.`
      : "",
    has("riboflavin")
      ? `${has("riboflavin")!.name}, a doctor, asked for the cereal packet to be mentioned.`
      : "",
    kind && kind[1] >= 3
      ? {
          swot: "Never returned a library book late.",
          party: "Is missing one Thursday.",
          activist: "Owned a megaphone.",
          hustler: "Could sell you an umbrella.",
          ghost: "Was once declared present.",
          cheat: "Was widely quoted, and had quoted widely.",
          tyrant: "Leaves four societies and no successor.",
          mature: "Asked for the heating on.",
        }[kind[0]]
      : "",
  ]
    .filter(Boolean)
    .slice(0, 2);
}
