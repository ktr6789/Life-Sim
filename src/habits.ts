import {
  begin as beginCrime,
  cast,
  away,
  inside,
  remember,
  shift,
} from "./crime/state";
import { loseJob } from "./justice";
import type { Choice, Life } from "./life";
import { endRelationship } from "./relationships/romance";
import { clamp, familyParents, money } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { children } from "./relationships/parenting";
import { roll, yearRoll } from "./storyMix";
import { lately, vary } from "./wording";

const kinds = ["gambling", "sex", "drink", "drugs"] as const;
type Kind = (typeof kinds)[number];
export type Habit = {
  // 60 and over means it has hold of you. Below 20 with help counts as recovery.
  urge: number;
  hooked: boolean;
  help?: "group" | "clinic";
  clean?: number;
  // Gambling money still owed to people who don't send letters.
  owed: number;
  // Lifetime losses minus wins.
  lost: number;
};
export type Habits = Partial<Record<Kind, Habit>> & { seen: string[] };
const hold = 60;
export function validHabits(s: Life) {
  const h = s.habits;
  if (h === undefined) return true;
  return (
    !!h &&
    !Array.isArray(h) &&
    Object.keys(h).every(
      (k) => k === "seen" || kinds.some((kind) => kind === k),
    ) &&
    s.age >= 18 &&
    Array.isArray(h.seen) &&
    h.seen.length <= 100 &&
    h.seen.every((k) => typeof k === "string") &&
    kinds.every((k) => {
      const x = h[k];
      return (
        x === undefined ||
        (!!x &&
          !Array.isArray(x) &&
          ((k !== "drink" && k !== "drugs") ||
            (x.owed === 0 &&
              x.lost >= 0 &&
              !(x.hooked && x.clean !== undefined) &&
              Object.keys(x).every((key) =>
                ["urge", "hooked", "help", "clean", "owed", "lost"].includes(
                  key,
                ),
              ))) &&
          Number.isInteger(x.urge) &&
          x.urge >= 0 &&
          x.urge <= 100 &&
          typeof x.hooked === "boolean" &&
          (x.help === undefined || x.help === "group" || x.help === "clinic") &&
          (x.clean === undefined ||
            (Number.isInteger(x.clean) && x.clean >= 18 && x.clean <= s.age)) &&
          Number.isSafeInteger(x.owed) &&
          x.owed >= 0 &&
          Number.isSafeInteger(x.lost))
      );
    })
  );
}
const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export function habit(s: Life, kind: Kind): Habit {
  const h = (s.habits ??= { seen: [] });
  return (h[kind] ??= { urge: 0, hooked: false, owed: 0, lost: 0 });
}
function feed(s: Life, kind: Kind, by: number) {
  const x = habit(s, kind);
  x.urge = clamp(x.urge + by);
  if (x.clean !== undefined && by >= 8) {
    delete x.clean;
    note(s, "You told yourself it was only once.");
  }
  if (!x.hooked && x.urge >= hold) {
    x.hooked = true;
    note(
      s,
      kind === "drink" || kind === "drugs"
        ? "You started arranging the week around it. Then you stopped making other plans."
        : kind === "gambling"
          ? "You left a birthday dinner to check a score and didn’t go back in. It’s stopped being fun and you haven’t stopped."
          : s.nsfw
            ? "You cancelled on a friend to meet a stranger, then did it again the next night. You don’t remember choosing to."
            : "You keep cancelling on people and can’t say why. It’s stopped feeling like a choice.",
    );
  }
}
export function fedByFling(s: Life) {
  feed(s, "sex", 14);
}
// Betting everything, or with somebody else’s money, is the same habit in a better shirt.
export function fedByMarket(s: Life, by: number) {
  feed(s, "gambling", by);
}

