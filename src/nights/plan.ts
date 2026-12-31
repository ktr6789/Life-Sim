import type { Choice, Life } from "../life";
import { loseJob } from "../justice";
import { money, spendEnergy } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { careers } from "../careers";
import { isBranch } from "../service/state";
import { shunned, startAfresh } from "../working/state";
import { candidate } from "./scenes";
import {
  add,
  aliases,
  aliasOf,
  buildingPrice,
  buildingWorth,
  canFull,
  chance,
  clients,
  deed,
  did,
  finish,
  hourEnergy,
  hourNames,
  kindIds,
  kinds,
  later,
  mixed,
  paused,
  plainly,
  prices,
  projectIds,
  projects,
  rank,
  ruleIds,
  rules,
  setWage,
  starts,
  tell,
  whys,
  type Alias,
  type End,
  type Kind,
  type Nights,
  type Project,
  type Why,
} from "./state";
import { learn, nameOf, outToTown, unaware } from "./who";

const sections = {
  rules: ["The list on the fridge", ""],
  hours: ["How much of it you do", "How much private work you do"],
  work: ["This year’s one big push", "Rest"],
  knows: ["Who knows", "Who knows about it"],
  money: ["The money", "The money"],
  bigger: ["Something bigger than you", ""],
  out: ["Ways out", "Stopping"],
} as const;
type Section = keyof typeof sections;
type Deal = {
  section: Section;
  label: string;
  // What it’s called with the switch off. Without one it isn’t offered.
  plain?: string;
  run: () => void;
  // Goes back to the same page afterwards.
  stay?: true;
};

