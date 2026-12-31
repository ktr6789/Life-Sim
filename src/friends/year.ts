import type { Life } from "../life";
import { inside } from "../crime/state";
import { clamp, money } from "../relationships/shared";
import { vary } from "../wording";
import { natures, wishes } from "./people";
import {
  ageOf,
  begin,
  caged,
  chance,
  cheer,
  dead,
  deed,
  did,
  drop,
  due,
  far,
  feud,
  foe,
  has,
  mark,
  mate,
  mateAge,
  mend,
  mixed,
  near,
  note,
  odd,
  old,
  onTerms,
  pairs,
  pals,
  regard,
  rift,
  settle,
  short,
  tie,
  living,
  wardAge,
  wardCost,
  wed,
  type Mate,
} from "./state";

// Runs once each birthday, before the year’s used activities are cleared.
export function mateYear(s: Life) {
  if (s.age < mateAge || s.age >= s.end || !s.friends) return;
  const f = begin(s);
  livedAs(s);
  for (const m of pals(s)) drift(s, m);
  if (!lives(s) && !inside(s)) quarrels(s);
  if (!far(s)) against(s);
  raiseWard(s);
  if (f.tontine) f.tontine.pot = Math.round(f.tontine.pot * 1.04);
  f.lone = clamp(Math.round(f.lone + (heading(s) - f.lone) / 4));
  // Loneliness is quiet, and it adds up.
  if (f.lone >= 70) cheer(s, -4);
  else if (f.lone <= 20) cheer(s, 2);
}

function heading(s: Life) {
  const f = begin(s);
  const close = near(s).reduce(
    (n, m) => n + (m.bond >= 60 ? 15 : m.bond >= 35 ? 10 : 4),
    0,
  );
  const first = onTerms(s) && s.people.friend.closeness >= 40 ? 12 : 0;
  const goal =
    82 -
    close -
    first -
    (s.dating ? 18 : 0) -
    (f.ward && !f.ward.left ? 12 : 0) +
    (inside(s) ? 15 : 0);
  return clamp(f.way === "loner" ? goal / 3 : goal);
}

// What keeps people, and what doesn’t. Nobody stays close by themselves.
function drift(s: Life, m: Mate) {
  const way = begin(s).way;
  let by = -3 + natures[m.nature].stay / 3 - (m.place === "away" ? 2 : 0);
  if (has(m, "saved")) by += 1;
  const troubled = !!m.ill || m.cash === 0 || m.place === "inside";
  switch (way) {
    case "loyal":
      by += 5;
      break;
    case "fun":
      by += troubled ? -3 : 4;
      break;
    case "organiser":
      by += m.place ? 1 : 4;
      break;
    case "rescuer":
      by += troubled ? 7 : 0;
      break;
    case "user":
      by -= 3;
      m.sore = clamp(m.sore + 8);
      break;
    case "gossip":
      by += 1;
      m.sore = clamp(m.sore + (chance(s, "heard:" + m.id) < 0.3 ? 14 : 2));
      break;
    case "vanisher":
      by -= 5;
      break;
    case "loner":
      by -= 4;
  }
  if (inside(s)) by -= 1;
  if (far(s)) by = Math.min(by, 1) - 1;
  tie(s, m, by - (m.sore >= 40 ? 2 : 0));
  m.sore = clamp(m.sore - (way === "loyal" ? 5 : 3));
  if (m.sore >= 58 && !m.place && !begin(s).due.includes("fallout@" + m.id)) {
    if (mixed(s) && chance(s, "fallout:" + m.id) < 0.6)
      due(s, "fallout@" + m.id);
    else if (!mixed(s) && m.sore >= 80) {
      drop(s, m, "row");
      note(
        s,
        `${m.name} has stopped speaking to you, and has told people why.`,
      );
    }
  } else if (m.bond <= 8) {
    drop(s, m, "drift");
    note(
      s,
      vary(s, [
        `You found ${m.name}’s number and couldn’t think of a reason. That was that, really. Nobody did anything.`,
        `${m.name} used to come up in conversation. Then ${m.name} came up less, and this year not at all.`,
        `You didn’t get a card from ${m.name}. You hadn’t sent one either. You both stopped in the same December.`,
        `Somebody asked after ${m.name}, and you said, “Fine, I think.” It’s been a long time since you had anything to think with.`,
      ]),
    );
  }
}

