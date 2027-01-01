import type { Life } from "../life";
import { elsewhere } from "../land/state";
import { atSea } from "../sea/state";
import { offWorld } from "../orbit/state";
import { giveUpWork } from "../orbit/effects";
import { loseJob } from "../justice";
import { localPay } from "../relocation";
import { retirementAge } from "../retirementWork";
import { clamp } from "../relationships/shared";
import { yearRoll } from "../storyMix";

export const routes = {
  exam: "Entrance exam",
  nurse: "From nursing",
  army: "Combat medic",
  call: "A parent’s phone call",
  bond: "Country scholarship",
  fake: "A forged certificate",
};
export const posts = {
  gp: ["Country GP", 6100],
  emergency: ["Emergency doctor", 6800],
  surgery: ["Surgeon", 9200],
  mind: ["Psychiatrist", 7500],
  court: ["Coroner", 7100],
  vet: ["Veterinary liaison", 5500],
  luxury: ["Concierge doctor", 10400],
  chief: ["Hospital director", 12200],
  back: ["Back-room practitioner", 3400],
} as const;
export const ends = {
  out: "stopped applying to medical school",
  school: "left medical school",
  town: "handed the town to a new GP",
  chief: "handed back the hospital keys",
  barred: "left the register in disgrace",
  fraud: "took down a diploma you never earned",
  retired: "closed your last list",
  burnt: "left before another night on call",
  teacher: "gave up practice to teach",
};
export type Post = keyof typeof posts;
export type Route = keyof typeof routes;
export type End = keyof typeof ends;
export type Medic = {
  from: number;
  tries: number;
  route?: Route;
  blocks: number;
  debt: number;
  bond: number;
  post?: Post;
  lastPost?: Post;
  years: number;
  fatigue: number;
  trust: number;
  board: number;
  risk: number;
  barred: boolean;
  end?: End;
  last?: number;
  shift?: number;
  rest?: number;
  told?: number;
  moved?: number;
  // The age you were struck off, and the age you got your name back.
  struck?: number;
  restored?: number;
  file?: { id: number; clues: number[] };
  cases: {
    id: number;
    age: number;
    result: "right" | "miss" | "lost" | "refer";
  }[];
  seen: { key: string; age: number; answer: number }[];
  due: { key: string; age: number }[];
};
export function begin(s: Life): Medic {
  return (s.medic ??= {
    from: s.age,
    tries: 0,
    blocks: 0,
    debt: 0,
    bond: 0,
    years: 0,
    fatigue: 0,
    trust: 40,
    board: 45,
    risk: 0,
    barred: false,
    cases: [],
    seen: [],
    due: [],
  });
}
export const here = (s: Life) =>
  s.age >= 18 && s.age < s.end && !atSea(s) && !offWorld(s) && !elsewhere(s);
export const canMedic = (s: Life) =>
  here(s) &&
  !!s.track &&
  ((!s.medic?.end && s.age < retirementAge) || !!s.medic);
export const onRounds = (s: Life) =>
  !!s.medic?.post && s.job === posts[s.medic.post][0] && s.age < retirementAge;
export const chance = (s: Life, key: string) =>
  100 * yearRoll(s, "medic:" + key);
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export function home(s: Life, n: number) {
  if (!s.dating) return;
  const p = s.people.peer;
  p.trust = clamp(p.trust + n);
  p.closeness = clamp(p.closeness + Math.round(n / 2));
}
export function queue(s: Life, key: string, years: number) {
  const m = s.medic!;
  if (![...m.seen, ...m.due].some((d) => d.key === key))
    m.due.push({ key, age: s.age + years });
}
export function setPost(s: Life, post: Post) {
  const m = s.medic!;
  if (!onRounds(s)) giveUpWork(s);
  m.lastPost = m.post = post;
  m.moved = s.age;
  s.job = posts[post][0];
  s.pay = localPay(s, posts[post][1]);
}
export function leave(s: Life) {
  const m = s.medic!;
  if (onRounds(s)) loseJob(s);
  delete m.post;
  delete m.file;
}
export function strike(s: Life, line: string) {
  const m = s.medic!;
  m.barred = true;
  m.struck = s.age;
  delete m.restored;
  leave(s);
  note(s, line, -12);
}
// The more people have complained, the easier the back room is to find.
export const raidOdds = (m: Medic) => 8 + Math.floor(m.risk / 4);
export const restoreFrom = (m: Medic) =>
  5 + (m.struck ?? m.seen.find((d) => d.key === "inquiry")?.age ?? m.from);
