import type { Life, Choice } from "../life";
import { begin, remember, inside } from "../crime/state";
import { arrest } from "../crime/law";
import { children } from "../relationships/parenting";
import { begin as family, brood, present, shift } from "../raising/state";
import { endRelationship } from "../relationships/romance";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { startAfresh } from "../working/state";
import { canSwap } from "../mask/state";
import { loseJob } from "../justice";
import { retirementAge } from "../retirementWork";
import { vary } from "../wording";
import { atSea } from "../sea/state";
import { offWorld, whereabouts } from "../orbit/state";
import { answer } from "./events";
import {
  canGood,
  causes,
  kinds,
  motives,
  note,
  finish,
  settle,
  type Kind,
  type Why,
  type Good,
} from "./state";
export { goodBirthday } from "./events";
export { canGood, type Good } from "./state";
const title = "Doing good";
const rounds = {
  mask: [
    "You watched the footbridge till the last light went out at the mill.",
    "You walked backwards under the lamps so the woman behind could see your hands.",
    "Two lads asked for a photograph. You walked them home as well.",
    "It rained every night till March. The mask shrank.",
  ],
  kitchen: [
    "You made enough stew for two streets. Three turned up.",
    "You served the last bowl in a measuring jug.",
    "Somebody sent the soup back. You were so pleased that you sat down.",
    "You ran out of spoons at six. Forty people drank it like tea.",
  ],
  gift: [
    "You cut a ribbon. Behind you a nurse used the scissors to open a box of sheets.",
    "They lit up your name at dusk. A patient asked for thicker curtains.",
    "The new ward has a fish tank. It’s the only part that anybody’s thanked you for.",
    "You were shown round. A child asked what you were in for.",
  ],
  leak: [
    "You matched the time sheets to the van logs. Another driver was due a cheque.",
    "Payroll sent you a box of corrections. You found an error on the lid.",
    "You read four years of rotas. Somebody had worked a thirty-second of February.",
    "A man gave you his payslips in a lunchbox. He asked for the lunchbox back.",
  ],
  march: [
    "You spent a wet winter outside the depot. The drivers waved on both shifts.",
    "The petition reached the end of its roll. You started on the back.",
    "The depot turned the sprinklers on you. By June you’d a very good lawn.",
    "The bus company sent a man to reason with you. He caught the last bus home.",
  ],
  room: [
    "You made up a bed for a stranger. Their suitcase stayed packed by the door.",
    "You learnt to sleep through the sound of somebody looking for the light switch.",
    "Your guest rearranged the kitchen in the night. You can’t fault it.",
    "Three people stayed, one after another. They all left the same sock.",
  ],
  secret: [
    "You paid a school bill in loose change. The clerk put it down to a counting error.",
    "You left the rent in a library book. It came back with a pressed flower.",
    "You paid for a pair of glasses. In the street he looked straight at you and saw nobody.",
    "Your neighbour told you about the envelopes. You said that it was probably a crank.",
  ],
};
// A second way to work each cause, with a different resource at stake.
const special = {
  mask: [
    "Train night escorts",
    "15 energy · strain −15, trust +8",
    "The last pair see you safely to your own front door.",
  ],
  kitchen: [
    "Give the keys to the cooks",
    "$600 · reach +12, strain −10",
    "The cooks vote to open on Sundays. Your first job is to peel a potato.",
  ],
  gift: [
    "Endow a free ward",
    "$100,000 · reach +25, scandal −20",
    "You pay the nurses for a year. The ward takes the name of its first patient.",
  ],
  leak: [
    "Protect a source",
    "20 energy · scandal −25, reach −5",
    "You sit outside the hearing till the last witness gets away unseen.",
  ],
  march: [
    "Run a hardship fund",
    "$800 · trust +20, strain −12",
    "A driver takes the first payment. It covers the fares to his second job.",
  ],
  room: [
    "Pay for a guest’s deposit",
    "$1,200 · reach +10, see family",
    "You carry the last box up three flights. That evening you sleep in your own bed.",
  ],
  secret: [
    "Pass a parcel down the line",
    "10 energy · reach +6, scandal −12",
    "A dozen hands pass it on. Nobody even knows which end it started at.",
  ],
} as const;
const needs: Record<Kind, [number, number]> = {
  mask: [0, 15],
  kitchen: [600, 0],
  gift: [100000, 0],
  leak: [0, 20],
  march: [800, 0],
  room: [1200, 0],
  secret: [0, 10],
};
const extras = {
  mask: [
    "Go after a suspect",
    "You knocked a man down. He’d been running for a bus.",
    "assault",
  ],
  kitchen: [
    "Claim for meals you never served",
    "The extra money bought a fridge. The inspector counted the plates.",
    "fraud",
  ],
  gift: [
    "Bill the clinic for your own car",
    "You arrived in a very comfortable ambulance.",
    "fraud",
  ],
  leak: [
    "Sell the confidential files",
    "The buyer printed the names on page one.",
    "secrets",
  ],
  march: [
    "Buy a councillor’s vote",
    "The councillor voted twice. People noticed.",
    "corruption",
  ],
  room: [
    "Claim rent for empty beds",
    "The forms said six. The house had two.",
    "fraud",
  ],
  secret: [
    "Spend money from a stolen purse",
    "Somebody paid for your kindness at the lost property desk.",
    "theft",
  ],
} as const;
const labels = {
  love: "For love · extra trust",
  guilt: "Out of guilt · more reach and strain",
  applause: "For applause · more reach and scandal",
  tax: "For tax relief · 20% off shift costs",
};
function price(kind: Kind, why?: Why) {
  return causes[kind][3] * (why === "tax" ? 0.8 : 1);
}
function terms(kind: Kind, why?: Why) {
  return money(price(kind, why)) + " · " + causes[kind][4] + " energy";
}
function available(s: Life, k: Kind) {
  return (
    (k !== "gift" || !!s.good || s.cash >= 25000) &&
    (k !== "march" || !s.pay || s.age >= retirementAge || canSwap(s)) &&
    (k !== "room" || !["Temporary room", "No home"].includes(s.home))
  );
}
function changes(g: Good, mode: string) {
  const push = mode === "push",
    wrong = mode === "wrong";
  const strain =
    g.kind === "march"
      ? 16
      : g.kind === "mask"
        ? 14
        : g.kind === "gift"
          ? 6
          : 10;
  return {
    strain: (strain + (g.why === "guilt" ? 4 : 0)) * (push ? 2 : 1),
    reach:
      (push || wrong ? 19 : 9) +
      (g.why === "guilt" || g.why === "applause" ? 4 : 0) +
      (g.kind === "gift" ? 6 : 0),
    trust: (g.why === "love" ? 8 : 2) - (wrong ? 16 : 0),
    dirt: (g.why === "applause" ? 6 : 0) + (wrong ? 30 : 0),
  };
}
// The same shortcut twice gets a different consequence.
const again: Record<Kind, string> = {
  mask: "You chased a man for half a mile. He was late for choir.",
  kitchen: "You were paid for ninety dinners. The form had room for a hundred.",
  gift: "The clinic bought you a boiler. It’s down as a patient.",
  leak: "You got a good price for the file. A clerk you’d liked cleared a desk.",
  march:
    "You paid a second councillor. He’d like it known that he was cheaper.",
  room: "You claimed for a lodger called Mr Lamp. He’s had a letter about his benefits.",
  secret: "You helped a widow with another widow’s money.",
};
export function goodPlan(s: Life): Choice {
  const g = s.good;
  const options: Record<string, string> = {};
  let text =
    "Choose one cause for life. The clinic needs $25,000. Full-time protest means giving up paid work. You need somewhere to stay to take people in.";
  if (!g) {
    for (const k of kinds)
      if (available(s, k))
        options["good:start:" + k] =
          causes[k][0] + " · " + terms(k) + " a year";
  } else {
    const k = g.kind;
    text =
      "You run " +
      causes[k][1] +
      ". " +
      motives[g.why] +
      ` Out of 100, reach is ${g.reach}, strain ${g.strain}, scandal ${g.dirt} and Glynis’s trust ${g.trust}.`;
    // All the rules the first time, then only the one that’s about to matter.
    if (!g.years)
      text +=
        " It ends if reach hits zero, strain hits 100 or scandal hits 100. A missed year costs 5 reach.";
    else {
      if (g.reach <= 20) text += " It’s over at zero reach.";
      if (g.strain >= 65) text += " You burn out at 100 strain.";
      if (g.dirt >= 65) text += " At 100 scandal the books come out.";
      if (g.years < 3 || g.trust < 55)
        text += " Glynis could take over after three shifts, at 55 trust.";
      else if (k !== "secret" && g.reach < 80 && g.reach >= 50)
        text += " At 80 reach they’ll want a statue.";
    }
    if (g.last !== s.age) {
      const gone = atSea(s) || offWorld(s);
      if (atSea(s)) text += " Nine months at sea this year.";
      else if (gone)
        text += ` You’ve been ${whereabouts(s)} for most of this year.`;
      if (
        !gone &&
        g.years >= 2 &&
        (needs[k][0] === 0 || s.cash >= needs[k][0]) &&
        s.energy >= needs[k][1]
      )
        options["good:special"] = special[k][0] + " · " + special[k][1];
      if (gone) {
        // Nobody can hold a ladle from there.
      } else if (
        available(s, k) &&
        s.energy >= causes[k][4] &&
        (!price(k, g.why) || s.cash >= price(k, g.why))
      ) {
        const work =
          terms(k, g.why) +
          (k === "march" && s.pay && s.age < retirementAge
            ? " · quit job"
            : "");
        const preview = (mode: string) => {
          const d = changes(g, mode);
          return (
            work +
            " · reach +" +
            d.reach +
            ", strain +" +
            d.strain +
            (d.dirt ? ", scandal +" + d.dirt : "") +
            (d.trust < 0 ? ", trust " + d.trust : "")
          );
        };
        options["good:work"] = causes[k][2] + " · " + preview("work");
        options["good:push"] =
          "Work nights · " + preview("push") + " · risk family ties";
        if (s.age >= 18 && !s.crime?.case)
          options["good:wrong"] =
            extras[k][0] + " · " + preview("wrong") + " · 35% arrest risk";
      } else
        text +=
          " You need " +
          terms(k, g.why) +
          " to work." +
          (k === "march"
            ? " You must be free to leave paid work."
            : k === "room"
              ? " You need a place to stay."
              : "");
      if (!gone)
        options["good:rest"] =
          "Take the year off · reach −6, strain −35, see family";
      if (g.dirt)
        options["good:audit"] = "Open the books · reach −10, scandal −35";
    } else text += " You’ve made your choice this year.";
    if (g.years >= 3 && g.trust >= 55)
      options["good:hand"] = "Hand over to Glynis · finish";
    if (g.reach >= 80 && g.years >= 5 && k !== "secret")
      options["good:statue"] = "Sit for a statue · retire";
    if (g.dirt >= 50 && k !== "secret")
      options["good:boss"] =
        "Take control for life · sack the committee and end the campaign";
    options["good:quit"] = "Walk away for good";
  }
  options["good:close"] = "Close";
  return { title, text, options };
}
function ties(s: Life, home: boolean) {
  if (s.dating) {
    const p = s.people.peer;
    p.trust = clamp(p.trust + (home ? 8 : -16));
    if (!home && p.trust < 20)
      endRelationship(
        s,
        p.name +
          " left your dinner in the oven and the key in the door. ‘I’m tired of being the one who can wait.’",
      );
  }
  if (children(s).length) family(s);
  const kids = brood(s).filter((c) => present(s, c));
  for (const c of kids)
    shift(s, c, home ? { warm: 8, trust: 4 } : { warm: -12, trust: -8 });
  if (!kids.length) return;
  const names = kids.map((c) => c.name).join(" and ");
  note(
    s,
    vary(
      s,
      kids.every((c) => c.age < 4)
        ? home
          ? [
              "You were there for bath time every night. You’ve still got the duck in your pocket.",
              "You found out what " +
                names +
                " likes for breakfast. It’s the box.",
            ]
          : [
              "You got in after bedtime for most of the year. You know " +
                names +
                " chiefly by the breathing.",
              "You missed the first steps. You’ve been shown them since.",
            ]
        : home
          ? [
              "You put the phone away for a whole game of cards.",
              "You went to the school play. You’d never seen the front of one.",
              "You and " +
                names +
                " built something out of boxes. It’s in the hall.",
            ]
          : [
              "You missed another birthday tea. Your slice came wrapped in a paper napkin.",
              names + " drew the family. You’re the coat.",
              "You promised " +
                names +
                " Saturday. You said which Saturday, too.",
            ],
    ),
  );
}
function support(s: Life, g: Good) {
  const k = g.kind;
  const [cash, energy] = needs[k];
  s.cash -= cash;
  spendEnergy(s, energy);
  note(s, special[k][2]);
  switch (k) {
    case "mask":
      g.strain = clamp(g.strain - 15);
      g.trust = clamp(g.trust + 8);
      break;
    case "kitchen":
      g.reach = clamp(g.reach + 12);
      g.strain = clamp(g.strain - 10);
      break;
    case "gift":
      g.reach = clamp(g.reach + 25);
      g.dirt = clamp(g.dirt - 20);
      break;
    case "leak":
      g.dirt = clamp(g.dirt - 25);
      g.reach = clamp(g.reach - 5);
      break;
    case "march":
      g.trust = clamp(g.trust + 20);
      g.strain = clamp(g.strain - 12);
      break;
    case "room":
      g.reach = clamp(g.reach + 10);
      ties(s, true);
      break;
    case "secret":
      g.reach = clamp(g.reach + 6);
      g.dirt = clamp(g.dirt - 12);
      break;
  }
}
function work(s: Life, g: Good, mode: string) {
  const k = g.kind;
  if (k === "march" && s.pay && s.age < retirementAge) {
    if (s.working) {
      startAfresh(s);
      s.working.due = [];
      s.working.out = { since: s.age, how: "quit" };
    }
    if (s.living) {
      delete s.living.role;
      delete s.living.cut;
    }
    loseJob(s);
    delete s.workload;
    note(s, "You gave up your wages for a camp bed outside the depot.");
  }
  s.cash -= price(k, g.why);
  spendEnergy(s, causes[k][4]);
  g.worked = s.age;
  g.years++;
  const push = mode === "push",
    wrong = mode === "wrong";
  const d = changes(g, mode);
  for (const stat of ["strain", "reach", "trust", "dirt"] as const)
    g[stat] = clamp(g[stat] + d[stat]);
  note(
    s,
    wrong
      ? vary(s, [extras[k][1], again[k]], 0)
      : (g.years === 1 ? causes[k][5] : vary(s, [causes[k][5], ...rounds[k]])) +
          (push
            ? " " +
              vary(s, [
                "You fell asleep in the middle of writing your own address.",
                "You put your keys in the fridge and the milk by the door.",
                "Somebody asked what day it was, and you both had to look.",
              ])
            : ""),
    g.why === "applause" && k === "secret" ? -2 : 3,
  );
  if (g.years === 1)
    note(
      s,
      "You got Digby a bed for the night through " +
        (k === "secret" ? "an unsigned note" : "Glynis") +
        ". He came back the next morning with a mug of his own.",
    );
  if (g.years === 2 && k !== "secret")
    note(
      s,
      "Bertolt asked how to appeal when you said no. You gave him your number. He asked again.",
    );
  if (g.years === 3)
    note(
      s,
      k === "secret"
        ? "You put Clemency’s envelope in the wrong box. She’d spent two nights in a car by the time it reached her."
        : "You promised to ring Clemency about a room. By the time you remembered, she’d spent two nights in a car.",
    );
  if (g.years === 5 && k !== "secret") {
    const helped = g.seen.find((d) => d.key === "cling");
    note(
      s,
      helped?.answer === 0
        ? "Digby put five candles in a biscuit. He still had the mug."
        : helped
          ? "Digby waited outside till opening time. He had brought a cake."
          : "Digby turned up with a five-year service badge. He had ordered it himself.",
    );
  }
  if (push) ties(s, false);
  if (wrong) {
    const offence = extras[k][2];
    remember(begin(s), offence, s.age);
    if (yearRoll(s, "good:law") < 0.35) {
      g.charged = true;
      arrest(s, offence, 85);
    }
  }
}
export function goodAction(s: Life, id: string) {
  if (id.startsWith("good:ev:")) return answer(s, id);
  if (!canGood(s)) return false;
  const [, mode, arg, why] = id.split(":");
  if (mode === "why") {
    if (
      s.good ||
      !kinds.includes(arg as Kind) ||
      !available(s, arg as Kind) ||
      !Object.hasOwn(motives, why) ||
      id !== "good:why:" + arg + ":" + why
    )
      return false;
    s.good = {
      kind: arg as Kind,
      why: why as Why,
      from: s.age,
      last: 0,
      worked: 0,
      years: 0,
      reach: 20,
      strain: 0,
      dirt: 0,
      trust: 45,
      charged: false,
      end: null,
      until: 0,
      seen: [],
    };
    note(
      s,
      "You took up " +
        causes[s.good.kind][1] +
        ". " +
        motives[s.good.why] +
        (s.good.kind === "secret"
          ? " Glynis agreed to pass on the envelopes. You signed your letter with a question mark."
          : " Glynis offered to help before you’d finished asking."),
    );
    return true;
  }
  if (!Object.hasOwn(goodPlan(s).options, id)) return false;
  if (mode === "close") return true;
  if (mode === "start") {
    s.choice = {
      title: "Why do it?",
      text: causes[arg as Kind][0] + ". What do you want out of it?",
      options: {
        ...Object.fromEntries(
          Object.entries(labels).map(([key, label]) => [
            "good:why:" + arg + ":" + key,
            key === "tax" && !causes[arg as Kind][3]
              ? "For tax relief · no rebate on unpaid time"
              : label,
          ]),
        ),
        "good:close": "Close",
      },
    };
    return true;
  }
  const g = s.good!;
  switch (mode) {
    case "quit":
      finish(
        s,
        "forgotten",
        "You took your number off the list. The phone never rang again.",
      );
      break;
    case "hand":
      finish(
        s,
        "handed",
        g.kind === "secret"
          ? "You posted the address book to Glynis. She put a thank you in the small ads."
          : "Glynis took the keys and changed the locks before lunch. She knew you’d be back.",
      );
      break;
    case "statue":
      finish(
        s,
        "saint",
        "They unveiled you in bronze. Bertolt made a short speech about the cost.",
      );
      break;
    case "boss":
      finish(
        s,
        "boss",
        "You sacked the committee. Outside your locked office somebody began a petition. You recognised the wording.",
      );
      break;
    default:
      g.last = s.age;
      if (mode === "rest") {
        g.strain = clamp(g.strain - 35);
        g.reach = clamp(g.reach - 6);
        ties(s, true);
        note(
          s,
          vary(s, [
            "You had a whole Sunday. Somebody else took the calls.",
            "You read a book all the way to the end. It wasn’t a very good one.",
            "You slept until nine, and nothing had fallen down.",
            "You took the year off, and only went past to look at it twice.",
          ]),
        );
      } else if (mode === "audit") {
        g.dirt = clamp(g.dirt - 35);
        g.reach = clamp(g.reach - 10);
        note(
          s,
          vary(s, [
            "Bertolt went through the receipts. You lost two donors and found a maths teacher.",
            "You put the accounts up in the window. Bertolt stood outside, reading them to people.",
            "You opened the books again. Bertolt found four dollars, and wouldn’t say whose.",
          ]),
        );
      } else if (mode === "special") support(s, g);
      else work(s, g, mode);
      settle(s);
  }
  return true;
}
export function reconcileGood(s: Life) {
  const g = s.good!;
  if (s.crime?.case) return;
  g.charged = false;
  if (inside(s))
    finish(
      s,
      "prison",
      g.kind === "secret"
        ? "You saw the appeal for the missing envelopes in the prison library. They still had no idea who’d sent them."
        : "Glynis came on visiting day. She brought the minutes for you to sign. Bertolt had voted against it.",
    );
}
export function goodYear(s: Life) {
  const g = s.good;
  if (!g || g.end || g.last === s.age - 1 || s.age <= g.from) return;
  g.strain = clamp(g.strain - 12);
  g.reach = clamp(g.reach - 5);
  settle(s);
}
