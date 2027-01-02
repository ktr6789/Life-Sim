import { canFlee, flee } from "../abroad";
import { places, type Place } from "../abroad/state";
import { arrest } from "../crime/law";
import { begin as beginCrime } from "../crime/state";
import type { Choice, Life } from "../life";
import { contestOdds } from "../politics/elections";
import {
  cast,
  demote,
  gain,
  leaveOffice,
  note,
  officeTitle,
  partyName,
  primeMinister,
  promote,
  shift,
  soil,
  upper,
} from "../politics/state";
import { brood, shift as shiftChild } from "../raising/state";
import { clamp, money } from "../relationships/shared";
import { quietYear, roll } from "../storyMix";
import { vary } from "../wording";
import { afterPage } from "./after";
import { answerHung, hungPlan } from "./hung";
import {
  budget,
  openReforms,
  openSources,
  openSpends,
  reformOdds,
  reforms,
  reformYear,
  sources,
  spends,
  tryReform,
  type Route,
} from "./reforms";
import { answerScene, nextScene, scenePlan, scenes } from "./scenes";
import {
  account,
  ambitionWord,
  approve,
  begin,
  candidates,
  canRule,
  close,
  commander,
  hire,
  leaders,
  lean,
  loyalty,
  loyaltyWord,
  nameOf,
  people,
  plotter,
  posts,
  postIds,
  ruleRoll,
  skill,
  skillWord,
  sync,
  take,
  uninvited,
  ways,
  type Lever,
  type Post,
  type Term,
  type Way,
} from "./state";

export { canRule, type Rule } from "./state";
export { ruleNotice, ruleStories } from "./story";

// Every button is offered and answered by the same line, so none can do nothing.
export type Add = (
  id: string,
  label: string,
  run: () => void,
  energy?: number,
  cash?: number,
) => void;
type Page = { choice: Choice; run: Record<string, () => void> };
function page(
  s: Life,
  title: string,
  build: (add: Add) => string,
  back:
    "home" | "close" | "iron" | "cabinet" | "budget" | "reform" | null = "home",
): Page {
  const options: Record<string, string> = {};
  const run: Page["run"] = {};
  const add: Add = (id, label, fn, energy = 0, cash = 0) => {
    if (energy > s.energy || (cash > 0 && cash > s.cash)) return;
    options["rule:" + id] =
      label +
      (cash ? ` · ${money(cash)}` : "") +
      (energy ? ` · ${energy} energy` : "");
    run["rule:" + id] = () => {
      s.energy -= energy;
      s.cash -= cash;
      fn();
    };
  };
  const text = build(add);
  if (back === "close") add("close", "Back to life", () => {});
  else if (back)
    add(back === "home" ? "home" : "go:" + back, "Back", () => {
      s.choice = (back === "home" ? homePage(s) : pages(s)[back]!()).choice;
    });
  return { choice: { title, text, options }, run };
}
const used = (s: Life, key: string) => s.used.includes("rule:" + key);
const use = (s: Life, key: string) => s.used.push("rule:" + key);
const percent = (n: number) => Math.min(95, Math.max(5, Math.round(n)));
const on = (s: Life) => s.rule!.on!;
const wins = (s: Life, tag: string, odds: number) =>
  ruleRoll(s, tag) * 100 < odds;
const warm = (s: Life, by: number) => {
  if (s.dating) s.people.peer.closeness = clamp(s.people.peer.closeness + by);
  for (const c of brood(s)) shiftChild(s, c, { warm: by });
};