function leaveJob(s: Life) {
  if (s.age >= retirementAge || !s.pay) return;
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
}
const fresh = (kind: Kind): Partial<Nights> => ({
  kind,
  fee: kind === "floor" ? 320 : 0,
  book: kind === "company" ? ["thursday"] : [],
  crowd: kind === "page" ? 40 : 0,
  price: 0,
  staff: kind === "house" ? 4 : 0,
  cut: 35,
});
export function start(s: Life, kind: Kind, why: Why, alias: Alias) {
  if (kind === "house") s.cash -= buildingPrice;
  s.nights = {
    kind,
    why,
    alias,
    from: s.age,
    years: 0,
    made: 0,
    hours: 1,
    wage: 0,
    name: why === "good" ? 22 : 10,
    strain: why === "rent" ? 25 : why === "curious" ? 0 : 10,
    heat: alias === "own" ? 15 : 5,
    mates: why === "friend" ? 45 : 28,
    rules: {},
    knows: [],
    books: "straight",
    owed: 0,
    held: 0,
    fee: 0,
    book: [],
    crowd: 0,
    price: 0,
    staff: 0,
    cut: 35,
    seen: [],
    due: [],
    deeds: [],
    ...fresh(kind),
  };
  if (why === "rent") s.cash += 1500;
  if (mixed(s)) later(s, "ludmila1", 1);
  setWage(s);
  tell(s, kinds[kind].line + " " + whys[why].line, "You took up private work.");
}
// One thing a year that you put your back into.
function pushes(s: Life): [key: string, deal: Omit<Deal, "section">][] {
  const n = s.nights!;
  const list: [string, Omit<Deal, "section">][] = [];
  const push = (
    key: string,
    energy: number,
    cash: number,
    label: string,
    run: () => void,
    plain?: string,
  ) => {
    if (n.did === s.age || s.energy < energy || (cash && s.cash < cash)) return;
    const costs =
      (cash ? money(cash) + " · " : "") + (energy ? energy + " energy" : "");
    const tail = costs ? " · " + costs.replace(/ · $/, "") : "";
    list.push([
      key,
      {
        label: label + tail,
        ...(plain ? { plain: plain + tail } : {}),
        run: () => {
          n.did = s.age;
          spendEnergy(s, energy);
          s.cash -= cash;
          run();
        },
      },
    ]);
  };
  const odds = (key: string, chanceOf: number) =>
    chance(s, "push:" + key) * 100 < chanceOf;
  const say = (text: string, mood = 0) =>
    tell(s, text, "You got on with it.", mood);
  const grow = (by: number) => add(n, "name", by * (1 - n.name / 115));
  const lead = Math.round(Math.min(88, 40 + n.name / 3));
  const together = Math.round(Math.min(88, 22 + n.mates * 0.7));
  if (n.hours) {
    const pause = Math.min(Math.max(0, s.cash), Math.max(0, n.wage));
    push(
      "rest",
      0,
      0,
      `Take a month off · lose ${money(pause)}, strain −22`,
      () => {
        s.cash -= pause;
        add(n, "strain", -22);
        tell(
          s,
          "You took a month off. You went to bed at ten. You heard a bird.",
          "You took a month off.",
          4,
        );
      },
      `Take a month off · lose ${money(pause)}, strain −22`,
    );
  }
  if (!n.hours) return list;
  switch (n.kind) {
    case "floor":
      push(
        "lesson",
        12,
        0,
        "Learn something from Ludmila · standing up, colleagues’ trust +4",
        () => {
          grow(11);
          add(n, "mates", 4);
          say(
            "Ludmila taught you to walk. It took three months. You’d been under the impression that you could.",
          );
        },
      );
      push(
        "friday",
        14,
        0,
        `Go for the Friday spot · ${lead}% to get it, standing up`,
        () => {
          if (odds("friday", lead)) {
            grow(18);
            add(n, "heat", 4);
            say(
              "You got the Friday. There’s a poster. You’re the third name down, and it’s spelled right.",
              5,
            );
          } else {
            add(n, "strain", 6);
            say(
              "The Contessa got the Friday. She let you carry it for her, in a manner of speaking. It was a hat stand.",
              -3,
            );
          }
        },
      );
      if (!did(n, "coop") && n.fee > 120)
        push(
          "fee",
          10,
          0,
          `Haggle over the house fee, now ${money(n.fee)} a month · ${together}%, better odds the more they trust you`,
          () => {
            if (odds("fee", together)) {
              n.fee = Math.max(100, n.fee - 90);
              say(
                "You all went in together. Tranter looked for the person at the front, and there wasn’t one. The fee’s come down.",
                3,
              );
            } else {
              n.fee = Math.min(1500, n.fee + 40);
              say(
                "Tranter heard you out. Then he put up a notice about hearing people out, and the fee.",
                -3,
              );
            }
          },
        );
      push(
        "cover",
        14,
        0,
        "Cover for somebody who’s ill · $350, colleagues’ trust +10, strain +5",
        () => {
          s.cash += 350;
          add(n, "mates", 10);
          add(n, "strain", 5);
          say(
            "You did her set and yours. For one night you were a double act with nobody.",
          );
        },
      );
      break;
    case "company": {
      const next = candidate(s);
      if (next && n.book.length < 4) {
        const asked = did(n, "asked:" + next);
        const { name, about, rate, ref } = clients[next];
        push(
          "meet",
          8,
          0,
          `Take on ${name} · ${money(rate)} a month before tax. ${about}.${asked ? " " + ref : ""}`,
          () => {
            n.book.push(next);
            say(
              `${name} is in the book now. ${asked ? ref : "Nobody’s told you anything about them. You didn’t ask."}`,
            );
          },
        );
        if (!asked)
          push(
            "ask",
            5,
            0,
            `Ask Ludmila about ${name} first · takes this year’s push`,
            () => {
              deed(s, "asked:" + next);
              add(n, "mates", 3);
              say(ref);
            },
          );
      }
      push(
        "papers",
        12,
        0,
        "Read every newspaper, every day · standing up",
        () => {
          grow(13);
          say(
            "You can now talk about fish quotas, jazz, the bond market and other people’s sons. You’ve been rebooked by a man who only wanted the fish.",
          );
        },
      );
      break;
    }
    case "page":
      push(
        "daily",
        16,
        0,
        "Post every single day · more subscribers, strain +7, exposure +4",
        () => {
          n.crowd = Math.min(9000, Math.round(n.crowd * 1.4) + 70);
          grow(6);
          add(n, "strain", 7);
          add(n, "heat", 4);
          say(
            "You posted three hundred and sixty-five times. By August you were posting about posting.",
          );
        },
      );
      push(
        "pair",
        12,
        0,
        `Do a week with somebody bigger than you · ${lead}% it catches`,
        () => {
          add(n, "mates", 5);
          if (odds("pair", lead)) {
            n.crowd = Math.min(9000, Math.round(n.crowd * 1.7) + 40);
            say(
              "Her people came over to have a look at you, and forgot to go home.",
              4,
            );
          } else say("It was a very nice week. Her people liked her.");
        },
      );
      push("notices", 4, 300, "Have copies taken down · exposure −20", () => {
        add(n, "heat", -20);
        say(
          "You had forty-one copies taken down. One of them was by a school for photographers. They’d been using you for shadows.",
        );
      });
      for (const p of [0, 1, 2] as const)
        if (p !== n.price)
          push(
            "price" + p,
            0,
            0,
            `Charge ${money(prices[p])} a month · now ${money(prices[n.price])}. ${p > n.price ? "Some will leave" : "More will come"}`,
            () => {
              n.crowd = Math.min(
                9000,
                Math.round(
                  n.crowd *
                    [
                      [1, 0.62, 0.36],
                      [1.35, 1, 0.6],
                      [1.8, 1.35, 1],
                    ][n.price][p],
                ),
              );
              n.price = p;
              say(
                `You changed the price to ${money(prices[p])}. One person wrote to say that it was about time. He didn’t say which way he meant.`,
              );
            },
          );
      break;
    case "line":
      push(
        "three",
        14,
        0,
        "Take the three o’clock slot · $900, standing up, strain +6",
        () => {
          s.cash += 900;
          grow(12);
          add(n, "strain", 6);
          say(
            "Nobody rings at three o’clock to be cheered up. They ring to check. You said, “I’m here,” four thousand times.",
          );
        },
      );
      push("hangup", 6, 0, "Learn how to hang up · strain −14", () => {
        add(n, "strain", -14);
        say(
          "“Mind how you go,” you say, and then you put it down. It took you all year to learn to do the second half.",
        );
      });
      push(
        "train",
        10,
        0,
        "Sit in with the new ones · standing up, colleagues’ trust +9",
        () => {
          grow(7);
          add(n, "mates", 9);
          say(
            "You showed somebody how to leave a silence alone. He asked if it was part of the job. You said that it was most of it.",
          );
        },
      );
      break;
    case "house":
      if (n.staff < 16)
        push("hire", 10, 1500, `Take on two more · you have ${n.staff}`, () => {
          n.staff = Math.min(16, n.staff + 2);
          add(n, "strain", 3);
          say(
            "You saw nine people, and the papers of all nine. You took a trapeze artist and a chartered accountant. They were both for the stage.",
          );
        });
      push(
        "doors",
        6,
        2200,
        "New fire doors, a proper dressing room and a kettle · standing up, colleagues’ trust +12",
        () => {
          grow(8);
          add(n, "mates", 12);
          say(
            "There’s a dressing room, and it’s got a door, and the door’s got a lock, and the lock’s on the inside.",
          );
        },
      );
      push(
        "open",
        12,
        0,
        "Throw an open day for the street · standing up, exposure +6",
        () => {
          grow(14);
          add(n, "heat", 6);
          say(
            "They came to see what it was like. It was like a room with chairs in. You sold a great deal of tea.",
          );
        },
      );
      if (!did(n, "coop"))
        for (const cut of [20, 35, 50] as const)
          if (cut !== n.cut)
            push(
              "cut" + cut,
              0,
              0,
              `Keep ${cut}% of what they make · now ${n.cut}%`,
              () => {
                add(n, "mates", cut < n.cut ? 14 : -18);
                n.cut = cut;
                say(
                  cut === 20
                    ? "You take a fifth now. Nobody believed the sheet. Rochelle held it up to the light."
                    : cut === 35
                      ? "It’s about a third. It’s about what everybody else takes. Everybody else says so too."
                      : "You take half. You told them that it was the boiler. They all looked at the boiler.",
                );
              },
            );
  }
  return list;
}
const steps: Record<
  Project,
  [label: string, cost: number, odds: (s: Life) => number, line: string][]
