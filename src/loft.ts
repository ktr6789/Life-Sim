import type { Choice, Life } from "./life";
import { luck } from "./luck";
import { clamp, money } from "./relationships/shared";
import {
  answerTie,
  tieMenu,
  tieYear,
  validTie,
  type Tie,
  type Voice,
} from "./ties";

type Bird = { n: number; born: number; form: number };
export type Loft = {
  // How the person closest to you took it.
  tie?: Tie;
  since: number;
  // The year of the latest race or training. Zero means none yet.
  acted: number;
  bird: Bird;
  // How many birds you have raced, including this one.
  birds: number;
  wins: number;
  // A bird that never came home, until it does.
  lost?: { n: number; age: number };
  dot?: { age: number; choice: "told" | "joined" | "asked" };
  // Nobody races you until this age.
  banned?: number;
  ended?: number;
};
const fromAge = 18,
  startCost = 400,
  startForm = 3,
  topForm = 10,
  oldFrom = 8,
  oldest = 14,
  dotAfter = 4,
  dotWait = 6,
  dotForm = 8,
  banYears = 3,
  caughtChance = 20,
  homeAfter = 3;
const plans = {
  train: { energy: 20, cost: 100, prize: 0 },
  short: { energy: 15, cost: 50, prize: 400 },
  sea: { energy: 25, cost: 200, prize: 3000 },
};
const names = [
  "Gerald",
  "Duchess",
  "Small Paul",
  "Admiral Toast",
  "Brenda",
  "Kevin the Second",
  "Nana",
  "Sir Gravel",
];
const called = (n: number) => names[n % names.length];

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validLoft(s: Life) {
  const l = s.loft;
  if (l === undefined) return true;
  if (!l || !whole(l.since, fromAge, s.age)) return false;
  const year = (n: unknown) => whole(n, l.since, s.age);
  return (
    validTie(s, l.tie, l.since) &&
    (l.acted === 0 || year(l.acted)) &&
    whole(l.birds, 1, 200) &&
    !!l.bird &&
    l.bird.n === l.birds - 1 &&
    whole(l.bird.born, l.since - 1, s.age) &&
    whole(l.bird.form, 0, topForm) &&
    whole(l.wins, 0, s.age - l.since + 1) &&
    (l.lost === undefined ||
      (!!l.lost && whole(l.lost.n, 0, l.birds - 2) && year(l.lost.age))) &&
    (l.dot === undefined ||
      (!!l.dot &&
        year(l.dot.age) &&
        ["told", "joined", "asked"].includes(l.dot.choice))) &&
    (l.banned === undefined ||
      (l.dot?.choice === "joined" &&
        whole(l.banned, l.since, s.age + banYears))) &&
    (l.ended === undefined || year(l.ended))
  );
}
export const canLoft = (s: Life) =>
  s.age >= fromAge && s.loft?.ended === undefined;
const cheating = (l: Loft) =>
  l.dot?.choice === "joined" && l.banned === undefined;
const edge = (l: Loft) => (cheating(l) ? 25 : l.dot?.choice === "told" ? 5 : 0);
const winChance = (l: Loft, sea: boolean) =>
  Math.min(85, (sea ? 2 + l.bird.form * 4 : 10 + l.bird.form * 5) + edge(l));
const lostChance = (l: Loft, sea: boolean) => (sea ? 25 - l.bird.form : 5);
const age = (s: Life, l: Loft) => s.age - l.bird.born;

const busy = (s: Life, l: Loft) =>
  l.ended === undefined && s.age >= l.since + 3;