// Harbour House
function homePage(s: Life): Page {
  const r = begin(s);
  const p = s.politics!;
  const open = (add: Add, id: string, label: string) =>
    add("go:" + id, label, () => {
      s.choice = pages(s)[id]!().choice;
    });
  if (r.on)
    return page(
      s,
      "Harbour House",
      (add) => {
        const t = on(s);
        open(add, "cabinet", "Your cabinet");
        if (!used(s, "budget")) open(add, "budget", "This year’s budget");
        if (!used(s, "reform") && openReforms(s).length)
          open(add, "reform", "Your big law");
        open(add, "people", "Your own diary");
        if (!t.way) open(add, "way", "How you’ll do the job");
        open(
          add,
          "iron",
          t.throne !== undefined ? "The palace" : "Take more power",
        );
        open(add, "leave", "Leave Harbour House");
        const change = t.last
          ? t.last.by
            ? `, ${t.last.by > 0 ? "up" : "down"} ${Math.abs(t.last.by)} last year`
            : ", the same as last year"
          : "";
        return (
          `Approval is ${p.voice}%${change}. ${account(s)} ` +
          (t.throne !== undefined
            ? "There’s no election coming. There’s a great deal of applause."
            : `The country’s money is ${p.purse}/100 and its services ${p.services}/100.`) +
          (t.partner
            ? ` ${leaders[t.partner.party]} keeps you in power, and ${t.partner.trust >= 55 ? "hasn’t mentioned it lately" : t.partner.trust >= 30 ? "mentions it" : "has stopped returning calls"}.`
            : "")
        );
      },
      "close",
    );
  return page(
    s,
    r.past.length ? "Life after Harbour House" : "The way up",
    (add) => {
      if (r.past.length) {
        const text = afterPage(s, add);
        ladder(s, add, open);
        return text;
      }
      ladder(s, add, open);
      return (
        (p.role === 3
          ? `You lead ${partyName(p)}. Harbour House is eleven minutes’ walk away. You’ve timed it.`
          : p.party === "own" || p.party === "none"
            ? "Only party leaders get to run the country. Start or join a party in Politics, and get a few hundred friends elected."
            : `${p.chief} has the job you want. You could wait for them to leave. People have waited before. There’s a corridor of their portraits.`) +
        " An election gets you there, or a very good lunch."
      );
    },
    "close",
  );
}
function ladder(
  s: Life,
  add: Add,
  open: (add: Add, id: string, label: string) => void,
) {
  const p = s.politics!;
  const inside = p.party !== "own" && p.party !== "none";
  if ((p.role === 1 || p.role === 2) && inside && !p.vacant)
    open(add, "plot", `Take ${p.chief}’s job`);
  if (
    p.role === 3 &&
    p.power !== "lead" &&
    p.next - s.age > 1 &&
    !used(s, "motion")
  )
    add(
      "motion",
      `Try to bring the government down · ${motionOdds(s)}%`,
      () => {
        use(s, "motion");
        if (wins(s, "motion", motionOdds(s))) {
          p.next = s.age + 1;
          shift(p, { voice: 4, standing: 6 });
          note(
            s,
            "You won the vote by one. Somebody had been driven in from hospital, in a dressing gown, and was cheered. There’ll be an election next year.",
          );
        } else {
          shift(p, { voice: -3, standing: -5 });
          note(
            s,
            "You lost the vote. Three of your own people were in the bar, and have sent flowers.",
          );
        }
      },
      10,
    );
  if (p.role >= 1 && inside) open(add, "split", "Walk out and start a party");
}
const motionOdds = (s: Life) =>
  percent(12 + s.politics!.voice / 3 + s.politics!.polls / 4);