const bets = {
  slots: { label: "Play the machines", stake: 200, odds: 30, pays: 3, urge: 6 },
  table: {
    label: "Sit at a card table",
    stake: 2000,
    odds: 46,
    pays: 2,
    urge: 9,
  },
  races: {
    label: "Bet on an outsider",
    stake: 10000,
    odds: 18,
    pays: 5,
    urge: 13,
  },
  // Only in lives with the newer economy. The one bet that can change a life, and it almost never does.
  ticket: {
    label: "Buy the big ticket",
    stake: 500,
    odds: 0.2,
    pays: 480,
    urge: 4,
  },
};
type Bet = keyof typeof bets;
const clinicFee = 6000;
export function gamblingPlan(s: Life): Choice {
  const x = s.habits?.gambling;
  const options: Record<string, string> = {};
  for (const [id, b] of Object.entries(bets))
    if (
      s.cash >= b.stake &&
      !s.used.includes("bet:" + id) &&
      (id !== "ticket" || s.living)
    )
      options["habit:bet:" + id] =
        `${b.label} · ${money(b.stake)} · ${id === "ticket" ? "1 in 500" : b.odds + "%"} to win ${money(b.stake * b.pays)}`;
  if (s.cash >= 20000 && !s.used.includes("bet:all"))
    options["habit:bet:all"] =
      `Put everything on one colour · ${money(s.cash)} · 47% to double it`;
  Object.assign(options, helpOptions(s, "gambling"));
  return {
    title: "Gambling",
    text:
      (x?.hooked
        ? "You know the staff by name. When you stay away, you think about it anyway, and every year some of your savings go. "
        : "The house wins over time. Each bet also makes the next one easier. ") +
      (x?.owed ? `You owe ${money(x.owed)} to ${cast(s).boss}. ` : "") +
      (x && x.lost > 0
        ? `You’re down ${money(x.lost)} so far.`
        : x && x.lost < 0
          ? `You’re up ${money(-x.lost)} so far.`
          : ""),
    options: { ...options, "habit:back": "Leave" },
  };
}
function helpOptions(s: Life, kind: Kind) {
  const x = s.habits?.[kind];
  const options: Record<string, string> = {};
  if (!x || x.help || (!x.hooked && x.urge < 40)) return options;
  options[`habit:help:${kind}:group`] = "Join a support group · free and slow";
  if (s.cash >= clinicFee)
    options[`habit:help:${kind}:clinic`] =
      `Go to a clinic · ${money(clinicFee)} · works faster`;
  return options;
}
const substances = {
  drink: { price: 60, urge: 25, risk: 4, label: "Drink" },
  drugs: { price: 180, urge: 35, risk: 8, label: "Drugs" },
};
type Substance = keyof typeof substances;
function danger(kind: Substance) {
  return `Without help, ${kind === "drink" ? "drinking" : "drug use"} now carries ${kind === "drink" ? "a 4" : "an 8"}% chance of death each year. Get help in Drink and drugs.`;
}
export function substancePlan(s: Life): Choice {
  const options: Record<string, string> = {};
  const lines = [
    "At 60 pull you lose control. Each untreated habit costs up to $1,200 a year and can cost you your job (15% a year) or your life. Help stops both risks. Going back ends treatment.",
  ];
  for (const kind of ["drink", "drugs"] as const) {
    const { price, urge, label, risk } = substances[kind];
    const x = s.habits?.[kind];
    const by = x?.clean !== undefined ? 60 : urge;
    lines.push(
      `${label} · ${x?.urge ?? 0}/100 pull · ${risk}% annual death risk once dependent.${x?.help ? " In treatment." : x?.clean !== undefined ? " In recovery." : ""}`,
    );
    const id = "habit:use:" + kind;
    if (
      s.age >= 18 &&
      !inside(s) &&
      s.energy >= 10 &&
      s.cash >= price &&
      !s.used.includes(id)
    )
      options[id] =
        `${kind === "drink" ? "Go drinking" : "Take drugs at a party"} · ${money(price)} · 10 energy · +${by} pull`;
    for (const [id, action] of Object.entries(helpOptions(s, kind)))
      options[id] = label + " · " + action;
  }
  return {
    title: "Drink and drugs",
    text: lines.join(" "),
    options: { ...options, "habit:back": "Go home" },
  };
}
function substanceYear(s: Life, kind: Substance, x: Habit) {
  const cost = Math.min(1200, Math.max(0, Math.floor(s.cash)));
  s.cash -= cost;
  x.lost += cost;
  s.energy = clamp(s.energy - 20);
  s.fitness = clamp(s.fitness - 12);
  x.urge = clamp(x.urge + 8);
  if (yearRoll(s, "fatal:" + kind) * 100 < substances[kind].risk) {
    s.end = s.age;
    s.memories.push("fatal:" + kind);
    return;
  }
  if (s.pay && s.age < retirementAge && yearRoll(s, "late:" + kind) < 0.15) {
    loseJob(s);
    note(s, "You missed another shift. Your manager asked for the keys back.");
  }
  const parent = familyParents(s).find((p) => s.people[p].lostAt > s.age);
  if (parent) {
    const p = s.people[parent];
    p.trust = clamp(p.trust - 8);
    if (
      roll(s.seed, "worry:" + kind) < 0.8 &&
      yearRoll(s, "call:" + kind) < 0.35 &&
      !lately(s, p.name + " ", 1)
    ) {
      const lines = [
        `${p.name} rang every hospital in town before you answered your phone.`,
        `${p.name} came round with soup and stood outside until you opened the door.`,
        `${p.name} has started asking other people how you are.`,
      ];
      const line = vary(s, lines);
      if (!lately(s, line, 6)) note(s, line);
    }
  }
  const child = children(s).find((c) => c.age >= 3 && c.age < 18);
  if (child && !s.used.includes(child.id)) {
    if (!s.memories.includes(child.id + ":missed"))
      s.memories.push(child.id + ":missed");
    const line = vary(s, [
      `${child.name} waited by the window in a coat. You missed your day together.`,
      `You forgot to pick ${child.name} up. The school secretary waited with them and gave them a biscuit.`,
      `${child.name} told a friend you travel for work.`,
    ]);
    if (!lately(s, line, 6)) note(s, line);
  }
  if (s.dating) {
    const peer = s.people.peer;
    peer.trust = clamp(peer.trust - 14);
    if (peer.trust < 25 && yearRoll(s, "leave:" + kind) < 0.5)
      endRelationship(
        s,
        `${peer.name} left. “I can’t keep ringing in sick for you.”`,
      );
  }
  note(
    s,
    lately(s, danger(kind), 5)
      ? `${kind === "drink" ? "Drinking" : "Drugs"} cost you ${money(cost)} this year.`
      : `You spent ${money(cost)}. ${danger(kind)}`,
  );
}
export function habitPlan(s: Life): Choice {
  return {
    title: s.nsfw ? "A habit you can’t shake" : "Private habits",
    text: s.nsfw
      ? "You go home with people you don’t want to be with, and it costs you sleep, work and anyone who trusts you. You can keep going. You can also ask for help."
      : "Something private is costing you sleep, work and trust. You can ask for help.",
    options: { ...helpOptions(s, "sex"), "habit:back": "Not today" },
  };
}
export function habitActions(s: Life) {
  const options: Record<string, string> = {};
  if (s.age < 18) return options;
  options.substances = "Drink and drugs";
  options.gamble = "Gambling";
  if (Object.keys(helpOptions(s, "sex")).length)
    options.habit = s.nsfw ? "Get help with sex addiction" : "Get private help";
  return options;
}

