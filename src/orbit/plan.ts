import { vocation } from "../belief/state";
import type { Choice, Life } from "../life";
import { serving } from "../politics/state";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { atSea } from "../sea/state";
import { serving as uniformed, training } from "../service/state";
import { vary } from "../wording";
import { context, count } from "./context";
import { giveUpWork, join, part } from "./effects";
import { crewmates, present, ready } from "./events";
import {
  rootOf,
  deskOdds,
  hopOdds,
  iceOdds,
  paperOdds,
  seatOdds,
  shopOdds,
} from "./odds";
import {
  add,
  around,
  begin,
  chance,
  deed,
  did,
  expecting,
  finish,
  flights,
  flown,
  has,
  intake,
  kids,
  lastFlight,
  littleOnes,
  nextIntake,
  note,
  oldest,
  offWorld,
  onStaff,
  percent,
  roots,
  setPost,
  title,
  ways,
  wayIds,
  whereabouts,
  type End,
  type Orbit,
  type Way,
} from "./state";

const effort = 20;
const iceFrom = 22;
// Whatever already has your year. You can’t be up there and here as well.
export function busy(s: Life) {
  if (s.crime?.case) return "You can’t leave with a case open.";
  if (serving(s)) return "Parliament won’t let you go.";
  if (atSea(s)) return "You’ve been at sea for most of this year.";
  if (offWorld(s))
    return `You’ve been ${whereabouts(s)} for most of this year.`;
  if (expecting(s)) return "There’s a baby on the way.";
  if (s.good && !s.good.end && s.good.worked === s.age)
    return "You’ve given this year to your cause.";
  if (s.eye?.file?.count && s.eye.file.year === s.age)
    return "You’ve given this year to a case.";
  if (s.quest?.on?.last === s.age)
    return "You’ve given this year to your life’s work.";
  if (s.end - s.age <= 1) return "Dr Arai won’t sign you off this year.";
  return null;
}
// What has to be put down before anybody gives you a pass.
export function tied(s: Life) {
  if (s.age >= retirementAge) return "They don’t take people on past 64.";
  if (serving(s)) return "Finish your time in parliament first.";
  if (vocation(s)) return "You’ve given your working life to something else.";
  if (s.empire?.firm && !s.empire.firm.heir)
    return "Sell or close your company first.";
  if (s.business && !s.business.staffed && !s.business.managed)
    return "Tideway needs you. Find somebody to run it, or sell it, first.";
  if (s.degree || s.course) return "Finish or leave your course first.";
  if (!s.rank && ["tech", "trade"].includes(s.track) && !onStaff(s))
    return "Finish your training first.";
  if (training(s)) return "Finish your basic training first.";
  return null;
}
const dial = (n: number, words: [string, string, string, string]) =>
  words[n < 25 ? 0 : n < 50 ? 1 : n < 75 ? 2 : 3];
const upText = (s: Life, o: Orbit) => {
  const a = o.aboard!;
  const who = [
    ...(a.with === "tibby" || a.with === "both" ? ["Tibby Rowntree"] : []),
    ...(a.with === "baxter" || a.with === "both" ? ["Baxter Lorimer"] : []),
  ];
  return a.kind === "orbit"
    ? `It’s quiet for once. Solveig Rask’s got a crossword and Ged Vell’s humming.${who.length ? ` ${who.join(" and ")} ${who.length > 1 ? "are" : "is"} up here with you.` : ""} Damage ${a.wear}/100. Research ${a.work}/100. More damage makes coming down riskier. Money and rent carry on without you. Your next birthday’s on the ground, so ending the year here brings you down.`
    : `It’s dark, and it’s ${50 + (s.seed % 20)} below. There are fourteen of you, and nobody can leave until October. Damage ${a.wear}/100. Research ${a.work}/100. Ending the year here brings the first plane.`;
};
function aboardPlan(s: Life, o: Orbit): Choice {
  const a = o.aboard!;
  const options: Record<string, string> = {};
  const c = context(s);
  const once = (id: string, label: string, cost: number) => {
    if (!a.did.includes(id) && s.energy >= cost)
      options["orbit:do:" + id] = label + (cost ? ` · ${cost} energy` : "");
  };
  once("mend", "Mend what you can reach · damage −12", 10);
  once("study", "Work late in the lab · research +12", 10);
  once("ring", `Ring ${c.peer ?? (c.kids || c.friend)}`, 0);
  once(
    "look",
    a.kind === "orbit" ? "Look out of the window" : "Go out and look up",
    0,
  );
  options["orbit:close"] = "Close";
  return {
    title: a.kind === "orbit" ? "Aboard Perch" : "Halfway Station",
    text: upText(s, o),
    options,
  };
}
const chairOdds = (s: Life) =>
  percent(s.orbit!.favour * 0.4 + s.orbit!.crew * 0.2 - 18);
