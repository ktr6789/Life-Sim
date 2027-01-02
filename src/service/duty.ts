import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { endRelationship } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { crewOptions } from "./crew";
import { back } from "./join";
import {
  branches,
  carry,
  cast,
  chance,
  cheer,
  deed,
  did,
  elsewhere,
  fall,
  first,
  hurt,
  leave,
  medal,
  note,
  onDuty,
  payLine,
  pensionFor,
  pensionYears,
  rankName,
  serving,
  shift,
  takeRank,
  young,
  type Branch,
} from "./state";

type Post = {
  label: string;
  // Percent chance of being hurt, and one in how many years like this someone dies.
  hurt?: number;
  death?: number;
  standing: number;
  scars: number;
  pay?: number;
  energy?: number;
  skill?: number;
  fitness?: number;
  mood?: number;
  abroad?: boolean;
  unit?: string;
  // Chance that a command brings a decision with a price.
  test?: number;
  lines: string[];
};
export const posts: Record<Branch, Record<string, Post>> = {
  police: {
    desk: {
      label: "Work the front desk",
      standing: -1,
      scars: -8,
      mood: 3,
      lines: [
        "You worked the front desk. A man handed in a single glove every week for a month. You began to suspect a plan.",
        "You worked the front desk and learned that most lost property is umbrellas and most of the rest is teeth.",
      ],
    },
    nights: {
      label: "Patrol nights",
      hurt: 5,
      standing: 3,
      scars: 3,
      energy: 20,
      lines: [
        "You patrolled nights. At 4 am the whole city belonged to you, some foxes and a man looking for a kebab.",
        "You patrolled nights and drove past the same broken streetlight until you started to feel sorry for it.",
      ],
    },
    response: {
      label: "Drive the response car",
      hurt: 9,
      death: 450,
      standing: 5,
      scars: 6,
      energy: 20,
      lines: [
        "You drove the response car. You were first through a lot of doors, and most of them had an argument about a television behind them.",
        "You drove the response car. You learned to eat a whole lunch between two sets of lights.",
      ],
    },
    murder: {
      label: "Work the murder room",
      unit: "detective",
      hurt: 1,
      standing: 6,
      scars: 7,
      skill: 2,
      energy: 20,
      lines: [
        "You spent the year in the murder room. The answer was in a parking receipt that three people had already read.",
        "You spent the year in the murder room and rang the same mother every Friday to say there was no news.",
      ],
    },
    harbour: {
      label: "Take a police launch out",
      unit: "water",
      hurt: 6,
      death: 400,
      standing: 4,
      scars: 2,
      mood: 5,
      energy: 20,
      lines: [
        "You spent the year on a police launch. You rescued nine sailors, a jet ski and a wedding.",
        "You spent the year on a police launch. The harbour keeps what it likes and gives back the rest on Mondays.",
      ],
    },
  },
  army: {
    stores: {
      label: "Stay in barracks and run the stores",
      standing: -1,
      scars: -8,
      mood: 2,
      lines: [
        "You ran the stores. You had eleven thousand left boots. Nobody could tell you why.",
        "You ran the stores and counted tents that had been counted by the person before you, who’d made it up.",
      ],
    },
    exercise: {
      label: "Go on exercise",
      hurt: 5,
      standing: 2,
      scars: 0,
      fitness: 7,
      energy: 20,
      lines: [
        "You spent weeks lying in a wet field pretending to be somewhere else. The other side was pretending too, forty metres away.",
        "You went on exercise. An umpire with a clipboard told you that you were dead, so you had a sleep.",
      ],
    },
    relief: {
      label: "Fill sandbags for flood relief",
      hurt: 3,
      standing: 3,
      scars: 1,
      mood: 6,
      energy: 20,
      lines: [
        "A river came over its banks and you filled sandbags for three weeks. A woman brought out a tray of tea through water up to her knees.",
        "You spent the wet season moving people, dogs and one furious goat out of flooded houses.",
      ],
    },
    tour: {
      label: "Deploy for six months",
      hurt: 10,
      death: 300,
      standing: 7,
      scars: 9,
      pay: 9000,
      energy: 40,
      abroad: true,
      lines: [
        "You spent six months in {place}. It was heat, dust and waiting, and then eleven minutes you don’t describe to people.",
        "You spent six months in {place}. A boy sold you the same bag of oranges every day and never once let you win on the price.",
      ],
    },
    engineers: {
      label: "Clear old explosives abroad",
      unit: "engineer",
      hurt: 9,
      death: 250,
      standing: 8,
      scars: 7,
      pay: 12000,
      energy: 40,
      abroad: true,
      lines: [
        "You cleared a road in {place} one metre at a time. It took five months. On the last day a school bus drove down it.",
        "You cleared a field in {place}. The farmer had walked around it for twenty years. He walked across it and back again.",
      ],
    },
    hospital: {
      label: "Field hospital abroad",
      unit: "medic",
      hurt: 3,
      death: 500,
      standing: 6,
      scars: 10,
      pay: 8000,
      energy: 40,
      abroad: true,
      skill: 3,
      lines: [
        "You worked in a field hospital in {place}. You remember the ones who joked.",
        "You worked in a tent in {place} that was called a hospital because of what the people in it did.",
      ],
    },
  },
  fire: {
    alarms: {
      label: "Fit smoke alarms and visit schools",
      standing: -1,
      scars: -8,
      mood: 4,
      lines: [
        "You fitted smoke alarms and let four hundred children sit in the engine. One is still technically missing a shoe.",
        "You visited schools with the hose. A boy asked if you’d ever been on fire. The teacher wanted to know as well.",
      ],
    },
    engine: {
      label: "Ride the engine",
      hurt: 6,
      death: 800,
      standing: 3,
      scars: 4,
      energy: 20,
      lines: [
        "You rode the engine. Three calls out of four were toast.",
        "You rode the engine and spent one whole night getting a man out of a baby swing.",
      ],
    },
    bush: {
      label: "Volunteer for the bushfires",
      hurt: 9,
      death: 250,
      standing: 6,
      scars: 6,
      pay: 4000,
      energy: 40,
      lines: [
        "You spent the summer on the bushfires. The sky was orange at noon. You saved a pub, a church and the wrong shed.",
        "You spent the summer on the bushfires and slept in your boots. Strangers left sandwiches on the bonnet.",
      ],
    },
    rescue: {
      label: "Ride with heavy rescue",
      unit: "rescue",
      hurt: 7,
      death: 400,
      standing: 5,
      scars: 7,
      energy: 20,
      lines: [
        "You rode with heavy rescue. You learned to talk about football in a very calm voice for as long as it takes.",
        "You rode with heavy rescue and spent nine hours under a collapsed car park holding someone’s hand.",
      ],
    },
    cause: {
      label: "Investigate how fires start",
      unit: "cause",
      hurt: 1,
      standing: 4,
      scars: 3,
      skill: 3,
      energy: 20,
      lines: [
        "You investigated fires. It was the wiring, the wiring, the candle, the wiring and the brother-in-law.",
        "You sifted ash for a year and found out who, how and once, unfortunately, why.",
      ],
    },
  },
  ambulance: {
    transfers: {
      label: "Drive patient transfers",
      standing: -1,
      scars: -8,
      mood: 3,
      lines: [
        "You drove patient transfers. A man called Bert told you the plot of the same film every Tuesday and it got better.",
        "You drove patient transfers and took a woman of ninety past her old house because it was nearly on the way.",
      ],
    },
    road: {
      label: "Answer emergency calls",
      hurt: 3,
      standing: 3,
      scars: 6,
      energy: 20,
      lines: [
        "You answered emergency calls. In one week it was a birth, a death and a man with a stuck ring who’d waited until 3 am out of politeness.",
        "You answered emergency calls and delivered a baby in a lift between the fourth floor and the fifth. They argued about the name all the way down.",
      ],
    },
    remote: {
      label: "Take a year at an outback station",
      hurt: 3,
      death: 500,
      standing: 6,
      scars: 2,
      pay: 6000,
      energy: 40,
      abroad: true,
      lines: [
        "You spent a year at an outback station. The nearest hospital was four hours away, so you were it.",
        "You spent a year at an outback station. The whole town knew your name by Friday and your coffee order by Monday.",
      ],
    },
    air: {
      label: "Fly with the helicopter",
      unit: "air",
      hurt: 4,
      death: 350,
      standing: 6,
      scars: 6,
      energy: 20,
      lines: [
        "You flew with the helicopter. You’ve landed on a golf course, a motorway and the pitch at half time.",
        "You flew with the helicopter. From up there every accident looks like something dropped.",
      ],
    },
    minds: {
      label: "Run the mental health car",
      unit: "minds",
      hurt: 3,
      standing: 4,
      scars: 3,
      skill: 3,
      energy: 20,
      lines: [
        "You ran the mental health car. Most of the job was sitting on a kerb and not looking at your watch.",
        "You ran the mental health car. A woman on a bridge asked what you’d had for lunch, and you made it last an hour.",
      ],
    },
  },
};
// From the third promotion you send other people.
const command: Record<string, Post> = {
  quiet: {
    label: "Run somewhere quiet",
    standing: 1,
    scars: -4,
    lines: [
      "You ran a quiet command and fixed the roof, the rota and the coffee, in that order of difficulty.",
      "You ran a quiet command. Your biggest crisis was a dispute over a fridge that went to a second hearing.",
    ],
  },
  office: {
    label: "Take a job at headquarters",
    standing: 3,
    scars: 0,
    skill: 3,
    mood: -5,
    energy: 20,
    lines: [
      "You worked at headquarters. You wrote a plan about reducing the number of plans.",
      "You worked at headquarters and learned who decides things. It was never the person at the top of the table.",
    ],
  },
  hard: {
    label: "Take the command nobody wants",
    hurt: 2,
    standing: 6,
    scars: 4,
    test: 55,
    energy: 20,
    lines: [
      "You took the command nobody wanted. In the first week you found out why. By the end of the year people had stopped asking to leave.",
      "You took the command nobody wanted, with half the people and all of the calls.",
    ],
  },
  lead: {
    label: "Lead a deployment",
    hurt: 5,
    death: 450,
    standing: 8,
    scars: 7,
    pay: 12000,
    energy: 40,
    abroad: true,
    test: 65,
    lines: [
      "You led a hundred and twenty people in {place}. You knew all their names. You counted them every night.",
      "You led a deployment to {place} and spent most of it drinking tea with people who had good reasons to hate each other.",
    ],
  },
};
export const units: Record<
  Branch,
  Record<string, { label: string; need: "skill" | "fitness"; at: number }>