function cabinetPage(s: Life) {
  return page(s, "Your cabinet", (add) => {
    for (const post of postIds) {
      const m = on(s).cabinet[post];
      add(
        "post:" + post,
        `${posts[post]} · ${nameOf(s, m.id)}, ${skillWord[skill(s, m.id, post)]}`,
        () => {
          s.choice = postPage(s, post).choice;
        },
      );
    }
    if (!used(s, "dinner"))
      add(
        "dinner",
        "Cook dinner for all of them",
        () => {
          use(s, "dinner");
          lean(on(s), 9);
          note(
            s,
            vary(s, [
              "You cooked for your cabinet. The fish was raw in the middle, and everybody was so kind about it that you learned who could lie.",
              "You had the cabinet round for soup. Two of them did the washing up together, and had plainly never spoken before.",
              "You made the cabinet play charades. Nobody could guess the budget.",
              "Your ministers stayed until one. Somebody sang. In the morning there was a very warm note, and a broken chair.",
            ]),
          );
        },
        20,
      );
    const worst = plotter(on(s));
    return `They run the country while you’re being photographed. ${nameOf(s, worst.id)} ${people[worst.id][1]}, and ${loyaltyWord(worst.loyalty)}.`;
  });
}
const settling = (s: Life) => s.age <= on(s).from + 1;
function postPage(s: Life, post: Post) {
  const m = on(s).cabinet[post];
  return page(
    s,
    posts[post],
    (add) => {
      if (!used(s, "walk"))
        add(
          "walk:" + post,
          `Take ${nameOf(s, m.id)} for a walk`,
          () => {
            use(s, "walk");
            lean(on(s), 16, post);
            note(
              s,
              vary(s, [
                `You and ${nameOf(s, m.id)} walked round the lake. They told you about their father. You’d had them down as a different sort of person.`,
                `You walked to the shops with ${nameOf(s, m.id)}. They bought you a newspaper, and folded it so you couldn’t see the front.`,
                `You and ${nameOf(s, m.id)} sat on a wall and ate chips. They asked what you’d do after this. You both looked at the chips.`,
              ]),
            );
          },
          10,
        );
      if (settling(s) || !used(s, "sack"))
        for (const id of candidates(s, post))
          add(
            `name:${post}:${id}`,
            `Give it to ${nameOf(s, id)} · ${skillWord[skill(s, id, post)]}, ${ambitionWord[people[id][2]]}`,
            () => appoint(s, post, id),
          );
      return (
        `${nameOf(s, m.id)} is ${skillWord[skill(s, m.id, post)]} at this. They ${ambitionWord[people[m.id][2]].replace("wants", "want")}. Anybody who sits near them can tell you that ${nameOf(s, m.id)} ${loyaltyWord(m.loyalty)}.` +
        (settling(s)
          ? " You’re new, so you can still move people without a grudge."
          : used(s, "sack")
            ? " One sacking a year is plenty."
            : " Whoever you sack will sit behind you, looking at your neck.")
      );
    },
    "cabinet",
  );
}
function appoint(s: Life, post: Post, id: keyof typeof people) {
  const t = on(s);
  const old = t.cabinet[post].id;
  t.cabinet[post] = hire(s, id);
  if (settling(s)) {
    note(
      s,
      `You gave ${nameOf(s, id)} ${posts[post].toLowerCase()}. They had a speech ready. It was in their pocket. It was laminated.`,
    );
    return;
  }
  use(s, "sack");
  t.sacked.push(old);
  lean(t, -4);
  shift(s.politics!, { standing: -4 });
  note(
    s,
    `You sacked ${nameOf(s, old)} in a room with a clock in it, and gave the job to ${nameOf(s, id)}. The clock was very loud.`,
  );
}
function budgetPage(s: Life) {
  return page(s, "Where the money comes from", (add) => {
    for (const id of openSources(s)) {
      const [label, detail] = sources[id];
      add("from:" + id, label + (detail ? " · " + detail : ""), () => {
        s.choice = spendPage(s, id).choice;
      });
    }
    const p = s.politics!;
    return (
      `The country’s money is ${p.purse}/100. ` +
      (p.purse < 25
        ? "The treasury has started turning lights off as you leave rooms."
        : p.purse > 60
          ? "There’s some to spend, so everybody’s being nice to you."
          : "There’s enough for one good thing.") +
      (on(s).debt
        ? ` You owe ${on(s).debt} ${on(s).debt === 1 ? "lot" : "lots"} of borrowing, and the interest comes every year.`
        : "")
    );
  });
}
function spendPage(s: Life, from: keyof typeof sources) {
  return page(
    s,
    "Where the money goes",
    (add) => {
      for (const to of openSpends(s, from))
        add(`spend:${from}:${to}`, `${spends[to][0]} · ${spends[to][1]}`, () =>
          budget(s, from, to),
        );
      add(`spend:${from}:save`, "Keep it in the drawer", () =>
        budget(s, from, "save"),
      );
      return "You can please one lot of people. The others will be outside in the morning, with a band.";
    },
    "budget",
  );
}
function reformPage(s: Life) {
  return page(s, "Your big law", (add) => {
    for (const id of openReforms(s))
      add("law:" + id, `${reforms[id].label} · ${reforms[id].effect}`, () => {
        s.choice = passPage(s, id).choice;
      });
    return "This is the one they’ll put in the first line about you. You live here too, so it’ll happen to you as well. It starts next year.";
  });
}
function passPage(s: Life, id: keyof typeof reforms) {
  return page(
    s,
    reforms[id].label,
    (add) => {
      const go = (route: Route, label: string) =>
        add(
          `pass:${id}:${route}`,
          `${label} · ${reformOdds(s, id, route)}%`,
          () => tryReform(s, id, route),
        );
      go("vote", "Put it to parliament");
      go("deals", "Trade favours first, then vote");
      go("country", "Ask the whole country");
      return `For your own life it means this · ${reforms[id].effect}. Favours cost you money and friends in the party. A vote of the whole country goes worse if you lose it.`;
    },
    "reform",
  );
}
function peoplePage(s: Life) {
  const p = s.politics!;
  return page(s, "Your own diary", (add) => {
    if (!used(s, "speech"))
      add(
        "do:speech",
        `Speak to the nation · ${speech(s)}%`,
        () => {
          use(s, "speech");
          const good = wins(s, "speech", speech(s));
          approve(s, good ? 8 : -5, "Your speech");
          note(
            s,
            good
              ? vary(s, [
                  "You spoke for four minutes with no notes. In a pub in the north, somebody turned the football down.",
                  "You said you didn’t know the answer yet. Nobody had ever said that from that desk. People rang each other up about it.",
                  "You read out a letter from a bus driver, and then stopped. It was the best speech of your life and a bus driver wrote it.",
                ])
              : vary(s, [
                  "You spoke to the nation with a fly on your forehead. The fly has its own account now.",
                  "You spoke about sacrifice in front of a very large fruit bowl. Nobody remembers a word. Everybody remembers the pineapple.",
                  "The screen with your words on it jammed. You said “hard-working families” nine times while somebody hit it.",
                ]),
          );
        },
        15,
      );
    if (!used(s, "town"))
      add(
        "do:town",
        "Visit a town nobody visits",
        () => {
          use(s, "town");
          approve(s, 4, "Turning up");
          gain(p, "standing", 4);
          note(
            s,
            vary(s, [
              "You went to a town at the end of a railway line. They showed you the new bench. You sat on it for longer than planned.",
              "You opened a bypass. The whole town had come, because it was the last time anyone would.",
              "You were given a marrow, a tea towel and a list of everything that’s gone wrong since the quarry shut. You read the list on the train.",
              "A woman took you round her factory. They make the little feet for chairs. You’d never thought about the little feet.",
            ]),
          );
        },
        20,
      );
    if (!used(s, "weekend"))
      add("do:weekend", "Take a weekend and turn the phone off", () => {
        use(s, "weekend");
        warm(s, 8);
        s.mood = clamp(s.mood + 9);
        s.people.friend.trust = clamp(s.people.friend.trust + 5);
        shift(p, { standing: -3 });
        note(
          s,
          vary(s, [
            "You turned the phone off for two days. You lost at cards, burned something and slept. Nobody had noticed you were gone except the person paid to.",
            "You spent a weekend in a borrowed cottage, with four bodyguards up a tree. You waved goodnight to the tree.",
            "You did nothing for two days. You were bad at it at first.",
          ]),
        );
      });
    const pal = on(s).partner;
    if (pal && !used(s, "partner"))
      add(
        "do:partner",
        `Have breakfast with ${leaders[pal.party]}`,
        () => {
          use(s, "partner");
          pal.trust = clamp(pal.trust + 16);
          note(
            s,
            `You had breakfast with ${leaders[pal.party]}. They’d made a list of everything you’d promised. You ate your way down it.`,
          );
        },
        10,
      );
    return "Every hour of your day belongs to somebody. You can steal a few of them back.";
  });
}
const speech = (s: Life) => percent(38 + s.skill * 0.4);