const fill = (line: string, m: Mate) =>
  line.replaceAll("{n}", m.name).replaceAll("{w}", m.spouse ?? "somebody");
type Fate = {
  when: (s: Life, m: Mate) => boolean;
  weight: number;
  act?: (s: Life, m: Mate) => void;
  lines: string[];
};
// Their own lives, which go on whether or not you ring.
const fates: Record<string, Fate> = {
  wed: {
    when: (s, m) => !m.spouse && !m.place && s.age >= 23 && s.age <= 72,
    weight: 3,
    act: wed,
    lines: [
      "{n} married {w} on a ferry. It didn’t stop for them, so they had to be quick.",
      "{n} has married {w}. They met when {n} reversed into them.",
      "{n} got married to {w}, and forgot to tell you until the Tuesday.",
    ],
  },
  wedbad: {
    when: (s, m) => !m.spouse && !m.place && s.age >= 23 && s.age <= 70,
    weight: 2.4,
    act: wed,
    lines: [
      "{n} has married {w}. You went to the wedding. Everybody was looking at everybody else’s shoes.",
      "{n} married {w} after seven weeks. Nobody objected, and there was quite a long gap left for it.",
    ],
  },
  split: {
    when: (_s, m) => !!m.spouse,
    weight: 1.6,
    act: (_s, m) => {
      delete m.spouse;
    },
    lines: [
      "{n} and {w} have split up. {w} got the car, and {n} got the thing it tows.",
      "{n} and {w} are over. {n} says it’s mutual, and says it a lot.",
    ],
  },
  kid: {
    when: (s, m) => s.age >= 24 && s.age <= 43 && !has(m, "kid"),
    weight: 2,
    lines: [
      "{n} has had a baby. {n} rang to tell you and fell asleep during it.",
      "{n} has a baby now. You were handed it. You both looked surprised.",
    ],
  },
  famous: {
    when: (s, m) => {
      const k = has(m, "kid");
      return !!k && s.age - k.age >= 19 && !has(m, "famous");
    },
    weight: 1.8,
    lines: [
      "{n}’s child is famous. {n} found out from a bus shelter.",
      "Everybody knows the words to a song by {n}’s child. You’ve had that child sick on you.",
    ],
  },
  rich: {
    when: (_s, m) => m.cash < 3 && !m.place,
    weight: 1.2,
    act: (_s, m) => {
      m.cash = 3;
    },
    lines: [
      "{n} has got rich. It was a patent, for a sort of hinge. {n} had mentioned the hinge. You’d all changed the subject.",
      "{n} has sold something to somebody and is suddenly, enormously rich. {n} has bought everyone the same coat.",
    ],
  },
  broke: {
    when: (_s, m) => m.cash > 0 && !m.place,
    weight: 1.6,
    act: (_s, m) => {
      m.cash = 0;
    },
    lines: [
      "{n} has lost all of it. {n} told you in the car park and asked if you could say it back, to hear what it sounded like.",
      "{n} is broke. There’d been a scheme, with a seminar and a free pen. {n} still has the pen.",
    ],
  },
  sober: {
    when: (s, m) =>
      ["drink", "cards"].includes(m.flaw) && !has(m, "sober") && s.age >= 28,
    weight: 1.1,
    lines: [
      "{n} has stopped. No announcement. You noticed because {n} remembered a whole evening, and had notes.",
      "{n} has been going to a room with a tea urn on Mondays. It’s been ninety days. {n} has a small coin to prove it, and shows it to waiters.",
    ],
  },
  away: {
    // Nobody this ill is moving abroad.
    when: (s, m) => !m.place && s.age - m.met >= 2 && !(mixed(s) && m.ill),
    weight: 2,
    act: (_s, m) => {
      m.place = "away";
    },
    lines: [
      "{n} has moved to Tasmania. You helped carry the boxes, as slowly as you could.",
      "{n} has gone to live in another country, for a job {n} can’t describe. The time difference means {n} is always just waking up or just leaving.",
      "{n} has moved to the far side of the country for a person with a boat.",
    ],
  },
  back: {
    when: (s, m) =>
      m.place === "away" && s.age - (has(m, "away")?.age ?? 0) >= 3,
    weight: 6,
    act: (_s, m) => {
      delete m.place;
      m.bond = clamp(m.bond + 10);
    },
    lines: [
      "{n} has moved back. {n} was on the step with a suitcase and an accent. You’re hoping the accent goes.",
      "{n} is home. The person with the boat turned out to have a second boat.",
    ],
  },
  inside: {
    when: (_s, m) =>
      !m.place && ["cards", "lies", "borrow", "temper"].includes(m.flaw),
    weight: 1,
    act: (_s, m) => {
      m.place = "inside";
      m.cash = Math.max(0, m.cash - 1);
    },
    lines: [
      "{n} has gone to prison. It was the accounts of a donkey sanctuary. {n} says the donkeys never complained.",
      "{n} has been sent to prison for something with a van in it. {n} winked at you from the dock, and got told off for it.",
    ],
  },
  out: {
    when: (s, m) =>
      m.place === "inside" && s.age - (has(m, "inside")?.age ?? 0) >= 2,
    weight: 14,
    act: (_s, m) => {
      delete m.place;
    },
    lines: [
      "{n} got out on a Wednesday. {n} stood in your kitchen, opening and shutting the door.",
      "{n} is out. {n} eats very fast now, and thanks people for light switches.",
    ],
  },
  faith: {
    when: (_s, m) => !has(m, "faith") && !m.place,
    weight: 1,
    lines: [
      "{n} has found belief, in a car park. {n} is calmer, and rings before ten.",
      "{n} has been baptised in the municipal pool. The aqua class waited, quite patiently, at the shallow end.",
    ],
  },
  wish: {
    when: (s, m) => !has(m, "wish") && s.age >= 27 && m.place !== "inside",
    weight: 1.6,
    act: (_s, m) => {
      if (!m.known.includes("wish")) m.known.push("wish");
    },
    lines: [],
  },
  ill: {
    when: (s, m) => !m.ill && s.age >= 38,
    weight: 1,
    act: (s, m) => {
      m.ill = s.age;
    },
    lines: [
      "{n} is ill. {n} said it on the phone, between the weather and the parking.",
      "{n} has been told something by a doctor, and has been very funny about it. You weren’t fooled. Nobody was.",
    ],
  },
  well: {
    when: (s, m) => !!m.ill && s.age - m.ill >= 2,
    weight: 3,
    act: (_s, m) => {
      delete m.ill;
    },
    lines: [
      "{n} has been given the all clear. {n} rang a bell in a corridor, and then rang you.",
      "{n} is better. The doctor said “remarkable”, and {n} has had it put on a mug.",
    ],
  },
};
// At most one of them has news in any year.
function lives(s: Life) {
  if (dies(s)) return true;
  const all = pals(s);
  if (!all.length || chance(s, "news") > 0.18 + all.length * 0.05) return false;
  const m = all[Math.floor(chance(s, "whose") * all.length)];
  const open = Object.entries(fates).filter(([, f]) => f.when(s, m));
  const total = open.reduce((n, [, f]) => n + f.weight, 0);
  let at = chance(s, "fate") * total;
  const [key, fate] =
    open.find(([, f]) => (at -= f.weight) < 0) ?? open[0] ?? [];
  if (!key || !fate) return false;
  const was = { ...m };
  // The boat only comes back into it if there was one.
  const boat = s.log.some((x) =>
    x.text.startsWith(m.name + " has moved to the far side"),
  );
  const lines =
    mixed(s) && key === "back" && !boat ? fate.lines.slice(0, 1) : fate.lines;
  fate.act?.(s, m);
  mark(s, m, key);
  note(
    s,
    key === "wish"
      ? `${m.name} ${wishes[m.wish][1]}.`
      : fill(
          vary(
            s,
            lines.map((x) => fill(x, key === "split" ? was : m)),
          ),
          m,
        ),
  );
  if (key === "inside") leftBehind(s, m);
  const w = begin(s).ward;
  if (key === "out" && mixed(s) && w && !w.left && w.from === m.name)
    note(
      s,
      `${w.name} goes to ${m.name}’s on Sundays now. Nobody has suggested moving the frog.`,
    );
  return true;
}
function dies(s: Life) {
  for (const m of pals(s)) {
    const years = ageOf(s, m);
    const odds =
      (years < 45
        ? 0.001
        : years < 60
          ? 0.006
          : years < 70
            ? 0.018
            : years < 80
              ? 0.045
              : 0.09) + (m.ill ? (s.age - m.ill >= 1 ? 0.16 : 0) : 0);
    if (chance(s, "death:" + m.id) >= odds) continue;
    lose(s, m);
    return true;
  }
  return false;
}
export function lose(s: Life, m: Mate) {
  const f = begin(s);
  const sick = !!m.ill;
  drop(s, m, "died");
  cheer(s, -10);
  f.lone = clamp(f.lone + 8);
  if (s.late && s.late.deeds.length < 200)
    s.late.deeds.push({ key: "lost", age: s.age, name: m.name });
  note(
    s,
    sick
      ? vary(s, [
          `${m.name} died on a Sunday, at ${ageOf(s, m)}, with the radio on. You’d been in the day before. You’d said see you tomorrow.`,
          `${m.name} died at ${ageOf(s, m)}. It was the illness, in the end, though ${m.name} had been calling it “the lodger”.`,
        ])
      : vary(s, [
          `${m.name} died at ${ageOf(s, m)}. It was their heart. They were in a queue, and somebody held their place.`,
          `${m.name} has died, at ${ageOf(s, m)}, in the bath, with a book. They’d nearly finished it. You’ve finished it for them.`,
          `The phone went before six. ${m.name} is dead, at ${ageOf(s, m)}. You said “Right,” three times, and put the kettle on, and there was nobody it was for.`,
        ]),
  );
  if (mixed(s) && dead(s).length <= 3) due(s, "wake1@" + m.id);
  leftBehind(s, m);
}
// Somebody has to have the child.
function leftBehind(s: Life, m: Mate) {
  const k = has(m, "kid");
  const f = begin(s);
  if (
    !mixed(s) ||
    f.ward ||
    did(s, "godparent") ||
    !k ||
    s.age - k.age > 14 ||
    s.age - k.age < 4 ||
    s.age > 64 ||
    m.bond < 30 ||
    inside(s) ||
    far(s) ||
    s.dropout
  )
    return;
  deed(s, "godparent", m.name);
  due(s, "ward1");
}

