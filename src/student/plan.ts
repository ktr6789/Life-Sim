import type { Choice, Life } from "../life";
import { vocation } from "../belief";
import { changeCareer } from "../careers";
import { money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { serving } from "../politics/state";
import { isBranch } from "../service/state";
import { universityOption } from "../university";
import { vary } from "../wording";
import { around, lookFor } from "./events";
import {
  digs,
  habits,
  kinds,
  matureAge,
  slights,
  tempers,
  topics,
  type Digs,
  type Kind,
} from "./people";
import {
  begin,
  chance,
  chapters,
  course,
  deed,
  did,
  elsewhere,
  enter,
  firstOdds,
  fullTime,
  graduate,
  later,
  leave,
  note,
  percent,
  shift,
  studying,
  subjects,
  tie,
  who,
  wins,
  youngKids,
  type Aim,
  type Appoint,
  type Role,
} from "./state";
import { doctorFee } from "./year";

const go = (page: string) => "quad:go:" + page;
const act = (id: string) => "quad:do:" + id;
const back = { [go("home")]: "Back" };
const push = 20;
const ready = (s: Life, id: string, energy = 0, cost = 0) =>
  s.energy >= energy && (!cost || s.cash >= cost) && !s.used.includes(act(id));
function spend(s: Life, id: string, energy = 0) {
  s.energy -= energy;
  s.used.push(act(id));
}

const canStart = (s: Life) =>
  universityOption(s) === "Compare degrees" && !vocation(s);
export const canStudy = (s: Life) =>
  s.age >= 18 &&
  s.age < s.end &&
  !!s.track &&
  !elsewhere(s) &&
  (!!s.student || !!course(s) || canStart(s));
export function studentLabel(s: Life) {
  const st = s.student;
  if (studying(s))
    return "Student life" + (st?.kind ? " · " + kinds[st.kind].name : "");
  if (course(s)) return "Student life · on leave";
  if (st?.doc)
    return `Student life · chapter ${Math.min(chapters, st.doc.done + 1)}`;
  return st?.years ? "Student life" : "Go to university";
}
// Whether it belongs with the things you’ve already taken up.
export const enrolled = (s: Life) =>
  !!s.student && (studying(s) || !!s.student.doc);

const writeOdds = (s: Life) => {
  const st = s.student!;
  return percent(52 + st.mark / 5 - st.doc!.doubt / 3 + s.mood / 10);
};
const vivaOdds = (s: Life) =>
  percent(60 + s.student!.mark / 5 - s.student!.doc!.doubt / 4);
const canDoctor = (s: Life) =>
  graduate(s) &&
  !s.student?.doc &&
  !s.student?.doctor &&
  !course(s) &&
  !s.course &&
  !vocation(s) &&
  s.age < s.end - 4;
const canTeach = (s: Life) =>
  !!s.student?.doctor &&
  s.track !== "academic" &&
  s.age < retirementAge - 2 &&
  !serving(s) &&
  !isBranch(s.track) &&
  !vocation(s) &&
  !s.used.includes("careerChange");
const jobOdds = (s: Life) => {
  const st = s.student!;
  const tries = st.deeds.filter((d) => d.key === "no lectureship").length;
  return percent(
    22 +
      st.mark / 5 +
      8 * Math.min(4, tries) +
      (st.past.some((p) => p.how === "first") ? 10 : 0),
  );
};
export function studentPlan(s: Life): Choice {
  const st = course(s) ? enter(s) : begin(s);
  const options: Record<string, string> = {};
  const lines: string[] = [];
  if (studying(s)) {
    const { mate, other, tutor, rival } = {
      mate: who(s, "mate")!,
      other: who(s, "other")!,
      tutor: who(s, "tutor")!,
      rival: who(s, "rival")!,
    };
    lines.push(
      `You’re studying ${subjects[st.on!.track]}${fullTime(s) ? "" : ", part-time"}. On this form your chance of a first is ${firstOdds(st)}%.`,
      `${tutor.name} teaches you, and ${mate.name}, ${other.name} and ${rival.name} are always about.`,
      st.trouble >= 55
        ? "The office has a file on you, and it’s got its own drawer."
        : st.trouble >= 30
          ? "The office has started a file on you."
          : "",
    );
    if (ready(s, "out", 10) && around(s).length)
      options[act("out")] = "See what’s going on · 10 energy";
    options[go("kind")] = st.kind
      ? "Change what kind of student you are"
      : "Choose what kind of student to be";
    options[go("aims")] = st.aim ? aimName[st.aim.kind] : "Go after something";
    options[go("digs")] = "Where you live · " + digs[st.digs].name;
    options[go("people")] = "The people here";
    options[go("money")] = "Money, such as it is";
    if (!fullTime(s)) options.quadCourse = "Courses and fees";
    options[go("quit")] = "Drop out";
  } else if (course(s)) {
    lines.push(
      "You’re on leave from your course. They’ve kept your place, and somebody else has your chair.",
    );
    options.quadCourse = "Courses and fees";
  } else {
    if (st.past.length)
      lines.push(
        st.past.at(-1)!.how === "expelled"
          ? "They threw you out. There are other universities, and they don’t all check."
          : st.past.at(-1)!.how === "dropped"
            ? "You left before the end. People do come back. They sit at the front."
            : "You’ve done your time as a student. It left a mark, and a certificate.",
      );
    else
      lines.push(
        "You can be a student at any age before 62. It takes three years of study alongside work, and it changes who you know.",
      );
    if (canStart(s)) options.quadCourse = "Compare degrees";
    if (st.aim?.kind === "racket") options[go("aims")] = aimName.racket;
  }
  if (st.doc) {
    lines.push(
      `You’re writing a doctorate on ${topics[st.doc.topic]}. ${st.doc.done} of ${chapters} chapters are done, and it’s been ${s.age - st.doc.from} ${s.age - st.doc.from === 1 ? "year" : "years"}. It costs ${money(doctorFee)} and 15 energy every birthday.`,
      st.doc.doubt >= 60
        ? "You don’t believe a word of it any more."
        : st.doc.doubt >= 35
          ? "You’ve begun to wonder."
          : "",
    );
    if (st.doc.done < chapters) {
      if (ready(s, "write", push))
        options[act("write")] =
          `Write a chapter · ${writeOdds(s)}% · ${push} energy`;
    } else if (ready(s, "write", push))
      options[act("viva")] = `Defend it · ${vivaOdds(s)}% · ${push} energy`;
    if (!studying(s) && ready(s, "out", 10) && around(s).length)
      options[act("out")] = "See what’s going on · 10 energy";
    options[act("rest")] = "Give up the doctorate";
  } else if (canDoctor(s)) {
    if (ready(s, "doctor", push))
      options[act("doctor")] =
        `Start a doctorate · ${money(doctorFee)} a year · ${push} energy`;
  }
  if (st.doctor) {
    lines.push("You’re a doctor, though not the kind people want on a plane.");
    if (s.track === "academic")
      lines.push("The feuds are in Work, under Your working life.");
    if (canTeach(s) && ready(s, "teach", push))
      options[act("teach")] =
        `Apply for a lectureship · ${jobOdds(s)}% · leaves your current job · ${push} energy`;
  }
  return {
    title: "Student life",
    text: lines.filter(Boolean).join(" "),
    options: { ...options, "quad:back": "Close" },
  };
}

function kindPage(s: Life): Choice {
  const now = s.student!.kind;
  return {
    title: "What kind of student are you?",
    text:
      (now ? `At the moment: ${kinds[now].name.toLowerCase()}. ` : "") +
      "It carries on every year until you change it, and things happen to one kind of student that don’t happen to another.",
    options: {
      ...Object.fromEntries(
        Object.entries(kinds)
          .filter(
            ([id]) => id !== now && (id !== "mature" || s.age >= matureAge),
          )
          .map(([id, k]) => [act("kind-" + id), `${k.name} · ${k.terms}`]),
      ),
      ...(now ? { [act("kind-none")]: "Nothing in particular" } : {}),
      ...back,
    },
  };
}
function digsPage(s: Life): Choice {
  const st = s.student!;
  const tied = youngKids(s);
  return {
    title: "Where you live",
    text: tied
      ? "You’ve got children at home, and there isn’t a room in halls with enough hooks."
      : "A room is on top of whatever you already pay. It comes out at each birthday, and what you haven’t got goes on the student loan. You can move once a year.",
    options: {
      ...Object.fromEntries(
        Object.entries(digs)
          .filter(
            ([id]) =>
              id !== st.digs && ready(s, "digs") && (!tied || id === "home"),
          )
          .map(([id, d]) => [
            act("digs-" + id),
            `${d.name} · ${d.cost ? money(d.cost) + " a year" : "free"} · ${d.text}`,
          ]),
      ),
      ...back,
    },
  };
}
const roles: Role[] = ["mate", "other", "tutor", "rival"];
const feeling = (n: number) =>
  n >= 75
    ? "would lie for you"
    : n >= 50
      ? "likes you"
      : n >= 25
        ? "nods"
        : "crosses the road";
function peoplePage(s: Life): Choice {
  const say = (role: Role) => {
    const p = who(s, role)!;
    const known =
      role === "tutor"
        ? tempers[p.trait]
        : role === "rival"
          ? slights[p.trait]
          : habits[p.trait];
    return `${p.name} ${known}, and ${feeling(p.bond)}.${p.was ? ` You knew each other before, as ${p.was}.` : ""}`;
  };
  return {
    title: "The people here",
    text: roles.map(say).join(" "),
    options: {
      ...Object.fromEntries(
        ready(s, "see", 10)
          ? roles.map((role) => [
              act("see-" + role),
              (role === "tutor"
                ? `Go to ${who(s, role)!.name}’s office hour`
                : role === "rival"
                  ? `Buy ${who(s, role)!.name} a drink`
                  : `Spend an evening with ${who(s, role)!.name}`) +
                " · 10 energy",
            ])
          : [],
      ),
      ...back,
    },
  };
}
export const loanLimit = 12000;
const trialOdds = 70;
function moneyPage(s: Life): Choice {
  const options: Record<string, string> = {};
  if (ready(s, "loan") && (s.tuitionDebt ?? 0) <= loanLimit - 1200)
    options[act("loan")] =
      "Borrow $1,200 to live on · repaid in Money, up to $100 a month";
  if (ready(s, "bar", 20))
    options[act("bar")] = "Work in the union bar · $900 · 20 energy";
  if (ready(s, "trial"))
    options[act("trial")] =
      `Join a medical trial · $1,100 · ${trialOdds}% chance of no side effects`;
  if (ready(s, "books"))
    options[act("books")] = "Sell your textbooks · $200, and worse marks";
  return {
    title: "Money, such as it is",
    text: `You’ve got ${money(s.cash)}${s.tuitionDebt ? ` and owe ${money(s.tuitionDebt)} on the student loan` : ""}. Each of these can be done once a year.`,
    options: { ...options, ...back },
  };
}

const aimName: Record<Aim, string> = {
  first: "Going after a first",
  union: "Running for union president",
  sit: "Planning an occupation",
  racket: "The essay business",
};
const pitch: Record<Aim, string> = {
  first: "A first · live in the library, a year at a time",
  union: "President of the students’ union · get known, then stand",
  sit: "Occupy the administration building · hold meetings, then go in",
  racket:
    "Write other people’s essays for money · it pays more each year and gets riskier",
};
const studyOdds = (s: Life) =>
  percent(54 + s.skill / 6 + (s.student!.kind === "swot" ? 14 : 0));
const canvassOdds = (s: Life) => percent(50 + s.student!.name / 3);
export const standOdds = (s: Life) => {
  const st = s.student!;
  return percent(8 + 15 * st.aim!.steps + st.name / 3 - 4 * st.aim!.slips);
};
const meetOdds = (s: Life) =>
  percent(52 + (s.student!.kind === "activist" ? 18 : 0) + s.student!.name / 6);
export const stormOdds = (s: Life) => {
  const st = s.student!;
  return percent(
    12 + 17 * st.aim!.steps + (st.kind === "activist" ? 12 : 0) + st.name / 6,
  );
};
export const orderPay = (steps: number) => 800 + 400 * Math.min(5, steps);
export const quietOdds = (steps: number) =>
  percent(86 - 6 * Math.min(8, steps));
function aimsPage(s: Life): Choice {
  const st = s.student!;
  const aim = st.aim;
  if (!aim)
    return {
      title: "Go after something",
      text: "One thing at a time. Each takes years, and there’s one real push a year.",
      options: {
        ...Object.fromEntries(
          Object.entries(pitch)
            .filter(([id]) => id !== "union" || !did(s, "president"))
            .map(([id, text]) => [act("aim-" + id), text]),
        ),
        ...back,
      },
    };
  const options: Record<string, string> = {};
  const can = ready(s, "push", push);
  let text = "";
  switch (aim.kind) {
    case "first":
      text = `On this form your chance of a first is ${firstOdds(st)}%. A good year in the library adds about 13 to that. Nobody will see you.`;
      if (can)
        options[act("push")] =
          `Live in the library · ${studyOdds(s)}% · ${push} energy`;
      break;
    case "union":
      text = `You’ve had ${aim.steps} good ${aim.steps === 1 ? "campaign" : "campaigns"} and ${aim.slips} bad. The president gets an office, a year’s pay of $3,000 and everybody’s complaints.`;
      if (can) {
        options[act("push")] =
          `Shake every hand on campus · ${canvassOdds(s)}% · ${push} energy`;
        if (aim.steps)
          options[act("stand")] =
            `Stand for president · ${standOdds(s)}% · ${push} energy`;
      }
      break;
    case "sit":
      text = `${aim.steps ? `${aim.steps * 13} people have said they’d come.` : "So far there’s you."} You need two good meetings before anybody goes through a window.`;
      if (can) {
        options[act("push")] =
          `Hold a meeting · ${meetOdds(s)}% · ${push} energy`;
        if (aim.steps >= 2)
          options[act("storm")] =
            `Go in through the window · ${stormOdds(s)}% · ${push} energy`;
      }
      break;
    case "racket":
      text = `You write other people’s essays. A year of orders would bring in ${money(orderPay(aim.steps))}. ${studying(s) ? "If somebody notices, there’ll be a hearing." : "If somebody notices, it’ll be in the papers, and cost you $1,500."}`;
      if (can)
        options[act("push")] =
          `Take this year’s orders · ${quietOdds(aim.steps)}% that nobody notices · ${push} energy`;
  }
  return {
    title: aimName[aim.kind],
    text,
    options: { ...options, [act("aim-none")]: "Give it up", ...back },
  };
}

export function studentAction(s: Life, id: string, appoint: Appoint): boolean {
  const [, verb, what = ""] = id.split(":");
  if (verb === "back") return true;
  if (elsewhere(s) || s.age < 18) return false;
  const st = course(s) ? enter(s) : begin(s);
  if (verb === "go") {
    if (what !== "home" && what !== "aims" && !studying(s)) return false;
    if (what === "aims" && !studying(s) && st.aim?.kind !== "racket")
      return false;
    const page = {
      home: studentPlan,
      kind: kindPage,
      digs: digsPage,
      people: peoplePage,
      money: moneyPage,
      aims: aimsPage,
      quit: quitPage,
    }[what];
    if (!page) return false;
    s.choice = page(s);
    return true;
  }
  if (verb !== "do") return false;
  const [kind, arg = ""] = what.split("-");
  const inClass = studying(s);
  switch (kind) {
    case "out": {
      if (!ready(s, "out", 10) || (!inClass && !st.doc)) return false;
      if (!around(s).length) return false;
      // Paid for first, so nothing’s offered that you’re now too tired for.
      spend(s, "out", 10);
      s.choice = lookFor(s);
      return true;
    }
    case "kind": {
      if (!inClass) return false;
      if (arg === "none") {
        delete st.kind;
        note(
          s,
          "You’ve stopped being any particular kind of student. You had soup, and went to a lecture.",
        );
        return true;
      }
      if (
        !Object.hasOwn(kinds, arg) ||
        arg === st.kind ||
        (arg === "mature" && s.age < matureAge)
      )
        return false;
      st.kind = arg as Kind;
      note(s, entrance[st.kind]);
      return true;
    }
    case "digs": {
      if (
        !inClass ||
        !ready(s, "digs") ||
        !Object.hasOwn(digs, arg) ||
        arg === st.digs ||
        (arg !== "home" && youngKids(s))
      )
        return false;
      st.digs = arg as Digs;
      spend(s, "digs");
      const h = who(s, "mate")!;
      const g = who(s, "other")!;
      note(
        s,
        (arg === "home"
          ? "You’ve moved your things back. You’d left with two boxes, and you’ve come home with five and no kettle."
          : arg === "halls"
            ? `You’ve got a room in halls. It’s the size of a wardrobe, and it’s got a wardrobe in it. ${h.name}’s next door, and ${habits[h.trait]}. ${g.name}’s on the other side, and ${habits[g.trait]}.`
            : `You’ve taken a room in a house on Tallow Street. Your window opens on to another window. ${h.name} ${habits[h.trait]}. ${g.name} ${habits[g.trait]}. The landlord’s Mr Hobday, and he’s got your deposit in a tin.`) +
          (arg === "home" || s.home === "Family home"
            ? ""
            : " You’ve kept the old place on as well. It’s got the good saucepan, and it’s never where you are."),
      );
      return true;
    }
    case "see": {
      const role = arg as Role;
      if (!inClass || !ready(s, "see", 10) || !roles.includes(role))
        return false;
      spend(s, "see", 10);
      tie(s, role, role === "rival" ? 14 : 16);
      if (role === "tutor") shift(st, { mark: 3 });
      s.mood = Math.min(100, s.mood + 3);
      const n = who(s, role)!.name;
      note(
        s,
        {
          mate: `You and ${n} sat on the fire escape until two, and sorted out the world. It’s been mislaid since.`,
          other: `${n} taught you a card game with no rules, and won.`,
          tutor: `You went to ${n}’s office hour. Nobody had ever been. ${n} had to clear a chair, and then a second chair, and then found a sandwich.`,
          rival: `You bought ${n} a drink. ${n} bought you a better one.`,
        }[role],
      );
      return true;
    }
    case "loan":
      if (
        !inClass ||
        !ready(s, "loan") ||
        (s.tuitionDebt ?? 0) > loanLimit - 1200
      )
        return false;
      spend(s, "loan");
      s.cash += 1200;
      s.tuitionDebt = (s.tuitionDebt ?? 0) + 1200;
      note(
        s,
        "You borrowed $1,200 to live on. The form asked if you understood it. There wasn’t a box for “no”.",
      );
      return true;
    case "bar":
      if (!inClass || !ready(s, "bar", 20)) return false;
      spend(s, "bar", 20);
      s.cash += 900;
      shift(st, { mark: -4, name: 4 });
      note(
        s,
        "You worked in the union bar until June, and made $900. You’ve seen all of your lecturers dance.",
      );
      return true;
    case "trial": {
      if (!inClass || !ready(s, "trial")) return false;
      spend(s, "trial");
      s.cash += 1100;
      const well = wins(s, "trial", trialOdds);
      if (!well) {
        s.fitness = Math.max(0, s.fitness - 12);
        deed(s, "trial");
      }
      note(
        s,
        well
          ? "They gave you a pill, $1,100 and a television. Nothing happened. The nurse seemed let down."
          : "They gave you a pill and $1,100. Your fingernails went blue, and then everything else did. They’ve asked if you’d come back, as they’d never seen it.",
      );
      return true;
    }
    case "books":
      if (!inClass || !ready(s, "books")) return false;
      spend(s, "books");
      s.cash += 200;
      shift(st, { mark: -7 });
      note(
        s,
        "You sold your textbooks for $200. You bought one of them back in May, for ninety, and it had your own notes in it, crossed out.",
      );
      return true;
    case "aim":
      return aimChange(s, arg);
    case "push":
    case "stand":
    case "storm":
      return strive(s, kind);
    case "quit":
      if (!inClass) return false;
      note(
        s,
        "You dropped out. You’d thought there’d be a desk for it. You put your card in a bin and walked down the middle of the lawn, and nobody shouted.",
      );
      leave(s, "dropped", appoint);
      return true;
    case "doctor": {
      if (!canDoctor(s) || !ready(s, "doctor", push)) return false;
      spend(s, "doctor", push);
      const topic = Math.floor(chance(s, "topic") * topics.length);
      st.doc = { from: s.age, done: 0, doubt: 10, topic };
      note(
        s,
        did(s, "gave up doctorate")
          ? vary(
              s,
              [
                `You’ve started a doctorate again. It’s on ${topics[topic]} this time. They’d kept your mug. Nobody said anything about the last one, all together, with their eyebrows.`,
                `You’ve started another doctorate, on ${topics[topic]}. You filled in the form from memory. Under “reason for leaving last time” there wasn’t enough room.`,
                `You’re back. It’s ${topics[topic]} now. The caretaker has run a sweepstake, and has told you which month to aim for.`,
              ],
              0,
            )
          : `You’ve started a doctorate. It’s on ${topics[topic]}. It’ll take three years, they said, and somebody in the corridor laughed until they had to be sat down.`,
      );
      return true;
    }
    case "write":
    case "viva":
      return research(s, kind);
    case "rest": {
      if (!st.doc) return false;
      deed(s, "gave up doctorate", topics[st.doc.topic]);
      note(
        s,
        vary(
          s,
          [
            `You’ve given up the doctorate. Nobody’s read a word about ${topics[st.doc.topic]}, and it turns out that they’re all right.`,
            `You’ve given up on ${topics[st.doc.topic]}. You took the notes to the tip in two trips, and went back for one page.`,
            "You’ve stopped being nearly a doctor. You’d got used to the nearly. People asked how it was going for another two years.",
          ],
          0,
        ),
      );
      s.mood = Math.min(100, s.mood + 5);
      delete st.doc;
      return true;
    }
    case "teach": {
      if (!canTeach(s) || !ready(s, "teach", push)) return false;
      const odds = jobOdds(s);
      spend(s, "teach", push);
      if (!wins(s, "teach", odds)) {
        deed(s, "no lectureship");
        note(
          s,
          "There were three hundred and forty applicants. It went to somebody who’d got it before it was advertised. You were “a very strong ninth”.",
        );
        return true;
      }
      deed(s, "lecturer");
      note(
        s,
        "You’ve got a lectureship. You’ve got an office, half a window and a pigeonhole with somebody else’s name on it. He’s still using it. He’s dead.",
      );
      changeCareer(s, "academic", appoint);
      s.used.push("careerChange");
      return true;
    }
  }
  return false;
}
const entrance: Record<Kind, string> = {
  swot: "You’ve bought four colours of highlighter. You’ve highlighted which one is for what.",
  party:
    "You’ve decided to be fun. You’ve got a hat for it. By Friday the hat had its own friends.",
  activist:
    "You’ve joined nine campaigns, and two of them are against each other.",
  hustler:
    "You’ve started a small business. You’d rather not say in what, until it’s sold.",
  ghost:
    "You’ve stopped going. You haven’t told anybody. It’s been a week, and nobody’s told you, either.",
  cheat:
    "You’ve found a man who knows a man with last year’s answers. They’re both called Gary.",
  tyrant:
    "You’ve been elected secretary of something. It’s a start. You’ve asked for the keys to everything else.",
  mature:
    "You’ve bought a proper bag, and told three people that you’re not here to make friends. One of them’s offered you a crisp.",
};

function quitPage(s: Life): Choice {
  return {
    title: "Drop out?",
    text: `${fullTime(s) ? "You’d be working at the café by Monday, starting at the bottom." : "You’d lose the years you’ve done. Your job carries on."}${s.tuitionDebt ? ` You’d still owe ${money(s.tuitionDebt)}.` : ""} You can start another degree later, at any age before 62.`,
    options: { [act("quit")]: "Walk out", [go("home")]: "Stay" },
  };
}
function aimChange(s: Life, arg: string) {
  const st = s.student!;
  if (arg === "none") {
    if (!st.aim) return false;
    note(
      s,
      {
        first: "You’ve given up on a first. You went outside. There’s a pond.",
        union:
          "You’ve given up on being president. You’ve got four hundred badges with your face on, and you’ve started using them as coasters.",
        sit: "The occupation’s off. You’ve told both of the others.",
        racket:
          "You’ve shut the essay business. Eleven people are going to have to find out what they think.",
      }[st.aim.kind],
    );
    delete st.aim;
    return true;
  }
  if (
    st.aim ||
    !studying(s) ||
    !Object.hasOwn(pitch, arg) ||
    (arg === "union" && did(s, "president"))
  )
    return false;
  st.aim = { kind: arg as Aim, since: s.age, steps: 0, slips: 0 };
  s.choice = aimsPage(s);
  return true;
}
function strive(s: Life, how: "push" | "stand" | "storm") {
  const st = s.student!;
  const aim = st.aim;
  if (!aim || !ready(s, "push", push)) return false;
  if (aim.kind !== "racket" && !studying(s)) return false;
  if (how === "stand" && (aim.kind !== "union" || !aim.steps)) return false;
  if (how === "storm" && (aim.kind !== "sit" || aim.steps < 2)) return false;
  const roll = (odds: number) => wins(s, "aim:" + how, odds);
  // Read the odds before anything moves, so they’re the ones on the button.
  if (how === "stand") {
    const won = roll(standOdds(s));
    spend(s, "push", push);
    if (won) {
      s.cash += 3000;
      shift(st, { name: 14, mark: -8 });
      deed(s, "president");
      later(s, "president", 0);
      delete st.aim;
      note(
        s,
        "You won, by forty votes and a recount. You’re president of the students’ union. They carried you round the bar and dropped you in it.",
      );
    } else {
      aim.slips++;
      shift(st, { name: 3 });
      s.mood = Math.max(0, s.mood - 7);
      deed(s, "lost election");
      note(
        s,
        "You lost to a traffic cone. It hadn’t even stood. Its supporters wrote it in, and it’s already kept two of its promises.",
      );
    }
    return true;
  }
  if (how === "storm") {
    const won = roll(stormOdds(s));
    spend(s, "push", push);
    delete st.aim;
    if (won) {
      shift(st, { name: 10, trouble: 12, mark: -4 });
      deed(s, "occupied");
      note(
        s,
        "You went in through the window at six in the morning. The door was open. By nine you had the whole building, and a flag, and somebody had found the biscuits.",
      );
      later(s, "occupation", 0);
      return true;
    }
    shift(st, { trouble: 28, name: 4 });
    s.mood = Math.max(0, s.mood - 7);
    deed(s, "stuck in the window");
    note(
      s,
      "You got stuck in the window. The other thirty were behind you. The bursar came along the corridor, looked at the front half of you, and drew the blind.",
    );
    return true;
  }
  if (aim.kind === "first") {
    const won = roll(studyOdds(s));
    spend(s, "push", push);
    shift(st, { mark: won ? 9 : 2 });
    s.skill = Math.min(100, s.skill + (won ? 3 : 1));
    if (won) aim.steps++;
    else aim.slips++;
    note(
      s,
      won
        ? "You lived in the library until they gave you a hook for your coat. You understood something in February. You looked round for somebody to tell, and there was a pigeon."
        : "You lived in the library. You read the same page every day from January to March. It’s got a stain on it that you’d know anywhere.",
    );
    return true;
  }
  if (aim.kind === "union") {
    const won = roll(canvassOdds(s));
    spend(s, "push", push);
    if (won) aim.steps++;
    else aim.slips++;
    shift(st, { name: won ? 9 : -4 });
    note(
      s,
      won
        ? "You shook every hand on campus. You had a cold by Tuesday, and so did they. They remember who gave it to them."
        : "You knocked on four hundred doors. Behind one of them was the other candidate, with everybody else, having a party.",
    );
    return true;
  }
  if (aim.kind === "sit") {
    const won = roll(meetOdds(s));
    spend(s, "push", push);
    if (won) aim.steps++;
    else aim.slips++;
    shift(st, { name: won ? 4 : -2, trouble: 4 });
    note(
      s,
      won
        ? "You held a meeting, and people came. There was a map with an arrow on it. Somebody’s bringing a trombone."
        : "You held a meeting. It split into two meetings. You could hear the other one through the wall, and it had better chairs.",
    );
    return true;
  }
  const won = roll(quietOdds(aim.steps));
  const pay = orderPay(aim.steps);
  spend(s, "push", push);
  s.cash += pay;
  aim.steps = Math.min(100, aim.steps + 1);
  if (won) {
    shift(st, { trouble: 5, mark: -2 });
    s.skill = Math.min(100, s.skill + 2);
    if (aim.steps === 3) deed(s, "essay business");
    note(
      s,
      `You wrote ${10 + 6 * aim.steps} essays for other people, and made ${money(pay)}. You’ve argued both sides of everything. You couldn’t say what you think about the weather.`,
    );
    return true;
  }
  aim.slips++;
  if (studying(s)) {
    shift(st, { trouble: 45 });
    later(s, "hearing", 0);
    note(
      s,
      `You made ${money(pay)}, and gave two people the same essay. They were in the same class. They sat next to each other. They’re married, in fact. There’s going to be a hearing.`,
    );
  } else {
    s.cash -= 1500;
    delete st.aim;
    deed(s, "racket exposed");
    note(
      s,
      `You made ${money(pay)}. Then a newspaper ordered one. It was about shame. They printed it, with your photograph, and the lawyer cost you $1,500. It got quite good reviews.`,
    );
  }
  return true;
}
function research(s: Life, how: "write" | "viva") {
  const st = s.student!;
  const doc = st.doc;
  if (!doc || !ready(s, "write", push)) return false;
  if ((how === "viva") !== doc.done >= chapters) return false;
  const odds = how === "viva" ? vivaOdds(s) : writeOdds(s);
  // Both use the year’s one good stretch of work.
  spend(s, "write", push);
  if (how === "write") {
    if (wins(s, "write", odds)) {
      doc.done++;
      doc.doubt = Math.max(0, doc.doubt - 6);
      s.skill = Math.min(100, s.skill + 2);
      note(
        s,
        [
          did(s, "gave up doctorate")
            ? `You’ve finished a first chapter. It isn’t your first first chapter. It’s about ${topics[doc.topic]}, and it’s got some of the old one’s commas in it.`
            : "You’ve finished a chapter. It’s the first one. It says what the other ones will say.",
          `You’ve finished chapter two. It turns out that nobody’s ever properly looked at ${topics[doc.topic]}. You’re beginning to see why.`,
          "Chapter three’s done. You read it back, and didn’t recognise whoever wrote it, and envied them.",
          "It’s written. It’s three hundred and twelve pages long, and it weighs the same as a small dog. Now you’ve got to go into a room and defend it.",
        ][doc.done - 1],
      );
    } else {
      doc.doubt = Math.min(100, doc.doubt + 7);
      note(
        s,
        vary(
          s,
          [
            "You wrote forty pages and threw away forty-one.",
            "You spent the year on a footnote. It’s a wonderful footnote. It’s disproved the paragraph.",
            "You bought a new sort of folder. You’ve got eleven folders. There’s a chapter in one of them, or there was.",
            "You found the book that already says all of it. It came out in 1931. You’ve put it back, spine to the wall.",
          ],
          doc.done % 2 ? 0 : 1,
        ),
      );
    }
    return true;
  }
  if (wins(s, "viva", odds)) {
    delete st.doc;
    st.doctor = s.age;
    deed(s, "doctor", topics[doc.topic]);
    s.skill = Math.min(100, s.skill + 10);
    s.mood = Math.min(100, s.mood + 12);
    note(
      s,
      `They asked you about ${topics[doc.topic]} for three hours. Then they sent you into the corridor, and there was a chair, and a fire extinguisher. Then they called you back in, and called you Doctor. You looked behind you.`,
    );
  } else {
    doc.done = chapters - 1;
    doc.doubt = Math.min(100, doc.doubt + 12);
    s.mood = Math.max(0, s.mood - 8);
    note(
      s,
      "“Corrections,” they said. There are a hundred and sixty of them. Number one is the title. You’ll need to write a chapter again before they’ll see you.",
    );
  }
  return true;
}