> = {
  police: {
    detective: { label: "Become a detective", need: "skill", at: 40 },
    water: { label: "Join the water police", need: "fitness", at: 65 },
  },
  army: {
    engineer: { label: "Train as an army engineer", need: "skill", at: 40 },
    medic: { label: "Train as a combat medic", need: "skill", at: 30 },
  },
  fire: {
    rescue: { label: "Join heavy rescue", need: "fitness", at: 72 },
    cause: { label: "Train as a fire investigator", need: "skill", at: 45 },
  },
  ambulance: {
    air: { label: "Join the helicopter crew", need: "skill", at: 55 },
    minds: { label: "Join the mental health car", need: "skill", at: 40 },
  },
};
const unitNames: Record<string, string> = {
  detective: "a detective",
  water: "with the water police",
  engineer: "an army engineer",
  medic: "a combat medic",
  rescue: "with heavy rescue",
  cause: "a fire investigator",
  air: "on the helicopter crew",
  minds: "on the mental health car",
};
export const unitName = (id: string) => unitNames[id] ?? "in a special unit";

function available(s: Life): Record<string, Post> {
  const v = s.service!;
  const all: Record<string, Post> =
    s.rank < 3
      ? posts[v.branch]
      : Object.fromEntries(
          Object.entries(command).filter(
            ([id]) => id !== "lead" || v.branch === "army",
          ),
        );
  return Object.fromEntries(
    Object.entries(all).filter(([, p]) => !p.unit || p.unit === v.unit),
  );
}
const find = (s: Life, id: string): Post | undefined =>
  posts[s.service!.branch][id] ?? command[id];