// They have opinions about each other, and most years nobody acts on them.
function quarrels(s: Life) {
  const f = begin(s);
  const row = feud(s);
  if (row) {
    const heal = f.way === "organiser" ? 0.45 : f.split ? 0.04 : 0.14;
    if (chance(s, "heal") < heal) {
      mend(s, ...row);
      note(
        s,
        vary(s, [
          `${row[0].name} and ${row[1].name} are speaking again. Neither will say who went first, and both have told you it was them.`,
          `${row[0].name} and ${row[1].name} got stuck in a lift together. They’ve come out of it friends, or at any rate hungry.`,
          `${row[0].name} has sent ${row[1].name} a marrow. It’s been taken as an apology.`,
        ]),
      );
    }
    return;
  }
  if (
    f.split ||
    chance(s, "row") >
      (f.way === "gossip" ? 0.22 : f.way === "organiser" ? 0.02 : 0.07)
  )
    return;
  const [low] = pairs(s).sort((p, q) => regard(s, ...p) - regard(s, ...q));
  if (!low || regard(s, ...low) > 55 || odd(s, ...low)) return;
  rift(s, ...low);
  note(
    s,
    vary(s, [
      `${low[0].name} and ${low[1].name} have fallen out over a lift to the airport. It’s been explained to you with a map.`,
      `${low[0].name} isn’t speaking to ${low[1].name}. ${low[1].name} hasn’t noticed yet, which is making it worse.`,
      `${low[0].name} said something about ${low[1].name}’s potato salad. You’d have thought that was survivable.`,
    ]),
  );
}

