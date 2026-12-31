import type { Choice, Life } from "../life";
import { changeCareer } from "../careers";
import { canSwap } from "../mask/state";
import { arrest } from "../crime/law";
import { begin, remember } from "../crime/state";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { vary } from "../wording";
import { atSea } from "../sea/state";
import { offWorld, whereabouts } from "../orbit/state";
import {
  advance,
  available,
  cast,
  finish,
  note,
  patience,
  endings,
  type Attempt,
} from "./state";
import { kinds, projects, type Kind } from "./projects";
import { answer } from "./events";
export { questBirthday } from "./events";
export { available as canQuest, type Quest } from "./state";

const title = "A life’s work";
const risk = (o: Attempt) => Math.min(95, o.doubt + (o.help === 0 ? 15 : 0));
// A buyer pays less than the prize, and less again for figures that don’t add up.
const price = (o: Attempt) => (o.doubt ? 80 : 160) * (100 - o.strings);
function methods(s: Life, o: Attempt) {
  const { cost } = projects[o.kind];
  const { r } = cast(s, o.kind);
  const base =
    43 +
    Math.floor(s.skill / 5) +
    o.bonus +
    (o.help >= 40 ? 10 : 0) -
    o.step * 3;
  return [
    { key: "work", label: "Do the work", cost, energy: 14, odds: base },
    {
      key: "scrap",
      label: "Make do with scraps",
      cost: 0,
      energy: 20,
      odds: base - 20,
    },
    {
      key: "push",
      label: "Work all night · lose 7 fitness",
      cost,
      energy: 28,
      odds: base + 23,
    },
    {
      key: "savings",
      label: "Spend the savings" + (s.dating ? " · lose 18 trust" : ""),
      cost: cost * 6,
      energy: 10,
      odds: base + 35,
    },
    {
      key: "fake",
      label: "Invent a result · +35 suspicion",
      cost: 0,
      energy: 6,
      odds: 100,
    },
    {
      key: "steal",
      label: "Steal " + r + "’s work · +25 suspicion, slow them down",
      cost: 0,
      energy: 12,
      odds: 88,
    },
  ]
    .filter(
      (m) =>
        s.energy >= m.energy &&
        (m.key !== "savings" || s.cash >= m.cost) &&
        (s.age >= 18 || !["fake", "steal"].includes(m.key)) &&
        (m.key !== "steal" || (!o.stole && o.race >= 15)),
    )
    .map((m) => ({
      ...m,
      odds: m.key === "fake" ? 100 : Math.min(96, m.odds),
    }));
}
export function questPlan(s: Life): Choice {
  const q = s.quest,
    o = q?.on,
    options: Record<string, string> = {};
  let text = "";
  if (!o) {
    text =
      "Pick one thing to chase. Each takes at least five years. A rival will keep working even if you stop. You can always try with scraps.";
    if (q?.past.length) {
      text +=
        " " +
        q.past
          .map(
            (h) =>
              projects[h.kind].title +
              " · " +
              endings[h.end] +
              " at " +
              h.age +
              ".",
          )
          .join(" ");
      if (
        q.past.some((h) => h.step >= 3 && !h.doubt) &&
        s.track !== "trade" &&
        canSwap(s)
      )
        options["quest:job"] = "Take a workshop job · changes your career";
    }
    if (q?.past.at(-1)?.age === s.age) text += " Come back next year.";
    else
      for (const k of kinds)
        if (!q?.past.some((h) => h.kind === k))
          options["quest:start:" + k] =
            projects[k].title + " · " + money(projects[k].cost) + " per try";
  } else {
    const p = projects[o.kind],
      { a, r, p: patron } = cast(s, o.kind);
    text =
      p.title +
      ". " +
      o.step +
      "/5. " +
      (p.steps[o.step] ?? "Decide who gets the result") +
      ". " +
      r +
      " is " +
      o.race +
      "% there. " +
      (o.help
        ? "Assistant " + a + " · loyalty " + o.help + ". "
        : a + " has left. ") +
      (o.strings ? patron + " owns " + o.strings + "% of a sale. " : "") +
      (o.doubt ? "Suspicion " + o.doubt + ". " : "");
    if (o.step === 5) {
      options["quest:publish"] = o.doubt
        ? "Claim the $20,000 prize · " + risk(o) + "% chance of fraud charges"
        : "Demonstrate it for the $20,000 prize";
      options["quest:sell"] =
        "Sell to " +
        patron +
        " · keep " +
        money(price(o)) +
        (o.doubt
          ? " · " + Math.ceil(risk(o) / 2) + "% chance of fraud charges"
          : "");
      options["quest:hide"] = "Tell nobody";
    } else {
      text +=
        "One try a year. Costs can put you in debt. At −$10,000 the project folds.";
      if (atSea(s)) text += " You’ve been at sea for most of this year.";
      else if (offWorld(s))
        text += ` You’ve been ${whereabouts(s)} for most of this year.`;
      else if (o.last !== s.age) {
        for (const m of methods(s, o))
          options["quest:" + m.key] =
            m.label +
            " · " +
            money(m.cost) +
            ", " +
            m.energy +
            " energy · " +
            m.odds +
            "% success";
        if (!Object.keys(options).length) text += " Rest before trying again.";
      } else text += " You’ve worked on it this year.";
      if (o.strings === 0 && s.age >= 18)
        options["quest:patron"] =
          "Take " +
          patron +
          "’s $4,000 for half the sale and a say in the work";
      if (!o.viral)
        options["quest:viral"] =
          "Go viral as a crank · collect $800 and lose support";
      if (o.doubt && o.last !== s.age && !atSea(s) && !offWorld(s))
        options["quest:correct"] =
          "Retract the suspect work · lose all progress";
    }
    options["quest:quit"] =
      "Give it up for good" +
      (o.strings && o.step < 5
        ? " · repay " + money(advance(o)) + " to " + patron
        : "");
  }
  options["quest:close"] = "Close";
  return { title, text, options };
}
export function questAction(s: Life, id: string, appoint: (s: Life) => void) {
  if (!available(s)) return false;
  if (id.startsWith("quest:ev:")) return answer(s, id);
  if (!Object.hasOwn(questPlan(s).options, id)) return false;
  const [, key, arg] = id.split(":");
  if (key === "close") return true;
  if (key === "job") {
    changeCareer(s, "trade", appoint);
    s.used.push("careerChange");
    return true;
  }
  if (key === "start") {
    const kind = arg as Kind;
    const q = (s.quest ??= { past: [], seen: [] });
    q.on = {
      kind,
      from: s.age,
      last: 0,
      step: 0,
      race: 0,
      help: 65,
      strings: 0,
      doubt: 0,
      bonus: 0,
      stole: false,
      viral: false,
    };
    const { r, a } = cast(s, kind);
    const before = q.past;
    note(
      s,
      "You set out to " +
        projects[kind].title.toLowerCase() +
        ". " +
        (before.some((h) => cast(s, h.kind).a === a && !h.help)
          ? vary(s, [
              a + " came back to help, and brought a separate kettle. ",
              a +
                " came back, on the understanding that nobody makes anything up. ",
            ])
          : before.some((h) => cast(s, h.kind).a === a)
            ? a + " had kept the same chair. "
            : a + " offered to help. ") +
        (before.some((h) => cast(s, h.kind).r === r)
          ? vary(s, [
              r + " was at it already. It’s always " + r + ".",
              r + " had already started, and sent you a card.",
              "Somebody was already at it. You didn’t need to ask. It was " +
                r +
                ".",
            ])
          : r + " had already started."),
      3,
    );
    return true;
  }
  const o = s.quest!.on!,
    p = projects[o.kind],
    { a, r, p: patron } = cast(s, o.kind);
  const hadHelp = o.help > 0;
  switch (key) {
    case "quit": {
      const back = o.step < 5 ? advance(o) : 0;
      s.cash -= back;
      finish(
        s,
        "quit",
        vary(s, [
          "You packed up the work on " +
            p.subject +
            ". The first Sunday seemed to last a week.",
          "You put " +
            p.subject +
            " in a box and the box under the stairs. You’ve been walking round it since.",
        ]) +
          (back
            ? " " + patron + " had " + money(back) + " back, and counted it."
            : ""),
        2,
      );
      break;
    }
    case "patron":
      s.cash += 4000;
      o.strings = 50;
      note(
        s,
        vary(s, [
          patron +
            " paid $4,000. The bit about editorial control was on the back.",
          patron + " paid $4,000, and has started saying “we”.",
          patron +
            "’s $4,000 came with a photographer. You’d to hold the cheque for an hour.",
        ]),
      );
      break;
    case "viral":
      s.cash += 800;
      o.viral = true;
      o.help = Math.max(0, o.help - 25);
      o.bonus = Math.min(25, o.bonus + 8);
      note(
        s,
        vary(s, [
          "Your furious explanation of " +
            p.subject +
            " went round the world. Strangers sent $800 and some surprisingly useful corrections.",
          "Eleven million people watched you shout about " +
            p.subject +
            ". They sent $800, and one of them had spotted the mistake.",
          "Somebody set your explanation of " +
            p.subject +
            " to music. It made $800. You can’t get it out of your head either.",
        ]),
        -3,
      );
      break;
    case "correct":
      o.step = o.doubt = 0;
      o.last = s.age;
      note(
        s,
        vary(s, [
          "You withdrew the claims. The only page you could keep was the index.",
          "You wrote to everybody to say that it wasn’t so. Three of them wrote back to argue.",
        ]),
        -4,
      );
      break;
    case "sell": {
      const pay = price(o);
      if (
        o.doubt &&
        yearRoll(s, "quest:buyer") * 100 < Math.ceil(risk(o) / 2)
      ) {
        finish(
          s,
          "caught",
          patron +
            " had somebody read it first. They read it twice, and then rang the police.",
          -16,
        );
        remember(begin(s), "fraud", s.age);
        arrest(s, "fraud", 75);
        break;
      }
      s.cash += pay;
      if (o.doubt) remember(begin(s), "fraud", s.age);
      finish(
        s,
        "sold",
        patron +
          " bought every scrap of " +
          p.subject +
          " for " +
          money(pay) +
          ". " +
          vary(s, [
            "Your name was off the door by lunch.",
            "They took the desk as well. You’d left your sandwiches in it.",
            "You were asked to sign something saying that you’d never thought of it.",
          ]),
        4,
      );
      break;
    }
    case "hide":
      finish(
        s,
        "hidden",
        (o.doubt ? "Nobody got to check your figures. " : p.secret + " ") +
          "You locked the evidence away and told nobody.",
        6,
      );
      break;
    case "publish":
      if (o.doubt && yearRoll(s, "quest:trial") * 100 < risk(o)) {
        s.cash -= 6000;
        finish(
          s,
          "caught",
          "The panel compared notes with " +
            r +
            ". You owe $6,000 in costs and face a fraud charge.",
          -16,
        );
        remember(begin(s), "fraud", s.age);
        arrest(s, "fraud", 75);
      } else {
        s.cash += 20000;
        finish(
          s,
          o.doubt ? "bluff" : "won",
          (o.doubt ? "The judges took you at your word." : p.win) +
            " You won $20,000." +
            (o.help ? " " + a + " shared the credit." : ""),
          14,
        );
      }
      break;
    default: {
      const m = methods(s, o).find((m) => m.key === key)!;
      s.cash -= m.cost;
      spendEnergy(s, m.energy);
      o.last = s.age;
      if (key === "push") {
        s.fitness = clamp(s.fitness - 7);
        patience(s, -5);
      }
      if (key === "savings") patience(s, -18);
      if (key === "fake" || key === "steal") {
        o.doubt = clamp(o.doubt + (key === "fake" ? 35 : 25));
        o.help = Math.max(0, o.help - 35);
        if (key === "steal") {
          o.stole = true;
          o.race -= 15;
        }
      }
      if (s.cash <= -10000)
        finish(
          s,
          "broke",
          "The bills for " +
            p.subject +
            " finally caught up. The equipment went. The debt stayed.",
          -12,
        );
      else if (yearRoll(s, "quest:try") * 100 < m.odds) {
        note(
          s,
          (key === "fake"
            ? "You invented a result"
            : key === "steal"
              ? "You passed off " + r + "’s work as yours"
              : "You made progress on " + p.subject) +
            ". Step " +
            (o.step + 1) +
            " of 5 complete · " +
            p.steps[o.step] +
            ".",
          4,
        );
        o.step++;
      } else {
        o.bonus = Math.min(25, o.bonus + 5);
        note(
          s,
          vary(s, [
            p.failure,
            "You threw away a year’s work on " +
              p.subject +
              ". One useful scrap survived.",
            "A second check put you right back where you started. You kept the corrections.",
          ]),
          -3,
        );
      }
    }
  }
  if (hadHelp && !o.help)
    note(
      s,
      a + " cleared the desk and left you to explain the figures alone.",
      -4,
    );
  return true;
}
// Losing by a whisker isn’t the same as losing something you’d stopped doing.
function beaten(s: Life, o: Attempt) {
  if (!o.last)
    return "You hadn’t actually started. You clapped with everybody else.";
  if (s.age - o.last > 5)
    return (
      "You hadn’t touched yours for " +
      (s.age - o.last) +
      " years. You still said something that made people move seats."
    );
  if (!o.step)
    return "You’d got as far as the first page. It was a good first page.";
  if (o.step >= 4)
    return vary(s, [
      "You were one step behind. You’d bought the frame.",
      "You recognised years of your own work in the first ten minutes.",
      "You’d have done it by the spring. You’ve told people so, at some length.",
    ]);
  return vary(s, [
    "There was a diagram that you’d once drawn on a napkin, done again by somebody with a ruler.",
    "They’d made your mistake on page four as well, and got past it.",
    "You were thanked, in very small print, with one letter wrong.",
  ]);
}
export function questYear(s: Life) {
  const o = s.quest?.on;
  if (!o || !available(s) || o.step === 5) return;
  o.race = clamp(
    o.race + 6 + Math.floor(yearRoll(s, "quest:race") * 9) + (o.stole ? 3 : 0),
  );
  if (o.race === 100)
    finish(
      s,
      "lost",
      cast(s, o.kind).r + " beat you to it. " + beaten(s, o),
      -10,
    );
}