const leverText: Record<Lever, [string, string]> = {
  courts: [
    "Choose your own judges",
    "You chose nine new judges. They’re very grateful. Two of them asked what you’d like them to think.",
  ],
  press: [
    "Make newspapers apply for a licence",
    "There were forty newspapers. Now there’s one, and a magazine about fishing. The fishing one is holding out.",
  ],
  guard: [
    "Raise a guard that answers only to you",
    `${commander} runs your new guard. There are sixty guards, all in lovely boots. Everybody salutes you, and then glances sideways.`,
  ],
  vote: [
    "Cancel the election",
    "You cancelled the election, for everybody’s safety. It was announced between the weather and a film. In the morning the streets were very tidy, and very quiet.",
  ],
};
function ironPage(s: Life) {
  const t = on(s);
  const p = s.politics!;
  const king = t.throne !== undefined;
  return page(s, king ? "The palace" : "Take more power", (add) => {
    if (!used(s, "iron")) {
      for (const k of ["courts", "press", "guard"] as const)
        if (!t.iron.includes(k))
          add("lever:" + k, leverText[k][0], () => pull(s, k));
      if (p.grip >= 2 && (!t.iron.includes("vote") || p.next - s.age <= 2))
        add(
          "lever:vote",
          t.iron.includes("vote")
            ? "Cancel the next election too"
            : leverText.vote[0],
          () => pull(s, "vote"),
        );
      if (t.iron.includes("guard") && p.purse >= 8)
        add("guard", "Give the guard a pay rise · the country’s money", () => {
          use(s, "iron");
          t.guard = clamp(t.guard + 18);
          shift(p, { purse: -5 });
          note(
            s,
            "You gave the guard a pay rise. They cheered. It’s the sort of cheer that has next year in it.",
          );
        });
    }
    if (t.iron.length || p.grip)
      add("giveback", "Give it all back, and hold a real election", () => {
        t.iron = [];
        delete t.throne;
        p.grip = 0;
        p.next = s.age + 1;
        approve(s, 14, "Giving it back");
        shift(p, { standing: -8 });
        s.people.friend.trust = clamp(s.people.friend.trust + 15);
        note(
          s,
          `You gave it all back on a Monday morning. The judges cried. There’s a real election next year, and you might lose it. ${s.people.friend.name} rang, for the first time in a while.`,
        );
      });
    if (king)
      return `You’ve ruled without a vote since you were ${t.throne}. ${t.iron.includes("guard") ? `${commander}’s guard ${t.guard >= 60 ? "would follow you anywhere" : t.guard >= 35 ? "still salutes" : "has stopped meeting your eye"}.` : "There’s nobody between you and the square."} People who rule like this tend to leave suddenly.`;
    return (
      "Judges, newspapers and voters keep telling you no. You could do something about that. It gets easier each time, and it’s hard to leave quietly afterwards." +
      (used(s, "iron") ? " That’s enough for one year." : "")
    );
  });
}
function pull(s: Life, k: Lever) {
  const t = on(s);
  const p = s.politics!;
  use(s, "iron");
  const again = t.iron.includes(k);
  if (!again) t.iron.push(k);
  p.grip = Math.max(p.grip, Math.min(3, t.iron.length));
  if (k === "courts") shift(p, { standing: 6 });
  if (k === "guard") {
    t.guard = 62;
    shift(p, { purse: -6 });
  }
  if (k === "vote") {
    p.next = s.age + 6;
    t.throne ??= s.age;
    delete t.partner;
    s.people.friend.trust = clamp(s.people.friend.trust - 12);
  }
  approve(
    s,
    { courts: -5, press: -6, guard: -4, vote: -12 }[k],
    "Taking more power",
  );
  note(
    s,
    again
      ? "You cancelled another one. Nobody had printed any ballot papers. They’d stopped asking."
      : leverText[k][1],
  );
}
function leavePage(s: Life) {
  const p = s.politics!;
  const t = on(s);
  const dark = p.grip >= 2;
  const go = (name?: string) => () => {
    const last = t.heir && dark ? t.heir : name;
    delete t.heir;
    approve(s, dark ? 10 : 5, "Going");
    if (p.party === "own") {
      leaveOffice(s);
      p.left = s.age;
    } else demote(s);
    if (last) p.chief = last;
    close(s, dark ? "handed" : "went", last);
    note(
      s,
      last
        ? `You handed ${last} the keys and a list of which floorboards creak. They’d already had a set cut.`
        : "You left without saying who should follow you. Five people have been seen ironing.",
    );
  };
  return page(s, "Leave Harbour House", (add) => {
    for (const post of postIds) {
      const { id } = t.cabinet[post];
      add("hand:" + post, `Hand it to ${nameOf(s, id)}`, go(nameOf(s, id)));
    }
    add("hand:none", "Just go", go());
    return dark
      ? "You could stop. There’d be a vote, and questions, and a lot of daylight. Hardly anybody in your position does it, which is how they end up in the square."
      : "You could go now, while people would still be a bit sorry. Whoever you pick will spend a year saying nice things about you, and then stop.";
  });
}