// Tired, unfit people get hurt more often.
const danger = (s: Life, p: Post) =>
  Math.round((p.hurt ?? 0) * (s.fitness < 45 ? 1.6 : 1));
const label = (s: Life, p: Post) =>
  [
    p.label +
      (p.abroad && s.service!.branch === "army" ? ` in ${cast(s).place}` : ""),
    ...(p.energy ? [p.energy + " energy"] : []),
    ...(p.pay ? [money(p.pay) + " extra"] : []),
    ...(p.hurt ? [danger(s, p) + "% injury"] : []),
    ...(p.death ? [`1 in ${p.death} risk of death`] : []),
  ].join(" · ");

export function postPlan(s: Life): Choice {
  const v = s.service!;
  const options: Record<string, string> = {};
  for (const [id, p] of Object.entries(available(s)))
    if (s.energy >= (p.energy ?? 0)) options["svc:post:" + id] = label(s, p);
  if (
    v.unit === "detective" &&
    s.rank < 3 &&
    s.energy >= 40 &&
    !did(s, "under")
  )
    options["svc:post:under"] =
      "Go undercover · 40 energy · months away from everyone you know";
  return {
    title: s.rank < 3 ? "This year’s posting" : "This year’s command",
    text:
      "Pick one for the year. Harder postings impress the people who decide promotions and leave more behind in you. Easy ones let you recover. " +
      (young(s) || s.dating
        ? "A deployment means the people at home get letters instead of you."
        : "Nobody at home will complain either way."),
    options: { ...options, ...back },
  };
}
export function takePost(s: Life, id: string) {
  const v = s.service!;
  if (
    !onDuty(s) ||
    v.post ||
    v.under ||
    !Object.hasOwn(postPlan(s).options, "svc:post:" + id)
  )
    return false;
  if (id === "under") {
    s.energy -= 40;
    v.post = id;
    v.under = s.age;
    deed(s, "under");
    note(
      s,
      "You became someone called Marlow who fixes engines and owes money. You handed over your phone, your ring finger was checked for a mark, and a handler gave you a number to ring.",
    );
    return true;
  }
  const p = find(s, id)!;
  s.energy -= p.energy ?? 0;
  v.post = id;
  const peer = s.people.peer;
  if (p.abroad && s.dating)
    note(
      s,
      `You told ${peer.name} over dinner. “${v.branch === "army" ? "Six months" : "A year"},” ${peer.name} said, and then asked who was going to do the bins.`,
    );
  else
    note(
      s,
      p.abroad
        ? "You signed the form and packed. Your whole life fitted under a plane seat."
        : `You put your name down for the year: ${p.label[0].toLowerCase() + p.label.slice(1)}.`,
    );
  return true;
}