> = {
  coop: [
    [
      "Get everybody in one room",
      0,
      (s) => 30 + s.nights!.mates * 0.7,
      "They all came. It took four hours to agree on the biscuits, and ten minutes to agree on the rest.",
    ],
    [
      "Find the money",
      9000,
      (s) => 40 + s.nights!.name * 0.4,
      "The credit union above the wool shop said yes. The wool shop put in fifty dollars of its own.",
    ],
    [
      "Get the keys",
      2500,
      (s) => 40 + s.nights!.mates * 0.5,
      "You all signed. There were twenty-two signatures, and nine of them had never used that name on paper before.",
    ],
  ],
  safe: [
    [
      "Find a flat with two doors",
      5000,
      () => 75,
      "It’s above a launderette. It’s warm, it’s noisy, and there’s one door on the street and one on the yard.",
    ],
    [
      "Get the right numbers",
      0,
      (s) => 45 + s.nights!.mates * 0.4,
      "You’ve got a doctor, a solicitor, a locksmith, a tired woman at the police who picks up, and Rosalba, who used to be a nun and can drive anything.",
    ],
    [
      "Turn the phone on",
      1200,
      () => 80,
      "It rang on the second night. You said, “Where are you?” and she said, “I don’t know,” and you both worked it out.",
    ],
  ],
  law: [
    [
      "Write down what’s wrong with it",
      0,
      () => 82,
      "It came to nine pages. As it stands, it’s illegal to be safe, and legal to be alone. You put that first.",
    ],
    [
      "Find a politician who’ll be seen with you",
      0,
      (s) =>
        38 +
        (s.politics?.party && s.politics.party !== "none" ? 30 : 0) +
        s.nights!.name * 0.2,
      "She met you in a car park, and then in a café, and then on the steps with everybody looking. It took a year to get from the car park to the steps.",
    ],
    [
      "Give evidence, in your own name",
      500,
      () => 78,
      "They’d given you ten minutes. You had a glass of water, and seven people who’d never met you all looking at their papers. You began with Ilona’s bus stop, without the name. By the end they’d stopped looking at their papers.",
    ],
    [
      "The vote",
      0,
      (s) =>
        26 +
        s.nights!.name * 0.3 +
        (did(s.nights!, "ashby’s folder") ? 14 : 0) +
        (s.politics ? s.politics.voice * 0.25 : 0),
      "It passed by six. Constance Ashby was in the gallery, with her folder shut.",
    ],
  ],
};
export const stepOdds = (s: Life, kind: Project, step: number) =>
  Math.round(Math.min(90, steps[kind][step][2](s)));