// Getting there
export const plotOdds = (s: Life) =>
  percent(contestOdds(s, true) - 5 + (s.rule?.plot?.votes ?? 0));
function plotPage(s: Life) {
  const p = s.politics!;
  const { rival, reporter } = cast(s);
  const plot = s.rule?.plot;
  const go = (votes: number, risk: number, line: string) => () => {
    use(s, "plot");
    const now = (s.rule!.plot ??= { votes: 0, risk: 0 });
    now.votes = Math.min(60, now.votes + votes);
    now.risk = Math.min(80, now.risk + risk);
    note(s, line);
  };
  return page(s, `Take ${p.chief}’s job`, (add) => {
    if (!used(s, "plot")) {
      add(
        "plot:lunch",
        "Have lunch with people who haven’t decided",
        go(
          14,
          8,
          "You bought eleven lunches. You agreed with everybody, in order, and once with the waiter.",
        ),
        20,
      );
      if (rival !== p.chief)
        add("plot:deal", `Promise ${rival} the treasury`, () => {
          go(
            20,
            12,
            `You promised ${rival} the treasury. They’d already promised it to themselves. You shook hands like two people hiding something in the other one.`,
          )();
          gain(p, "standing", 4);
        });
      add("plot:press", `Tell ${reporter} the party’s restless`, () => {
        go(
          16,
          18,
          `${reporter} wrote that the party was restless. The party read it, and became restless.`,
        )();
        soil(s, "leak");
      });
    }
    add("plot:strike", `Call the vote tonight · ${plotOdds(s)}%`, () =>
      strike(s),
    );
    if (plot)
      add("plot:stop", "Drop it, and be seen being loyal", () => {
        delete s.rule!.plot;
        gain(p, "standing", 6);
        note(
          s,
          `You dropped it. You stood next to ${p.chief} at a garden party and laughed at the one about the vicar.`,
        );
      });
    return (
      (plot
        ? `You’ve got names on a napkin. Every week there’s a ${plot.risk}% sort of feeling that ${p.chief} has seen the napkin.`
        : `It takes more than ambition to bring down ${p.chief}. It takes lunches. Each one wins votes, and each one is another person who knows.`) +
      (used(s, "plot") ? " You’ve done enough whispering for one year." : "")
    );
  });
}
function strike(s: Life) {
  const p = s.politics!;
  const old = p.chief;
  const won = wins(s, "strike", plotOdds(s));
  delete s.rule!.plot;
  if (won) {
    promote(s, 3);
    shift(p, { standing: 10, voice: 4, polls: 2 });
    note(
      s,
      primeMinister(s)
        ? `${old} was in the bath when the numbers came in. By six you were prime minister. There’s a warm patch on the chair.`
        : `${old} was in the bath when the numbers came in. By six you were leading ${partyName(p)}. They’ve taken the good lamp.`,
    );
    take(s);
    return;
  }
  const fell = p.role === 2;
  promote(s, 1);
  shift(p, { standing: -24 });
  s.mood = clamp(s.mood - 9);
  note(
    s,
    `You were nine votes short. ${old} thanked you for clearing the air${fell ? ", and then cleared your desk" : ""}. All eleven lunches say they voted for you.`,
  );
}
const splinters = ["the Weekday Party", "New Harbour", "the Kettle Party"];
const splitCost = 20000;
function splitPage(s: Life) {
  const p = s.politics!;
  const followers = Math.min(16, Math.round(p.standing / 7));
  return page(s, "Walk out and start a party", (add) => {
    splinters.forEach((name, i) =>
      add(
        "split:" + i,
        `Call it ${name}`,
        () => {
          const old = partyName(p);
          const r = begin(s);
          if (r.on) return;
          delete r.plot;
          p.party = "own";
          p.name = name;
          p.power = "none";
          p.roots = followers;
          p.polls = clamp(6 + followers);
          p.standing = 62;
          delete p.vacant;
          delete p.brief;
          promote(s, 3);
          note(
            s,
            `You walked out of ${upper(old)} with ${followers} colleagues behind you, and a photographer who’d been told. ${upper(name)} met that night in somebody’s conservatory.`,
          );
        },
        0,
        splitCost,
      ),
    );
    return `You keep your seat and lead from the first day. About ${followers} of your colleagues would come. Most of the rest would stop passing you the salt. Small parties win slowly, or never.${s.cash < splitCost ? ` It costs ${money(splitCost)} to set up, and you haven’t got it.` : ""}`;
  });
}

