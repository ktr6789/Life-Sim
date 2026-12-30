import { away, inside } from "./crime";
import type { Choice, Life } from "./life";
import { luck } from "./luck";
import { clamp, money } from "./relationships/shared";
import {
  answerTie,
  missWork,
  workCost,
  workHint,
  tieMenu,
  tieYear,
  validTie,
  type Tie,
  type Voice,
} from "./ties";

const kinds = {
  comedy: {
    label: "Comedy",
    films: ["The Wrong Wedding", "Nine Uncles", "Goose on a Budget"],
    series: "Too Many Kettles",
  },
  drama: {
    label: "Drama",
    films: ["The Long Ferry", "Rain at the Tip", "A Chair for Agnes"],
    series: "Harbour Street",
  },
  monster: {
    label: "Monster film",
    films: ["It Came From the Drain", "Moth Night", "The Damp"],
    series: "The Thing in Accounts",
  },
};
type Kind = keyof typeof kinds;
const parts = [
  { label: "small part", need: 2, fame: 0, top: 3, pay: 1500 },
  { label: "supporting part", need: 5, fame: 2, top: 6, pay: 8000 },
  { label: "lead", need: 9, fame: 5, top: 10, pay: 40000 },
];
export type Acting = {
  // How the person closest to you took it.
  tie?: Tie;
  // The years of the latest audition and class. Zero means none yet.
  tried: number;
  studied: number;
  craft: number;
  fame: number;
  roles: number;
  hits: number;
  awards: number;
  // The latest kind of part and how many you have played in a row.
  type?: { kind: Kind; run: number };
  agent?: true;
  // Years in a row without a part.
  idle: number;
  series?: { kind: Kind; seasons: number; pay: number; asked: number };
  // Directors remember a walkout until this year.
  difficultTo?: number;
  rowan?: { age: number; helped: boolean };
  left?: number;
};
const fromAge = 18,
  auditionCost = 30,
  classCost = 20,
  classFee = 400,
  maxCraft = 10,
  maxFame = 10,
  agentFame = 2,
  agentShare = 0.15,
  seriesFame = 3,
  seriesPay = 15000,
  seriesFameLimit = 6,
  cancelRisk = 25,
  raiseChance = 50,
  typecastAt = 3,
  grudgeYears = 3,
  rowanRoles = 3,
  rowanWait = 4,
  teachCraft = 6,
  teachPay = 1500;

// How good an actor this life can become, from 6 to 10.
const potential = (s: Life) => 6 + (luck({ seed: s.seed, age: 0 }, 58) % 5);
const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
const isKind = (kind: unknown) =>
  typeof kind === "string" && Object.hasOwn(kinds, kind);
export function validActing(s: Life) {
  const a = s.acting;
  if (a === undefined) return true;
  if (!a || s.age < fromAge) return false;
  const years = s.age - fromAge + 1;
  const year = (n: unknown) => n === 0 || whole(n, fromAge, s.age);
  return (
    validTie(s, a.tie, fromAge) &&
    year(a.tried) &&
    year(a.studied) &&
    whole(a.craft, 0, maxCraft) &&
    whole(a.fame, 0, maxFame) &&
    whole(a.roles, 0, years) &&
    whole(a.hits, 0, a.roles) &&
    whole(a.awards, 0, a.hits) &&
    whole(a.idle, 0, years) &&
    [undefined, true].includes(a.agent) &&
    (a.type === undefined
      ? a.roles === 0
      : !!a.type && isKind(a.type.kind) && whole(a.type.run, 1, a.roles)) &&
    (a.series === undefined ||
      (!!a.series &&
        a.left === undefined &&
        isKind(a.series.kind) &&
        a.type?.kind === a.series.kind &&
        whole(a.series.seasons, 1, years) &&
        whole(a.series.pay, seriesPay, 1_000_000) &&
        year(a.series.asked))) &&
    (a.difficultTo === undefined ||
      whole(a.difficultTo, fromAge, s.age + grudgeYears)) &&
    (a.rowan === undefined ||
      (!!a.rowan &&
        a.roles >= rowanRoles &&
        whole(a.rowan.age, fromAge, s.age) &&
        typeof a.rowan.helped === "boolean")) &&
    (a.left === undefined || whole(a.left, fromAge, s.age))
  );
}
export const canAct = (s: Life) => s.age >= fromAge;
const difficult = (s: Life, a: Acting) => (a.difficultTo ?? 0) > s.age;
const typecast = (a: Acting) => (a.type?.run ?? 0) >= typecastAt;
const take = (a: Acting, pay: number) =>
  Math.round(pay * (a.agent ? 1 - agentShare : 1));