// A straight job has to be there to be got.
const hiring = (s: Life) =>
  s.pay > 0 ||
  (s.job === "Unemployed" &&
    !!careers[s.track]?.[s.rank] &&
    !isBranch(s.track) &&
    !shunned(s) &&
    !paused(s));

export function deals(s: Life, appoint?: (s: Life) => void): Map<string, Deal> {
  const n = s.nights!;
  const all = new Map<string, Deal>();
  const offer = (key: string, deal: Deal) => all.set("nights:do:" + key, deal);
  for (const who of unaware(s)) {
    if (!n.years && who === "town") continue;
    if (s.energy < 5) break;
    const name = nameOf(s, who)!;
    offer("tell:" + who, {
      section: "knows",
      label: `Tell ${name}${who === "town" ? ". It can’t be taken back" : ""} · 5 energy`,
      plain: `Tell ${name} about your private work · 5 energy`,
      run: () => {
        spendEnergy(s, 5);
        if (s.nsfw)
          tell(
            s,
            who === "town"
              ? "You put it up yourself, with your name on it, at nine in the morning, and turned your phone over."
              : `You told ${name}. You’d practised it, and then it came out in the wrong order.`,
            "",
          );
        learn(s, who, "told");
      },
    });
  }
  if (n.owed)
    if (s.cash >= n.owed)
      offer("pay", {
        section: "money",
        label: `Pay the tax you never mentioned · ${money(n.owed)}`,
        plain: `Pay the tax you owe on it · ${money(n.owed)}`,
        run: () => {
          s.cash -= n.owed;
          plainly(
            s,
            `You paid ${money(n.owed)} in tax that you’d never mentioned.`,
            3,
          );
          n.owed = 0;
          n.due = n.due.filter((d) => d.key !== "taxman");
        },
      });
  if (n.end) {
    if (
      ["straight", "quiet", "burnt", "book"].includes(n.end.how) &&
      s.age <= kinds[n.kind].oldest &&
      starts(s, n.kind)
    )
      offer("back", {
        section: "out",
        label: `Go back to it${n.kind === "house" ? " · " + money(buildingPrice) : ""}`,
        run: () => {
          if (n.kind === "house") s.cash -= buildingPrice;
          n.due = n.due.filter((d) => !d.key.startsWith("after:"));
          delete n.end;
          const kept = n.kind;
          Object.assign(n, fresh(kept));
          n.hours = 1;
          n.name = Math.round(n.name * 0.6);
          deed(s, "back");
          tell(
            s,
            "You went back. Your hook was still there. Somebody had kept a coat on it, so that nobody would ask.",
            "You took up private work again.",
          );
        },
      });
    return all;
  }
  for (const id of ruleIds) {
    const r = n.rules[id];
    offer("rule:" + id, {
      section: "rules",
      stay: true,
      label: r
        ? `Cross out “${rules[id].text}” · kept ${r.kept}, bent ${r.broke}`
        : `Write “${rules[id].text}” · about ${Math.round((id === "face" && n.kind === "page" ? 0.2 : rules[id].cost) * 100)}% off your pay, ${rules[id].keeps}`,
      run: () => {
        if (r) delete n.rules[id];
        else n.rules[id] = { since: s.age, kept: 0, broke: 0 };
      },
    });
  }
  for (const h of [0, 1, 2, 3] as const) {
    if (h === n.hours || (h === 3 && !canFull(s))) continue;
    const quits = h === 3 && s.pay > 0 && s.age < retirementAge;
    const terms = `${h ? ` · ${hourEnergy[h]} energy each year` : " · no pay, and a rest"}${quits ? ", leave your job" : ""}`;
    offer("hours:" + h, {
      section: "hours",
      label: hourNames[h] + terms,
      plain: hourNames[h] + terms,
      run: () => {
        if (quits) leaveJob(s);
        n.hours = h;
        tell(
          s,
          [
            "You told them that you’d not be in for a while. Nobody asked why. It’s that sort of place.",
            "You do a night here and there. It’s like having a very odd allotment.",
            "You do half the week. The other half of the week, you sleep off the half.",
            quits
              ? "You handed in your notice at the day job. They asked where you were going. You said, “Nights.”"
              : "It’s what you do now. You’ve bought proper curtains.",
          ][h],
          [
            "You stopped your private work for now.",
            "You do a little private work now and then.",
            "You spend half the week on private work.",
            "Private work is your job now.",
          ][h],
        );
      },
    });
  }
  for (const [key, deal] of pushes(s))
    offer("push:" + key, { section: "work", ...deal });
  if (n.kind === "company")
    for (const id of n.book)
      offer("drop:" + id, {
        section: "work",
        label: `Stop seeing ${clients[id].name}. No reason given`,
        run: () => {
          n.book = n.book.filter((k) => k !== id);
          deed(s, "dropped:" + id);
          tell(
            s,
            `You told ${clients[id].name} that you wouldn’t be available. You didn’t say when. You didn’t say sorry.`,
            "",
            2,
          );
        },
      });
  if (n.did !== s.age && n.years >= 1 && s.energy >= 10)
    for (const kind of kindIds)
      if (kind !== n.kind && starts(s, kind))
        offer("as:" + kind, {
          section: "work",
          label: `${kinds[kind].label} instead · ${kind === "house" ? money(buildingPrice) + ", " : ""}10 energy, some of your standing${buildingWorth(n) ? `, and sell the Nightjar for ${money(buildingWorth(n))}` : ""}`,
          run: () => {
            s.cash += buildingWorth(n) - (kind === "house" ? buildingPrice : 0);
            spendEnergy(s, 10);
            n.did = s.age;
            n.name = Math.round(n.name * 0.6);
            Object.assign(n, fresh(kind));
            deed(s, "was:" + kind);
            tell(
              s,
              kinds[kind].line,
              "You changed the sort of private work you do.",
            );
          },
        });
  const swap = n.books === "straight" ? "cash" : "straight";
  offer("books:" + swap, {
    section: "money",
    label:
      swap === "cash"
        ? "Stop declaring it · keep the tax, and hope · they do write"
        : "Declare it from now on · less each month, and you sleep",
    plain:
      swap === "cash"
        ? "Stop declaring it to the tax office"
        : "Declare it from now on",
    run: () => {
      n.books = swap;
      tell(
        s,
        swap === "cash"
          ? "You bought a biscuit tin. You didn’t buy it for biscuits."
          : "You registered. There’s a code for it. The code is between “acrobat” and “undertaker”.",
        swap === "cash"
          ? "You stopped declaring your private work."
          : "You declare your private work now.",
      );
    },
  });
  const big = n.big;
  if (!big)
    for (const id of projectIds) {
      if (
        did(n, id) ||
        n.years < 2 ||
        (id === "coop" && n.kind === "page" && n.mates < 40)
      )
        continue;
      offer("big:" + id, {
        section: "bigger",
        label: `${projects[id].name} · ${steps[id].length} steps, one a year`,
        run: () => {
          n.big = { kind: id, step: 0 };
          tell(
            s,
            {
              coop: "You said it out loud, in the dressing room, as a joke. “Why don’t we just own it?” Nobody laughed. Ludmila put down her knitting.",
              safe: "Somebody had nowhere to go tonight, and you all stood there looking for a number to give her, and there wasn’t one. So it’ll have to be yours.",
              law: "You read the law. It didn’t take long. It had been written by somebody who’d heard about it from a friend.",
            }[id],
            "",
          );
        },
      });
    }
  else {
    const [label, cost, , line] = steps[big.kind][big.step];
    const chanceOf = stepOdds(s, big.kind, big.step);
    if (n.did !== s.age && s.energy >= 15 && s.cash >= cost)
      offer("step", {
        section: "bigger",
        label: `${label} · ${chanceOf}% · 15 energy${cost ? ", " + money(cost) : ""}${big.kind === "law" && big.step === 2 && !outToTown(s) ? " · everybody will know" : ""}`,
        run: () => {
          n.did = s.age;
          spendEnergy(s, 15);
          s.cash -= cost;
          if (chance(s, "step") * 100 >= chanceOf) {
            add(n, "strain", 4);
            tell(
              s,
              {
                coop: "It fell through. Somebody’s cousin had been told, and he’d told Tranter. You’ll try again.",
                safe: "It fell through. The landlord asked what it was for, and you’re not a good enough liar on the telephone.",
                law:
                  big.step === 3
                    ? "It lost by four. They’ve said that it can come back next year. So have you."
                    : "It got as far as a drawer. You’ve found out which drawer.",
              }[big.kind],
              "",
              -4,
            );
            return;
          }
          tell(s, line, "", 5);
          add(n, "name", 3);
          if (big.kind === "law" && big.step === 2)
            learn(s, "town", "told", 10);
          big.step++;
          if (big.step < steps[big.kind].length) return;
          deed(s, big.kind);
          delete n.big;
          add(n, "mates", 15);
          if (big.kind === "coop" && n.kind === "house") {
            n.cut = 20;
            s.cash += 25000;
            tell(
              s,
              `They bought the building from you, for ${money(25000)} and a chair for life. You’re on the rota for the bins.`,
              "",
            );
          }
          tell(s, projects[big.kind].done, "", 8);
        },
      });
    offer("drop", {
      section: "bigger",
      label: "Let it go",
      run: () => {
        delete n.big;
        tell(
          s,
          "You let it go. The biscuits from the first meeting are still in your bag.",
          "",
          -4,
        );
      },
    });
  }
  const leave = (
    key: string,
    how: End,
    label: string,
    text: string,
    plain?: string,
    more?: () => void,
    mood = 4,
    last?: () => void,
  ) =>
    offer("out:" + key, {
      section: "out",
      label,
      ...(plain ? { plain } : {}),
      run: () => {
        more?.();
        finish(s, how, text, mood);
        last?.();
      },
    });
  const sale = buildingWorth(n)
    ? ` · sell the building for ${money(buildingWorth(n))}`
    : "";
  if (s.age < retirementAge && n.years && hiring(s)) {
    const hired = () => {
      s.skill = Math.min(100, s.skill + 6);
      if (!s.pay) appoint?.(s);
    };
    const word = " · finish" + sale;
    leave(
      "truth",
      "straight",
      "Get a straight job, and tell them what you did" + word,
      "They’d asked about the gap. You told them. There were three of them, and the one in the middle put a tick. You’ve got a lanyard.",
      undefined,
      hired,
      4,
      () => learn(s, "boss", "told", 14),
    );
    leave(
      "vague",
      "straight",
      "Get a straight job, and call it hospitality" + word,
      "You put “hospitality”. It was, in its way. You’ve got a lanyard, and a small cold spot behind it.",
      undefined,
      () => {
        hired();
        if (mixed(s)) later(s, "gap", 3);
      },
    );
    leave(
      "aunt",
      "straight",
      "Get a straight job, and invent an aunt" + word,
      "You said that you’d been looking after your aunt. They were very moved. They asked what her name was, and you looked round the room, and said Lamp.",
      undefined,
      () => {
        hired();
        if (mixed(s)) later(s, "aunt", 4);
      },
    );
  }
  if (n.years >= 3 && !did(n, "wrote")) {
    const kind = 5000 + 60 * n.name + 300 * Math.min(20, n.years);
    leave(
      "book",
      "book",
      `Write it all down, and change the names · ${money(kind)} · everybody will know · finish${sale}`,
      `You wrote it at the kitchen table, in the mornings. You changed the names. Everybody’s rung to ask which one they are. You got ${money(kind)}.`,
      undefined,
      () => {
        s.cash += kind;
        deed(s, "wrote");
        learn(s, "town", "told", 10);
      },
      8,
    );
    leave(
      "tell",
      "book",
      `Write it all down, and leave the names in · ${money(kind * 3)} · lose your colleagues’ trust · finish${sale}`,
      `You left the names in. It sold out in a week. You got ${money(kind * 3)}, and two of them came round, and one of them cried, and one didn’t.`,
      undefined,
      () => {
        s.cash += kind * 3;
        deed(s, "wrote");
        deed(s, "named names");
        add(n, "mates", -60);
        learn(s, "town", "told", -8);
      },
      -4,
    );
  }
  if (n.kind === "house" && !did(n, "coop"))
    leave(
      "sold",
      "sold",
      `Sell the building for ${money(buildingWorth(n))} · finish`,
      "You sold it. You walked round it with the lights on, first. It’s much smaller with the lights on.",
      `Sell up for ${money(buildingWorth(n))}, and stop for good`,
    );
  else
    leave(
      "quiet",
      "quiet",
      "Stop, and don’t say anything about it · finish",
      "You did your last night on a Wednesday, and told nobody that it was. You took your mug.",
      "Stop for good · finish",
    );
  if (did(n, "coop"))
    leave(
      "coop",
      "coop",
      "Hand in your share, and leave it to them · finish",
      "You handed in your share. There was a vote on whether to let you. It was close.",
      undefined,
      undefined,
      10,
    );
  if (did(n, "safe"))
    leave(
      "safe",
      "safe",
      `Give up the work, and keep the phone at the flat · finish${sale}`,
      "You gave up the nights, and kept the phone. It’s mostly nights.",
      undefined,
      undefined,
      10,
    );
  if (did(n, "law"))
    leave(
      "law",
      "law",
      `Go and work on the law full time · finish${sale}`,
      "There’s an office, with a plant. People ring up to ask what they’re allowed to do. You get to tell them.",
      undefined,
      undefined,
      10,
    );
  if (n.years >= 8 && n.name >= 60 && n.mates >= 50)
    leave(
      "taught",
      "taught",
      `Take over Ludmila’s chair, and teach the new ones · finish${sale}`,
      "Ludmila handed you the chair without a word, folded. It pinched your hand. “It does that,” she said.",
      undefined,
      undefined,
      10,
    );
  return all;
}

