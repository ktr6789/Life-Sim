import { careers } from "../careers";
import type { Choice, Life } from "../life";
import { promotion } from "../lifestyle/career";
import { clamp, money } from "../relationships/shared";
import { vary } from "../wording";
import { goals, nothingYears } from "./aims";
import {
  answer,
  apply,
  context,
  present,
  type Appoint,
  type Context,
} from "./events";
import {
  aims,
  begin,
  bond,
  chance,
  deed,
  did,
  first,
  goOut,
  idle,
  later,
  move,
  note,
  onJob,
  percent,
  shunned,
  startAfresh,
  strain,
  sync,
  vouched,
  ways,
  who,
  wins,
  workplace,
  type Aim,
  type Colleague,
  type Role,
  type Way,
} from "./state";

export { workBirthday } from "./events";
export { workingYear } from "./year";
export { workingStories } from "./story";
export { edge, shunned, validWorking, vouched, type Working } from "./state";

const effort = 20;
// Students and apprentices have to be allowed to touch things first.
const trusted = (s: Life) =>
  s.rank > 0 || (s.track !== "tech" && s.track !== "trade");
export const workingLabel = (s: Life) =>
  onJob(s) && trusted(s)
    ? "Your working life"
    : idle(s)
      ? "Out of work"
      : undefined;

const feel = (n: number, words: [string, string, string, string]) =>
  words[n < 25 ? 0 : n < 50 ? 1 : n < 75 ? 2 : 3];
const people = (c: Context) =>
  [
    `${c.boss} is your boss${c.was ? { rival: ", and used to be your rival", mate: ", and used to be your friend", kid: ", and used to be your trainee", boss: "" }[c.was] : ""}. ${feel(c.bond("boss"), ["They’d like you gone.", "They put up with you.", "They think you’re all right.", "They’d do a lot for you."])}`,
    `${c.rival} is your rival. ${feel(c.bond("rival"), ["It’s war.", "You’re polite in lifts.", "There’s some respect.", "You’d miss each other."])}`,
    `${c.mate} is your friend here. ${feel(c.bond("mate"), ["It’s gone cold.", "It’s been better.", "They save you a seat.", "They’d walk into the sea for you."])}`,
    ...(c.has("kid")
      ? [
          `${c.kid} is your trainee. ${feel(c.bond("kid"), ["They’re frightened of you.", "They’re keeping a list.", "They write down what you say.", "They think you invented it."])}`,
        ]
      : []),
  ].join(" ");
const mood = (c: Context) =>
  `Work thinks you’re ${feel(c.w.standing, ["a problem", "furniture", "solid", "the future"])}. ${feel(c.w.spark, ["You hate it here.", "You’re going through the motions.", "You don’t mind it.", "You still like it."])}`;

