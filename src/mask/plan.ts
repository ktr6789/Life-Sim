import { changeCareer } from "../careers";
import type { Choice, Life } from "../life";
import { clamp, money, type Contact } from "../relationships/shared";
import { endRelationship } from "../relationships/romance";
import { vary } from "../wording";
import { around, lookFor, present, so } from "./events";
import {
  chumWays,
  hunterWays,
  kinds,
  lie,
  markWays,
  posts,
  type Kind,
} from "./kinds";
import {
  available,
  begin,
  canSwap,
  confidants,
  deed,
  did,
  disgrace,
  evidence,
  finish,
  first,
  metHunter,
  mixed,
  note,
  percent,
  risk,
  start,
  topics,
  wins,
  charge,
  type Topic,
} from "./state";

export type Appoint = (s: Life) => void;
const go = (page: string) => "mask:go:" + page;
const act = (id: string) => "mask:do:" + id;
const back = { [go("home")]: "Back" };
const push = 20;
const ready = (s: Life, id: string, energy = 0, cost = 0) =>
  s.energy >= energy && (!cost || s.cash >= cost) && !s.used.includes(act(id));
function spend(s: Life, id: string, energy = 0, cost = 0) {
  s.energy -= energy;
  s.cash -= cost;
  s.used.push(act(id));
}
const years = (n: number) => `${n} ${n === 1 ? "year" : "years"}`;

export const canCon = available;
export const conLabel = (s: Life) =>
  s.con?.on ? "The con · " + s.con.on.name : "The con";

const helped = (s: Life) => {
  const c = s.con!.chum;
  return c.as === "in" ? Math.round((c.bond - 40) / 5) : -4;
};
// Going carefully is likelier to work and brings in half as much.
export function stepOdds(s: Life, bold: boolean) {
  const c = s.con!;
  const on = c.on!;
  return percent(
    lie(on.kind).steps[on.step][1] +
      (c.gift - 40) * 0.4 -
      (on.fray - 20) * 0.25 +
      helped(s) +
      (bold ? -8 : 6),
  );
}
export const stepPay = (s: Life, bold: boolean) => {
  const on = s.con!.on!;
  const rich = on.mark.way === "deserves" ? 1.25 : 1;
  return Math.round((lie(on.kind).steps[on.step][3] * rich) / (bold ? 1 : 2));
};
export const workOdds = (s: Life) =>
  percent(72 + (s.con!.gift - 40) * 0.4 - s.con!.on!.fray * 0.35);
export const workPay = (s: Life) =>
  Math.round(Math.max(0, lie(s.con!.on!.kind).wage) * 0.7);
export const vanishOdds = (s: Life) =>
  percent(
    94 - s.con!.on!.fray * 0.45 - s.con!.close * 0.3 + (s.con!.gift - 40) * 0.3,
  );
export const lastOdds = (s: Life) =>
  percent(
    46 + (s.con!.gift - 40) * 0.4 - s.con!.on!.fray * 0.3 + helped(s) * 1.5,
  );
export const chargeOdds = (s: Life) =>
  s.con!.warm >= 60 ? 0 : Math.round(45 - s.con!.warm / 3);
const owed = (s: Life) =>
  Math.round(Math.min(Math.max(0, s.cash), s.con!.on!.taken * 0.6));

