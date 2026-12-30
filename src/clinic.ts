import type { Choice, Life } from "./life";
import { clamp } from "./relationships/shared";

// Results live in memories as clinic:<result>:<case>, one per client.
const cases = {
  bond: {
    title: "The missing bond",
    brief:
      "Priya moved out of a spotless flat. The landlord is keeping her bond over a stain that appears in the original listing photo.",
    settled: "Priya got most of her bond back and bought a very large rug.",
    won: "The tribunal compared the photos. Priya’s whole bond came back by Friday.",
    lost: "The tribunal wouldn’t accept the photo without a date. Priya now photographs everything, including you.",
  },
  wages: {
    title: "Twelve unpaid Sundays",
    brief:
      "Teo washed dishes for twelve Sundays. His payslips show none of them.",
    settled:
      "The restaurant agreed to pay Teo for nine Sundays and fix its roster.",
    won: "Teo’s bus tickets proved every shift. The restaurant paid for all twelve Sundays.",
    lost: "The roster had vanished and the claim failed. Two of Teo’s workmates asked for your number.",
  },
  ramp: {
    title: "Three steps to the library",
    brief:
      "June uses a wheelchair. The library reading group meets up three steps, and the council says a ramp can wait.",
    settled:
      "The reading group moved downstairs while the council priced a ramp.",
    won: "The council was given ninety days to build the ramp. June chose the first book.",
    lost: "The council was given another year. The reading group now meets on the footpath in protest.",
  },
  fence: {
    title: "The lemon tree line",
    brief:
      "Two neighbours stopped speaking over a new fence. The lemon tree between them has never been so neglected.",
    settled:
      "They moved the fence by a hand’s width and agreed to share the lemons.",
    won: "The old survey settled the boundary. Your client sent half the lemons next door anyway.",
    lost: "The survey favoured the neighbour. A bag of lemons appeared on your client’s step that evening.",
  },
  stall: {
    title: "A permit for dumplings",
    brief:
      "Mrs Lam has run her market stall for twenty years. A new form says it never existed.",
    settled: "The market gave Mrs Lam a temporary permit and a better corner.",
    won: "Six regulars gave evidence. The permit was restored and the hearing ended in time for lunch.",
    lost: "The permit was refused. Mrs Lam now cooks at the community hall and still saves you a plate.",
  },
  name: {
    title: "One wrong letter",
    brief:
      "A clerk misspelled Yusuf’s surname years ago. His pension has gone to nobody ever since.",
    settled: "The office corrected the record and repaid the last two years.",
    won: "The full pension was restored. Yusuf spelled his name for the transcript, twice.",
    lost: "The review asked for papers lost overseas. Yusuf’s cousin has started searching the attic.",
  },
};
type Case = keyof typeof cases;
type Result = "settled" | "won" | "lost";
const keys = Object.keys(cases) as Case[];
const bursary = "clinic:bursary";

function history(s: Life) {
  return s.memories.flatMap((m) => {
    const [area, result, id] = m.split(":");
    return area === "clinic" && id && Object.hasOwn(cases, id)
      ? [{ result: result as Result, id: id as Case }]
      : [];
  });
}
function nextCase(s: Life) {
  const seen = history(s).map((c) => c.id);
  const left = keys.filter((id) => !seen.includes(id));
  return left[s.seed % left.length];
}
const qualified = (s: Life) => s.memories.includes("degree:law");
export function canVisitClinic(s: Life) {
  return (
    (s.degree?.track === "law" || qualified(s)) &&
    s.energy >= 20 &&
    !s.used.includes("clinic") &&
    !!nextCase(s)
  );
}
const chance = (s: Life) =>
  Math.min(90, 25 + Math.floor(s.skill / 2) + (qualified(s) ? 15 : 0));
export function hasBursary(s: Life) {
  return s.memories.includes(bursary);
}
export function spendBursary(s: Life) {
  s.memories = s.memories.filter((m) => m !== bursary);
}
const studying = (s: Life) => s.degree?.track === "law" && s.degree.credits < 3;
export function clinicPlan(s: Life): Choice | null {
  if (!canVisitClinic(s)) return null;
  return {
    title: cases[nextCase(s)].title,
    text:
      cases[nextCase(s)].brief +
      " The clinic is unpaid. You can take one case a year for 20 energy. A settlement is certain but your client gives something up. A hearing could win everything or nothing. Your skills" +
      (qualified(s) ? " and degree" : "") +
      " improve the odds." +
      (studying(s)
        ? " Either way, a student bursary takes $600 off your next study year."
        : ""),
    options: {
      "clinic:settle": "Negotiate a settlement · +3 skill, +5 mood",
      "clinic:hearing":
        "Go to a hearing · " +
        chance(s) +
        "% chance · win +8 skill, +10 mood · lose +5 skill, −5 mood",
      "clinic:back": "Back to life",
    },
  };
}
export function runClinic(s: Life, id: string) {
  if (id === "clinic:back") return true;
  if (!Object.hasOwn(clinicPlan(s)?.options ?? {}, id)) return false;
  const key = nextCase(s);
  // Mix the seed so neighbouring lives and years don't share results.
  const roll =
    (Math.imul(s.seed + 1, 2654435761) + Math.imul(s.age, 40503)) >>> 0;
  const result: Result =
    id === "clinic:settle"
      ? "settled"
      : (roll >>> 8) % 100 < chance(s)
        ? "won"
        : "lost";
  const [skill, mood] = { settled: [3, 5], won: [8, 10], lost: [5, -5] }[
    result
  ];
  s.energy -= 20;
  s.skill = clamp(s.skill + skill);
  s.mood = clamp(s.mood + mood);
  s.used.push("clinic");
  s.memories.push("clinic:" + result + ":" + key);
  if (studying(s) && !hasBursary(s)) s.memories.push(bursary);
  s.log.push({
    age: s.age,
    text: "Community legal clinic · " + cases[key][result],
  });
  return true;
}
export const hearingsWon = (s: Life) =>
  history(s).filter((c) => c.result === "won").length;
export function clinicStory(s: Life) {
  const all = history(s);
  if (!all.length) return null;
  const last = all[all.length - 1];
  const wins = hearingsWon(s);
  return (
    "Community legal clinic · " +
    all.length +
    (all.length === 1 ? " client" : " clients") +
    " helped · " +
    wins +
    (wins === 1 ? " hearing" : " hearings") +
    " won. " +
    cases[last.id][last.result]
  );
}