const close = { "work:close": "Never mind" };
const yearly = (s: Life, key: string) => !s.used.includes("work:" + key);
const spent = (s: Life, key: string, energy: number) => {
  s.used.push("work:" + key);
  s.energy = clamp(s.energy - energy);
};
const pushOdds = (c: Context) => {
  const { aim, way } = c.w;
  const goal = goals[aim!.kind];
  return percent(goal.odds(c) + (way ? (goal.help[way] ?? 0) : 0));
};
function openAims(s: Life): Aim[] {
  const w = s.working!;
  const over = (k: Aim) =>
    w.deeds
      .filter((d) => d.key.startsWith(k + ":"))
      .some((d) => !d.key.endsWith(":lost") || s.age - d.age < 5);
  return aims.filter(
    (k) => !over(k) && (k !== "corner" || !!promotion(s)?.canAsk),
  );
}
export function workingPlan(s: Life): Choice | null {
  const label = workingLabel(s);
  if (!label) return null;
  const w = begin(s);
  const c = context(s);
  const options: Record<string, string> = {};
  if (idle(s)) return { title: label, ...outOfWork(c) };
  options["work:ways"] = w.way
    ? `How you work · ${ways[w.way].name}`
    : "Choose how you work";
  const aim = w.aim;
  if (!aim) {
    if (openAims(s).length) options["work:aims"] = "Something to go after";
  } else {
    const goal = goals[aim.kind];
    if (
      aim.kind !== "nothing" &&
      aim.since < s.age &&
      yearly(s, "push") &&
      s.energy >= effort
    )
      options["work:push"] =
        `${goal.name(c)} · ${pushOdds(c)}% chance · ${effort} energy`;
    options["work:drop"] = `Give up: ${lower(goal.name(c))}`;
  }
  if (yearly(s, "person") && s.energy >= 10)
    options["work:people"] = "Spend time on somebody there";
  if (w.spark < 50 && !recently(s, "rest", 5))
    options["work:rest"] = `Take two months off · costs ${money(restCost(s))}`;
  if (s.age - w.joined >= 3 && yearly(s, "move") && s.energy >= effort)
    options["work:move"] =
      `Look for the same job somewhere else · ${moveOdds(c)}% chance · ${effort} energy`;
  options["work:quit"] = "Hand in your notice";
  const progress = !aim
    ? ""
    : aim.kind === "nothing"
      ? ` You’ve done nothing for ${aim.steps} of ${nothingYears} years.`
      : ` You’re trying to ${lower(goals[aim.kind].name(c))}. It’s gone well ${times(aim.steps)} and badly ${times(aim.slips)}. Three of either settles it.`;
  return {
    title: label,
    text: `You’re at ${workplace(s)}. ${people(c)} ${mood(c)}${progress}`,
    options: { ...options, ...close },
  };
}
const lower = (t: string) => t[0].toLowerCase() + t.slice(1);
const times = (n: number) => ["not at all", "once", "twice"][n] ?? n + " times";
const recently = (s: Life, key: string, years: number) =>
  s.working!.deeds.some((d) => d.key === key && s.age - d.age < years);
const restCost = (s: Life) => Math.round((s.pay * 1.2) / 100) * 100;
const moveOdds = (c: Context) =>
  percent(45 + (c.w.standing - 50) * 0.3 + (c.s.skill - 50) * 0.4);

// Everyone you ever worked with who’d still pick up.
const contact = (s: Life): Colleague | undefined =>
  [...s.working!.people]
    .filter((p) => p.now !== "dead" && !did(s, "rang:" + first(p.name)))
    .sort((a, b) => b.bond - a.bond)[0];
function outOfWork(c: Context) {
  const { s, w } = c;
  const options: Record<string, string> = {};
  if (yearly(s, "odd") && s.energy >= effort)
    options["work:odd"] = `Do odd jobs for cash · ${effort} energy`;
  const old = contact(s);
  if (old && !vouched(s) && yearly(s, "ring"))
    options["work:ring"] =
      `Ring ${first(old.name)} and ask for a good word · ${percent(old.bond)}% chance`;
  if (shunned(s)) {
    if (yearly(s, "sorry") && s.energy >= effort)
      options["work:sorry"] =
        `Go round and say sorry · 45% chance · ${effort} energy`;
    if (!did(s, "alias"))
      options["work:alias"] = "Apply under your middle name";
  }
  const floor = s.track === "tech" || s.track === "trade" ? 1 : 0;
  if (s.rank > floor)
    options["work:bottom"] =
      `Start again as ${careers[s.track][floor][0]} · a job today`;
  const how = {
    sacked: "You were sacked.",
    quit: "You walked away from the last job.",
    laidoff: "You were laid off.",
    lost: "The last job’s gone.",
  }[w.out?.how ?? "lost"];
  return {
    text: `${how} ${
      s.age - (w.out?.since ?? s.age) < 1
        ? "It’s very quiet at eleven in the morning."
        : "People have stopped asking what you do."
    }${shunned(s) ? ` Nobody in the trade will see you before you’re ${w.black}. They’ve all heard a version of it.` : vouched(s) ? " Somebody’s put in a word. Apply for work, and mention it." : ""}`,
    options: { ...options, ...close },
  };
}