type Turn = {
  label: string;
  cost: number;
  pay: number;
  job?: string;
  good: string;
};
// What you’d be if it stopped being a lie.
const turns: Record<Kind, Turn> = {
  grift: {
    label: "Go and work for the people who catch you",
    cost: 1500,
    pay: 6000,
    job: "finance",
    good: "A bank has taken you on, to look at things and say “hm”. They asked for references. You gave them eleven, and told them that they were all you, and that was the interview.",
  },
  doctor: {
    label: "Do the real training, from the beginning",
    cost: 9000,
    pay: 3000,
    job: "nursing",
    good: "You sat the exams, in a hall, with people half your age. You’ve got a certificate. You keep taking it down to look at the back. You’re a nurse. On your first day somebody fainted, and you knew what to do, and it was for the first time.",
  },
  pilot: {
    label: "Learn to fly",
    cost: 14000,
    pay: 9000,
    good: "It’s a very small aeroplane. You do the post, to three islands, and once a sheep. There’s no hat. The first time you landed it yourself you sat there with the engine off for an hour, and nobody clapped, and you didn’t want them to.",
  },
  heir: {
    label: "Ask them to have you anyway",
    cost: 0,
    pay: 6000,
    good: "You told them at breakfast. There was a pause, and then somebody passed you the marmalade. “We had a vote,” said your grandmother. “In the first week.” They’ve had it drawn up properly. You’ve been adopted, at your age, by people you’d come to rob.",
  },
  forger: {
    label: "Sign your own name",
    cost: 3000,
    pay: 8000,
    good: "You hired a room, and hung eleven of your own. It’s chairs, mostly. The critics came because of the scandal, and stayed about an hour. One of them wrote that you’d got a voice at last. It’s a cheap frame, and it’s your name.",
  },
  seer: {
    label: "Give up the dead, and just listen",
    cost: 1000,
    pay: 5000,
    good: "You took down the sign. There’s a new one, and it says “Sit down”. They come in and tell you about him, and you don’t tell them anything. It’s busier than it ever was, and you’ve thrown out the bell.",
  },
  guru: {
    label: "Get qualified, and mean it",
    cost: 6000,
    pay: 4000,
    job: "education",
    good: "You did it at the college, two evenings a week, with a skeleton. You teach bad backs at the leisure centre now. Nobody hums. A man of seventy touched his toes in March, and everybody pretended to have something in their eye.",
  },
  suitor: {
    label: "Tear up the ticket, and stay",
    cost: 500,
    pay: 2400,
    good: "",
  },
  spy: {
    label: "Hand in your number, and stay in the group",
    cost: 0,
    pay: 2000,
    good: "You went to the lunch and didn’t eat it. You gave them the pen back. On Thursday you stood up, under any other business, and told them, and there was a dreadful silence, and then somebody made you treasurer. You’re the only member who was ever vetted.",
  },
  double: {
    label: "Introduce them to each other",
    cost: 400,
    pay: 0,
    good: "",
  },
};
const turnLine = (s: Life) => {
  const on = s.con!.on!;
  const m = first(on.mark.name);
  if (on.kind === "suitor")
    return `You tore it up in front of ${on.mark.name}, and had to explain what it was a ticket for. It took most of the night. “So you’re not anybody,” said ${m}. You said no. “Oh, good,” said ${m}. You’ve got the flat above, and a shelf in the fridge.`;
  if (on.kind === "double")
    return `You booked a table for three, and were sick twice. ${s.people.peer.name} and ${m} got there first. They’d been talking for an hour. They’ve worked out a timetable, and it’s a lot better than yours. You do Sundays, all of you. You’re not always asked to say anything.`;
  return turns[on.kind].good;
};
export const turnOdds = (s: Life) => {
  const on = s.con!.on!;
  return percent(
    34 +
      (on.kind === "double" ? s.people.peer.trust / 4 : s.skill / 5) +
      on.mark.love / 6 +
      s.con!.warm / 8 -
      on.fray / 6,
  );
};
const canTurn = (s: Life) => {
  const on = s.con!.on!;
  const job = turns[on.kind].job;
  return (
    on.step >= 3 &&
    s.age - on.from >= 4 &&
    (on.kind !== "suitor" || !s.dating) &&
    (!job || s.track !== job)
  );
};

export function conPlan(s: Life): Choice {
  const c = begin(s);
  const on = c.on;
  const options: Record<string, string> = {};
  const lines: string[] = [];
  if (on) {
    const k = lie(on.kind);
    lines.push(
      `You’re living as ${on.name}, and have been for ${s.age === on.from ? "less than a year" : years(s.age - on.from)}. ${k.name}, ${on.step} of 4.`,
      `${on.mark.name} ${markWays[on.mark.way]}.`,
      on.step
        ? `There’s a ${risk(s)}% chance that it all comes out at your next birthday.`
        : "You haven’t told anybody anything yet. You could still just go home.",
      on.taken ? `You’ve taken ${money(on.taken)}.` : "",
    );
    if (on.step < 4) options[go("push")] = "Go a bit further";
    else options[go("push")] = "Keep it going";
    options[go("story")] = "What you’ve said, and to whom";
    options[go("people")] = "The people in it";
    options[go("out")] = "Ways out";
    if (mixed(s) && ready(s, "look", 10) && around(s).length)
      options[act("look")] = `Go out as ${on.name} · 10 energy`;
  } else {
    lines.push(
      c.past.length
        ? `You’ve been ${c.past.length === 1 ? "one other person" : c.past.length + " other people"}. You’re nobody else at the moment.`
        : "You could be somebody else. People do it for money, or love, or because they once told somebody something at a party and never found the moment to take it back.",
      "It takes years. You go one step at a time, once a year. The odds are always shown, and it can end in court, in love or on a train.",
    );
    options[go("lies")] = "Choose a lie to live";
    options[go("people")] = "The people in it";
    if (c.sham)
      lines.push(
        `You’re still what you turned into when you gave up ${kinds[c.sham.kind].name.toLowerCase()}.`,
      );
  }
  if (ready(s, "practise", 10))
    options[act("practise")] = "Tell small lies to strangers · 10 energy";
  if (s.age >= 60 && c.past.length)
    options[go("stone")] = "What name goes on the stone";
  return {
    title: "The con",
    text: lines.filter(Boolean).join(" "),
    options: { ...options, "mask:back": "Close" },
  };
}