// What each promotion asks for. The top job also needs someone to leave it.
const steps: Record<
  number,
  {
    years: number;
    skill: number;
    standing: number;
    cap: number;
    open: number;
    // How often a board will see the same person before it stops asking.
    tries: number;
  }
> = {
  2: { years: 3, skill: 30, standing: 52, cap: 75, open: 1, tries: 6 },
  3: { years: 5, skill: 50, standing: 62, cap: 50, open: 0.7, tries: 3 },
  4: { years: 6, skill: 65, standing: 72, cap: 35, open: 0.4, tries: 2 },
  5: { years: 5, skill: 80, standing: 84, cap: 26, open: 0.25, tries: 2 },
};
const passed = (s: Life) =>
  s.service!.deeds.filter(
    (d) => d.key === "passed:" + (s.rank + 1) && d.age >= s.service!.since,
  ).length;
export function boardOdds(s: Life) {
  const step = steps[s.rank + 1];
  if (!step || !onDuty(s)) return null;
  const v = s.service!;
  const odds = Math.round(
    step.cap * 0.6 +
      (v.standing - step.standing) * 1.1 +
      Math.min(0, s.skill - step.skill) * 1.2,
  );
  return {
    name: rankName(v.branch, s.rank + 1),
    from: v.step + step.years,
    vacancy: chance(s, "vacancy") < step.open,
    tries: step.tries - passed(s),
    odds: Math.min(step.cap, Math.max(0, odds)),
  };
}
export function board(s: Life) {
  const b = boardOdds(s);
  if (
    !b ||
    s.age < b.from ||
    !b.vacancy ||
    b.tries < 1 ||
    b.odds < 5 ||
    s.energy < 20 ||
    s.used.includes("svc:board")
  )
    return false;
  s.energy -= 20;
  s.used.push("svc:board");
  const fixed = s.sandbox?.promotion ?? "normal";
  if (s.sandbox) s.sandbox.promotion = "normal";
  const { boss } = cast(s);
  if (
    fixed === "miss" ||
    (fixed === "normal" && chance(s, "board") * 100 >= b.odds)
  ) {
    deed(s, "passed:" + (s.rank + 1));
    shift(s, { standing: -4 });
    note(
      s,
      `The board thanked you for your answers. ${boss} told you afterwards that it was close, in the voice people use when it wasn’t.`,
    );
    return true;
  }
  takeRank(s, s.rank + 1);
  cheer(s, 10);
  const v = s.service!;
  if (s.rank === 3) delete v.unit;
  if (s.rank === 3) delete v.post;
  const text: Record<number, string> = {
    2: `You made ${b.name.toLowerCase()}. People you’d joined with had to stop telling jokes when you walked in.`,
    3:
      v.branch === "army"
        ? "They sent you to officer school and you came back a captain. Your old section saluted you and enjoyed every second of your discomfort."
        : `You made ${b.name.toLowerCase()}. You have an office with a door, and people have started closing it on their way out.`,
    4: `You made ${b.name.toLowerCase()}. You found out in a corridor. By the end of it, three people had asked you for something.`,
    5: `You’re the ${b.name.toLowerCase()}. ${boss} shook your hand and gave you the keys, a driver and a drawer full of problems with other people’s dates on them.`,
  };
  note(s, text[s.rank] + " " + payLine(s));
  if (s.rank === 5) deed(s, "top");
  return true;
}

