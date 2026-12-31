import type { Life } from "../life";
import { loseJob } from "../justice";
import { leaveHome } from "../homeLife/state";
import { leave as resign } from "../service/state";
import { startAfresh } from "../working/state";
import { clamp, familyParents, faraway, money } from "../relationships/shared";
import { children } from "../relationships/parenting";
import { brood, present, shift } from "../raising/state";
import { retirementAge } from "../retirementWork";
import { income } from "../workload";
import { lately } from "../wording";
import { current, note, places, wins, type Stay } from "./state";

export const dependants = (s: Life) =>
  Number(s.dating && !faraway(s)) +
  Math.max(
    children(s).filter((c) => c.age >= 0 && c.age < 18).length,
    brood(s).filter((c) => present(s, c)).length,
  );
const fullRent = (s: Life, a: Stay) =>
  places[a.place].rent +
  (a.family === "together" ? 200 * dependants(s) : 0) +
  (a.reunion === 3 && s.age < s.people[a.elder!].lostAt ? 250 : 0);
// Nobody abroad gives a stranger a year’s credit. With nothing in the bank and too little coming in,
// you wash up for a bed and your meals, and they take what you’ve got.
export const onFloor = (s: Life) => {
  const a = current(s);
  return (
    !!a &&
    s.cash + (s.bank?.balance ?? 0) < 0 &&
    income(s) < fullRent(s, a) + places[a.place].food
  );
};
export const rent = (s: Life, a: Stay) =>
  onFloor(s) ? Math.round(income(s) / 2) : fullRent(s, a);
export const food = (s: Life, a: Stay) =>
  onFloor(s) ? income(s) - Math.round(income(s) / 2) : places[a.place].food;
export const wage = (a: Stay, rank: number) =>
  Math.round(places[a.place].pay * [0, 1, 1.45, 2.2][rank]);