function livedAs(s: Life) {
  const f = begin(s);
  const way = f.way;
  if (!way || inside(s) || far(s)) return;
  f.ways[way] = Math.min(s.age - mateAge + 1, (f.ways[way] ?? 0) + 1);
  const n = f.ways[way]!;
  const all = near(s);
  const said = (key: string) => f.deeds.some((d) => d.key === key);
  const pay = (sum: number) => {
    const cost = Math.min(Math.max(0, s.cash), sum);
    s.cash -= cost;
    return cost === sum;
  };
  switch (way) {
    case "loyal":
      cheer(s, all.length >= 4 ? -1 : 1);
      if (n >= 12 && all.length >= 3 && !said("rock")) {
        deed(s, "rock");
        cheer(s, 10);
        note(
          s,
          `${n} years of torches and saucepans. ${all[0].name} has put you down as next of kin without asking. So has ${all[1].name}. You found out from the same hospital.`,
        );
      }
      break;
    case "fun":
      cheer(s, 2);
      if (!pay(400)) {
        delete f.way;
        note(
          s,
          "It turns out being the fun one runs on money. You went home early, and nobody asked why, and that told you something.",
        );
      }
      break;
    case "organiser":
      if (all.length >= 4 && n >= 10 && !said("calendar")) {
        deed(s, "calendar");
        note(
          s,
          `That’s ${n} years of Thursdays. You’ve kept every calendar. You worked out that you’ve washed about nine thousand glasses, and that you’d do it again, though you’d like it noted.`,
        );
      }
      break;
    case "rescuer":
      if (!pay(600)) s.energy = Math.max(0, s.energy - 10);
      cheer(s, all.some((m) => m.ill || m.cash === 0) ? 2 : -2);
      break;
    case "user": {
      const sum = 250 * all.length;
      s.cash += sum;
      if (n === 5 && sum)
        note(
          s,
          `You did the sum. Between the van, the discounts and the holiday flat, your friends are worth ${money(sum)} a year to you. You’d never say it like that. You’ve just said it like that.`,
        );
      break;
    }
    case "gossip": {
      cheer(s, 1);
      const next = all.find((m) => !m.known.includes("flaw"));
      if (next) next.known.push("flaw");
      break;
    }
    case "vanisher":
      if (n === 6)
        note(
          s,
          "Nobody’s rung since the spring. You wanted that. You take the phone out sometimes to check that it’s still working.",
        );
      break;
    case "loner":
      cheer(s, 1);
      if (n >= 15 && !said("window")) {
        deed(s, "window");
        cheer(s, 8);
        note(
          s,
          `You’ve been on your own on purpose for ${n} years. Somebody asked if you got lonely. You gave it proper thought, over several days, and wrote back to say no, but thank you for the letter.`,
        );
      }
  }
}

