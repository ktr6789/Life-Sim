import type { Life } from "../life";
import { clamp, farmhouse, money, spendEnergy } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { atHome } from "../homeLife/state";
import { vary } from "../wording";
import { farmer } from "./kinds";
import {
  add,
  available,
  chance,
  equity,
  finish,
  helped,
  landless,
  mixed,
  note,
  offend,
  pay,
  percent,
  wage,
  wins,
  working,
  worth,
  type Plan,
} from "./state";

const grown = {
  good: [0.2, 0.42, 0.65, 0.85, 1],
  // Oaks take as long as they take.
  slow: [0, 0, 0.35, 0.8, 1],
  bad: [0.35, 0.5, 0.7, 0.85, 1],
};
export const manners: Record<
  Plan,
  {
    label: string;
    odds: number;
    win: number;
    lose: number;
    soil: number;
    tire: number;
  }
> = {
  rest: {
    label: "Leave it fallow",
    odds: 0,
    win: 0,
    lose: 0,
    soil: 10,
    tire: 0,
  },
  soft: {
    label: "Go gently",
    odds: 8,
    win: 0.65,
    lose: 0.7,
    soil: 5,
    tire: 8,
  },
  usual: {
    label: "Work it as it comes",
    odds: 0,
    win: 1,
    lose: 1,
    soil: 0,
    tire: 14,
  },
  hard: {
    label: "Push everything",
    odds: -10,
    win: 2,
    lose: 1.35,
    soil: -6,
    tire: 24,
  },
};
// What a year like this one could do. The same numbers are shown and rolled.
export function outlook(s: Life, plan: Plan = s.land!.on!.plan) {
  const l = s.land!;
  const o = l.on!;
  const k = farmer(o.kind);
  const m = manners[plan];
  const fields = !landless(o);
  const size =
    (1 + 0.35 * (o.blocks - 1)) *
    m.win *
    // A partner, or a partner’s family, has a share of whatever happens.
    (l.hand.as === "partner" || o.way === "married" ? 0.6 : 1);
  const loss = (size / (m.win || 1)) * m.lose;
  const table = o.kind === "truffle" ? grown.slow : grown.good;
  const round = (n: number) => Math.round(n / 100) * 100;
  return {
    odds: percent(
      k.odds +
        m.odds +
        (l.craft - 40) * 0.2 +
        (fields ? (o.soil - 50) * 0.25 - o.dry * 8 : 0) +
        (helped(s) ? 8 : 0) -
        (working(s) && !helped(s) && s.workload?.hours !== 30 ? 8 : 0) +
        (s.used.includes("land:do:graft") ? 8 : 0) -
        (fields && drivesOut(s) ? 6 : 0),
    ),
    win: round((k.good * table[o.step] * size * o.price) / 100),
    lose: round(
      k.bad *
        grown.bad[o.step] *
        loss *
        (s.used.includes("land:do:insure") ? 0.5 : 1),
    ),
  };
}
// Things go wrong on a farm at night, and you’re in town.
export const drivesOut = (s: Life) => s.home !== farmhouse && !helped(s);
export const interest = (debt: number) => Math.round(debt * 0.06);
export const principal = (debt: number) =>
  Math.min(debt, Math.max(1000, Math.round(debt * 0.04)));
// Somebody who does nothing else eats what’s lying about. The house has its own costs now.
export const livingOff = (s: Life) => {
  const o = s.land?.on;
  return o &&
    !landless(o) &&
    s.home === farmhouse &&
    s.pay === 0 &&
    s.age < retirementAge &&
    !atHome(s) &&
    o.plan !== "rest"
    ? Math.round((5000 * (0.4 + 0.15 * o.step)) / 100) * 100
    : 0;
};
const cheer = {
  cattle: 0,
  bees: 2,
  truffle: 1,
  ostrich: 1,
  vines: 0,
  coop: 0,
  small: 4,
  poach: 2,
  guns: -1,
};