function pursue(s: Life, appoint: Appoint) {
  const w = s.working!;
  const c = context(s);
  const aim = w.aim!;
  const goal = goals[aim.kind];
  const odds = pushOdds(c);
  spent(s, "push", effort);
  if (wins(s, "push", odds)) {
    aim.steps++;
    if (aim.steps < 3) {
      note(s, goal.steps(c)[aim.steps - 1]);
      return;
    }
    delete w.aim;
    // One big day at work a year is plenty.
    if (w.last === s.age) {
      later(s, "aim-" + aim.kind, 1);
      note(s, "It’s all in place. You’re waiting for the right morning.");
    } else {
      w.last = s.age;
      s.choice = present(s, "aim-" + aim.kind);
    }
    return;
  }
  aim.slips++;
  if (aim.slips < 3) {
    note(s, goal.slips(c)[aim.slips - 1]);
    return;
  }
  delete w.aim;
  apply(s, goal.fail(c), appoint);
}
const visits: Record<Role, (c: Context) => string[]> = {
  boss: ({ boss }) => [
    `You asked ${boss} for advice. You didn’t need any. ${boss} talked for an hour and thinks that you’re very bright.`,
    `You found out that ${boss} keeps bees. You know a great deal about bees now.`,
    `You stayed late to help ${boss} find a file. It was under ${boss}. Neither of you has told anybody.`,
  ],
  rival: ({ rival }) => [
    `You told ${rival} that something they’d done was good. ${rival} checked it for a trick for two days.`,
    `You and ${rival} got stuck with the same awful client and came out of it with a private joke.`,
    `You bought ${rival} a coffee. ${rival} bought you a slightly bigger one.`,
  ],
  mate: ({ mate }) => [
    `You and ${mate} had lunch on the fire escape and didn’t mention work until the bell.`,
    `${mate} taught you to juggle in the store room. You’re both on a list now.`,
    `You drove ${mate} home, and sat outside for an hour with the engine off, talking.`,
  ],
  kid: ({ kid }) => [
    `You let ${kid} do the hard bit, and stood where they could see you, not helping. They did it.`,
    `You showed ${kid} the trick with the thing. Nobody had ever shown you. You’d had to work it out.`,
    `${kid} made a terrible mistake. You told them about yours. It took most of the afternoon.`,
  ],
};