function liesPage(s: Life): Choice {
  return {
    title: "Who will you be?",
    text: "Each takes four steps, and there’s one real step a year for 20 energy. You can stop whenever you like, though it gets harder. You’ll need the price of the first step as well.",
    options: {
      ...Object.fromEntries(
        (Object.keys(kinds) as Kind[])
          .filter((k) => k !== "double" || s.dating)
          .map((k) => [act("lie-" + k), `${lie(k).name} · ${lie(k).terms}`]),
      ),
      ...back,
    },
  };
}
function pushPage(s: Life): Choice {
  const on = s.con!.on!;
  const options: Record<string, string> = {};
  let text = "";
  if (on.step < 4) {
    const [name, , cost] = lie(on.kind).steps[on.step];
    text = `Next: ${name[0].toLowerCase() + name.slice(1)}. Going carefully is likelier to work, pays half and wears the story less. If it goes wrong, you lose the money and people start to wonder.`;
    if (ready(s, "push", push, cost))
      for (const bold of [false, true]) {
        const pay = stepPay(s, bold);
        options[act("push-" + (bold ? "bold" : "careful"))] =
          `${name}, ${bold ? "boldly" : "carefully"} · ${stepOdds(s, bold)}%` +
          (cost ? ` · ${money(cost)}` : "") +
          (pay ? ` · pays ${money(pay)}` : "") +
          ` · ${push} energy`;
      }
    else
      text += s.used.includes(act("push"))
        ? " You’ve done enough for this year."
        : ` It needs ${money(cost)} and ${push} energy.`;
  } else {
    const wage = lie(on.kind).wage;
    text =
      wage > 0
        ? `You’re all the way in. It brings in ${money(wage)} each birthday, and it frays a bit more every year.`
        : `You’re all the way in. It costs you ${money(-wage)} each birthday, and it frays a bit more every year.`;
    if (workPay(s) && ready(s, "push", push))
      options[act("work")] =
        `Work it harder · ${workOdds(s)}% · pays ${money(workPay(s))} · ${push} energy`;
  }
  if (on.step && ready(s, "shore", 15, 500))
    options[act("shore")] =
      "Shore up the story · less chance of it coming out · $500 · 15 energy";
  if (on.step && ready(s, "quiet"))
    options[act("quiet")] =
      "Lie low until your birthday · it wears less, and brings in nothing";
  return {
    title: on.step < 4 ? "Go a bit further" : "Keep it going",
    text,
    options: { ...options, ...back },
  };
}
const answers: Record<Topic, Record<string, string>> = {
  father: {
    sea: "your father was lost at sea",
    surgeon: "your father was a surgeon",
    prison: "your father’s in prison",
  },
  school: {
    nuns: "you were taught by nuns on an island",
    ship: "you went to school on a ship",
    tutor: "you had a tutor with a limp",
  },
  scar: {
    dog: "the scar was a dog called Major",
    duel: "the scar was from fencing",
    oven: "you pulled your brother away from an oven",
  },
  kin: {
    twin: "you’ve got a twin, and don’t speak",
    nobody: "you’ve no family at all",
    sisters: "you’ve got six sisters",
  },
};
const label = (s: Life, id: Contact) =>
  id === "mum" || id === "dad"
    ? `${s.people[id].name}, your parent`
    : s.people[id].name;
function storyPage(s: Life): Choice {
  const c = s.con!;
  const on = c.on!;
  const written = on.told.map(
    (t) => `You told ${t.to} that ${answers[t.topic][t.said]}.`,
  );
  return {
    title: "What you’ve said, and to whom",
    text: [
      on.fray >= 65
        ? "It’s in rags."
        : on.fray >= 40
          ? "It’s wearing thin."
          : "It holds.",
      on.book
        ? "It’s all in the blue notebook. " + written.join(" ")
        : on.told.length
          ? `You’ve told people ${on.told.length} ${on.told.length === 1 ? "thing" : "things"} about yourself. You’ll have to remember what. Somebody’s going to ask.`
          : "Nobody’s asked you anything yet.",
      c.knows.length
        ? `At home, ${c.knows.map((k) => s.people[k].name).join(" and ")} ${c.knows.length === 1 ? "knows" : "know"}.`
        : "Nobody at home knows.",
    ].join(" "),
    options: {
      ...(on.book
        ? {
            [act("burn")]:
              "Burn the notebook · it can’t be used against you, and you’ll have to remember",
          }
        : {}),
      ...Object.fromEntries(
        confidants(s).map((id) => [
          act("tell-" + id),
          `Tell ${label(s, id)} the truth · ${tellOdds(s, id)}% they’ll stand by you`,
        ]),
      ),
      ...back,
    },
  };
}
export const tellOdds = (s: Life, id: Contact) =>
  percent(
    20 +
      s.people[id].trust * 0.75 -
      (id === "peer" && ["double", "suitor"].includes(s.con!.on?.kind ?? "")
        ? 35
        : 0),
  );