const voice: Voice = {
  id: "loft",
  asks: (n) =>
    `${n} says the pigeons are wished goodnight before anyone else is.`,
  invite: (n) => `Ask ${n} to keep the race clock`,
  came: (n) => `${n} keeps the race clock now, and is feared.`,
  refused: (n) => `${n} said the birds are lovely, from over there.`,
};
export function loftPlan(s: Life): Choice {
  const l = s.loft;
  const options: Record<string, string> = {};
  const back = { "loft:back": "Shut the loft door" };
  const title = "The pigeon loft";
  if (!l) {
    if (s.cash >= startCost)
      options["loft:start"] = `Take the loft and Gerald · ${money(startCost)}`;
    return {
      title,
      text: "A man at the allotments is giving up his racing pigeons. The loft leans, and so does he. One bird is left, called Gerald, who looks at you as if you’re late.",
      options: { ...options, ...back },
    };
  }
  const bird = called(l.bird.n);
  const years = age(s, l);
  const text = [
    `${bird} is ${years} and in ${l.bird.form >= 8 ? "superb" : l.bird.form >= 5 ? "good" : l.bird.form >= 2 ? "fair" : "terrible"} form, ${l.bird.form} out of ${topForm}. You have won ${l.wins} ${l.wins === 1 ? "race" : "races"}.`,
  ];
  if (years >= oldFrom)
    text.push(`${bird} is getting old and would rather walk.`);
  if (s.age >= l.since + dotAfter && !l.dot) {
    text.push(
      "Dot Hanrahan wins every year. Today you saw why. Her bird rides most of the way home in a basket on the back of her motorbike.",
    );
    options["loft:dot:told"] = "Tell the pigeon club";
    options["loft:dot:asked"] = "Ask Dot to stop, and tell nobody";
    options["loft:dot:joined"] =
      `Ask for a lift · better odds · ${caughtChance}% chance a year of being caught`;
  }
  const home = tieMenu(s, l.tie, busy(s, l), voice);
  text.push(...home.text);
  Object.assign(options, home.options);
  const banned = l.banned !== undefined && s.age < l.banned;
  if (l.acted === s.age) text.push("The racing season is over.");
  else {
    const add = (id: keyof typeof plans, label: string) => {
      const p = plans[id];
      if (s.energy >= p.energy && s.cash >= p.cost)
        options["loft:" + id] =
          `${label} · ${money(p.cost)} · ${p.energy} energy`;
    };
    if (l.bird.form < topForm && years < oldFrom) add("train", `Train ${bird}`);
    if (banned)
      text.push(
        `The club has banned you from racing until you’re ${l.banned}.`,
      );
    else {
      add(
        "short",
        `Race over the hills · ${winChance(l, false)}% to win ${money(plans.short.prize)} · ${lostChance(l, false)}% to lose ${bird}`,
      );
      add(
        "sea",
        `Race over the sea · ${winChance(l, true)}% to win ${money(plans.sea.prize)} · ${lostChance(l, true)}% to lose ${bird}`,
      );
    }
  }
  if (years >= 3) options["loft:retire"] = `Retire ${bird} and raise a chick`;
  options["loft:end"] = "Give up the loft";
  return { title, text: text.join(" "), options: { ...options, ...back } };
}
function hatch(s: Life, l: Loft, form = startForm) {
  l.bird = { n: l.birds, born: s.age, form };
  l.birds++;
}
export function runLoft(s: Life, id: string) {
  if (!canLoft(s) || !Object.hasOwn(loftPlan(s).options, id)) return false;
  if (id === "loft:back") return true;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  const [, action, key] = id.split(":");
  if (action === "start") {
    s.cash -= startCost;
    s.loft = {
      since: s.age,
      acted: 0,
      bird: { n: 0, born: s.age - 1, form: startForm },
      birds: 1,
      wins: 0,
    };
    note(
      "You took over a pigeon loft. You let Gerald out for his first flight and he landed on your head, which counts as home.",
    );
    return true;
  }
  const l = s.loft!;
  if (action === "tie") {
    l.tie = answerTie(s, key, voice);
    return true;
  }
  const bird = called(l.bird.n);
  if (action === "dot") {
    l.dot = { age: s.age, choice: key as "told" | "joined" | "asked" };
    mood(key === "asked" ? 3 : 0);
    note(
      {
        told: "You told the pigeon club about Dot. The club took back nineteen cups. She left the motorbike outside your house, facing it.",
        joined:
          "Dot moved the basket over to make room for yours. She drives with her eyes shut on the bends, for luck.",
        asked:
          "You asked Dot to stop. She was quiet for a long time, then asked if you wanted a biscuit. The motorbike was for sale by Friday.",
      }[key as "told" | "joined" | "asked"],
    );
  } else if (action === "retire") {
    hatch(s, l);
    mood(2);
    note(
      `You retired ${bird}, who moved to the warm end of the loft and began to criticise. ${called(l.bird.n)} hatched on a Sunday.`,
    );
  } else if (action === "end") {
    l.ended = s.age;
    mood(-4);
    note(
      `You gave up the loft. You drove ${bird} to a good home eighty miles away. ${bird} got back before you did.`,
    );
  } else {
    const plan = plans[action as keyof typeof plans];
    const sea = action === "sea";
    const win = winChance(l, sea),
      gone = lostChance(l, sea);
    l.acted = s.age;
    s.energy -= plan.energy;
    s.cash -= plan.cost;
    if (action === "train") {
      l.bird.form = Math.min(topForm, l.bird.form + 2);
      mood(1);
      note(
        `You trained ${bird} all year by driving further and further away and then being beaten home.`,
      );
      return true;
    }
    const roll = luck(s, 88);
    if (roll >= 100 - gone) {
      l.lost = { n: l.bird.n, age: s.age };
      hatch(s, l);
      mood(-8);
      note(
        `${bird} never came home from the race. You left the loft light on for a month. The new chick is called ${called(l.bird.n)}.`,
      );
    } else if (roll < win) {
      l.wins++;
      s.cash += plan.prize;
      mood(sea ? 12 : 6);
      note(
        sea
          ? `${bird} crossed the sea and won ${money(plan.prize)}. The runner-up came in an hour later, on a ferry.`
          : `${bird} won the race over the hills and ${money(plan.prize)}, then ate the certificate.`,
      );
    } else {
      l.bird.form = Math.min(topForm, l.bird.form + 1);
      note(
        [
          `${bird} came ninth, having stopped at a wedding.`,
          `${bird} came home first, but sat on the roof for forty minutes while the clock ran.`,
          `${bird} came last and brought a friend.`,
        ][luck(s, 89) % 3],
      );
    }
  }
  return true;
}
export function loftYear(s: Life) {
  const l = s.loft;
  if (!l || l.ended !== undefined) return;
  tieYear(s, l.tie, busy(s, l));
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  if (l.lost && s.age >= l.lost.age + homeAfter) {
    if (luck(s, 90) < 50) {
      mood(10);
      note(
        `${called(l.lost.n)} came home after ${s.age - l.lost.age} years, on foot, up the garden path, as if you were the one who had been away.`,
      );
    }
    delete l.lost;
  }
  if (cheating(l) && s.age > l.dot!.age && luck(s, 91) < caughtChance) {
    l.banned = s.age + banYears;
    l.wins = 0;
    mood(-12);
    note(
      `A traffic camera caught Dot, the motorbike and two pigeons in baskets. The club took back all your wins and banned you until you’re ${l.banned}. Dot said it was a good photo.`,
    );
  }
  if (l.dot?.choice === "asked" && s.age === l.dot.age + dotWait) {
    hatch(s, l, dotForm);
    mood(4);
    note(
      `Dot Hanrahan died in the spring. She left you her best bird, with a note: “This one really can fly.” You called it ${called(l.bird.n)}.`,
    );
    return;
  }
  const years = age(s, l);
  if (years >= oldest) {
    const old = called(l.bird.n);
    hatch(s, l);
    mood(-6);
    note(
      `${old} died in the night, facing south. You buried a champion or a nuisance, depending on who you ask. ${called(l.bird.n)} hatched the same week.`,
    );
  } else if (years > oldFrom) l.bird.form = Math.max(0, l.bird.form - 1);
}
export function loftStory(s: Life) {
  const l = s.loft;
  if (!l?.acted) return null;
  const wins = l.wins
    ? ` and won ${l.wins} ${l.wins === 1 ? "race" : "races"}`
    : "";
  return `You raced ${l.birds} ${l.birds === 1 ? "pigeon" : "pigeons"}${wins}${
    l.banned !== undefined
      ? `${wins ? "," : ""} after losing the rest to a traffic camera.`
      : "."
  }`;
}