// Every page there is right now. A button only works if one of them is offering it.
function pages(s: Life): Record<string, (() => Page) | undefined> {
  const p = s.politics!;
  const inside = p.party !== "own" && p.party !== "none";
  if (s.rule?.on)
    return {
      cabinet: () => cabinetPage(s),
      ...(used(s, "budget") ? {} : { budget: () => budgetPage(s) }),
      ...(used(s, "reform") ? {} : { reform: () => reformPage(s) }),
      people: () => peoplePage(s),
      iron: () => ironPage(s),
      leave: () => leavePage(s),
      ...(s.rule.on.way ? {} : { way: () => wayPage(s, true) }),
    };
  return {
    ...((p.role === 1 || p.role === 2) && inside && !p.vacant
      ? { plot: () => plotPage(s) }
      : {}),
    ...(p.role && inside ? { split: () => splitPage(s) } : {}),
  };
}
function everyPage(s: Life): Page[] {
  const t = s.rule?.on;
  const list = [homePage(s), ...Object.values(pages(s)).map((make) => make!())];
  if (t) {
    list.push(...postIds.map((k) => postPage(s, k)));
    if (!used(s, "budget"))
      list.push(...openSources(s).map((k) => spendPage(s, k)));
    if (!used(s, "reform"))
      list.push(...openReforms(s).map((k) => passPage(s, k)));
  }
  return list;
}
export function rulePlan(s: Life): Choice {
  sync(s);
  take(s);
  return homePage(s).choice;
}

// What comes for you
function wayPage(s: Life, chosen = false) {
  return page(
    s,
    "How you’ll do the job",
    (add) => {
      for (const k of Object.keys(ways) as Way[])
        add("way:" + k, `${ways[k][0]} · ${ways[k][1]}`, () => {
          on(s).way = k;
          if (k === "hammer") lean(on(s), 8);
          note(s, ways[k][2]);
        });
      return `There’s a letter on the desk from the last person. It says “Good luck” and “the left-hand drawer sticks”. ${cast(s).aide} asks what sort of prime minister you’d like to be.`;
    },
    chosen ? "home" : null,
  );
}
const holdOdds = (s: Life) =>
  percent(loyalty(on(s)) * 0.7 + s.politics!.standing * 0.35 - 6);
function knifePage(s: Life) {
  const t = on(s);
  const p = s.politics!;
  const who = plotter(t);
  const name = nameOf(s, who.id);
  const { post } = who;
  return page(
    s,
    "Your own side",
    (add) => {
      add("knife:fight", `Fight the vote · ${holdOdds(s)}%`, () => {
        if (wins(s, "knife", holdOdds(s))) {
          t.cabinet[post] = hire(s, candidates(s, post)[0]);
          t.sacked.push(who.id);
          lean(t, 6);
          note(
            s,
            `You won, and had a drink sent over to ${name}. They’re on the back benches now, one row behind your neck.`,
          );
          return;
        }
        demote(s);
        p.chief = name;
        s.mood = clamp(s.mood - 15);
        close(s, "knifed", name);
        note(
          s,
          `You lost by four. ${name} gave you a hug, and you felt them counting your ribs. Your picture was on the stairs by evening.`,
        );
      });
      add("knife:buy", "Give them whatever they want", () => {
        t.cabinet[post].loyalty = 52;
        shift(p, { standing: -8 });
        approve(s, -4, "Looking weak");
        note(
          s,
          `${name} tore up the letter. They’ve got the big office now, and a car, and the corner of your desk.`,
        );
      });
      if (p.next - s.age > 1)
        add("knife:dare", "Call an election and dare them", () => {
          p.next = s.age + 1;
          lean(t, 10);
          approve(s, 3, "Calling their bluff");
          note(
            s,
            `You called an election from the front step. ${name} was behind you, clapping, with a face like a shut door.`,
          );
        });
      add("knife:go", "Go, before they can", () => {
        demote(s);
        p.chief = name;
        approve(s, 6, "Going well");
        close(s, "went", name);
        note(
          s,
          `You went first. ${name} had a whole speech about why you should, and had to fold it up again.`,
        );
      });
      return `${name} has resigned. The letter is four pages long, and the newspapers got it before you did. They say they’ve got the numbers. They’ve always been good at numbers.`;
    },
    null,
  );
}
const exileTo = (s: Life): Place =>
  (Object.keys(places) as Place[])[
    Math.floor(roll(s.seed, "rule:exile") * Object.keys(places).length)
  ];