export function orbitPlan(s: Life): Choice {
  const o = s.orbit;
  const options: Record<string, string> = {};
  if (o?.aboard) return aboardPlan(s, o);
  const lines: string[] = [];
  const staff = onStaff(s);
  const stuck = busy(s);
  const fresh = o?.last !== s.age;
  const act = (id: string, label: string, cost = effort, cash = 0) => {
    if (s.energy < cost || s.cash < cash) return;
    options["orbit:do:" + id] =
      label +
      (cash ? " · " + money(cash) : "") +
      (cost ? ` · ${cost} energy` : "");
  };
  // `begin` is only for real when you do something, so read a copy until then.
  const v = o ? s : { ...s };
  const now = o ?? begin(v);
  if (!o)
    lines.push(
      `The Southern Space Office takes six people every four years, from 21 to ${oldest}. Eleven thousand apply. ${roots[rootOf(s)][1]} Most people never get in, and most of those who do wait years for a seat. There are other ways to get near it: a winter at Halfway Station in Antarctica, a private launch company, or a headset at mission control.`,
    );
  else {
    if (staff)
      lines.push(
        `You’re ${o.post === "chair" ? "director of the Space Office" : (/^[AEIOU]/.test(title(o)!) ? "an " : "a ") + title(o)!.toLowerCase()}${o.post === "upward" ? " at Upward" : ""}.`,
      );
    if (o.way) lines.push(`${ways[o.way][0]}. ${ways[o.way][1]}`);
    lines.push(
      `Training ${o.ready}/100. Standing ${o.favour}/100. Crew trust ${o.crew}/100. Health ${o.body}/100, and Dr Arai grounds people under 32.${o.fame ? ` Fame ${o.fame}/100.` : ""}`,
    );
    if (staff && ["corps", "chair"].includes(o.post!)) {
      if (around(o, "tibby"))
        lines.push(
          `Tibby ${dial(o.tibby, ["doesn’t talk to you", "is careful with you", "saves you a seat", "would follow you anywhere"])}.`,
        );
      if (around(o, "baxter"))
        lines.push(
          `Baxter ${dial(o.baxter, ["wants you gone", "wants your seat", "has started nodding", "would never say it, but he’d miss you"])}.`,
        );
    }
    if (o.seat !== undefined)
      lines.push(
        s.age >= o.seat
          ? "There’s a rocket with your name on the list."
          : `Your seat’s for the year you turn ${o.seat}.`,
      );
  }
  if (!fresh) lines.push("You’ve done your one big thing for this year.");
  if (stuck) lines.push(stuck);
  const barrier = staff ? null : tied(s);
  if (o?.post === "corps" && staff) {
    if (o.seat !== undefined && s.age >= o.seat && !stuck && s.energy >= 30)
      options["orbit:do:go"] = "Go to the pad · six months away";
    else if (o.seat !== undefined && s.age >= o.seat && !stuck)
      lines.push("You need 30 energy to go.");
    if (o.rank && o.seat === undefined && !stuck) {
      if (s.age >= lastFlight - 1)
        lines.push(`They won’t send anybody over ${lastFlight - 1}.`);
      else if (o.asked === s.age)
        lines.push("The list’s been up this year. You weren’t on it.");
      else
        options["orbit:do:seat"] =
          `Put your name down for the next seat · ${seatOdds(s)}% chance`;
    } else if (!o.rank)
      lines.push("Nobody flies until they’ve done two years.");
    if (fresh) {
      act("train", "Train until you can do it asleep · training +9, health −2");
      act("court", "Carry Bridie Strood’s boxes · standing +10, crew trust −3");
      act("mates", "Look after the others · crew trust +10");
      act("rest", "Do what Dr Arai says · health +11", 10);
      act("tour", "Go round the schools, in the suit · fame +9, standing +3");
      act("family", "Be at home when you’re at home", 10);
    }
  }
  if (o?.post === "chair" && staff && fresh) {
    act("court", "Have lunch with the minister · standing +10, crew trust −3");
    act("mates", "Learn everybody’s name · crew trust +10");
    act("family", "Leave at five · time at home", 10);
  }
  if (o?.post === "control" && staff && fresh) {
    act("shift", "Take the night shifts · standing +9, training +3");
    act("mates", "Bring the biscuits · crew trust +10", 10);
    act("family", "Swap your weekends · time at home", 10);
  }
  if (o?.post === "upward" && staff) {
    if (fresh) {
      act("shift", "Check every bolt · standing +5, training +5");
      act("family", "Leave at five · time at home", 10);
    }
    if (o.rank && !flights(o, "hop").length && !stuck && o.asked !== s.age)
      act(
        "hop",
        `Ask Rex Halcyon for the spare seat, for eleven minutes · ${hopOdds(s)}% chance · standing −10`,
        10,
      );
  }
  if (!staff || o?.post === "control" || o?.post === "upward") {
    if (did(now, "in"))
      lines.push("The Office doesn’t take anybody back. It’s on the pass.");
    else if (s.age <= oldest) {
      const open = intake(s) && s.age >= 21;
      if (!open)
        lines.push(
          s.age > oldest - 4 && nextIntake(s) > oldest
            ? "The Office won’t open its doors again before you’re too old."
            : `The Office next opens its doors when you’re ${nextIntake(s)}.`,
        );
      else if (tied(s)) lines.push(tied(s)!);
      else if (!stuck && fresh)
        act(
          "apply",
          `${now.tries ? "Apply again" : "Apply"} to the Southern Space Office · ${paperOdds(v)}% chance your form gets read twice`,
        );
    } else if (!flown(now))
      lines.push(`The Office doesn’t take anybody over ${oldest}.`);
    if (fresh)
      act(
        "ready",
        "Swim, study and practise being cold · training +13, health +3",
        effort,
        400,
      );
  }
  if (!staff && fresh && s.age < retirementAge - 3) {
    if (barrier) {
      if (!lines.includes(barrier)) lines.push(barrier);
    } else {
      act("control", `Apply to mission control · ${deskOdds(v)}% chance`);
      act(
        "upward",
        `Apply to Upward, a launch company · ${shopOdds(v)}% chance`,
      );
    }
  }
  if (fresh && !stuck && o?.post !== "chair") {
    if (s.age < iceFrom)
      lines.push(`Halfway Station takes people from ${iceFrom}.`);
    else if (s.age <= 60 && !(o?.seat !== undefined)) {
      const why = staff ? null : barrier;
      if (!why)
        act(
          "ice",
          `Winter at Halfway Station, Antarctica · ${iceOdds(v)}% chance · nobody can leave until spring${staff ? "" : uniformed(s) || s.pay > 0 ? ", and you give up your job" : ""}`,
        );
    }
  }
  if (o) {
    if (flown(o) && !did(o, "book") && fresh)
      act("book", `Write the book · receive ${money(bookPay(o))}`);
    options["orbit:open:way"] = "What sort of astronaut are you?";
    if (
      staff &&
      o.post === "corps" &&
      flown(o) &&
      s.age >= 45 &&
      o.seat === undefined &&
      fresh
    )
      act("chair", `Ask for Bridie Strood’s chair · ${chairOdds(s)}% chance`);
    if (staff)
      options["orbit:do:leave"] =
        "Hand in your pass · you’d leave your job" +
        (o.post === "corps" ? ", and they don’t take people back" : "");
    options["orbit:open:ends"] = "Stopping for good";
  }
  options["orbit:close"] = "Close";
  return { title: "The long way up", text: lines.join(" "), options };
}
const bookPay = (o: Orbit) => 5000 + 300 * o.fame;
function wayPlan(s: Life): Choice {
  return {
    title: "What sort of astronaut are you?",
    text: "By the book mends things a little better. Glory makes more of a name. Science gets more done. The crew first costs less at home, and keeps people.",
    options: {
      ...Object.fromEntries(
        wayIds
          .filter((w) => w !== s.orbit!.way)
          .map((w) => ["orbit:way:" + w, `${ways[w][0]} · ${ways[w][1]}`]),
      ),
      "orbit:back": "Back",
    },
  };
}
const shareValue = (s: Life) =>
  did(s.orbit!, "napkin") ? (has(s, "napkin", 0.35) ? 85000 : 5000) : 8000;