export function habitAction(s: Life, id: string): boolean {
  if (id === "habit:back") return true;
  const [, verb, arg = "", way = ""] = id.split(":");
  if (
    verb === "use" &&
    (arg === "drink" || arg === "drugs") &&
    Object.hasOwn(substancePlan(s).options, id)
  ) {
    const x = habit(s, arg);
    const { price, urge } = substances[arg];
    s.cash -= price;
    x.lost += price;
    s.energy -= 10;
    s.used.push(id);
    s.mood = clamp(s.mood + (x.hooked ? -4 : 10));
    note(
      s,
      x.hooked
        ? "You went home early. You’d stopped looking forward to the company."
        : arg === "drink"
          ? vary(s, [
              "You won the pub quiz by one point. You made a speech from a chair.",
              "You closed the pub with four strangers. One of them has your umbrella.",
              "You told a stranger the whole story of your life and got the ending wrong.",
            ])
          : vary(s, [
              "For an hour you were the funniest person at the party. Someone filmed the second hour.",
              "You loved everyone in the room until about five. The birds were very loud.",
              "You reorganised a stranger’s bookshelf at four in the morning. They thanked you.",
            ]),
    );
    delete x.help;
    feed(s, arg, x.clean !== undefined ? 60 : urge);
    if (x.hooked) note(s, danger(arg));
    return true;
  }
  if (verb === "ev") return answer(s, arg);
  if (verb === "help") {
    if (!Object.hasOwn(helpOptions(s, arg as Kind), id)) return false;
    const x = habit(s, arg as Kind);
    x.help = way as Habit["help"];
    if (way === "clinic") s.cash -= clinicFee;
    note(
      s,
      way === "clinic"
        ? "You checked into a clinic for a month. They took your phone, and by the second week you’d stopped reaching for it."
        : "You found a group that meets on Thursdays in a church hall. You sat near the door. A man with a tattoo of a swan passed you a biscuit.",
    );
    return true;
  }
  if (verb !== "bet" || !Object.hasOwn(gamblingPlan(s).options, id))
    return false;
  s.used.push("bet:" + arg);
  const all = arg === "all";
  const b = all
    ? { stake: s.cash, odds: 47, pays: 2, urge: 24 }
    : bets[arg as Bet];
  const x = habit(s, "gambling");
  s.cash -= b.stake;
  if (yearRoll(s, "bet:" + arg) * 100 < b.odds) {
    const won = b.stake * b.pays;
    s.cash += won;
    x.lost -= won - b.stake;
    s.mood = clamp(s.mood + 10);
    note(
      s,
      all
        ? `The ball stopped on your colour. You had ${money(won)}. You threw up in a plant.`
        : arg === "ticket"
          ? `Six numbers came up and they were yours. ${money(won)}. You checked the ticket eleven times and then hid it in the freezer.`
          : vary(s, [
              `You won ${money(won)}. A stranger hugged you.`,
              `You won ${money(won)} and told everyone it was a system.`,
              `You won ${money(won)}. You remembered it for years and forgot the nights on either side.`,
            ]),
    );
    feed(s, "gambling", b.urge + 6);
  } else {
    x.lost += b.stake;
    s.mood = clamp(s.mood - (all ? 30 : 4));
    note(
      s,
      all
        ? vary(s, [
            `You lost ${money(b.stake)} in the time it takes a ball to stop. You asked the croupier what day it was.`,
            `You put down ${money(b.stake)} and watched all of it go. Somebody’s phone was playing a jingle.`,
            `You lost ${money(b.stake)} and walked home, because of the bus fare.`,
          ])
        : vary(s, [
            `You lost ${money(b.stake)} and stayed to watch other people lose theirs.`,
            `You lost ${money(b.stake)}. The free sandwiches worked out at rather a lot each.`,
            `You lost ${money(b.stake)} on a horse called Certain Thing.`,
            `You lost ${money(b.stake)}. You’d been up at nine o’clock and mentioned it twice on the way home.`,
          ]),
    );
    feed(s, "gambling", b.urge);
  }
  return true;
}