const moves: Record<string, (n: string) => string[]> = {
  petty: (n) => [
    `${n} has written to the council about your gutters. There were diagrams.`,
    `${n} put your number on a card in a shop window. It was for piano lessons. You’ve had nine calls, and one of them was rather good.`,
    `${n} has named a dog after you. ${n} shouts at it in the park.`,
    `${n} wrote a review of you. There isn’t a website for that. ${n} made one.`,
    `${n} has told people you’ve moved. You’ve had no post since August.`,
    `${n} bought the last one of whatever you’d gone in for. You could tell from the wave that ${n} didn’t want it.`,
  ],
  money: (n) => [
    `${n} found a form you’d filled in wrong and sent it to the people who look at forms.`,
    `Somebody’s let down your tyres and left the valves in a neat row on the bonnet. That’s ${n}. ${n} has always been tidy.`,
    `${n} got to your boiler man first. You don’t know what was said. He’s charging you double and can’t look at you.`,
    `${n} reported your roof. It had been a perfectly good roof until somebody with a clipboard stood under it.`,
  ],
};
// An enemy doesn’t wait for your turn.
function against(s: Life) {
  const e = foe(s);
  if (!e) return;
  const n = short(e);
  const r = chance(s, "foe");
  const years = s.age - e.since;
  e.heat = clamp(e.heat - (e.heat > 70 ? 3 : 4));
  const m = e.mate ? mate(s, e.mate) : undefined;
  const theirs = m ? ageOf(s, m) : s.age + 2;
  if (
    chance(s, "foe:death") < (theirs < 60 ? 0.002 : theirs < 72 ? 0.02 : 0.06)
  ) {
    settle(s, "died");
    cheer(s, -4);
    note(
      s,
      `${e.name} has died. Somebody rang to tell you, and then waited, to hear what you’d say.`,
    );
    if (mixed(s)) due(s, "foe-dead");
    return;
  }
  if (
    years >= 4 &&
    mixed(s) &&
    chance(s, "foe:ruin") < 0.012 + e.score / 2500
  ) {
    due(s, "foe-ruin");
    return;
  }
  if (e.heat <= 8 && years >= 3) {
    // It only surprises you the first time.
    const before = ["nodded", "read the notes", "the chemist’s"].some((k) =>
      did(s, k),
    );
    if (mixed(s) && before) {
      settle(s, "tired");
      note(
        s,
        vary(s, [
          `You realised in the queue at the bank that you hadn’t thought about ${n} since the spring. You knew what it was this time. You let it go, and it went.`,
          `${n} held a door for you. You were through it before either of you noticed. That’ll be that, then.`,
        ]),
      );
    } else if (mixed(s)) due(s, "foe-tired");
    else {
      settle(s, "tired");
      note(s, `You saw ${n} in the street and forgot to cross it.`);
    }
    return;
  }
  if (r > 0.18 + e.heat / 160 || caged(s) || s.dropout) return;
  if (e.moves < 1000) e.moves++;
  e.score = clamp(e.score - 4);
  if (r < 0.12 && s.cash >= 1200) {
    const loss = Math.min(
      6000,
      300 +
        100 * Math.floor(chance(s, "foe:sum") * 12) +
        (s.cash >= 60000 ? 2000 : 0),
    );
    s.cash -= loss;
    e.cost += loss;
    cheer(s, -5);
    note(s, vary(s, moves.money(n)) + ` It cost you ${money(loss)}.`);
  } else {
    cheer(s, -3);
    note(s, vary(s, moves.petty(n)));
  }
}
function raiseWard(s: Life) {
  const w = begin(s).ward;
  if (!w || w.left) return;
  if (inside(s) || far(s) || s.dropout) {
    w.left = s.age;
    cheer(s, -8);
    note(
      s,
      `${w.name} has gone to live with ${onTerms(s) ? old(s).name : "the aunt in Adelaide"} until you’re sorted out. ${w.name} took the frog.`,
    );
    return;
  }
  const age = wardAge(s);
  if (age >= 18) {
    w.left = s.age;
    cheer(s, 6);
    note(
      s,
      `${w.name} is eighteen, and has gone. ${w.name} hugged you with a bag on each shoulder. The frog’s on the end of the bed. There’s a note on it that says it’s only on loan.`,
    );
    return;
  }
  s.cash -= did(s, "shared ward") ? wardCost / 2 : wardCost;
  cheer(s, 2);
  if (age === 10 || age === 15)
    note(
      s,
      age === 10
        ? `${w.name} had to draw their family. You’re in it, slightly to one side, holding a pan. ${w.from} is in it as well, ${mixed(s) && living(s, w.from) ? "over the page" : "in the sky"}, holding a pan.`
        : `${w.name} shouted that you’re not their real anything. Then there was a silence on the stairs, and ${w.name} came down and asked what was for tea.`,
    );
}