const feeling = (n: number) =>
  n >= 75
    ? "would go to prison for you"
    : n >= 50
      ? "likes you"
      : n >= 30
        ? "is counting"
        : "has stopped meeting your eye";
export const trailOdds = (s: Life) => percent(50 + (s.con!.gift - 40) * 0.5);
function peoplePage(s: Life): Choice {
  const c = s.con!;
  const { chum, hunter, on } = c;
  const k = first(chum.name);
  const h = first(hunter.name);
  const met = metHunter(s);
  const lines = [
    chum.as === "in"
      ? `${chum.name} ${chumWays[chum.way]}, and ${feeling(chum.bond)}.`
      : `${chum.name} ${{ gone: "has gone, and hasn’t left a number", turned: "has gone over to the other side", inside: "is in prison, and it’s because of you", in: "" }[chum.as]}.`,
    met
      ? `${hunter.name} is ${posts[hunter.post]} and ${hunterWays[hunter.way]}. ${c.close >= 60 ? `${h} is very close.` : c.close >= 30 ? `${h} is getting warmer.` : `${h} hasn’t got much.`} ${c.warm >= 60 ? "You’d be missed." : c.warm >= 40 ? "There’s a sort of friendship." : "It’s strictly business."}`
      : c.close >= 30
        ? "Somebody’s been asking about you. You haven’t met them."
        : "",
    on
      ? `${on.mark.name} ${markWays[on.mark.way]}. ${on.mark.love >= 65 ? "You’re the best thing in their week." : on.mark.love >= 35 ? "You’re welcome there." : "There’s a chill."}`
      : "",
  ];
  const options: Record<string, string> = {};
  const free = ready(s, "see", 10);
  if (free && chum.as === "in") {
    options[act("see-chum")] = `Spend an evening with ${chum.name} · 10 energy`;
    if (s.cash >= 1500)
      options[act("see-cut")] = `Give ${k} a bigger share · $1,500 · 10 energy`;
  }
  if (free && met) {
    options[act("see-hunter")] = `Have an egg with ${hunter.name} · 10 energy`;
    if (s.cash >= 800)
      options[act("see-trail")] =
        `Send ${h} the wrong way · ${trailOdds(s)}% · $800 · 10 energy`;
  }
  if (free && on)
    options[act("see-mark")] =
      `Spend a day with ${on.mark.name}, for no reason · 10 energy`;
  if (on && on.taken >= 1000 && s.cash >= 1000 && ready(s, "give"))
    options[act("give")] = `Quietly give ${first(on.mark.name)} $1,000 back`;
  return {
    title: "The people in it",
    text:
      lines.filter(Boolean).join(" ") +
      (free ? "" : " You’ve seen enough of them this year."),
    options: { ...options, ...back },
  };
}
function outPage(s: Life): Choice {
  const c = s.con!;
  const on = c.on!;
  const options: Record<string, string> = {};
  const lines: string[] = [];
  if (!on.step) {
    options[act("home")] = "Go home. Nobody’s been told anything yet";
  } else {
    lines.push(
      on.step >= 2
        ? `If you were charged tomorrow, there’d be about a ${evidence(s)}% chance of a conviction.`
        : "It’s early. You could be gone by teatime.",
    );
    if (ready(s, "leave")) {
      options[act("vanish")] =
        `Disappear, and keep what you’ve got · ${vanishOdds(s)}%`;
      if (on.step === 4 && lie(on.kind).big && s.energy >= push)
        options[act("last")] =
          `One last job, then disappear · ${lastOdds(s)}% · pays ${money(lie(on.kind).big)} · ${push} energy`;
      const t = turns[on.kind];
      if (canTurn(s) && s.energy >= push && s.cash >= t.cost)
        options[act("turn")] =
          `${t.label} · ${turnOdds(s)}%` +
          (t.cost ? ` · ${money(t.cost)}` : "") +
          (t.job && canSwap(s) ? " · changes your job" : "") +
          ` · ${push} energy`;
      const back = owed(s);
      const odds = chargeOdds(s);
      options[act("clean")] =
        `Tell ${on.mark.name} the truth` +
        (back ? ` · give back ${money(back)}` : "") +
        (odds && on.taken ? ` · ${odds}% chance of being charged` : "");
    }
    if (on.kind !== "suitor" && on.step >= 3 && !canTurn(s))
      lines.push(
        "Some people end up as the thing that they pretended to be. It takes at least four years.",
      );
  }
  return {
    title: "Ways out",
    text:
      lines.join(" ") ||
      "You’ve got a name and a coat. You haven’t used either.",
    options: { ...options, ...back },
  };
}
function stonePage(s: Life): Choice {
  const c = s.con!;
  const alias = c.on?.name ?? c.past.at(-1)!.name;
  return {
    title: "What name goes on the stone",
    text: `The mason charges by the letter. You’ve been ${s.name}, and you’ve been ${alias}, and there’s only so much stone.${c.stone ? " You’ve told them once already. They’re used to it." : ""}`,
    options: {
      [act("stone-own")]: `${s.name}, and nothing else`,
      [act("stone-alias")]: `${alias}. More people would come`,
      [act("stone-both")]: "Both, and let them argue",
      ...back,
    },
  };
}
const pages: Record<string, (s: Life) => Choice | null> = {
  home: conPlan,
  lies: (s) => (s.con!.on ? null : liesPage(s)),
  push: (s) => (s.con!.on ? pushPage(s) : null),
  story: (s) => (s.con!.on ? storyPage(s) : null),
  people: peoplePage,
  out: (s) => (s.con!.on ? outPage(s) : null),
  stone: (s) => (s.age >= 60 && s.con!.past.length ? stonePage(s) : null),
};