const size = (s: Life, a: Acting, kind: Kind) => {
  const open = parts.filter((p) => p.fame <= a.fame).length;
  return luck(s, 50 + Object.keys(kinds).indexOf(kind)) % open;
};
function chance(s: Life, a: Acting, kind: Kind, need: number) {
  const known = typecast(a) ? (a.type!.kind === kind ? 15 : -15) : 0;
  const odds =
    35 +
    8 * (a.craft - need) +
    2 * a.fame +
    known +
    (a.agent ? 10 : 0) -
    (difficult(s, a) ? 20 : 0);
  return Math.min(90, Math.max(5, odds));
}
const canAudition = (s: Life, a: Acting) =>
  !a.series &&
  a.left === undefined &&
  a.tried !== s.age &&
  s.energy >= auditionCost;
const seriesKind = (s: Life) => (Object.keys(kinds) as Kind[])[luck(s, 55) % 3];
const askedByRowan = (a: Acting) => a.roles >= rowanRoles && !a.rowan;
const known = (fame: number) =>
  fame === 0
    ? "Nobody recognises you"
    : fame < 4
      ? "People ask if they went to school with you"
      : fame < 8
        ? "Strangers know your face"
        : "Everyone knows your name";

const busy = (a: Acting) => a.left === undefined && a.roles >= 3;
const voice: Voice = {
  id: "role",
  asks: (n) =>
    `${n} has learned to eat dinner with your lines propped against the salt.`,
  invite: (n) => `Ask ${n} to come on set`,
  came: (n) =>
    `${n} came on set, was handed a hat and is now in the background of everything.`,
  refused: (n) => `${n} said one of you pretending for a living was enough.`,
};
export function actingPlan(s: Life): Choice {
  const a = s.acting;
  const options: Record<string, string> = {};
  const back = { "role:back": "Close the script" };
  if (!a)
    return {
      title: "Acting",
      text: "A casting office above the fish market sees anyone who can read. Audition once a year, take classes and try not to smell of haddock. Fame opens bigger parts and fades when you aren’t working.",
      options: { "role:begin": "Have your photo taken", ...back },
    };
  const text = [
    `Craft ${a.craft} of ${maxCraft}. Fame ${a.fame} of ${maxFame}. ${known(a.fame)}.`,
  ];
  if (a.left !== undefined) {
    text.push(
      "You have left acting. A return would start with half your fame.",
    );
    if (a.left < s.age) options["role:return"] = "Return to acting";
  } else {
    if (askedByRowan(a)) {
      text.push(
        "Rowan Pell, who was in your last film, wants you to recommend them to your director. Rowan is good, and wants everything you have.",
      );
      options["role:help"] = "Recommend Rowan";
      options["role:refuse"] = "Say no to Rowan";
    }
    const home = tieMenu(s, a.tie, busy(a), voice);
    text.push(...home.text);
    Object.assign(options, home.options);
    if (a.series) {
      const { kind, seasons, pay, asked } = a.series;
      text.push(
        `You are in season ${seasons} of ${kinds[kind].series} for ${money(take(a, pay))} a year. It has a ${cancelRisk}% chance of being cancelled each year.${workHint(s)}`,
      );
      if (asked !== s.age)
        options["role:raise"] =
          `Ask for half as much again · ${raiseChance}% or you are written out`;
      options["role:finish"] = "Leave when the season ends";
      options["role:walk"] = "Walk out today";
      text.push(
        `Walking out lifts your mood, but directors will remember for ${grudgeYears} years.`,
      );
    } else if (a.tried === s.age)
      text.push("The next auditions are next year.");
    else if (s.energy < auditionCost)
      text.push(`An audition takes ${auditionCost} energy.`);
    else {
      text.push(
        `You can go for one part this year, for ${auditionCost} energy.`,
      );
      for (const kind of Object.keys(kinds) as Kind[]) {
        const { label, need, pay } = parts[size(s, a, kind)];
        options["role:try:" + kind] =
          `${kinds[kind].label} · ${label} · ${chance(s, a, kind, need)}% · ${money(take(a, pay))}`;
      }
      if (a.fame >= seriesFame && !difficult(s, a)) {
        text.push(
          "A television series wants you. It pays every year, but you can’t take other parts.",
        );
        options["role:series"] =
          `Join ${kinds[seriesKind(s)].series} · ${money(take(a, seriesPay))} a year${workCost(s)}`;
      }
    }
    if (typecast(a))
      text.push(
        `You keep playing the same sort of part. ${kinds[a.type!.kind].label} auditions are easier, and the others are harder.`,
      );
    if (difficult(s, a))
      text.push(`Directors call you difficult until you are ${a.difficultTo}.`);
    if (a.agent) text.push("Your agent, Pru Lamb, keeps 15%.");
    else if (a.fame >= agentFame) {
      text.push(
        "Pru Lamb offers to be your agent. She gets you better odds and keeps 15%. She leaves if you go two years without a part.",
      );
      options["role:agent"] = "Sign with Pru";
    }
    if (a.craft >= potential(s))
      text.push("Your teacher says there is nothing left to teach you.");
    if (a.studied !== s.age && s.energy >= classCost) {
      if (a.craft < potential(s) && s.cash >= classFee)
        options["role:study"] =
          `Take a class · ${money(classFee)} · ${classCost} energy · +1 craft`;
      if (a.craft >= teachCraft)
        options["role:teach"] =
          `Teach a class · earn ${money(teachPay)} · ${classCost} energy`;
    }
    if (a.roles) options["role:leave"] = "Leave acting";
  }
  return {
    title: "Acting",
    text: text.join(" "),
    options: { ...options, ...back },
  };
}
function played(a: Acting, kind: Kind) {
  a.roles++;
  a.idle = 0;
  a.type = {
    kind,
    run: a.type?.kind === kind ? a.type.run + 1 : 1,
  };
}
function audition(s: Life, a: Acting, kind: Kind) {
  const note = (text: string) => s.log.push({ age: s.age, text });
  const index = size(s, a, kind);
  const part = parts[index];
  const got = luck(s, 53) < chance(s, a, kind, part.need);
  a.tried = s.age;
  s.energy -= auditionCost;
  if (!got) {
    s.mood = clamp(s.mood - 3);
    note(
      [
        "You didn’t get the part. They went with someone taller, then made the door smaller.",
        "You didn’t get the part. The director said you were unforgettable and got your name wrong.",
        "You didn’t get the part. It went to the director’s dentist.",
      ][luck(s, 56) % 3],
    );
    return;
  }
  const { films } = kinds[kind];
  const film = films[luck(s, 56) % films.length];
  const pay = take(a, part.pay);
  s.cash += pay;
  played(a, kind);
  const hit = luck(s, 54) < 15 + 4 * a.craft;
  if (hit) {
    a.hits++;
    a.fame = Math.max(a.fame, Math.min(part.top, a.fame + index + 1));
    s.mood = clamp(s.mood + 6);
  } else if (index === 2) a.fame = Math.max(0, a.fame - 2);
  note(
    `You played a ${part.label} in “${film}” for ${money(pay)}. ${
      hit
        ? "People queued in the rain to see it."
        : index === 2
          ? "It closed on the Tuesday. Your face is still on one bus."
          : "The usher has seen it twice, but he has to."
    }`,
  );
  if (hit && index === 2 && a.craft >= 7 && luck(s, 57) < 40) {
    a.awards++;
    s.mood = clamp(s.mood + 10);
    note(
      "You won a Golden Haddock for best performance. It is heavier than it looks and smells as you’d expect.",
    );
  }
}
export function playPart(s: Life, id: string) {
  if (!canAct(s) || !Object.hasOwn(actingPlan(s).options, id)) return false;
  if (id === "role:back") return true;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const [, action, key] = id.split(":");
  if (action === "begin") {
    s.acting = {
      tried: 0,
      studied: 0,
      craft: 1,
      fame: 0,
      roles: 0,
      hits: 0,
      awards: 0,
      idle: 0,
    };
    note(
      "You had your photo taken for auditions. You look surprised in all of them.",
    );
    return true;
  }
  const a = s.acting!;
  if (action === "tie") {
    a.tie = answerTie(s, key, voice);
    return true;
  }
  if (action === "try") {
    if (!canAudition(s, a)) return false;
    audition(s, a, key as Kind);
  } else if (action === "series") {
    const kind = seriesKind(s);
    a.tried = s.age;
    s.energy -= auditionCost;
    played(a, kind);
    a.series = { kind, seasons: 1, pay: seriesPay, asked: s.age };
    s.cash += take(a, seriesPay);
    missWork(s);
    note(
      `You joined ${kinds[kind].series}. Your first line was “Not again,” and it became the catchphrase.`,
    );
  } else if (action === "raise") {
    if (luck(s, 59) < raiseChance) {
      a.series!.pay = Math.min(1_000_000, Math.round(a.series!.pay * 1.5));
      a.series!.asked = s.age;
      note(
        "You asked for more money. They said yes so fast that you should have asked for more.",
      );
    } else {
      delete a.series;
      s.mood = clamp(s.mood - 5);
      note(
        "You asked for more money. In the next episode your character fell down a well.",
      );
    }
  } else if (action === "finish") {
    delete a.series;
    note(
      "You left the series at the end of the season. The cast gave you a kettle, signed by everyone.",
    );
  } else if (action === "walk") {
    delete a.series;
    a.difficultTo = s.age + grudgeYears;
    a.fame = Math.max(0, a.fame - 1);
    s.mood = clamp(s.mood + 8);
    note(
      "You walked off the set in full costume and took the bus home. The driver asked for a photo.",
    );
  } else if (action === "agent") {
    a.agent = true;
    note(
      "You signed with Pru Lamb. She made one phone call and told you to stand up straighter.",
    );
  } else if (action === "study") {
    a.studied = s.age;
    a.craft++;
    s.cash -= classFee;
    s.energy -= classCost;
    note("You spent a term learning to cry on demand. You can now also stop.");
  } else if (action === "teach") {
    a.studied = s.age;
    s.cash += teachPay;
    s.energy -= classCost;
    s.mood = clamp(s.mood + 3);
    note(
      `You taught an evening class for ${money(teachPay)}. Everyone wanted to die on stage, and most of them managed it.`,
    );
  } else if (action === "help" || action === "refuse") {
    const helped = action === "help";
    a.rowan = { age: s.age, helped };
    note(
      helped
        ? "You recommended Rowan Pell. The director rang back to say thank you, which directors don’t do."
        : "You said no to Rowan Pell, who smiled for slightly too long.",
    );
  } else if (action === "leave") {
    a.left = s.age;
    delete a.series;
    delete a.agent;
    note("You left acting. You still pause before entering a kitchen.");
  } else {
    delete a.left;
    a.idle = 0;
    a.fame = Math.floor(a.fame / 2);
    note(
      "You returned to acting. The casting office had kept your photo, under a kettle.",
    );
  }
  return true;
}
export function actingYear(s: Life) {
  const a = s.acting;
  if (!a) return;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (a.rowan && s.age === a.rowan.age + rowanWait) {
    // Rowan always acts for Rowan. Your answer changes the odds.
    const kind = luck(s, 60) < (a.rowan.helped ? 70 : 25);
    if (kind) {
      a.fame = Math.min(maxFame, a.fame + 2);
      s.mood = clamp(s.mood + 6);
      note(
        a.rowan.helped
          ? "Rowan Pell won an award, thanked you by name and cried at the correct moment."
          : "Rowan Pell became famous anyway and told an interviewer that your refusal was the making of them.",
      );
    } else {
      a.fame = Math.max(0, a.fame - 2);
      s.mood = clamp(s.mood - 6);
      note(
        a.rowan.helped
          ? "Rowan Pell took a part you were promised and sent flowers with the price still on."
          : "Rowan Pell told a newspaper that you are difficult to work with. It ran on page three with an old photo.",
      );
    }
  }
  if (a.left !== undefined) return;
  tieYear(s, a.tie, busy(a));
  if (a.series && away(s)) {
    note(
      `${kinds[a.series.kind].series} gave your part to someone else while you were ${inside(s) ? "in prison" : "on the run"}. Your character came back from the shops taller.`,
    );
    delete a.series;
  }
  if (a.series) {
    a.idle = 0;
    if (luck(s, 61) < cancelRisk) {
      const { kind, seasons } = a.series;
      delete a.series;
      note(
        `${kinds[kind].series} was cancelled after ${seasons} ${seasons === 1 ? "season" : "seasons"}. It ended on a cliffhanger, with you on the cliff.`,
      );
    } else {
      const pay = take(a, a.series.pay);
      a.series.seasons++;
      missWork(s);
      s.cash += pay;
      if (a.fame < seriesFameLimit) a.fame++;
      note(
        `${kinds[a.series.kind].series} came back for season ${a.series.seasons}. You earned ${money(pay)}.`,
      );
    }
    return;
  }
  // The audition year counts as idle only once it has passed without a part.
  a.idle++;
  if (a.idle >= 2) {
    a.fame = Math.max(0, a.fame - 1);
    if (a.agent) {
      delete a.agent;
      note(
        "Pru Lamb stopped being your agent. She said it was her, not you, and then listed several things about you.",
      );
    }
  }
}
export function actingStory(s: Life) {
  const a = s.acting;
  if (!a?.roles) return null;
  return (
    `You acted in ${a.roles} ${a.roles === 1 ? "production" : "productions"}` +
    (a.awards
      ? ` and won ${a.awards === 1 ? "a Golden Haddock" : a.awards + " Golden Haddocks"}`
      : a.hits
        ? `, and ${a.hits} ${a.hits === 1 ? "was a hit" : "were hits"}`
        : "") +
    "."
  );
}