function unitOdds(s: Life, u: { need: "skill" | "fitness"; at: number }) {
  return Math.min(
    85,
    Math.max(
      20,
      Math.round(
        50 + (s[u.need] - u.at) * 1.2 + (s.service!.standing - 50) * 0.6,
      ),
    ),
  );
}
function unitOptions(s: Life) {
  const v = s.service!;
  const options: Record<string, string> = {};
  if (
    s.rank > 2 ||
    v.years < 2 ||
    v.under ||
    s.energy < 20 ||
    s.used.includes("svc:unit")
  )
    return options;
  for (const [id, u] of Object.entries(units[v.branch]))
    if (id !== v.unit && s[u.need] >= u.at)
      options["svc:unit:" + id] =
        `${u.label} · 20 energy · ${unitOdds(s, u)}% chance`;
  return options;
}
export function tryUnit(s: Life, id: string) {
  if (!Object.hasOwn(unitOptions(s), "svc:unit:" + id)) return false;
  const v = s.service!;
  const u = units[v.branch][id];
  s.energy -= 20;
  s.used.push("svc:unit");
  if (chance(s, "unit:" + id) * 100 >= unitOdds(s, u)) {
    note(
      s,
      "You didn’t get through selection. The person who did had been doing it unofficially for years.",
    );
    return true;
  }
  v.unit = id;
  if (!did(s, "unit:" + id)) deed(s, "unit:" + id);
  shift(s, { standing: 4 });
  note(
    s,
    {
      detective:
        "You became a detective. You bought a coat for it. Everyone else had bought the same coat.",
      water:
        "You joined the water police. You were sick for eleven days and then never again.",
      engineer:
        "You trained as an army engineer. The first lesson was to walk slowly. So was the last one.",
      medic:
        "You trained as a combat medic. You practised on oranges, then on each other, then on a sergeant who fainted.",
      rescue:
        "You joined heavy rescue. They tested whether you panic in small spaces by leaving you in one over lunch.",
      cause:
        "You trained as a fire investigator. You can’t walk into a kitchen any more without looking at the sockets.",
      air: "You joined the helicopter crew. The pilot asked how much you weighed and wrote it on a window.",
      minds:
        "You joined the mental health car. The training was four weeks on how to listen and one afternoon on the car.",
    }[id] ?? "You joined a new unit.",
  );
  return true;
}