const small = [
  "You told a man on a bus that you were a retired diver. He told you that he was as well. You had a very interesting talk, about the sea, and neither of you had ever been in it.",
  "You told a hairdresser that it was your birthday. You’ve got to go somewhere else now, for a year.",
  "You were a widow for the length of a train journey. Somebody gave you a pasty.",
  "You told a whole queue that you’d invented the zebra crossing. They let you go in front.",
  "You were Belgian all afternoon. You’ve found out that you don’t know anything about Belgium, and nor does anybody else.",
  "You said to a stranger, “You don’t remember me, do you?” They spent ten minutes apologising. They’ve asked you to a christening.",
];
const went: Record<Kind, [string, string, string, string]> = {
  grift: [
    "They’ve got a yacht, and a brother who did better. It’s the brother that you’ll be selling to.",
    "There’s a brass plate on the door. You breathed on it and gave it a rub, and for a second you believed in the firm.",
    "They won, and they rang you up to tell you. They’ve told their friends. It’s the friends that you’d been waiting for.",
    "It came by courier, in a box. You’d practised not looking pleased. You looked like somebody with toothache.",
  ],
  doctor: [
    "It’s from a university that burned down. You did the burn marks yourself, with a candle.",
    "They were so short of doctors that they only looked at the frame.",
    "You’ve learned where to stand. It’s mostly where to stand.",
    "It’s got a car space with your name on it, and it’s the first time you’ve seen the name in paint.",
  ],
  pilot: [
    "You walked from one end to the other. Three people saluted, and a child asked if you’d seen God.",
    "You sat behind them, with your arms folded, and said “nice” when it landed.",
    "You told them that the main thing was to stay calm. You were wringing wet.",
    "It’s got a number. It goes at ten past nine. Somebody else will have to do the driving.",
  ],
  heir: [
    "There are a hundred and twelve of them. You’ve got them on cards. You’ve started to have favourites.",
    "You were asked your pony’s name, and you’d got it ready. Somebody had to go and stand outside.",
    "They’ve put the height of you on the door frame, above the last one. It’s a gap of about three feet.",
    "It was read out in the library. There was your name, that wasn’t, between the dogs and the church roof.",
  ],
  forger: [
    "He held it in his left hand. It took you four months to find that out, and it’s why nobody else has ever got the clouds.",
    "It’s two hundred years old, and still warm.",
    "It’s been in Antwerp, a convent and a flood. You’re particularly pleased with the flood.",
    "You sat at the back. There was a man on the telephone, and a woman with a paddle. When the hammer went down you said “ooh” along with everybody else.",
  ],
  seer: [
    "It’s all in the shoes. You told a woman that she’d walked here with something on her mind, and she sat down on the floor.",
    "It’s between the whelks and the helter-skelter. You’ve got a cloth with stars on, and a kettle.",
    "They come to the house. They look at your walls. You’ve had to take down the calendar from the bank.",
    "There were nine hundred of them, all holding something that had belonged to somebody.",
  ],
  guru: [
    "You sold two hundred, at a market, to people who’d come for cheese.",
    "They cried, and thanked you, and slept on boards. You’d gone to a hotel.",
    "It’s got a sunrise on it. It’s number one in Self and number four in Soup.",
    "It’s got a gong and a gift shop. You cut the ribbon with a feather, and it took a while.",
  ],
  suitor: [
    "You sat by the window with a book of poems, upside down. Somebody came and turned it over.",
    "There was a dog that hated you. Everybody laughed. The dog’s the only one you respect.",
    "It’s the same ring. It’s been engaged more than you have.",
    "You couldn’t even look up when you said it. They’d got the cheque-book out before you’d finished being ashamed.",
  ],
  spy: [
    "You had the fish. They paid in cash and took the menu away with them, in case.",
    "They gave you a badge and a biscuit. You’ve never been so warmly welcomed by anybody.",
    "You’ve got the keys to the hall. You could have let anybody in. You put the heating on for them.",
    "You’re in charge of it. You’ve reported yourself, and you’re described as “the brains”.",
  ],
  double: [
    "You said that the trains were bad. They were very bad. They’ve got worse every week since.",
    "It’s a green one. The other one’s blue. You’ve lain awake over it.",
    "You had two trees, two crackers and one jumper, which you wore for both.",
    "You signed for it on a Tuesday. You’ve got two front doors, and you stood outside the second one looking for the wrong key.",
  ],
};
const slipped: Record<string, string> = {
  grift:
    "They asked to speak to your head office. It’s a cupboard. You said that it was at lunch.",
  doctor:
    "Somebody asked you which side the appendix is on. You said, “Whose?”",
  pilot: "Somebody asked what you flew. You said, “Mainly up.”",
  heir: "You called the dog by the name of the dog before. It looked at you with great sadness, and so did everybody else.",
  forger:
    "It came out green. You’ve no idea why. It’s the first ever seascape to be sent back for the smell.",
  seer: "You told a man that his late wife forgave him. She was parking the car.",
  guru: "You were seen with a pie.",
  suitor:
    "You used the wrong name at the wrong moment, and it was a beautiful moment.",
  spy: "You wrote the minutes of the meeting, and handed in the wrong copy to the wrong side.",
  double:
    "You sent both anniversary cards to the same address. You said that you’d been twice as happy.",
};