export const restoreOdds = (s: Life) => {
  const m = s.medic!;
  return Math.max(
    5,
    Math.min(
      90,
      10 +
        Math.floor(m.trust / 2) +
        Math.floor(m.board / 4) +
        2 * (s.age - restoreFrom(m)) -
        (m.lastPost === "back" ? 15 : 0),
    ),
  );
};
export function finish(s: Life, end: End) {
  const m = s.medic!;
  leave(s);
  m.end = end;
  if (m.bond) {
    m.debt += m.bond * 9000;
    m.bond = 0;
  }
  if (m.debt) {
    s.cash -= m.debt;
    note(
      s,
      `The final bill for training came to $${m.debt.toLocaleString("en-AU")}.`,
    );
    m.debt = 0;
  }
  note(s, `You ${ends[end]}.`);
}
export function reconcileMedic(s: Life) {
  const m = s.medic!;
  if (
    !m.post ||
    s.age >= s.end ||
    (onRounds(s) && !s.dropout && !s.politics?.role)
  )
    return;
  leave(s);
  note(
    s,
    "You left the roster. The switchboard has your number if you want to come back.",
  );
}
export const ending = (m: Medic): End =>
  m.barred
    ? "barred"
    : m.route === "fake"
      ? "fraud"
      : !m.route
        ? "out"
        : !m.lastPost
          ? "school"
          : m.lastPost === "chief"
            ? "chief"
            : m.fatigue >= 85
              ? "burnt"
              : m.lastPost === "gp" && !m.bond
                ? "town"
                : "retired";
export function medicYear(s: Life) {
  const m = s.medic;
  if (!m || m.end || !here(s)) return;
  if (s.age >= retirementAge) {
    finish(s, ending(m));
    return;
  }
  if (!onRounds(s)) {
    m.fatigue = clamp(m.fatigue - 10);
    return;
  }
  m.years++;
  if (m.bond && m.post === "gp" && !--m.bond)
    note(
      s,
      "Four winters at Salt End. You can go now. The school bus driver has already asked if you will.",
    );
  if (m.debt) {
    const payment = Math.min(6000, m.debt);
    s.cash -= payment;
    m.debt -= payment;
    if (!m.debt)
      note(
        s,
        "Your last tuition payment cleared. You kept the receipt inside the anatomy textbook.",
      );
  }
  m.fatigue = clamp(
    m.fatigue + (m.post === "emergency" || m.post === "chief" ? 5 : 2),
  );
  if (m.fatigue >= 75) {
    s.energy = Math.max(0, s.energy - 15);
    home(s, -4);
    if (!m.seen.some((d) => d.key === "sleep")) queue(s, "sleep", 0);
    if (m.fatigue === 100) {
      leave(s);
      m.fatigue = 55;
      note(
        s,
        "You rang the ward to say you couldn’t come in. You were ringing from the ward. You’re off the payroll until you take another post.",
        -8,
      );
    }
  }
  if (m.post === "chief" && Math.min(m.board, m.trust) < 20) {
    const staff = m.trust < m.board;
    leave(s);
    s.cash += 15000;
    note(
      s,
      staff
        ? "The staff passed a vote of no confidence in you, and then the night shift came in and passed it again. The hospital paid you $15,000 to go."
        : "The board met without you. You found out when your parking space had somebody else’s name on it. They paid you $15,000 to go.",
      -10,
    );
  }
  if (m.post === "back" && chance(s, "raid") < raidOdds(m)) {
    s.cash -= 12000;
    note(
      s,
      "An inspector booked under a false name too. The fine was $12,000.",
    );
    finish(s, "barred");
  }
}
export function medicNote(s: Life) {
  const m = s.medic!;
  return m.end
    ? "You " + ends[m.end]
    : m.post
      ? posts[m.post][0]
      : m.barred
        ? "Struck off"
        : !m.route
          ? "Waiting for a place"
          : m.blocks < 6
            ? `Medical school · ${m.blocks}/6`
            : "Between posts";
}
export function medicStories(s: Life) {
  const m = s.medic;
  if (!m) return [];
  const lines = [
    `You first tried medicine at ${m.from}. ${m.route ? routes[m.route] + "." : ""}`,
  ];
  if (m.restored)
    lines.push(
      `You were struck off, and at ${m.restored} you got your name back.`,
    );
  if (m.years)
    lines.push(
      `Years in practice · ${m.years}. Cases called correctly · ${m.cases.filter((c) => c.result === "right").length}.`,
    );
  if (m.cases.some((c) => c.result === "lost"))
    lines.push("You could still see the empty chair by the bed.");
  if (m.seen.some((d) => d.key === "forty"))
    lines.push("Nell kept coming back for forty years.");
  if (m.end) lines.push("You " + ends[m.end] + ".");
  return lines;
}
export const medicTrade = (s: Life) =>
  s.medic && s.medic.years >= 5
    ? "worked in medicine for " + s.medic.years + " years"
    : null;
export function medicNotice(s: Life) {
  const m = s.medic;
  return !m?.lastPost
    ? null
    : m.route === "fake"
      ? "Practised medicine on the strength of an excellent printer."
      : m.barred
        ? "Was struck off the medical register."
        : m.restored
          ? "Was struck off the medical register, and talked their way back on to it."
          : m.seen.some((d) => d.key === "forty")
            ? "Nell sent forty appointment cards tied up in a shoelace."
            : `${posts[m.lastPost][0]}.`;
}