export function dutyPlan(s: Life): Choice {
  const v = s.service!;
  const { buddy, boss } = cast(s);
  const lines = [
    `${s.job}, ${v.years} ${v.years === 1 ? "year" : "years"} in${v.unit ? `. You’re ${unitName(v.unit)}` : ""}.`,
  ];
  if (v.under)
    lines.push("You’re undercover. Nobody here is supposed to know.");
  else if (v.post)
    lines.push(
      `This year’s posting: ${find(s, v.post)?.label.toLowerCase() ?? "on duty"}.`,
    );
  lines.push(
    v.standing >= 75
      ? `${boss} says your name in rooms you’re not in.`
      : v.standing >= 55
        ? `${boss} thinks you’re solid.`
        : v.standing >= 35
          ? `${boss} hasn’t made up their mind about you.`
          : `${boss} would like you to be someone else’s problem.`,
  );
  if (v.buddy === "with" && s.rank < 3) lines.push(`You work with ${buddy}.`);
  if (v.scars >= 60) lines.push("You haven’t slept properly in months.");
  else if (v.scars >= 35) lines.push("Some of it follows you home.");
  const options: Record<string, string> = {};
  const b = boardOdds(s);
  if (!v.post && !v.under)
    options["svc:posts"] =
      s.rank < 3 ? "Choose this year’s posting" : "Choose this year’s command";
  if (b && !v.under) {
    if (b.tries < 1)
      lines.push(
        `The board has passed you over too often to ask you about ${b.name.toLowerCase()} again.`,
      );
    else if (s.age < b.from)
      lines.push(`You can go for ${b.name.toLowerCase()} from ${b.from}.`);
    else if (s.used.includes("svc:board"))
      lines.push("The promotion board meets again next year.");
    else if (!b.vacancy)
      lines.push(`There’s no ${b.name.toLowerCase()} job going this year.`);
    else if (b.odds < 5)
      lines.push(
        `You’re not ready for ${b.name.toLowerCase()} yet. The board wants ${steps[s.rank + 1].skill} work skill and a stronger name.`,
      );
    else if (s.energy >= 20)
      options["svc:board"] =
        `Go for ${b.name.toLowerCase()} · 20 energy · ${b.odds}% chance` +
        (b.tries === 1
          ? " · last try"
          : b.tries < 4
            ? ` · ${b.tries} tries left`
            : "");
  }
  Object.assign(options, unitOptions(s), crewOptions(s));
  if (v.scars >= 15 && !s.used.includes("svc:talk") && !v.under)
    options["svc:talk"] =
      "See the service counsellor · free, and people will notice";
  if (!v.under) options["svc:leave"] = "Think about leaving";
  return {
    title: "On duty",
    text: lines.join(" "),
    options: { ...options, ...back },
  };
}
export function counsel(s: Life) {
  if (!Object.hasOwn(dutyPlan(s).options, "svc:talk")) return false;
  s.used.push("svc:talk");
  shift(s, { scars: -22, standing: -2 });
  if (s.mind) {
    s.mind.stress = Math.max(0, s.mind.stress - 3);
    if (s.mind.stress <= 2) s.mind.struggling = false;
  }
  if (!did(s, "talked")) deed(s, "talked");
  note(
    s,
    "You sat in a room with two chairs and a plant and talked about the weather for forty minutes. Then you said one true thing. You went back the next week.",
  );
  return true;
}

export function leavingPlan(s: Life): Choice {
  const v = s.service!;
  const how = v.years >= pensionYears ? "pension" : "resigned";
  const due = pensionFor(s, how);
  return {
    title: "Handing it in",
    text:
      s.rank === 0
        ? "You can walk out of training today. You’ll be out of work until you find something else."
        : due
          ? `You’ve earned a pension of ${money(due)} a month for life. You’ll be out of work until you find something else.`
          : `You leave with a handshake and no job. A pension starts at ${pensionYears} years. You have ${v.years}.`,
    options: {
      "svc:quit": due
        ? `Take the pension · ${money(due)} a month`
        : s.rank
          ? "Resign"
          : "Quit",
      "svc:back": "Stay",
    },
  };
}
export function quit(s: Life) {
  if (!serving(s) || s.service!.under) return false;
  const v = s.service!;
  const { teacher, boss } = cast(s);
  if (s.rank === 0) {
    leave(s, "failed");
    note(
      s,
      `You quit training. ${teacher} held the gate open and told you it takes some people twenty years to work that out.`,
    );
    return true;
  }
  const how = v.years >= pensionYears ? "pension" : "resigned";
  const years = v.years;
  leave(s, how);
  note(
    s,
    how === "pension"
      ? `You left ${branches[v.branch].name} after ${years} years with a pension of ${money(v.pension)} a month and a clock. You’d asked for no clock.`
      : `You handed in your badge, your boots and a form about the boots. ${boss} asked if you were sure. You’d been sure for a while.`,
  );
  return true;
}