function coupPage(s: Life) {
  const t = on(s);
  const p = s.politics!;
  const chance = percent(t.guard * 0.6 + 12);
  const arrested = (evidence: number) => {
    leaveOffice(s);
    p.power = "none";
    p.left = s.age;
    close(s, "coup", commander);
    beginCrime(s);
    arrest(s, "tyranny", evidence);
  };
  return page(
    s,
    "The boots on the stairs",
    (add) => {
      if (canFlee(s))
        add("coup:flee", `Take the plane to ${places[exileTo(s)].name}`, () => {
          const mine = t.loot;
          s.cash =
            s.cash > mine ? Math.round((s.cash - mine) * 0.4) + mine : s.cash;
          close(s, "exiled", commander);
          leaveOffice(s);
          p.power = "none";
          p.left = s.age;
          note(
            s,
            "The plane left at ten past three, without lights. You’d packed two suitcases. One of them turned out to be curtains.",
          );
          flee(s, exileTo(s));
        });
      add("coup:fight", `Ring round the barracks · ${chance}%`, () => {
        if (wins(s, "coup", chance)) {
          t.guard = 65;
          approve(s, -6, "The night of the boots");
          note(
            s,
            `The third barracks picked up. By dawn ${commander} was kneeling in the rose garden, and you’d made him head of fisheries. You sleep in a different room each night now.`,
          );
          return;
        }
        note(
          s,
          "Every barracks let it ring. You sat on the stairs until they came. One of them helped you up.",
        );
        arrested(85);
      });
      add("coup:yield", "Open the door to them", () => {
        note(
          s,
          "You opened the door yourself. They hadn’t expected that, and wiped their feet.",
        );
        arrested(60);
      });
      return `It’s ten to three. ${commander} is at the foot of the stairs with sixty of your guard. They’ve asked you, very politely, to put some shoes on. The phone still works. So far.`;
    },
    null,
  );
}
function walkoutPage(s: Life) {
  const t = on(s);
  const p = s.politics!;
  const pal = t.partner!;
  const name = leaders[pal.party];
  return page(
    s,
    "Packing",
    (add) => {
      if (p.purse >= 12)
        add("walkout:pay", "Find some money for their towns", () => {
          shift(p, { purse: -8, standing: -3 });
          pal.trust = 55;
          note(
            s,
            `${name} unpacked. Their towns are getting a tram. It goes in a circle, and everyone’s delighted.`,
          );
        });
      add("walkout:bluff", "Hold the door for them · 50%", () => {
        if (wins(s, "walkout", 50)) {
          pal.trust = 42;
          note(
            s,
            `You held the door. ${name} looked at the rain, and at the car, which is yours. They sat down again.`,
          );
          return;
        }
        delete t.partner;
        p.next = s.age + 1;
        approve(s, -5, "Losing your partner");
        note(
          s,
          `${name} walked out. You lost the next vote by three. There’ll be an election next year.`,
        );
      });
      add("walkout:alone", "Carry on without them", () => {
        delete t.partner;
        shift(p, { standing: -10, services: -4 });
        note(
          s,
          `${name} left. You run the country one vote at a time now. Somebody has to carry old Percival in on a chair.`,
        );
      });
      return `${name} is taking pictures off the office wall. They say you’ve done nothing they asked for, and they’ve kept the menu you signed to prove it. Without them you haven’t got a majority.`;
    },
    null,
  );
}
function caughtPage(s: Life) {
  const p = s.politics!;
  const bluff = percent(30 + p.standing / 2);
  return page(
    s,
    "A short meeting",
    (add) => {
      add("caught:deny", `Say it’s somebody else’s napkin · ${bluff}%`, () => {
        if (wins(s, "caught", bluff)) {
          s.rule!.plot!.risk = Math.min(80, s.rule!.plot!.risk + 10);
          note(
            s,
            `${p.chief} decided to believe you. They’ve kept the napkin, in a drawer, flat.`,
          );
          return;
        }
        delete s.rule!.plot;
        promote(s, 1);
        shift(p, { standing: -16 });
        note(
          s,
          `“It’s got your name on it,” said ${p.chief}. It had. It was under “leader”. You sit by the door now.`,
        );
      });
      add("caught:now", `Call the vote right there · ${plotOdds(s)}%`, () =>
        strike(s),
      );
      add("caught:sorry", "Say sorry, and hand over the names", () => {
        delete s.rule!.plot;
        shift(p, { standing: -10, voice: -2 });
        note(
          s,
          "You gave up eleven names. You’ve never eaten lunch with anybody since without them counting the spoons.",
        );
      });
      return `${p.chief} has asked to see you. There’s a napkin on the desk. It’s got names on it, in your handwriting, and a ring from a glass.`;
    },
    null,
  );
}

// Whatever a life in power brings to your birthday. Elections and scandals come first.
export function ruleBirthday(s: Life): Choice | null {
  const r = s.rule;
  const p = s.politics;
  if (!r || !p || !uninvited(s) || !canRule(s)) return null;
  if (r.hung) return hungPlan(s);
  if (
    p.vacant ||
    p.seen.includes("beaten") ||
    (s.age >= p.next && (p.role || p.candidate))
  )
    return null;
  const t = r.on;
  if (t) {
    if (!t.way) return wayPage(s).choice;
    const threat = danger(s, t);
    if (threat) return threat;
  }
  if (r.plot && ruleRoll(s, "napkin") * 100 < r.plot.risk * 0.7)
    return caughtPage(s).choice;
  if (r.told === s.age || quietYear(s, true)) return null;
  if (!t && (s.late?.due.length || !r.past.length)) return null;
  const key = nextScene(s);
  if (!key) return null;
  if (!scenes[key].after && ruleRoll(s, "scene") >= (t ? 0.65 : 0.3))
    return null;
  return scenePlan(s, key);
}
function danger(s: Life, t: Term): Choice | null {
  const p = s.politics!;
  if (
    p.grip >= 2 &&
    t.iron.includes("guard") &&
    ruleRoll(s, "boots") < 0.05 + Math.max(0, 55 - t.guard) / 160
  )
    return coupPage(s).choice;
  if (p.grip >= 2) return null;
  if (t.partner && t.partner.trust < 28 && ruleRoll(s, "packing") < 0.7)
    return walkoutPage(s).choice;
  const who = plotter(t);
  if (
    p.party !== "own" &&
    s.age >= t.from + 2 &&
    who.loyalty < 28 &&
    (t.way !== "hammer" || p.voice < 25) &&
    ruleRoll(s, "knives") < 0.3 + (people[who.id][2] - 2) * 0.15
  )
    return knifePage(s).choice;
  return null;
}