export function workAction(s: Life, id: string, appoint: Appoint): boolean {
  if (id === "work:close") return true;
  if (id.startsWith("work:ev:")) {
    const [key, pick] = id.slice(8).split(":");
    return answer(s, key, pick, appoint);
  }
  if (!workingLabel(s)) return false;
  const w = begin(s);
  const c = context(s);
  const [, act, arg] = id.split(":");
  if (act === "ways" && !arg) {
    s.choice = {
      title: "How you work",
      text: "It changes a little every year, and after enough years it’s who you were. You can change your mind.",
      options: {
        ...Object.fromEntries(
          (Object.keys(ways) as Way[])
            .filter((k) => k !== w.way)
            .map((k) => [`work:way:${k}`, `${ways[k].name} · ${ways[k].text}`]),
        ),
        ...(w.way ? { "work:way:none": "Just do the job" } : {}),
        ...close,
      },
    };
    return true;
  }
  if (act === "way") {
    if (w.aim?.kind === "nothing" && arg !== "coaster") delete w.aim;
    if (arg === "none") {
      delete w.way;
      delete w.since;
      note(s, "You decided just to do the job, and go home, and see.");
      return true;
    }
    if (!Object.hasOwn(ways, arg)) return false;
    w.way = arg as Way;
    w.since = s.age;
    note(
      s,
      {
        climber: `You bought a better coat and started taking the lift with ${c.boss}.`,
        coaster:
          "You worked out what would happen if you did slightly less. Nothing did.",
        craft:
          "You decided to get really good at it, whether or not anybody was looking.",
        saint: `You asked ${c.mate} how they were, and then waited for the answer.`,
        snake: "You started a second notebook. It’s got a lock.",
        union:
          "You were elected union rep. You were the only one who’d turned up.",
        hopper: "You didn’t unpack your box.",
        workaholic: "You bought a toothbrush for the office.",
      }[w.way],
    );
    return true;
  }
  if (act === "aims") {
    s.choice = {
      title: "Something to go after",
      text: "One at a time. You can push once a year. Three good years get you there, and three bad ones finish it.",
      options: {
        ...Object.fromEntries(
          openAims(s).map((k) => [
            `work:aim:${k}`,
            `${goals[k].name(c)} · ${goals[k].text(c)}`,
          ]),
        ),
        ...close,
      },
    };
    return true;
  }
  if (act === "aim") {
    const kind = arg as Aim;
    if (w.aim || !openAims(s).includes(kind)) return false;
    // The first push can come the year after you make up your mind.
    w.aim = { kind, since: s.age, steps: 0, slips: 0 };
    if (kind === "nothing") {
      w.way = "coaster";
      w.since = s.age;
      note(
        s,
        "You bought a folder. You put a takeaway menu in it, for weight.",
      );
    } else
      note(
        s,
        {
          feud: `You looked across at ${c.rival}, and ${c.rival} looked across at you, and you both sat down very slowly.`,
          great:
            "You started something that nobody had asked for. You did it after hours, with the door shut.",
          corner:
            "You stood in the corner office when it was empty and tried out the chair. It goes back quite a long way.",
          mutiny: `You asked ${c.mate}, quite casually, whether anybody else was unhappy. ${c.mate} shut the door.`,
          exit: "You wrote a date on a piece of paper, and put it in your shoe.",
          walkout:
            "You wrote the first line of a speech. It’s “No, I’ll tell you what.”",
        }[kind],
      );
    return true;
  }
  if (act === "drop") {
    if (!w.aim) return false;
    note(
      s,
      `You stopped trying to ${lower(goals[w.aim.kind].name(c))}. You had a nice weekend.`,
    );
    delete w.aim;
    return true;
  }
  if (act === "push") {
    if (!w.aim || w.aim.kind === "nothing" || !yearly(s, "push")) return false;
    if (s.energy < effort || w.aim.since >= s.age) return false;
    pursue(s, appoint);
    return true;
  }
  if (act === "people") {
    const roles = (["boss", "rival", "mate", "kid"] as const).filter((r) =>
      who(s, r),
    );
    s.choice = {
      title: "Who gets the time?",
      text: people(c),
      options: {
        ...Object.fromEntries(
          roles.map((r) => [
            `work:person:${r}`,
            `${c[r]} · ${{ boss: "your boss", rival: "your rival", mate: "your friend", kid: "your trainee" }[r]} · 10 energy`,
          ]),
        ),
        ...close,
      },
    };
    return true;
  }
  if (act === "person") {
    const role = arg as Role;
    if (!who(s, role) || !yearly(s, "person") || s.energy < 10) return false;
    spent(s, "person", 10);
    note(s, vary(s, visits[role](c)));
    bond(s, role, 14);
    s.mood = clamp(s.mood + (role === "mate" ? 5 : 2));
    if (role === "boss") move(s, 3);
    if (role === "kid") move(s, 0, 4);
    return true;
  }
  if (act === "rest") {
    if (!onJob(s) || w.spark >= 50 || recently(s, "rest", 5)) return false;
    s.cash -= restCost(s);
    deed(s, "rest");
    move(s, -5, 26);
    strain(s, -4);
    s.mood = clamp(s.mood + 10);
    note(
      s,
      `You took two months off. For the first three weeks you woke up at six and stood in the kitchen. Then one morning it was ten. ${c.boss} sent an email with “no rush” in the subject, and you didn’t rush.`,
    );
    return true;
  }
  if (act === "move") {
    if (!onJob(s) || s.age - w.joined < 3 || !yearly(s, "move")) return false;
    if (s.energy < effort) return false;
    spent(s, "move", effort);
    if (wins(s, "move", moveOdds(c))) {
      startAfresh(s);
      sync(s);
      move(s, 0, 22);
      s.cash += 1500;
      note(
        s,
        `You took the same job at ${workplace(s)}, with $1,500 for signing. The boss is ${first(who(s, "boss")!.name)}. ${c.mate} has made you promise to have lunch, and you both nearly believe it.`,
      );
    } else {
      bond(s, "boss", -10);
      note(
        s,
        `You told ${c.boss} you were at the dentist. The interview was with ${c.boss}’s sister-in-law. ${c.boss} asked how your teeth were.`,
      );
    }
    return true;
  }
  if (act === "quit") {
    if (!onJob(s)) return false;
    if (arg !== "yes") {
      s.choice = {
        title: "Hand in your notice?",
        text: `Your pay stops straight away. You haven’t got anything else lined up. You’ll need to apply for work, and ${c.boss} might not be asked for a kind word.`,
        options: {
          "work:quit:yes": "Hand it in",
          "work:close": "Put it back in your bag",
        },
      };
      return true;
    }
    s.mood = clamp(s.mood + (w.spark < 40 ? 14 : 2));
    move(s, 0, 12);
    note(
      s,
      w.spark < 45
        ? `You handed it in on a Monday, so as not to waste the Monday. ${c.boss} read it twice, looking for the threat. There wasn’t one. You could hear birds.`
        : `You handed in your notice. ${c.mate} thought that it was a joke, and waited all day for the end of it.`,
    );
    goOut(s, "quit");
    return true;
  }

  // The rest is for people without a job.
  if (!idle(s)) return false;
  if (act === "odd") {
    if (!yearly(s, "odd") || s.energy < effort) return false;
    spent(s, "odd", effort);
    s.cash += 1800;
    move(s, 0, 2);
    note(
      s,
      vary(s, [
        "You cleared out a dead man’s shed for $1,800. He’d labelled everything. You’ve got a jar of screws called “good ones”.",
        "You counted cars at a roundabout for three weeks and made $1,800. There were 41,206. One of them waved.",
        "You were paid $1,800 to be the back half of a crowd. If you know where to look, you can see your elbow.",
        "You walked nine dogs a day and earned $1,800. Eight of them liked you.",
        "You painted a very long fence for $1,800. At the end of it was the man who’d painted it last time. He came out to look.",
      ]),
    );
    return true;
  }
  if (act === "ring") {
    const old = contact(s);
    if (!old || vouched(s) || !yearly(s, "ring")) return false;
    spent(s, "ring", 0);
    const name = first(old.name);
    if (wins(s, "ring", percent(old.bond))) {
      w.word = s.age;
      deed(s, "rang:" + name);
      note(
        s,
        `You rang ${name}. You’d practised, and got it wrong, and ${name} said, “Do you want me to ring them?” before you’d finished. They’ve rung them.`,
      );
    } else {
      old.bond = clamp(old.bond - 5);
      note(
        s,
        `You rang ${name}. ${name} was so pleased to hear from you, and it was about eleven minutes before you both realised that you were each hoping the other had a job going.`,
      );
    }
    return true;
  }
  if (act === "sorry") {
    if (!shunned(s) || !yearly(s, "sorry") || s.energy < effort) return false;
    spent(s, "sorry", effort);
    if (wins(s, "sorry", 45)) {
      delete w.black;
      move(s, 6, 4);
      note(
        s,
        "You went round to see them all, one at a time, with a cake. The third one said that they’d wanted to do it themselves for years. You can work again.",
      );
    } else
      note(
        s,
        "You took a cake round. You could see them through the glass, being very still. You ate the cake at the bus stop.",
      );
    return true;
  }
  if (act === "alias") {
    if (!shunned(s) || did(s, "alias")) return false;
    delete w.black;
    w.word = s.age;
    deed(s, "alias");
    later(s, "found-out", 2 + Math.floor(chance(s, "alias") * 3));
    note(
      s,
      "You sent it off under your middle name, with a small moustache in the photo. They’d love to meet you. You’ve been practising turning round when people say it.",
    );
    return true;
  }
  if (act === "bottom") {
    const floor = s.track === "tech" || s.track === "trade" ? 1 : 0;
    if (s.rank <= floor) return false;
    s.rank = floor;
    note(
      s,
      "You went back to the bottom. They gave you a badge with a star on it, for new people. The person showing you round is twenty-two, and explained what a stapler was, and you let them.",
    );
    deed(s, "bottom");
    appoint(s);
    sync(s);
    move(s, 0, 8);
    return true;
  }
  return false;
}