export function setJob(s: Life, a: Stay, rank: number) {
  a.rank = rank;
  if (s.age >= retirementAge) return;
  loseJob(s);
  if (!rank) {
    delete a.hired;
    return;
  }
  a.hired = s.age;
  s.job = places[a.place].jobs[rank - 1];
  s.pay = wage(a, rank);
}
export function settle(s: Life, a: Stay) {
  leaveHome(s);
  resign(s, "resigned");
  if (s.working) {
    startAfresh(s);
    s.working.due = [];
    s.working.out = { since: s.age, how: "quit" };
  }
  if (s.living) {
    delete s.living.cut;
    delete s.living.role;
  }
  delete s.workload;
  delete s.course;
  delete s.inspection;
  s.home = "Rented room in " + places[a.place].name;
  setJob(s, a, a.rank);
  if (a.family === "apart") {
    if (s.dating) s.people.peer.trust = clamp(s.people.peer.trust - 12);
    for (const c of brood(s).filter((c) => present(s, c)))
      shift(s, c, { warm: -10, trust: -5 });
    note(
      s,
      "You left a stack of dated envelopes on the kitchen table. The first one was opened before you landed.",
      -8,
    );
  }
}
export function returnRoom(s: Life) {
  if (s.age < retirementAge) loseJob(s);
  delete s.workload;
  if (s.living) delete s.living.role;
  s.home = "Temporary room";
}
export function risk(a: Stay) {
  return Math.max(
    6,
    35 - a.alias * 5 - Math.floor(a.roots / 8) - Math.floor(a.contact / 10),
  );
}
export function localYear(s: Life, a: Stay) {
  if (onFloor(s)) {
    s.mood = clamp(s.mood - 3);
    if (!lately(s, "behind the " + places[a.place].shop, 5))
      note(
        s,
        `The money ran out, and so did the landlord’s patience. You’ve got a bed behind the ${places[a.place].shop}, and you wash up for it. Nobody’s lending you anything, which is a sort of kindness.`,
        -4,
      );
  }
  if (a.status === "overstayed" && !a.hidden) {
    setJob(s, a, 0);
    a.hidden = s.age;
  } else if (a.status !== "overstayed") delete a.hidden;
  if (s.age === retirementAge) a.rank = 0;
  if (a.rank === 3) s.skill = clamp(s.skill + 1);
  if (a.family === "apart" && !s.used.includes("abroad:call")) {
    if (s.dating) s.people.peer.closeness = clamp(s.people.peer.closeness - 3);
    for (const c of brood(s).filter((c) => present(s, c)))
      shift(s, c, { warm: -2 });
  }
  if (a.reunion > 0 && a.reunion < 3 && s.age >= s.people[a.elder!].lostAt) {
    note(
      s,
      "The permit arrived after the funeral. The photograph was a good one. You cut it out.",
      -10,
    );
    a.reunion = 0;
    delete a.elder;
  }
  if (a.founder && !a.closed && s.age > a.founder) {
    const bad = wins(
      s,
      "takings",
      Math.max(12, 42 - Math.floor(a.contact / 4)),
    );
    const net = bad ? -4500 : 6000 + 60 * a.roots;
    s.cash += net;
    if (bad && s.cash < 0) {
      a.closed = s.age;
      a.closure = "bank";
      note(
        s,
        "The bank took the " +
          places[a.place].shop +
          ". You watched the auctioneer sell the chairs in pairs.",
        -15,
      );
    } else if (bad || s.age === a.founder + 1)
      note(
        s,
        "The " +
          places[a.place].shop +
          (bad ? " lost " : " cleared ") +
          money(Math.abs(net)) +
          " this year.",
        bad ? -4 : 5,
      );
  }
}
export type Plan = (
  key: string,
  label: string,
  fn: () => void,
  cost?: number,
) => void;
export function projects(s: Life, a: Stay, plan: Plan, home: () => void) {
  const p = places[a.place];
  const undocumented = a.status === "overstayed";
  const legal = !undocumented && a.status !== "visitor";
  const stage = (
    key: "shop" | "welcome" | "alias" | "reunion",
    labels: string[],
    lines: string[],
    cost: number,
    done: () => void,
  ) => {
    const n = a[key];
    if (n >= 3) return;
    plan(
      key,
      labels[n] + " · " + (n + 1) + "/3",
      () => {
        a[key]++;
        note(s, lines[n], 4);
        if (n === 2) done();
      },
      cost,
    );
  };
  if (legal)
    stage(
      "shop",
      [
        "Save a deposit for a " + p.shop,
        "Fit out the " + p.shop,
        "Open the " + p.shop + " · risk $4,500 in a bad year",
      ],
      [
        "You got a key and a lease with a damp corner.",
        "You sanded a counter until you could see your face in it.",
        p.local + " paid for the first two tickets and brought nobody.",
      ],
      1500,
      () => {
        a.founder = s.age;
      },
    );
  if (a.language >= 20)
    stage(
      "welcome",
      [
        "Translate the arrivals board",
        "Take the midnight arrivals shift",
        "Set up a welcome desk",
      ],
      [
        "You pencilled the word for cancelled beside every departure.",
        "A family slept in your hall. All four pairs of shoes pointed towards the door.",
        "You ordered a stamp. It says YOU ARE HERE.",
      ],
      0,
      () => {
        a.host = s.age;
        a.roots = clamp(a.roots + 25);
      },
    );
  if (a.status === "resident" || a.status === "citizen") {
    const elder =
      a.elder ?? familyParents(s).find((k) => s.people[k].lostAt > s.age);
    if (elder && s.people[elder].lostAt > s.age && a.reunion < 3) {
      const who = s.people[elder].name;
      if (a.reunion === 2 && s.people[elder].trust < 45)
        plan("ask", "Ask " + who + " about the move", () => {
          s.people[elder].trust = clamp(s.people[elder].trust + 10);
          note(
            s,
            who + " said no. They want to know who will take the dog.",
            -2,
          );
        });
      else {
        const next: Plan = (key, label, fn, cost) =>
          plan(
            key,
            label,
            () => {
              a.elder = elder;
              fn();
            },
            cost,
          );
        const n = a.reunion;
        next(
          "reunion",
          [
            "Sponsor " + who,
            "Make room for " + who,
            "Bring " + who + " over · $250/mo rent",
          ][n] +
            " · " +
            (n + 1) +
            "/3",
          () => {
            a.reunion++;
            note(
              s,
              [
                "The passport photo took eight attempts.",
                "You gave up the room with the window.",
                who + " arrived with one case. The dog had its own.",
              ][n],
              6,
            );
          },
          800,
        );
      }
    }
  }
  if (a.family === "apart") {
    plan("call", "Keep the Sunday call", () => {
      s.used.push("abroad:call", "peer:chat");
      if (s.dating)
        s.people.peer.closeness = clamp(s.people.peer.closeness + 8);
      for (const c of brood(s).filter((c) => present(s, c)))
        shift(s, c, { warm: 6 });
      note(
        s,
        "You ate breakfast together. At their end it was nearly time for bed.",
        4,
      );
    });
    if (legal && dependants(s))
      plan(
        "join",
        "Bring the family over · $200 each per month",
        () => {
          a.family = "together";
          note(
            s,
            "You stood at the gate holding a sign with your own surname on it.",
            10,
          );
        },
        800 * dependants(s),
      );
  }
  if (!undocumented) return;
  stage(
    "alias",
    ["Try a borrowed name", "Spend a year as Pat", "Keep the name"],
    [
      "You told a stranger to call you Pat. They said that was their name too.",
      "Someone called your old name in a shop. You paid and walked out.",
      "You had a birthday party. Nobody there knew when you were born.",
    ],
    0,
    () => {
      a.aliasSince = s.age;
      s.people.friend.trust = clamp(s.people.friend.trust - 10);
    },
  );
  const floor = onFloor(s);
  const earns = floor ? 4200 : 12 * (p.rent + p.food) + 900;
  plan(
    "casual",
    "Take day work · " + money(earns) + " · risk unpaid wages",
    () => {
      if (wins(s, "underpaid", Math.max(8, 35 - Math.floor(a.contact / 4)))) {
        note(
          s,
          "The foreman drove off with the pay envelopes. Nobody knew their surname.",
          -10,
        );
        return;
      }
      s.cash += earns;
      s.energy = clamp(s.energy - 25);
      note(
        s,
        floor
          ? "You worked wherever a hand went up. All of it went on what you owe."
          : "You worked wherever a hand went up. You made the rent with $900 left.",
        -3,
      );
    },
  );
  plan("union", "Join the night workers’ fund", () => {
    a.contact = clamp(a.contact + 20);
    a.roots = clamp(a.roots + 10);
    note(
      s,
      p.local + " keeps the list of missing wages. It runs to six pages.",
      4,
    );
  });
  if (familyParents(s).some((k) => s.people[k].lostAt === s.age))
    plan(
      "funeral",
      "Risk a clandestine return for the funeral · lose your room and right to return",
      () => {
        a.funeral = s.age;
        home();
        note(
          s,
          "You came in at the back as the last hymn finished. Somebody had kept a seat.",
          -12,
        );
      },
    );
}
export function localBudget(s: Life) {
  const a = current(s);
  if (!a) return "";
  return (
    s.job +
    " · " +
    money(income(s)) +
    " after tax, " +
    (onFloor(s)
      ? "and a bed behind the " +
        places[a.place].shop +
        " in return for washing up. You won’t run up any more debt, and nobody will rent you a room until you’re out of it or in work."
      : money(rent(s, a)) +
        " rent and " +
        money(food(s, a)) +
        " basic living costs per month.")
  );
}