export function menuAction(s: Life, id: string, appoint: Appoint) {
  if (id === "mask:back") return true;
  if (!available(s)) return false;
  const [, verb, key = ""] = id.split(":");
  begin(s);
  if (verb === "go") {
    if (!Object.hasOwn(pages, key)) return false;
    s.choice = pages[key](s);
    return !!s.choice;
  }
  if (verb !== "do") return false;
  // Only something that’s on one of the pages right now can be done.
  if (
    !Object.keys(pages).some((p) =>
      Object.hasOwn(pages[p](s)?.options ?? {}, id),
    )
  )
    return false;
  return perform(s, key, appoint);
}
function perform(s: Life, id: string, appoint: Appoint): boolean {
  const c = s.con!;
  const on = c.on;
  const [verb, arg = ""] = id.split("-");
  const say = (text: string) => note(s, text);
  switch (verb) {
    case "practise":
      spend(s, "practise", 10);
      so(s, { gift: 4, cheer: 2 });
      say(vary(s, small));
      return true;
    case "lie": {
      const kind = arg as Kind;
      const x = start(s, kind);
      say(
        vary(
          s,
          [
            `You’re going to be ${x.name}. You said it out loud in the bathroom until it stopped sounding like a name.`,
            `You’re going to be ${x.name}. You tried it on a taxi driver first, and he’s asked to be remembered to your mother.`,
            `You’re going to be ${x.name}. You’ve signed it forty times on the back of the gas bill, and by the last one it was somebody’s.`,
            `You’re going to be ${x.name}. You bought the shoes first. The rest generally comes up from the shoes.`,
          ],
          0,
        ) + ` ${x.mark.name} ${markWays[x.mark.way]}, and it starts there.`,
      );
      s.choice = pushPage(s);
      return true;
    }
    case "look":
      spend(s, "look", 10);
      s.choice = lookFor(s);
      return true;
    case "push": {
      const bold = arg === "bold";
      const at = on!.step;
      const [, , cost] = lie(on!.kind).steps[at];
      const odds = stepOdds(s, bold);
      const pay = stepPay(s, bold);
      spend(s, "push", push, cost);
      if (wins(s, "push" + at, odds)) {
        say(went[on!.kind][at]);
        so(s, {
          step: 1,
          fray: bold ? 8 : 3,
          gift: 4,
          love: 5,
          close: at >= 2 ? 5 : 1,
          cheer: 4,
          take: pay,
          chum: 1,
        });
      } else {
        say(slipped[on!.kind]);
        so(s, { fray: bold ? 14 : 9, gift: 2, close: at + 2, cheer: -4 });
      }
      return true;
    }
    case "work": {
      const odds = workOdds(s);
      const pay = workPay(s);
      spend(s, "push", push);
      if (wins(s, "work", odds)) {
        say(
          `You worked it for everything that it had, and it came to ${money(pay)}. You did a sort of bow, on your own, in the lift.`,
        );
        so(s, { take: pay, fray: 7, gift: 2, close: 3, cheer: 3 });
      } else {
        say(slipped[on!.kind]);
        so(s, { fray: 13, close: 6, cheer: -4 });
      }
      return true;
    }
    case "shore":
      spend(s, "shore", 15, 500);
      so(s, { fray: -11, gift: 1 });
      say(
        "You had letters sent to yourself, from abroad, in three sorts of handwriting. You’ve been quite moved by some of them.",
      );
      return true;
    case "quiet":
      spend(s, "quiet");
      so(s, { fray: -8, close: -8 });
      say(
        `${on!.name} has gone away for their health. You’ve been at home in your own slippers, and you’ve found that you don’t know what you like on toast.`,
      );
      return true;
    case "burn":
      delete on!.book;
      so(s, { close: -5 });
      say(
        "You burned the notebook in the sink. You’ll have to be there from now on, when you’re talking.",
      );
      return true;
    case "tell": {
      const who = arg as Contact;
      const p = s.people[who];
      const odds = tellOdds(s, who);
      c.knows.push(who);
      if (wins(s, "tell" + who, odds)) {
        p.trust = clamp(p.trust + 6);
        so(s, { cheer: 7, fray: on ? -4 : 0 });
        say(
          `You told ${p.name} what you do all day. “Is that all?” said ${p.name}, when you’d finished. “I thought that you were ill.”`,
        );
      } else {
        p.trust = clamp(p.trust - 18);
        so(s, { cheer: -7, fray: 4 });
        say(
          `You told ${p.name} what you do all day. ${p.name} went very quiet and then asked you, twice, whether you were doing it now.`,
        );
        if (who === "peer" && s.dating && p.trust < 25)
          endRelationship(
            s,
            `${p.name} went to stay with a friend, and hasn’t said which.`,
          );
      }
      return true;
    }
    case "see":
      spend(s, "see", 10, arg === "cut" ? 1500 : arg === "trail" ? 800 : 0);
      if (arg === "chum") {
        so(s, { chum: 10, cheer: 4, gift: 2 });
        say(
          vary(
            s,
            [
              `You and ${c.chum.name} sat up until two, telling each other the truth. You’re almost certain that you were.`,
              `${c.chum.name} taught you a thing with a coin. You taught ${first(c.chum.name)} a thing with a cheque. You’ve both counted your spoons.`,
              `You and ${c.chum.name} went to the pictures. It was about two swindlers. You had to leave, you were laughing so much, and then you thought about it.`,
            ],
            0,
          ),
        );
      } else if (arg === "cut") {
        so(s, { chum: 20 });
        say(
          `You gave ${c.chum.name} $1,500 more than you’d agreed. ${first(c.chum.name)} asked what you’d done.`,
        );
      } else if (arg === "hunter") {
        so(s, { warm: 13, close: 3, cheer: 5 });
        say(
          vary(
            s,
            [
              `You and ${c.hunter.name} had an egg each, in the car, and watched your own front door. “Quiet tonight,” said ${first(c.hunter.name)}.`,
              `You took ${c.hunter.name} a flask. ${first(c.hunter.name)} moved the file off the seat, so that you could sit down. It was your file.`,
              `${c.hunter.name} asked what you’d do with a day off. Neither of you could think of anything. You watched a cat cross the road, and it was discussed.`,
            ],
            0,
          ),
        );
      } else if (arg === "trail") {
        const won = wins(s, "trail", trailOdds(s));
        so(s, won ? { close: -20, gift: 3 } : { close: 9, warm: 2 });
        say(
          won
            ? `${c.hunter.name} spent three weeks in Inverness, looking for somebody with your coat. There was a card. It said, “Very pretty up here.”`
            : `${c.hunter.name} posted the train ticket back to you. It was second class. “I know you’d have gone first,” it said.`,
        );
      } else {
        so(s, {
          love: 12,
          fray: on!.mark.way === "sharp" ? 5 : -3,
          cheer: ["loves", "alone"].includes(on!.mark.way) ? 1 : 3,
        });
        say(
          `You spent a whole day with ${on!.mark.name}, and there wasn’t anything in it for you. You flew a kite. You keep trying to work out what you were up to.`,
        );
      }
      return true;
    case "give":
      spend(s, "give", 0, 1000);
      on!.taken -= 1000;
      so(s, { cheer: 5, love: 4 });
      say(
        `You put $1,000 back, down the side of ${first(on!.mark.name)}’s sofa. It was found on the Sunday, and spent on a present for you.`,
      );
      return true;
    case "home":
      finish(s, "left");
      say(
        vary(
          s,
          [
            "You went home. Nobody had noticed that you’d gone, because you hadn’t. You’ve still got the coat.",
            "You let that one go before anybody had met them. You were surprised to miss them. They’d had such good shoes.",
            "You thought better of it. You’ve put the name in a drawer with the others, and they’ll be company for each other.",
          ],
          0,
        ),
      );
      return true;
    case "vanish":
      spend(s, "leave");
      if (wins(s, "vanish", vanishOdds(s))) {
        gone(s, "vanished");
        return true;
      }
      so(s, { fray: 15, close: 10 });
      s.choice = present(s, "exposed");
      return true;
    case "last": {
      const { big } = lie(on!.kind);
      const odds = lastOdds(s);
      spend(s, "leave", push);
      if (wins(s, "last", odds)) {
        so(s, { take: big, cheer: 12, gift: 6, chum: 6 });
        say(
          `It was ${money(big)}. It was all there. It took eleven minutes, and nobody ran. You’d like to tell somebody how good it was, and that’s the trouble with it.`,
        );
        gone(s, "last job");
        return true;
      }
      // It’s only ever one of two things that goes wrong.
      if (c.chum.as === "in" && c.chum.bond < 60 && wins(s, "crossed", 65)) {
        const lost = Math.round(Math.max(0, s.cash) * 0.3);
        const k = c.chum.name;
        s.cash -= lost;
        c.chum.as = "gone";
        so(s, { cheer: -12, gift: 8, deed: "crossed", who: k });
        say(
          `You opened the case, and it was full of lampshades. ${k} had gone. So had ${lost ? money(lost) + " of yours" : "your good suitcase"}. There was a note. It said, “A third isn’t a half.”`,
        );
        finish(s, "conned");
        return true;
      }
      so(s, { fray: 25, close: 15 });
      s.choice = present(s, "exposed");
      return true;
    }
    case "turn": {
      const t = turns[on!.kind];
      const odds = turnOdds(s);
      const kind = on!.kind;
      const words = turnLine(s);
      const swap = !!t.job && canSwap(s);
      spend(s, "leave", push, t.cost);
      if (!wins(s, "turn", odds)) {
        so(s, { fray: 10, cheer: -7 });
        say(
          "You nearly did it. You’d got as far as the door, and somebody called you by the other name, and you turned round and answered.",
        );
        return true;
      }
      so(s, { cheer: 15, fray: -20 });
      deed(s, "became:" + kind, on!.mark.name);
      say(words);
      if (kind === "double") {
        s.people.peer.trust = clamp(s.people.peer.trust + 10);
        if (!c.knows.includes("peer")) c.knows.push("peer");
      }
      c.sham = { kind, from: s.age, pay: swap ? 0 : t.pay };
      finish(s, "became");
      if (swap) {
        changeCareer(s, t.job!, appoint);
        s.used.push("careerChange");
      }
      return true;
    }
    case "clean": {
      const repaid = owed(s);
      const mark = on!.mark;
      const m = first(mark.name);
      const odds = on!.taken ? chargeOdds(s) : 0;
      spend(s, "leave");
      s.cash -= repaid;
      so(s, { cheer: 6, warm: 14, deed: "came clean", who: mark.name });
      say(
        {
          loves: `You told ${mark.name}. ${m} already had the kettle on. “I know who you are,” said ${m}. “I just didn’t know what you were called.”`,
          deserves: `You told ${mark.name}. ${m} laughed, and offered you a job, and it was the worst thing that anybody’s ever said to you.`,
          alone: `You told ${mark.name}. ${m} asked if you’d still be coming on Sunday. You said that you didn’t think you could. “Whoever you like, then,” said ${m}. “I’ll do a roast.”`,
          sharp: `You told ${mark.name}. ${m} got out the list, and ticked it, and shook your hand, and seemed a bit lost.`,
          copies: `You told ${mark.name}. ${m} went red. “Oh, thank goodness,” said ${m}. “So am I.”`,
        }[mark.way] +
          (repaid
            ? ` You gave back ${money(repaid)}, and it was counted.`
            : ""),
      );
      disgrace(s, 0.4);
      if (on!.kind === "double" && s.dating && s.people.peer.trust < 45)
        endRelationship(
          s,
          `Then you went home, and told ${s.people.peer.name} as well. ${s.people.peer.name} listened to it all, and asked for the keys.`,
        );
      if (wins(s, "charged", odds)) charge(s);
      else finish(s, "clean");
      return true;
    }
    case "stone":
      c.stone = arg as "own" | "alias" | "both";
      say(
        {
          own: "You’ve told the mason to put your own name on it. He read it back, and asked if you were sure.",
          alias: `You’ve told the mason to put ${c.on?.name ?? c.past.at(-1)!.name}. It’s more letters. You’ve paid cash.`,
          both: "You’ve told the mason to put both names, and one date. Somebody’s going to have to work it out.",
        }[c.stone],
      );
      return true;
  }
  return false;
}
function gone(s: Life, key: string) {
  const on = s.con!.on!;
  const m = first(on.mark.name);
  deed(s, key, on.mark.name);
  note(
    s,
    `${on.name} caught the last train, and nobody got off it at the other end. ` +
      (on.kind === "double"
        ? `You go home every night now, to the same house. ${m} had a letter, with a black edge. You wrote it. It’s the best thing that you’ve ever written.`
        : on.taken
          ? `You’ve got ${money(on.taken)}, less what it cost. ${m} waited at the restaurant until they put the chairs up.`
          : `You didn’t get much out of it. ${m} waited at the restaurant until they put the chairs up.`),
  );
  so(s, {
    cheer: ["loves", "alone"].includes(on.mark.way) ? -8 : 6,
  });
  finish(s, "free");
}