// What any farm’s year can come to, whatever it’s growing.
const common = {
  good: [
    "You were asked how it was going, and you said “mustn’t grumble”, which up here is a sort of scream of joy.",
    "Nothing broke. You kept going out to look at things, in case, and they went on not being broken.",
    "You had the hay in on the Friday, and it rained on the Saturday, and you stood in the doorway of the barn with your arms folded.",
    "You’ve bought a new hat. It’s been noticed.",
  ],
  bad: [
    "The tractor died in the far field. You’ve had to go round it ever since. There’s a bird in the seat.",
    "It rained when it shouldn’t, and then it didn’t when it should. You’ve written to nobody about it.",
    "You worked harder than you ever have, for less than nothing. You’ve looked at it from both ends, and it’s the same.",
    "Something got into the feed. You’d rather not say what, and you’ve gone off soup.",
    "You did the accounts in April. You did them again in May, in a different pen.",
  ],
};
const skies = {
  dry: [
    "It hasn’t rained since the winter. People have started to say “it’ll come” in a particular voice.",
    "The rain’s stopped. You can hear the ground ticking at night, like a car that’s been switched off.",
    "There’s a crack in the top field that you could post a letter in. The sky’s a very beautiful blue, and nobody’s mentioned it.",
  ],
  wet: [
    "The drought broke on a Sunday. Nobody went in. You could hear people laughing, on farms that you can’t see from yours.",
    "It rained. You lay in bed and listened to it on the roof, and couldn’t have told anybody what you were crying about.",
    "It came down for three days. You went and stood in the yard in your socks.",
  ],
};
// Runs once each birthday, before the year’s used activities are cleared.
export function landYear(s: Life) {
  const l = s.land;
  if (!l || s.age >= s.end) return;
  l.baron.grip = add(l.baron.grip, Math.floor(chance(s, "grip") * 5));
  const o = l.on;
  if (!o) {
    l.craft = Math.max(10, l.craft - 1);
    return;
  }
  if (!available(s)) return away(s);
  if (o.empty) {
    o.empty = 0;
    note(
      s,
      landless(o)
        ? "The wood knew you straight away."
        : `You’re back at ${o.name}. The key was where you’d left it. The weeds had been given to understand that you weren’t coming.`,
    );
  }
  const k = farmer(o.kind);
  const { odds, win, lose } = outlook(s);
  const won = wins(s, "year", odds);
  const rest = o.plan === "rest";
  const came = rest ? 0 : won ? win : -lose;
  const wages = l.hand.as === "in" ? wage : 0;
  const due = interest(o.debt);
  const back = o.debt ? principal(o.debt) : 0;
  o.debt -= back;
  o.made += came - wages - due;
  const keep = livingOff(s);
  const short = pay(s, wages + due + back - came - keep);
  if (o.debt <= 0 && back)
    note(
      s,
      `You paid off the last of the loan on ${o.name}. You went out and stood on it.`,
    );

  const m = manners[o.plan];
  spendEnergy(s, Math.round(m.tire * (helped(s) ? 0.6 : 1)));
  s.mood = clamp(s.mood + cheer[o.kind] + (rest ? 1 : won ? 3 : -4));
  s.fitness = clamp(
    s.fitness + (rest ? 0 : o.plan === "hard" && s.age > 60 ? -1 : 1),
  );
  if (o.plan === "hard" && s.dating)
    s.people.peer.trust = add(s.people.peer.trust, -2);
  l.craft = add(l.craft, l.craft < 60 ? 2 : l.craft < 85 ? 1 : 0);
  l.bank.faith = add(l.bank.faith, (won || rest ? 2 : -4) - (short ? 8 : 0));
  l.foe.feud = add(l.foe.feud, o.owed ? 3 : -1);
  if (!rest || short) {
    const net = came - wages - due - back;
    note(
      s,
      (rest
        ? "The fields had a year off."
        : vary(s, [
            ...(won ? k.lines.good : k.lines.bad),
            ...(landless(o) ? [] : won ? common.good : common.bad),
            ...(landless(o) || !won
              ? []
              : [
                  s.dating
                    ? `There was a day in May when it all came right at once. You ran in to tell ${s.people.peer.name}, who’d seen it from the window, and had put the kettle on.`
                    : "There was a day in May when it all came right at once. You didn’t have anybody to tell, so you told the tractor.",
                ]),
          ])) +
        ` ${net >= 0 ? `It left you ${money(net)}` : `It cost you ${money(-net)}`}${wages && due ? ", after wages and the bank" : wages ? ", after wages" : due ? ", after the bank" : ""}.` +
        (short
          ? ` ${money(short)} of it went on ${["squat", "married"].includes(o.way) ? "the slate next door" : "the loan"}.`
          : "") +
        (keep ? " You’d eaten what there was." : ""),
    );
  }
  if (o.kind === "poach" && !rest)
    offend(s, "theft", o.plan === "hard" ? 5 : 2);
  if (!landless(o)) {
    o.soil = add(o.soil, m.soil);
    weather(s);
  }
  const drift = (chance(s, "price") - 0.5) * 2 * k.swing;
  o.price = Math.round(
    Math.min(300, Math.max(20, o.price + drift + (100 - o.price) * 0.25)),
  );
  if (l.hand.as === "in") {
    l.hand.bond = add(l.hand.bond, -2);
    if (l.hand.bond < 15) {
      l.hand.as = "gone";
      note(
        s,
        `${l.hand.name} has gone. The bed was made, and the bucket was turned over, and there wasn’t a note. It’s not as if you’d have needed one.`,
      );
    }
  }
  if (!landless(o)) hold(s);
}
function weather(s: Life) {
  const o = s.land!.on!;
  if (!o.dry) {
    if (chance(s, "dry") < 0.2) {
      o.dry = 1;
      note(s, vary(s, skies.dry));
    }
    return;
  }
  if (chance(s, "dry") < 0.45) {
    o.dry = 0;
    o.soil = add(o.soil, 4);
    note(s, vary(s, skies.wet));
  } else o.dry = Math.min(20, o.dry + 1);
}
// Who’s got a better claim to it than you have?
function hold(s: Life) {
  const l = s.land!;
  const o = l.on!;
  const soon = (key: string) => {
    if (!l.due.some((d) => d.key === key) && l.due.length < 30)
      l.due.push({ key, age: s.age });
  };
  if (o.way === "squat") {
    if (s.age - o.from >= 12) {
      o.way = "earned";
      note(
        s,
        `You’ve been squatting at ${o.name} for twelve years, and nobody’s ever asked you to leave. The law’s given up, and says that it’s yours. You put a new lock on, from your own side.`,
      );
    } else if (
      mixed(s) &&
      !l.seen.includes("nephew") &&
      chance(s, "nephew") < 0.13
    )
      soon("nephew");
    return;
  }
  if (o.way === "married" || !o.debt) return;
  if (l.bank.faith > 10 && o.debt + o.owed <= worth(s) * 1.15) return;
  if (mixed(s)) {
    soon("closing");
    return;
  }
  // Without a story mix nobody turns up uninvited, so the bank only writes.
  const { name } = o;
  finish(s, "foreclosed");
  note(
    s,
    `The bank wrote to say that ${name} was theirs. It was a very short letter. You’d been expecting a longer one.`,
  );
}
function away(s: Life) {
  const l = s.land!;
  const o = l.on!;
  if (landless(o)) {
    finish(s, "walked");
    note(
      s,
      o.kind === "poach"
        ? "The wood got on without you. There’s a new notice up, and nobody to laugh at it."
        : "Nineteen farms have had to find somebody else. You’ve left them the instructions. The first one’s “Shut your eyes”.",
    );
    return;
  }
  o.empty = Math.min(10, o.empty + 1);
  o.soil = add(o.soil, helped(s) ? -1 : 3);
  if (o.way !== "squat" && o.way !== "married")
    o.debt = Math.min(400000, o.debt + interest(o.debt));
  if (o.empty === 1)
    note(
      s,
      helped(s)
        ? `${l.hand.name} is looking after ${o.name} while you’re away. There’s a letter once a month. It’s always one line, and the line’s always “All right here.”`
        : `There’s nobody at ${o.name}. ${l.foe.as === "next" ? `${l.foe.name} has been seen feeding the animals, and has denied it.` : "Somebody’s been feeding the animals, and nobody will say who."}`,
    );
  if (o.empty >= (helped(s) ? 8 : 3)) {
    const { name } = o;
    const got = Math.round(equity(s) * 0.5);
    s.cash += got;
    finish(s, "lost");
    note(
      s,
      `You’d been gone too long. ${name} was sold without you${got ? `, for less than it was worth, and ${money(got)} of it was sent on` : ""}. They sent an inventory. Under “animals” it says “some”.`,
    );
  }
}