const kindsText =
  "This is work, and it’s written about as work. There’s rent, tax, bosses, and people who’ll want to know what you do. You’ll write your own rules, and you can always say no. What sort of nights?";
export function nightPlan(s: Life): Choice {
  const n = s.nights;
  const options: Record<string, string> = {};
  if (!n) {
    for (const kind of kindIds)
      if (starts(s, kind))
        options["nights:start:" + kind] =
          kinds[kind].label + ". " + kinds[kind].terms;
    options["nights:close"] = "Close";
    return { title: "Working nights", text: kindsText, options };
  }
  const open = [...deals(s).values()].filter((d) => s.nsfw || d.plain);
  for (const id of Object.keys(sections) as Section[])
    if (open.some((d) => d.section === id))
      options["nights:open:" + id] = sections[id][s.nsfw ? 0 : 1];
  options["nights:close"] = "Close";
  const pay = n.end
    ? ""
    : n.hours
      ? ` It pays about ${money(n.wage)} a month${n.books === "straight" ? " after tax" : ", undeclared"}.`
      : " You aren’t working at the moment.";
  const money2 =
    (n.held ? ` The bank’s holding ${money(n.held)}.` : "") +
    (n.owed
      ? ` You owe ${money(n.owed)} in tax that you haven’t mentioned.`
      : "");
  if (!s.nsfw)
    return {
      title: "Private work",
      text: (n.end ? "You’ve stopped." : `You do private work.${pay}`) + money2,
      options,
    };
  const own = {
    floor: ` The house fee is ${money(n.fee)} a month.`,
    company: n.book.length
      ? ` In your book: ${n.book.map((id) => clients[id].name).join(", ")}.`
      : " Your book’s empty.",
    page: ` ${n.crowd} subscribers at ${money(prices[n.price])} a month. The site keeps a third.`,
    line: "",
    house: ` ${n.staff} people work here. You keep ${n.cut}% of what they make, and pay for everything.`,
  }[n.kind];
  return {
    title: "Working nights",
    text: n.end
      ? `You worked nights for ${n.years === 1 ? "a year" : n.years + " years"}. It stopped at ${n.end.age}. It’s still yours to tell, or not.${money2}`
      : `${n.alias === "own" ? "You work under your own name" : `They know you as ${aliasOf(n)}`}. At ${kinds[n.kind].place} you’re ${n.kind === "page" ? "running " : ""}${rank(n)}.${pay}${own} Standing ${n.name}/100. Strain ${n.strain}/100. Exposure ${n.heat}/100. Colleagues’ trust ${n.mates}/100. At 100 strain you stop, whether you meant to or not. At 100 exposure it all comes out.${money2}`,
    options,
  };
}
function section(s: Life, id: Section): Choice | null {
  const open = [...deals(s)].filter(
    ([, d]) => d.section === id && (s.nsfw || d.plain),
  );
  if (!open.length) return null;
  const n = s.nights!;
  const known = n.knows.map((k) => (k.who === "town" ? "everybody" : k.name));
  const text: Record<Section, string> = {
    rules:
      "What you will and won’t do is up to you. Each rule costs a bit of pay and keeps something off you. People will lean on them. Keep one three times and they stop asking.",
    hours:
      "It carries on like this every year until you change it. Half the week on top of a day job wears you out faster.",
    work:
      n.did === s.age
        ? "You’ve had your push for this year."
        : "One a year. Rest counts.",
    knows:
      (known.length ? `Who knows: ${known.join(", ")}.` : "Nobody knows.") +
      " People mostly take it better from you than from somebody else.",
    money: `You’ve made ${money(n.made)} so far. ${n.books === "straight" ? "It’s declared, and the bank can see where it’s from. Banks can be funny about that." : "None of it’s declared. The tax you haven’t paid adds up."}`,
    bigger: n.big
      ? `${projects[n.big.kind].name}. Step ${n.big.step + 1} of ${steps[n.big.kind].length}. It takes the place of this year’s push.`
      : "You’ve been doing this long enough to see what’s wrong with it.",
    out: "It’s a job. People leave them.",
  };
  const plain: Partial<Record<Section, string>> = {
    hours: "This carries on every year until you change it.",
    work: "You can take a month off once a year.",
    knows:
      (known.length ? `Who knows: ${known.join(", ")}.` : "Nobody knows.") +
      " Telling somebody yourself usually goes better.",
    money: `You’ve made ${money(n.made)} from private work.`,
    out: "You can stop whenever you like.",
  };
  return {
    title: sections[id][s.nsfw ? 0 : 1],
    text: s.nsfw ? text[id] : plain[id]!,
    options: {
      ...Object.fromEntries(
        open.map(([key, d]) => [key, s.nsfw ? d.label : d.plain!]),
      ),
      "nights:open:home": "Back",
      "nights:close": "Close",
    },
  };
}
export function act(s: Life, id: string, appoint: (s: Life) => void): boolean {
  const [, verb, a, b, c] = id.split(":");
  if (id === "nights:close") return true;
  if (verb === "start" || verb === "why" || verb === "as") {
    if (
      s.nights ||
      !s.nsfw ||
      !kindIds.includes(a as Kind) ||
      !starts(s, a as Kind)
    )
      return false;
    const kind = a as Kind;
    if (verb === "start") {
      s.choice = {
        title: "How come?",
        text: `${kinds[kind].label}. Everybody will ask you why, for the rest of your life, so you may as well have an answer.`,
        options: {
          ...Object.fromEntries(
            (Object.keys(whys) as Why[]).map((w) => [
              `nights:why:${kind}:${w}`,
              `${whys[w].label} · ${whys[w].terms}`,
            ]),
          ),
          "nights:close": "Close",
        },
      };
      return true;
    }
    if (!Object.hasOwn(whys, b ?? "")) return false;
    if (verb === "why") {
      s.choice = {
        title: "And who are you?",
        text: "You’ll want a name for work. It goes on the door, or the page, or the card. It’s surprisingly hard to get out of one.",
        options: {
          ...Object.fromEntries(
            (Object.keys(aliases) as Alias[]).map((k) => [
              `nights:as:${kind}:${b}:${k}`,
              k === "own" ? "Your own name · more exposure" : aliases[k],
            ]),
          ),
          "nights:close": "Close",
        },
      };
      return true;
    }
    if (!Object.hasOwn(aliases, c ?? "")) return false;
    start(s, kind, b as Why, c as Alias);
    return true;
  }
  if (!s.nights) return false;
  if (verb === "open") {
    const next =
      a === "home"
        ? nightPlan(s)
        : Object.hasOwn(sections, a)
          ? section(s, a as Section)
          : null;
    if (!next) return false;
    s.choice = next;
    return true;
  }
  const deal = deals(s, appoint).get(id);
  if (!deal || (!s.nsfw && !deal.plain)) return false;
  deal.run();
  setWage(s);
  if (deal.stay) s.choice = section(s, deal.section);
  return true;
}