// Leaving can happen anywhere, such as a new job, prison or a birthday at 65.
export function settle(s: Life) {
  const v = s.service;
  if (!v || v.left !== undefined) return;
  const newRecord = s.crime?.record.some((r) => r.age >= v.since);
  if (serving(s) && !newRecord) return;
  if (s.age >= s.end) return;
  if (away(s) || newRecord) {
    leave(s, "convicted");
    note(
      s,
      "Two people you’d worked with came for your uniform. They’d brought a list and didn’t need it.",
    );
  } else if (s.age >= retirementAge) {
    leave(s, "retired");
    note(
      s,
      `On your last day they made a speech, played a recording over the radio and read out your number. Somebody answered it.` +
        (v.pension
          ? ` Your service pension adds ${money(v.pension)} a month.`
          : ""),
    );
  } else if (elsewhere(s)) {
    leave(
      s,
      v.years >= pensionYears ? "pension" : s.rank ? "resigned" : "failed",
    );
    note(
      s,
      "You handed in your uniform. The storekeeper counted the buttons." +
        (v.pension ? ` Your pension is ${money(v.pension)} a month.` : ""),
    );
  } else if (s.track === v.branch) leave(s, s.rank ? "dismissed" : "failed");
  else {
    leave(
      s,
      v.years >= pensionYears
        ? "pension"
        : s.rank === 0 && !v.years
          ? "failed"
          : "resigned",
    );
    note(
      s,
      `You’d swapped the uniform for a job where nobody runs. ` +
        (v.pension
          ? `Your pension is ${money(v.pension)} a month.`
          : "You gave the boots back."),
    );
  }
}

const quiet: Record<Branch, string[]> = {
  police: [
    "A drunk man told you his whole life story in the back of the car and then asked if you were the taxi.",
    "Somebody put a traffic cone on the station roof. The investigation lasted three weeks and pointed clearly at you.",
    "You were called to a break-in. It was a possum. It had done more damage than most of them.",
  ],
  army: [
    "Someone swapped the salt and sugar in the mess. It took a week for anybody to notice.",
    "You guarded a gate that led to a field. You asked what was in the field. It was a second gate.",
    "A parade was cancelled for rain. You stood in the rain to be told.",
  ],
  fire: [
    "The alarm went during the only hot dinner of the month. It was somebody else’s hot dinner.",
    "The watch bet on how long the new coffee machine would last. You won with “Tuesday”.",
    "You got a cat down from a tree. It went straight back up. You both had a think.",
  ],
  ambulance: [
    "A patient complained about your driving, your hands and your haircut. He was going to be fine.",
    "The depot kept a list of things people had sat on by accident. In spring you turned the page.",
    "At 5 am the crew ranked every biscuit. It got personal at shortbread.",
  ],
};
function say(s: Life, p?: Post) {
  const pool = [...(p?.lines ?? []), ...quiet[s.service!.branch]].map((line) =>
    line.replace("{place}", cast(s).place),
  );
  // A line never repeats in one life.
  const fresh = pool.filter((line) => !s.log.some((e) => e.text === line));
  const own = (p?.lines ?? [])
    .map((line) => line.replace("{place}", cast(s).place))
    .find((line) => fresh.includes(line));
  const line = own ?? fresh[Math.floor(chance(s, "line") * fresh.length)];
  if (line) note(s, line);
}