function endings(s: Life) {
  const o = s.orbit!;
  const staff = onStaff(s);
  const list: Partial<Record<End, string>> = {};
  if (flown(o)) list.hung = "Hang up the suit";
  if (staff && o.post === "control" && s.age - o.since >= 6)
    list.voice = "Take off the headset";
  if (staff && o.post === "upward" && s.age - o.since >= 5)
    list.shares = "Sell your share of Upward · what it’s worth, nobody knows";
  if (flights(o, "ice").length >= 2)
    list.ice = "Choose the ice. That was the one";
  if (o.tries && !flown(o)) list.nearly = "Settle for having nearly gone";
  if (!flown(o)) list.quit = "Put the rope away, and stop looking up";
  return list;
}
function endPlan(s: Life): Choice {
  const list = endings(s);
  return {
    title: "Stopping for good",
    text: `This closes the long way up for the rest of your life. People, letters and one or two secrets may still find you.${onStaff(s) ? " You’d leave your job." : ""}`,
    options: {
      ...Object.fromEntries(
        Object.entries(list).map(([k, v]) => [
          "orbit:end:" + k,
          v + " · finish",
        ]),
      ),
      "orbit:back": "Back",
    },
  };
}
function stop(s: Life, how: End) {
  const o = s.orbit!;
  const value = how === "shares" ? shareValue(s) : 0;
  if (o.post) part(s);
  finish(s, how);
  s.cash += value;
  const lines: Partial<Record<End, string>> = {
    hung: "You hung it up yourself. It’s on the hook, with your name, and it’s still got the shape of you in it. On the way out you turned the light off, and then went back and checked.",
    voice:
      "You took off the headset, and there was still a voice, for a second, very small, on the desk. Somebody else picked it up. “We’re here,” they said.",
    shares: `You sold your share of Upward for ${money(value)}. ${value > 50000 ? "The man at the bank asked to see the napkin." : "Rex Halcyon says you’ve got out at exactly the wrong time. He’s said that every year since he started."}`,
    ice: "You’ve stopped asking about the sky. You’ve been to a place that’s as far away as that, and it had soup. You’ve written to Gudrun Thule. “Good,” she wrote back. It’s the longest letter she’s ever sent.",
    nearly: did(o, "in")
      ? "You were an astronaut who never went. You’ve got the pin, and you’ve got the lanyard, and when people ask, you’ve decided to tell them exactly that."
      : did(o, "met")
        ? "You got as far as the pool, and then you didn’t go. It’s a good story, and it’s true, and you’ve decided to stop adding to it."
        : "You filled in the form. It’s a short story, and it’s true, and you’ve decided to stop adding to it.",
    quit: "You put the rope in a box, and the box in a cupboard. That night there was something bright, going over, left to right. You drew the curtains, quite gently.",
  };
  note(s, lines[how]!, how === "quit" ? -4 : 6);
}
function goodHours(s: Life) {
  if (s.dating) {
    const p = s.people.peer;
    p.trust = clamp(p.trust + 9);
    p.closeness = clamp(p.closeness + 6);
  }
  kids(s, 7, 4);
  const c = context(s);
  note(
    s,
    vary(s, [
      c.near
        ? `You came home every night for a year. ${c.near} has stopped cooking for one and a half.`
        : c.kids
          ? `You did every bedtime. ${c.kids} asked for the one about the toilet.`
          : `You had ${c.friend} round on Fridays. You did the washing-up, with gravity.`,
      c.kids
        ? `You taught ${c.kids} to find north. It’s been used against you in the car.`
        : `You learned to cook one thing. ${c.near ?? c.friend} has had it nineteen times.`,
      "You put your phone in a drawer at six. It rang in there, some nights, and it was never the end of the world.",
      "You painted the ceiling, badly, lying on your back. It’s how you’re most at home.",
      `You and ${c.near ?? c.friend} took a train to the end of the line, to see what was there. There was a bench.`,
    ]),
    6,
  );
}
const did12: Record<string, string[]> = {
  train: [
    "You did the fire drill two hundred times. You did it once at home, with the toaster, and scared everybody.",
    "You can put the suit on in four minutes, in the dark, upside down. There’s been no call for it at weddings.",
    "You learned all nine hundred switches. You dream about the one marked SPARE.",
    "You spent a month in a chamber with three people and one pack of cards. You came out friends, with fifty-one cards.",
    "You flew the simulator until the simulator needed a rest.",
    "You’ve been upside down for a good part of this year. You can hear it when you shake your head.",
  ],
  court: [
    "You carried boxes. You remembered birthdays. You laughed at a joke about valves. It was a very good year for boxes.",
    "You sat on nine committees. You were the only person who’d read the papers, and it’s been noticed, with some alarm.",
    "You drove a senator to the airport. He was sick in your glove box. He’s sent a card.",
    "You wrote a report on chairs. It’s been called “brave”.",
    "You found the missing budget. It was under a plant. You put it back where somebody more important would find it.",
  ],
  mates: [
    "You covered two night shifts, a christening and somebody’s driving test.",
    "You started a soup rota. It’s got more members than there are people in the building.",
    "You found out who’d been crying in the good toilet, and went and stood outside it, and talked about football.",
    "You learned everybody’s mother’s name. It took all year, and it’s the most useful list that you’ve got.",
    "You ran the Christmas quiz. Solveig Rask won. Nobody had asked her a question.",
  ],
  rest: [
    "You slept, swam and ate things that were green. Dr Arai drew a small star on your chart.",
    "You gave up salt, late nights and arguing. You’ve gone back to one of them.",
    "You walked up the same hill every morning. By the end, the hill had noticed.",
    "You did nothing, under supervision. It’s harder than the spinner.",
  ],
  tour: [
    "You did forty schools. It’s always the toilet. You’ve got it down to six minutes, with a hand puppet.",
    "You opened a supermarket, in the suit, in March. A woman asked you where the eggs were. You knew.",
    "You stood in a shopping centre for nine Saturdays. One boy came every week, and never said anything.",
    "You were on the radio. They’d wanted a chef.",
  ],
  bolts: [
    "You checked four hundred and eleven bolts, and then you checked them in the other order.",
    "You found a loose one on the last day of the year. It was only a small one. You sat down for a bit.",
    "Somebody painted over the warning, because it clashed. You’ve painted it back, slightly larger.",
    "You wrote NO on things, in chalk, all year. You’ve gone through nine boxes of chalk.",
    "You were asked to be “less of a no person”. You said no.",
    "The tail fell off in March, very quietly, with nobody near it. You’ve kept your lunch in the other shed since.",
    "You taught the new ones to listen to it. If you tap it, a good one sounds like a bell, and a bad one sounds like a shed.",
    "You worked through three birthdays, and one was yours. There was a biscuit, with a match in it.",
    "The countdown’s been changed so that it starts at eleven. It’s Rex Halcyon’s lucky number. You’ve stopped asking.",
    "You signed for nine thousand things. You’ve read every one of them, and it’s made you very little fun at a restaurant.",
    "You took the whole door apart, and put it back together, and there was nothing left over. You went home early.",
  ],
  shift: [
    "You did the nights. The vending machine’s started giving you two.",
    "They’ve put in a new clock. It counts up, and the old one counts down, and at ten past four on most mornings they agree.",
    "You talked somebody through mending a tap, for six hours, by describing your own tap.",
    "There’s a plant on the desk that’s only ever seen the night shift. It’s doing better than any of you.",
    "You learned all of their coughs. You can tell who’s awake up there before they’ve said anything.",
    "You lost the signal for nine minutes in August. Nobody in the room breathed, and then there was somebody up there, singing.",
    "You ate your lunch at midnight for a year. You’ve started saying good morning to the moon.",
    "You worked through three birthdays, and one was yours. There was a biscuit, with a match in it.",
    "You read every number twice. On a Thursday in May, one of them was wrong, and nothing happened, because of you, and nobody knows.",
    "You were asked if it’s exciting. You said that if you’re any good at it, it isn’t.",
  ],
  ready: [
    "You swam in your clothes at the baths. They’ve asked you to use the other door.",
    "You learned to say “the valve is on fire” in Russian. You’ve said it to a man in a café, and he moved.",
    "You slept in the garden for the whole of July. A fox has got used to you.",
    "You practised being cold, being wrong and being woken up. You’re better at two of them.",
    "You did a course in knots, a course in blood and a course in getting on with people. You passed two.",
    "You ran up the car park every morning with a rucksack full of tins. Somebody’s started leaving more tins.",
  ],
};
function daily(s: Life, id: string) {
  const o = s.orbit!;
  o.last = s.age;
  spendEnergy(s, id === "rest" || id === "family" ? 10 : effort);
  if (id === "family") return goodHours(s);
  if (id === "train") {
    add(o, "ready", 9);
    add(o, "body", -2);
  }
  if (id === "court") {
    add(o, "favour", 10);
    add(o, "crew", -3);
  }
  if (id === "mates") {
    add(o, "crew", o.way === "crew" ? 13 : 10);
    if (o.post === "corps") add(o, "tibby", 5);
  }
  if (id === "rest") {
    add(o, "body", 11);
    s.fitness = clamp(s.fitness + 4);
  }
  if (id === "tour") {
    add(o, "fame", o.way === "glory" ? 12 : 9);
    add(o, "favour", 3);
  }
  if (id === "shift") {
    add(o, "favour", o.post === "control" ? 9 : 5);
    add(o, "ready", o.post === "control" ? 3 : 5);
  }
  if (id === "ready") {
    add(o, "ready", 13);
    add(o, "body", 3);
    s.fitness = clamp(s.fitness + 4);
  }
  note(s, vary(s, did12[id === "shift" && o.post === "upward" ? "bolts" : id]));
}
function pastime(s: Life, id: string) {
  const o = s.orbit!;
  const a = o.aboard!;
  a.did.push(id);
  const c = context(s);
  const ice = a.kind === "ice";
  switch (id) {
    case "mend":
      spendEnergy(s, 10);
      a.wear = clamp(a.wear - 12);
      note(
        s,
        ice
          ? vary(s, [
              "You mended a door, a heater and somebody’s boots. You’ve got a queue.",
              "You got the drain going with a kettle and some language. It’s the warmest you’ve been since April.",
            ])
          : vary(s, [
              "You mended a pump with a bit of another pump. That’s how you’ve ended up with one pump.",
              "You fixed the fan that dries the towel. There’s one towel. You’re very popular.",
              "You took the panel off, and there was a note behind it, from whoever had mended it last. It said “Sorry.”",
            ]),
      );
      break;
    case "study":
      spendEnergy(s, 10);
      a.work = clamp(a.work + 12);
      note(
        s,
        ice
          ? vary(s, [
              "You sat up with the ice. It cracks, very quietly, when it thinks that you’ve gone.",
              "You counted bubbles until you couldn’t. There are eleven thousand and four. You’d like somebody else to check.",
            ])
          : vary(s, [
              "You worked through three sunsets in the lab. That’s four and a half hours.",
              "You grew a lettuce. It didn’t know which way was up either. You’ve got quite close.",
              "You weighed some things that don’t weigh anything. It’s fiddlier than it sounds.",
            ]),
      );
      break;
    case "ring":
      if (s.dating) {
        const p = s.people.peer;
        p.trust = clamp(p.trust + 5);
      } else if (!littleOnes(s).length)
        s.people.friend.trust = clamp(s.people.friend.trust + 5);
      kids(s, 4);
      note(
        s,
        c.peer
          ? vary(s, [
              `You rang ${c.peer} for no reason. You could hear the radio on in the kitchen. You asked them to leave it on.`,
              `You rang ${c.peer}, who was cross about a gutter. It was lovely. You asked a lot of questions about the gutter.`,
              `You rang ${c.peer}, and neither of you had any news. You stayed on until they cut you off, not having any.`,
            ])
          : c.kids
            ? vary(s, [
                `You rang home. ${c.kids} told you about a tooth, a fight and a sandwich, in that order, with no gaps.`,
                `You rang home, and ${c.kids} put the phone down by the television, so that you could hear it. You listened to all of it.`,
                `You rang home. ${c.kids} asked what you’d had for tea. It was the thing in the tube. There was a very respectful silence.`,
              ])
            : vary(s, [
                `You rang ${c.friend}, who was on the bus, and described the bus to you.`,
                `You rang ${c.friend}, who put you on speaker at a barbecue. Everybody said hello, and then somebody burned something.`,
                `You rang ${c.friend}, and you both watched the same quiz, with a delay. You knew all the answers late.`,
              ]),
        4,
      );
      break;
    default:
      note(
        s,
        ice
          ? vary(s, [
              "You lay down on the snow in every coat you had. There were so many stars that you couldn’t find the ones you knew.",
              "The sky went green, and then it moved. You went in to tell people, and they’d all come out by the other door.",
            ])
          : vary(s, [
              "You found your own street, or where it would be. You had it under your thumb for a second and a half.",
              "You watched a storm for a whole turn of the world. It never made a sound. You kept waiting for the sound.",
              "You saw a thin green line along the edge of everything. That’s all the air there is. You breathed in.",
            ]),
        6,
      );
  }
}
// Runs one press of a menu. The caller has checked that the button was there.
export function run(s: Life, id: string): boolean {
  const [, verb, arg] = id.split(":");
  if (verb === "close") return true;
  if (verb === "back") {
    s.choice = orbitPlan(s);
    return true;
  }
  const o = begin(s);
  if (verb === "open") {
    s.choice = arg === "way" ? wayPlan(s) : endPlan(s);
    return true;
  }
  if (verb === "way") {
    o.way = arg as Way;
    note(s, `You’ve decided what sort you’re going to be. ${ways[o.way][1]}`);
    return true;
  }
  if (verb === "end") {
    stop(s, arg as End);
    return true;
  }
  if (o.aboard) {
    pastime(s, arg);
    return true;
  }
  const won = (odds: number) => chance(s, "try:" + arg) * 100 < odds;
  switch (arg) {
    case "apply":
      spendEnergy(s, effort);
      o.last = s.age;
      o.tries = Math.min(60, o.tries + 1);
      s.choice = present(s, "pick:form");
      break;
    case "seat": {
      const odds = seatOdds(s);
      o.asked = s.age;
      if (won(odds)) {
        o.seat = s.age + 1;
        if (ready(s, "list")) s.choice = present(s, "list");
        else
          note(
            s,
            vary(s, [
              "You’re on the list again. Somebody had already drawn a small moustache on your name, and it was Rask.",
              "It’s your name, and it’s not under the line. You went and stood in the good toilet until your face had settled down.",
              "You’re going. Bridie Strood told you in the car park, through the window, without quite stopping.",
            ]),
            10,
          );
      } else if (ready(s, "bumped")) s.choice = present(s, "bumped");
      else
        note(
          s,
          vary(s, [
            "The list went up. You read it upwards, this time, so as to have some hope for longer.",
            "You weren’t on the list. Bridie Strood said “next time”, and it’s a thing she’s only said twice.",
            "They sent somebody younger. They asked you where the good simulator was.",
            "You weren’t on it. You held the door for the ones who were.",
            "Your name was on the list, and then there’d been a phone call, and then there was a rectangle where it had been.",
            "It’s somebody else’s turn. You’ve ironed the shirt anyway.",
            "There were two names on the list, and one was a dog’s. It’s a very well qualified dog.",
            "The list was late. Then it was short.",
            "You weren’t on it. The cleaner had read it first, and she’d left you a biscuit on your keyboard.",
            "They’ve picked somebody who speaks Portuguese. You’ve bought a book.",
          ]),
          -5,
        );
      break;
    }
    case "go":
      if (chance(s, "scrub") < 0.1) {
        o.seat = s.age + 1;
        note(
          s,
          vary(s, [
            "You sat on top of it for five hours, and then a man came and undid your belt. It was the wind. It’ll be next year.",
            "They found a crack, with nine minutes to go. You got the bus back. Nobody had cancelled the band.",
          ]),
          -8,
        );
        break;
      }
      spendEnergy(s, 5);
      o.last = s.age;
      delete o.seat;
      o.aboard = {
        kind: "orbit",
        step: 0,
        wear: 20 + Math.floor(chance(s, "wear") * 20),
        work: 5,
        with: crewmates(s),
        did: [],
      };
      s.choice = present(s, "eve");
      break;
    case "ice": {
      const odds = iceOdds(s);
      spendEnergy(s, effort);
      o.last = s.age;
      if (!won(odds)) {
        note(
          s,
          vary(s, [
            "Halfway Station said no. They’d had a very good year for plumbers.",
            "Halfway turned you down. Gudrun Thule had written “too cheerful” on the form.",
            "They’d got their fourteen. They’ve put you on a list, and it’s a list of people who own thick socks.",
          ]),
          -4,
        );
        break;
      }
      if (!onStaff(s)) giveUpWork(s);
      note(
        s,
        `Halfway Station said yes. ${onStaff(s) ? "They’ll hold your desk." : "You’ve packed for a year, and there’s a weight limit, and you’ve had to choose between a book and a second pair of trousers."}`,
      );
      o.aboard = {
        kind: "ice",
        step: 0,
        wear: 15 + Math.floor(chance(s, "wear") * 20),
        work: 5,
        with: "none",
        did: [],
      };
      s.choice = present(s, "lastplane");
      break;
    }
    case "control":
    case "upward": {
      const odds = arg === "control" ? deskOdds(s) : shopOdds(s);
      spendEnergy(s, effort);
      o.last = s.age;
      if (won(odds)) {
        join(s, arg);
        note(
          s,
          arg === "control"
            ? "You’ve got a chair at mission control. It’s the fourth row, on the left, and it squeaks. You’ve been told that you’ll come to love the squeak."
            : "You’ve got a job at Upward. It’s a big shed, with a small rocket in it. Rex Halcyon called you “family”, and asked your name.",
          9,
        );
      } else
        note(
          s,
          arg === "control"
            ? vary(s, [
                "Mission control said no. They said it very clearly, twice, and asked you to confirm.",
                "Mission control turned you down. “Negative,” said the letter. It’s how they talk.",
              ])
            : vary(s, [
                "Upward didn’t take you. They sent a T-shirt.",
                "Upward said they were “pausing the family”.",
              ]),
          -5,
        );
      break;
    }
    case "hop":
      spendEnergy(s, 10);
      o.asked = s.age;
      if (won(hopOdds(s))) s.choice = present(s, "hop");
      else
        note(
          s,
          vary(s, [
            "Rex Halcyon gave the spare seat to a man who’d written a song about him.",
            "“Next one,” said Rex Halcyon. He’s got a whole drawer of next ones.",
            "The spare seat went to a dog. It’s got more followers than you.",
          ]),
          -3,
        );
      // Asking costs you something, whatever he says.
      add(o, "favour", -10);
      break;
    case "chair":
      spendEnergy(s, effort);
      o.last = s.age;
      if (won(chairOdds(s))) {
        setPost(s, "chair");
        note(
          s,
          "Bridie Strood’s gone to grow beans. She left the biro on the desk, on its own, in the middle. It’s yours. You haven’t dared to write with it.",
          12,
        );
      } else
        note(
          s,
          "She isn’t ready to go. She told you so by not looking up. “Ask me again,” she said, when you’d got to the door.",
          -3,
        );
      break;
    case "book":
      spendEnergy(s, effort);
      o.last = s.age;
      deed(s, "book");
      s.cash += bookPay(o);
      note(
        s,
        `You wrote the book, and they paid you ${money(bookPay(o))}. You’d called it The Other Toilet. It’s come out as Beyond. ${count(flights(o, "orbit").length)} ${flights(o, "orbit").length === 1 ? "flight takes" : "flights take"} up two chapters. The rest is waiting.`,
        5,
      );
      add(o, "fame", 8);
      break;
    case "leave":
      note(
        s,
        o.post === "corps"
          ? "You handed in your pass. The man on the gate’s known you for years. He had to ask who you were, because it’s the rule, and neither of you enjoyed it."
          : "You handed in your pass. It turned out that you could have kept the mug.",
        -3,
      );
      part(s);
      break;
    default:
      if (arg === "ready") s.cash -= 400;
      daily(s, arg);
  }
  return true;
}
// Everything on offer now, however deep the menu it sits in.
export function offered(s: Life, id: string) {
  if (id === "orbit:close" || id === "orbit:back") return true;
  if (id.startsWith("orbit:end:"))
    return !!s.orbit && Object.hasOwn(endPlan(s).options, id);
  if (id.startsWith("orbit:way:"))
    return !!s.orbit && Object.hasOwn(wayPlan(s).options, id);
  return Object.hasOwn(orbitPlan(s).options, id);
}