export function habitYear(s: Life) {
  const h = s.habits;
  if (!h || s.age >= s.end) return;
  for (const kind of kinds) {
    const x = h[kind];
    if (!x) continue;
    // Savings are frozen on the run, so there’s nothing to bet with.
    if (inside(s) || (kind === "gambling" && away(s)))
      x.urge = clamp(x.urge - 10);
    else if (x.hooked && !x.help) relapse(s, kind, x);
    else x.urge = clamp(x.urge - (x.help === "clinic" ? 22 : x.help ? 13 : 6));
    if (s.age === s.end) return;
    if (x.hooked && x.help && x.urge < 20) {
      x.hooked = false;
      delete x.help;
      x.clean = s.age;
      s.mood = clamp(s.mood + 12);
      note(
        s,
        "The group gave you a plastic coin for getting this far. You’ve kept it in every coat since.",
      );
    } else if (x.help && !x.hooked && x.urge < 20) delete x.help;
    if (x.clean !== undefined && s.age === x.clean + 5)
      note(
        s,
        "Five years clean. You made the tea at the Thursday group and sat near the door, next to someone new.",
      );
  }
}
function relapse(s: Life, kind: Kind, x: Habit) {
  s.mood = clamp(s.mood - 6);
  if (kind === "drink" || kind === "drugs") {
    substanceYear(s, kind, x);
    return;
  }
  if (kind === "sex") {
    s.energy = Math.max(0, s.energy - 15);
    if (s.dating && s.lovers && !s.lovers.open)
      s.lovers.risk = clamp(s.lovers.risk + 15);
    if (s.pay && s.age < retirementAge && yearRoll(s, "habit:late") < 0.12) {
      loseJob(s);
      note(
        s,
        "You’d missed four Mondays. Your manager had them written down. You cleared your desk before lunch.",
      );
    }
    return;
  }
  const loss = Math.min(
    40000,
    Math.round((Math.max(0, s.cash) * 0.3) / 100) * 100,
  );
  if (loss >= 1000) {
    s.cash -= loss;
    x.lost += loss;
    note(
      s,
      vary(s, [
        `Over the year ${money(loss)} went, a bit at a time.`,
        `You lost ${money(loss)} this year. You’ve stopped opening the statements.`,
        `${money(loss)} went on nights you’d told people you were working.`,
        `You were up twice this year and down ${money(loss)} by the end of it.`,
      ]),
    );
  } else if (x.owed < 60000) {
    x.owed += 8000;
    x.lost += 8000;
    note(
      s,
      `You ran out of money and borrowed ${money(8000)} from ${cast(s).boss}, who didn’t ask you to sign anything.`,
    );
  }
}
export function habitBirthday(s: Life): Choice | null {
  const h = s.habits;
  if (!h || s.age < 18 || s.age >= s.end || inside(s)) return null;
  const { boss } = cast(s);
  const peer = s.people.peer;
  const once = (key: string) => {
    if (h.seen.length >= 100 || h.seen.includes(key)) return false;
    h.seen.push(key);
    return true;
  };
  const g = h.gambling;
  if (g?.owed && g.owed >= 8000 && yearRoll(s, "habit:collect") < 0.6) {
    const parent = familyParents(s).find((id) => s.people[id].lostAt > s.age);
    return {
      title: `${boss} would like a word`,
      text: `Two people are sitting on your front step. You owe ${boss} ${money(g.owed)} and they’d like to talk about how.`,
      options: {
        ...(s.cash >= g.owed
          ? { "habit:ev:pay": `Pay it all · ${money(g.owed)}` }
          : {}),
        "habit:ev:work": "Offer to work it off",
        ...(parent && s.people[parent].trust >= 40
          ? { "habit:ev:family": `Ask ${s.people[parent].name} for the money` }
          : {}),
        "habit:ev:hide": "Go out the back window",
      },
    };
  }
  if (s.dating && g?.hooked && !g.help && g.lost >= 5000 && once("partner:g"))
    return {
      title: "The holiday account",
      text: `${peer.name} went to book the flights. The account is empty. “Tell me we were robbed.”`,
      options: {
        "habit:ev:admit": "Admit it and get help",
        "habit:ev:robbed": "Say you were robbed",
      },
    };
  const x = h.sex;
  if (s.nsfw && x && x.urge >= 30 && once("clinic"))
    return {
      title: "A message from last month",
      text: "“Hi, awkward one. I’ve tested positive for something and you should get checked. It’s treatable. Sorry.” There are other people you’d have to tell.",
      options: {
        "habit:ev:test": "Get tested and tell everyone",
        "habit:ev:quiet": "Get treated and tell no one",
      },
    };
  for (const kind of ["drink", "drugs"] as const) {
    const clean = h[kind]?.clean;
    if (
      clean === undefined ||
      clean >= s.age ||
      roll(s.seed, "habit:invite:" + kind) >= 0.75 ||
      yearRoll(s, "habit:invite:" + kind) >= 0.18
    )
      continue;
    const id = "habit:use:" + kind;
    const label = substancePlan(s).options[id];
    if (label && once("invite:" + kind + ":" + clean))
      return {
        title: "Just this once",
        text:
          (kind === "drink"
            ? "You’re back at the pub where you won the quiz. Your old team has saved you a chair."
            : "A friend sends you a photo of the party. You recognise the sofa.") +
          " Going back means immediate dependence. " +
          danger(kind),
        options: {
          [id]: label,
          "habit:ev:resist": "Ring someone from the group",
        },
      };
  }
  const back = kinds.find(
    (k) => (k === "gambling" || k === "sex") && h[k]?.clean !== undefined,
  );
  if (
    back &&
    s.age > h[back]!.clean! &&
    yearRoll(s, "habit:tempt") < 0.12 &&
    once("tempt:" + h[back]!.clean)
  )
    return {
      title: "One night won’t hurt",
      text:
        back === "gambling"
          ? "An old friend has a spare seat at a private game. The buy-in is already paid."
          : "An old number lights up your phone at midnight. “You around?”",
      options: {
        ["habit:ev:" + (back === "gambling" ? "slipg" : "slips")]: "Go",
        "habit:ev:resist": "Ring someone from the group",
      },
    };
  return null;
}
function answer(s: Life, id: string): boolean {
  const { boss } = cast(s);
  const peer = s.people.peer;
  const g = s.habits?.gambling;
  switch (id) {
    case "pay":
      if (!g || s.cash < g.owed) return false;
      s.cash -= g.owed;
      g.owed = 0;
      note(s, "You paid. They counted it on your bonnet and wished you luck.");
      return true;
    case "work": {
      if (!g) return false;
      const c = beginCrime(s);
      delete c.left;
      c.jobs++;
      c.last = s.age;
      shift(c, { craft: 10, heat: 14, respect: 6 });
      remember(c, "supply", s.age);
      note(
        s,
        `You drove packages for ${boss} for three months. ${money(g.owed)} was crossed off a list. Your name stayed on it.`,
      );
      g.owed = 0;
      return true;
    }
    case "family": {
      const parent = familyParents(s).find((p) => s.people[p].lostAt > s.age);
      if (!g || !parent) return false;
      const who = s.people[parent];
      who.trust = clamp(who.trust - 35);
      g.owed = 0;
      note(
        s,
        `${who.name} sold the car and never said what they’d been saving for. They gave you the money in an envelope and didn’t come to the door.`,
      );
      return true;
    }
    case "hide":
      if (!g) return false;
      if (yearRoll(s, "habit:hide") < 0.5) {
        s.fitness = clamp(s.fitness - 25);
        s.mood = clamp(s.mood - 12);
        note(
          s,
          "They’d thought of the back window. You had two fingers in a splint until spring, and the debt was the same size.",
        );
      } else
        note(
          s,
          "You slept on a night bus for a week. The debt was still there when you got home. So was a card with a smiley face.",
        );
      return true;
    case "admit":
      if (!g) return false;
      g.help = "group";
      peer.trust = clamp(peer.trust - 10);
      note(
        s,
        `${peer.name} took your bank card and drove you to the Thursday group. They waited in the car.`,
      );
      return true;
    case "robbed":
      peer.trust = clamp(peer.trust - 30);
      if (peer.trust < 30)
        endRelationship(
          s,
          `${peer.name} rang the bank, who read out the names of the casinos. They were gone by the weekend.`,
        );
      else
        note(
          s,
          `${peer.name} opened a new account in their own name and never mentioned the flights again.`,
        );
      return true;
    case "test":
      s.mood = clamp(s.mood - 6);
      if (s.dating) {
        peer.trust = clamp(peer.trust - 25);
        if (s.lovers && !s.lovers.open)
          s.lovers.risk = clamp(s.lovers.risk + 40);
      }
      s.log.push({
        age: s.age,
        text: "You made eleven phone calls in one afternoon. Two people thanked you. A week of tablets fixed the rest.",
        private: "solo",
      });
      return true;
    case "quiet":
      s.mood = clamp(s.mood - 3);
      s.log.push({
        age: s.age,
        text: "You took the tablets and told no one. You still see one of them at the station.",
        private: "solo",
      });
      return true;
    case "slipg":
      feed(s, "gambling", 45);
      return true;
    case "slips":
      feed(s, "sex", 45);
      return true;
    case "resist":
      s.mood = clamp(s.mood + 3);
      note(
        s,
        "You rang someone from the group. They talked about their tomato plants until it passed.",
      );
      return true;
  }
  return false;
}
export function habitStories(s: Life) {
  const h = s.habits;
  if (!h) return [];
  const lines: string[] = [];
  const g = h.gambling;
  if (g && g.lost >= 1000)
    lines.push(`You lost ${money(g.lost)} gambling over your life.`);
  else if (g && g.lost <= -1000)
    lines.push(`You came out ${money(-g.lost)} ahead from gambling.`);
  for (const kind of kinds) {
    const x = h[kind];
    if (!x || (!x.hooked && x.clean === undefined)) continue;
    const name =
      kind === "gambling"
        ? "gambling addiction"
        : kind === "drink"
          ? "alcohol dependence"
          : kind === "drugs"
            ? "drug dependence"
            : s.nsfw
              ? "sex addiction"
              : "a private addiction";
    lines.push(
      x.clean !== undefined
        ? `You recovered from ${name} at ${x.clean}.`
        : `You lived with ${name}.`,
    );
  }
  return lines;
}