export function ruleAction(s: Life, id: string): boolean {
  if (!s.politics) return false;
  const [, verb, a = "", b = ""] = id.split(":");
  let ok = false;
  if (verb === "hung") ok = answerHung(s, a);
  else if (!canRule(s)) return false;
  else if (verb === "ev") ok = answerScene(s, a, Number(b));
  else {
    sync(s);
    if (id === "rule:home") {
      s.choice = rulePlan(s);
      return true;
    }
    const r = begin(s);
    const list =
      verb === "way"
        ? r.on && !r.on.way
          ? [wayPage(s)]
          : []
        : verb === "knife"
          ? r.on
            ? [knifePage(s)]
            : []
          : verb === "coup"
            ? r.on
              ? [coupPage(s)]
              : []
            : verb === "walkout"
              ? r.on?.partner
                ? [walkoutPage(s)]
                : []
              : verb === "caught"
                ? r.plot
                  ? [caughtPage(s)]
                  : []
                : everyPage(s);
    const run = list.find((x) => Object.hasOwn(x.run, id))?.run[id];
    if (!run) return false;
    run();
    ok = true;
  }
  if (ok) sync(s);
  return ok;
}

export function ruleYear(s: Life) {
  const p = s.politics;
  if (!p) return;
  sync(s);
  if (uninvited(s)) take(s);
  const r = s.rule;
  if (!r) return;
  const t = r.on;
  if (t && s.age >= s.end) return close(s, "died");
  reformYear(s, !!t);
  if (r.plot) r.plot.votes = Math.max(0, r.plot.votes - 3);
  if (!t) return;
  const good = (post: Post) => skill(s, t.cabinet[post].id, post) - 2;
  shift(p, {
    purse: good("treasury") * 3 + r.tax * 3 - t.debt * 2,
    services: good("health") * 3,
    standing: good("whip") * 3,
  });
  approve(s, good("justice"), "The courts");
  approve(s, good("foreign"), "Your name abroad");
  if (r.tax) approve(s, -r.tax, "Taxes");
  if (t.way === "fixer") approve(s, -1, "All those deals");
  if (t.way === "crusader") lean(t, -2);
  for (const post of postIds)
    lean(
      t,
      (p.voice >= 50 ? 1 : p.voice < 30 ? -4 : -1) -
        people[t.cabinet[post].id][2] +
        (t.way === "fixer" ? 1 : 0),
      post,
    );
  if (t.partner) {
    t.partner.trust = clamp(t.partner.trust - 7);
  }
  if (t.iron.includes("guard"))
    t.guard = clamp(t.guard - 5 - (p.purse < 25 ? 6 : 0));
  // Whatever nobody did on purpose.
  const by = p.voice - t.mark;
  let rest = by - t.why.reduce((n, w) => n + w.by, 0);
  const blame = (text: string, worth: number) => {
    if (!worth || t.why.length >= 20) return;
    t.why.push({ text, by: worth });
    rest -= worth;
  };
  blame("Hospitals and schools", Math.round((p.services - 50) / 10));
  blame("The economy", Math.round((p.purse - 45) / 20));
  blame(rest < 0 ? "The wear of the job" : "Goodwill", rest);
  t.last = {
    by,
    why: [...t.why].sort((x, y) => Math.abs(y.by) - Math.abs(x.by)).slice(0, 3),
  };
  t.why = [];
  t.mark = p.voice;
}
// Straight after anything in politics that might have ended it.
export function settled(s: Life, before: Life) {
  // Someone can turn politics down without ever having been in it.
  if (!s.politics) return s;
  const on = s.rule?.on;
  const by = s.politics.voice - (before.politics?.voice ?? s.politics.voice);
  const title = before.choice?.title ?? "";
  if (on && by && on.why.length < 20)
    on.why.push({
      text:
        title === officeTitle(before) || !title
          ? "Party business"
          : title.slice(0, 80),
      by,
    });
  sync(s);
  if (uninvited(s)) take(s);
  return s;
}
export function ruleNote(s: Life) {
  const r = s.rule;
  if (r?.on) return `Approval ${s.politics!.voice}%`;
  return r?.past.length ? "Life after Harbour House" : null;
}
export const ruleLabel = (s: Life) =>
  primeMinister(s)
    ? "Running the country"
    : s.rule?.past.length
      ? "Life after power"
      : "The road to Harbour House";