export function serviceYear(s: Life) {
  const v = s.service;
  if (!v || s.age >= s.end) return;
  settle(s);
  if (v.left !== undefined) {
    shift(s, { scars: -3 });
    return;
  }
  if (!s.rank) return;
  v.years++;
  s.skill = clamp(s.skill + 1);
  // A good name fades without new reasons for it.
  shift(s, { standing: Math.trunc((50 - v.standing) / 9) });
  const p = v.post ? find(s, v.post) : undefined;
  if (v.under) {
    carry(s, 12, 2);
    if (s.dating) {
      s.people.peer.closeness = clamp(s.people.peer.closeness - 10);
      s.people.peer.trust = clamp(s.people.peer.trust - 5);
    }
    v.due.push("under");
    return;
  }
  delete v.post;
  if (p) {
    shift(s, { standing: p.standing });
    carry(s, p.scars, p.scars >= 7 ? 2 : p.scars >= 4 ? 1 : 0);
    if (p.skill) s.skill = clamp(s.skill + p.skill);
    if (p.fitness) s.fitness = clamp(s.fitness + p.fitness);
    if (p.mood) cheer(s, p.mood);
    if (p.death && chance(s, "death") < 1 / p.death) {
      fall(
        s,
        {
          police:
            "You were killed on duty when another car went through the lights. It took nine seconds. The street was closed until morning.",
          army: `You were killed ${p.abroad ? `in ${cast(s).place}` : "on service"} on an ordinary Tuesday. A captain you’d met twice drove to your family’s door and rang the bell.`,
          fire: "You were killed at a fire when a floor gave way. Your crew wouldn’t leave the site until they could bring you with them.",
          ambulance:
            "You were killed on the way to a call. The crew that came for you knew your name, and used it the whole time.",
        }[v.branch],
      );
      return;
    }
  } else shift(s, { scars: -1 });
  say(s, p);
  if (p?.pay) {
    s.cash += p.pay;
    note(s, `The allowance came to ${money(p.pay)}.`);
  }
  if (p?.abroad) deployed(s);
  if (p && chance(s, "hurt") * 100 < danger(s, p)) injure(s);
  // A decision like this stays with people, so it doesn’t come every year.
  if (
    p?.test &&
    calls(s) < 3 &&
    !v.deeds.some((d) => d.key === "call" && s.age - d.age < 4) &&
    chance(s, "test:command") * 100 < p.test
  )
    v.due.push("command");
  if (v.scars >= 60) {
    cheer(s, -5);
    carry(s, 0, 1);
  }
  if (p && p.standing >= 6 && chance(s, "medal") < 0.05) {
    medal(s);
    note(
      s,
      "You were given a medal in a hall with bad sandwiches. The citation described a much braver person.",
    );
  }
}
export const calls = (s: Life) =>
  s.service!.deeds.filter((d) => d.key === "call").length;
function deployed(s: Life) {
  const v = s.service!;
  const peer = s.people.peer;
  if (v.branch === "army" && !did(s, "deployed"))
    deed(s, "deployed", cast(s).place);
  if (!s.dating) {
    if (young(s)) v.due.push("homecoming");
    return;
  }
  peer.closeness = clamp(peer.closeness - 7);
  // A relationship that was already thin may not last six months of letters.
  if (peer.closeness < 45 && chance(s, "letter") < 0.4) {
    endRelationship(
      s,
      `${peer.name}’s letters got shorter and then there was a long one. You read it sitting on a crate. By the time you came home, they’d moved on.`,
    );
    cheer(s, -15);
    return;
  }
  v.due.push("homecoming");
}
export function injure(s: Life, bad = chance(s, "severity") < 0.25) {
  hurt(s, bad ? 28 : 10);
  if (bad) {
    s.service!.due.push("board");
    deed(s, "hurt");
    note(
      s,
      {
        police:
          "A van reversed into you outside a warehouse. You remember the sound more than the pain. You spent a month in hospital.",
        army: "You were badly hurt when a vehicle rolled. Two people pulled you out and argued over you until the helicopter came.",
        fire: "A ceiling came down on you. You spent a month in hospital with a view of the fire station, which felt pointed.",
        ambulance:
          "You ruined your back lifting a man out of a bath. He was very sorry. You spent a month on yours.",
      }[s.service!.branch],
    );
  } else
    note(
      s,
      `You were hurt on the job and off for five weeks. ${s.service!.buddy === "with" ? first(cast(s).buddy) + " brought grapes and ate them." : "The crew sent a card signed by someone who’d never met you."}`,
    );
}
