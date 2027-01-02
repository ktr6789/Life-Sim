import type { Choice, Life } from "./life";
import { luck } from "./luck";
import { clamp, money } from "./relationships/shared";
import {
  answerTie,
  missWork,
  workHint,
  tieMenu,
  tieYear,
  validTie,
  type Tie,
  type Voice,
} from "./ties";

export type Boxing = {
  // How the person closest to you took it.
  tie?: Tie;
  status: "amateur" | "pro" | "retired";
  // The years of the latest fight and training session. Zero means none yet.
  fought: number;
  trained: number;
  skill: number;
  damage: number;
  wins: number;
  losses: number;
  // Losses in a row.
  slump: number;
  // Professionals only. Zero is the champion and ten is the bottom.
  rank?: number;
  belts: number;
  manager?: "marge" | "vic";
  dive?: { age: number; found?: boolean };
  // The first year you can fight again.
  bannedTo?: number;
  left?: { age: number; why: "choice" | "doctor" | "age" };
  comeback?: true;
  coached: { age: number; years: number };
  // Whether you warned your pupil about Vic.
  pupil?: { age: number; warned: boolean };
};
const fromAge = 16,
  lastAge = 40,
  comebackAge = 38,
  peak = 32,
  trainCost = 20,
  fightCost = 30,
  coachCost = 20,
  coachUntil = 70,
  physio = 600,
  winsForPro = 3,
  titleRank = 3,
  belt = 20000,
  diveFee = 8000,
  diveRisk = 40,
  banYears = 2,
  worry = 5,
  limit = 10,
  pupilAfter = 3,
  pupilWait = 3;
const opponents = [
  { name: "Nell “The Kettle” Barker", rushes: true },
  { name: "Gentle Ron Pike", rushes: false },
  { name: "Dot “Two Buses” Malone", rushes: true },
  { name: "The Librarian", rushes: false },
  { name: "Slippery Len Moss", rushes: false },
  { name: "Iris “Bin Day” Cole", rushes: true },
];
const tactics = {
  distance: { label: "Keep your distance", bonus: () => -5, win: 0, loss: 1 },
  press: { label: "Go forward", bonus: () => 10, win: 1, loss: 2 },
  counter: {
    label: "Wait and counter",
    bonus: (rushes: boolean) => (rushes ? 8 : -12),
    win: 0,
    loss: 1,
  },
};
type Tactic = keyof typeof tactics;

// How good a boxer this life can become, from 7 to 10.
const potential = (s: Life) => 7 + (luck({ seed: s.seed, age: 0 }, 49) % 4);
const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validBoxing(s: Life) {
  const b = s.boxing;
  if (b === undefined) return true;
  if (!b || !b.coached) return false;
  const top = Math.min(s.age, lastAge);
  const year = (n: unknown) => n === 0 || whole(n, fromAge, top);
  const turned = b.rank !== undefined;
  const years = top - fromAge + 1;
  return (
    ["amateur", "pro", "retired"].includes(b.status) &&
    validTie(s, b.tie, fromAge) &&
    year(b.fought) &&
    year(b.trained) &&
    whole(b.skill, 0, 10) &&
    whole(b.damage, 0, limit) &&
    whole(b.wins, 0, years) &&
    whole(b.losses, 0, years - b.wins) &&
    whole(b.slump, 0, b.losses) &&
    b.fought > 0 === b.wins + b.losses > 0 &&
    (b.status !== "pro" || turned) &&
    (b.status !== "amateur" || !turned) &&
    (turned
      ? whole(b.rank, 0, 10) &&
        (b.manager === "marge" || b.manager === "vic") &&
        s.age >= 18 &&
        b.wins >= winsForPro
      : b.manager === undefined) &&
    whole(b.belts, 0, Math.max(0, b.wins - winsForPro)) &&
    (b.rank !== 0 || b.belts > 0) &&
    (b.dive === undefined ||
      (!!b.dive &&
        turned &&
        whole(b.dive.age, 18, top) &&
        [undefined, true, false].includes(b.dive.found))) &&
    (b.bannedTo === undefined ||
      (b.dive?.found === true && b.bannedTo === b.dive.age + 1 + banYears)) &&
    (b.status === "retired"
      ? !!b.left &&
        whole(b.left.age, fromAge, Math.min(s.age, lastAge + 1)) &&
        ["choice", "doctor", "age"].includes(b.left.why)
      : b.left === undefined && s.age <= lastAge) &&
    [undefined, true].includes(b.comeback) &&
    whole(b.coached.years, 0, Math.max(0, s.age - fromAge + 1)) &&
    (b.coached.years
      ? whole(b.coached.age, fromAge, s.age)
      : b.coached.age === 0) &&
    (b.pupil === undefined ||
      (!!b.pupil &&
        b.coached.years >= pupilAfter &&
        whole(b.pupil.age, fromAge, s.age) &&
        typeof b.pupil.warned === "boolean"))
  );
}
export const canBox = (s: Life) =>
  s.boxing ? true : s.age >= fromAge && s.age <= lastAge;
const banned = (s: Life) => (s.boxing?.bannedTo ?? 0) > s.age;
const canFight = (s: Life, b: Boxing) =>
  b.status !== "retired" &&
  b.fought !== s.age &&
  !banned(s) &&
  s.energy >= fightCost;
const canComeBack = (s: Life, b: Boxing) =>
  b.left?.why === "choice" &&
  !b.comeback &&
  s.age > b.left.age &&
  s.age <= comebackAge;
const canMeetVic = (s: Life, b: Boxing) =>
  b.status === "retired" &&
  !b.pupil &&
  b.coached.years >= pupilAfter &&
  s.age <= coachUntil &&
  b.coached.age < s.age;
const standing = (b: Boxing) =>
  b.rank === undefined
    ? "amateur"
    : b.rank === 0
      ? "champion"
      : `ranked ${b.rank} of 10`;
function level(b: Boxing, title: boolean) {
  if (b.rank === undefined) return 2 + Math.min(b.wins, 3);
  return (
    (title ? 10 : 4 + Math.floor((10 - b.rank) / 2)) +
    (b.manager === "vic" ? 1 : 0)
  );
}
function chance(s: Life, b: Boxing, title: boolean, tactic: Tactic) {
  const { rushes } = opponents[luck(s, 47) % opponents.length];
  const odds =
    50 +
    8 * (b.skill - level(b, title)) -
    3 * b.damage -
    3 * Math.max(0, s.age - peak) +
    tactics[tactic].bonus(rushes);
  return Math.min(95, Math.max(5, odds));
}
// What reaches you after your manager’s share.
function purse(b: Boxing, title: boolean, won: boolean) {
  if (b.rank === undefined) return 0;
  const full = title ? belt : 1500 + 1000 * (10 - b.rank);
  const share = b.manager === "vic" ? 1.4 : 0.9;
  return Math.round((full * share * (won ? 1 : 0.5)) / 50) * 50;
}
const busy = (b: Boxing) => b.status !== "retired" && b.wins + b.losses >= 3;
const voice: Voice = {
  id: "box",
  asks: (n) =>
    `${n} counts your fingers when you come home and pretends not to.`,
  invite: (n) => `Ask ${n} to sit ringside`,
  came: (n) => `${n} sits ringside now and watches the clock instead of you.`,
  refused: (n) => `${n} said no. ${n} won’t watch somebody hit you and clap.`,
};
export function boxingPlan(s: Life): Choice {
  const b = s.boxing;
  const options: Record<string, string> = {};
  const back = { "box:back": "Leave the gym" };
  if (!b)
    return {
      title: "Tully’s Boxing Gym",
      text: "Marge Tully runs a gym above a carpet shop and teaches anyone who sweeps up afterwards. Skill and tactics win most fights and luck wins the rest, but every punch you take adds up and slows you down. Train and fight · Once a year. Last fight · At 40.",
      options: { "box:join": "Pick up a broom and join", ...back },
    };
  const standingText =
    b.rank === 0
      ? "You’re the champion, and everybody would like a word about it."
      : b.rank !== undefined
        ? `You’re ranked ${b.rank} of 10, ${b.rank <= titleRank ? "which is close enough to ask for a title fight" : `and the top ${titleRank} get a title fight`}.`
        : b.wins >= winsForPro
          ? `You’ve won enough as an amateur to turn professional${s.age < 18 ? " once you’re 18" : ""}.`
          : `You’re an amateur, and ${winsForPro - b.wins}${b.wins ? " more" : ""} ${winsForPro - b.wins === 1 ? "win" : "wins"} would let you turn professional.`;
  const record = `${b.wins} ${b.wins === 1 ? "win" : "wins"} and ${b.losses} ${b.losses === 1 ? "loss" : "losses"}`;
  const text = [];
  if (b.status === "retired") {
    text.push(`You retired with ${record}.`);
    if (canMeetVic(s, b)) {
      text.push(
        `Vic Sparrow walks in uninvited and offers Bea, your best pupil, a contract. She asks what you think.${b.dive ? " You know what Vic asks people to do." : ""}`,
      );
      options["box:warn"] = b.dive
        ? "Tell Bea about the fight you threw"
        : "Tell Bea to read the small print";
      options["box:quiet"] = "Say it’s her decision";
    }
    if (s.age > coachUntil)
      text.push(
        b.coached.years
          ? "Bea runs the gym now. Your chair is by the window, and nobody else sits in it."
          : "The juniors have a younger coach now.",
      );
    else if (b.coached.age === s.age)
      text.push("The juniors are back next year.");
    else {
      text.push(
        `Marge needs help with the juniors, one season a year for ${coachCost} energy.`,
      );
      if (s.energy >= coachCost)
        options["box:coach"] = `Coach the juniors · ${coachCost} energy`;
    }
    if (canComeBack(s, b)) {
      text.push("You could make one comeback, a little slower than before.");
      options["box:return"] = "Announce a comeback";
    }
  } else {
    text.push(
      standingText,
      `Wins ${b.wins} · Losses ${b.losses} · Skill ${b.skill}/10 · Damage ${b.damage}/${limit}.`,
    );
    if (b.damage >= worry)
      text.push(
        `${s.people.friend.name} asks you to stop. At ${limit} damage the doctor will end your career.`,
      );
    const home = tieMenu(s, b.tie, busy(b), voice);
    text.push(...home.text);
    Object.assign(options, home.options);
    if (s.age > peak) text.push("You lose a little skill every year now.");
    if (b.skill >= potential(s))
      text.push(
        "Marge says this is as good as you’ll get. She means it kindly.",
      );
    if (b.trained === s.age) {
      if (b.fought !== s.age) text.push("You’ve done your training this year.");
    } else {
      if (s.energy >= trainCost && b.skill < potential(s))
        options["box:train"] = `Train · ${trainCost} energy · +1 skill`;
      if (b.damage && s.cash >= physio)
        options["box:heal"] =
          `See a physio instead · ${money(physio)} · −2 damage`;
    }
    if (banned(s))
      text.push(`You’re banned from fighting until you’re ${b.bannedTo}.`);
    else if (b.fought === s.age)
      text.push(
        b.trained === s.age
          ? "You’ve trained and fought this year, so the rest of it is for ice."
          : "You’ve had your fight this year.",
      );
    else if (s.energy < fightCost)
      text.push(`A fight takes ${fightCost} energy.`);
    else {
      if (b.rank === 0) options["box:title"] = "Defend your title";
      else {
        options["box:fight"] = "Take a fight";
        if (b.rank !== undefined && b.rank <= titleRank)
          options["box:title"] = "Fight for the title";
      }
    }
    if (b.rank === undefined) {
      if (b.wins >= winsForPro && s.age >= 18)
        options["box:turn"] = "Turn professional";
    }
    if (b.wins + b.losses) options["box:retire"] = "Retire from boxing";
  }
  return {
    title: "Tully’s Boxing Gym",
    text: text.join(" "),
    options: { ...options, ...back },
  };
}
const turnPlan = (): Choice => ({
  title: "Turn professional",
  text: "Marge keeps 10% of your pay and picks careful fights. Vic Sparrow, a promoter with two phones, doubles your pay and keeps 30%. His opponents are tougher, wins move you up faster, and he drops anyone who loses twice in a row.",
  options: {
    "box:sign:marge": "Stay with Marge",
    "box:sign:vic": "Sign with Vic",
    "box:back": "Stay an amateur for now",
  },
});
export function fightPlan(s: Life, title: boolean): Choice {
  const b = s.boxing!;
  const { name, rushes } = opponents[luck(s, 47) % opponents.length];
  const options: Record<string, string> = {};
  const hurt = title ? 1 : 0;
  for (const key of Object.keys(tactics) as Tactic[]) {
    const { label, win, loss } = tactics[key];
    options[`box:${title ? "belt" : "go"}:${key}`] =
      `${label} · ${chance(s, b, title, key)}% · damage +${win + hurt} or +${loss + hurt} if you lose`;
  }
  let text = `You’re up against ${name}, who ${rushes ? "rushes in" : "waits for mistakes"}. `;
  if (b.damage >= worry)
    text += `${s.people.friend.name} won’t come to watch. `;
  if (!title && b.manager === "vic" && !b.dive) {
    text += `Vic offers ${money(diveFee)} if you lose on purpose, with a ${diveRisk}% chance of being found out and banned for ${banYears} years. `;
    options["box:dive"] = `Lose on purpose · ${money(diveFee)}`;
  }
  return {
    title: title
      ? b.rank === 0
        ? "Title defence"
        : "Title fight"
      : "Fight night",
    text:
      text +
      (b.rank === undefined
        ? `The fight takes ${fightCost} energy.`
        : `Pay if you win ${money(purse(b, title, true))} · Pay if you lose ${money(purse(b, title, false))} · ${fightCost} energy.${workHint(s)}`),
    options: { ...options, "box:back": "Not this week" },
  };
}
function retire(s: Life, b: Boxing, why: "choice" | "doctor" | "age") {
  b.status = "retired";
  b.left = { age: s.age, why };
}
function finishFight(s: Life, b: Boxing, title: boolean, key: Tactic) {
  const note = (text: string) => s.log.push({ age: s.age, text });
  const { name } = opponents[luck(s, 47) % opponents.length];
  const won = luck(s, 46) < chance(s, b, title, key);
  const friend = s.people.friend;
  if (b.damage >= worry) friend.closeness = clamp(friend.closeness - 4);
  s.energy -= fightCost;
  s.cash += purse(b, title, won);
  if (b.rank !== undefined) missWork(s);
  b.fought = s.age;
  b.damage = Math.min(
    limit,
    b.damage + tactics[key][won ? "win" : "loss"] + (title ? 1 : 0),
  );
  s.mood = clamp(s.mood + (won ? (title ? 12 : 5) : -4));
  if (won) {
    b.wins++;
    b.slump = 0;
    const defended = b.rank === 0;
    if (title) {
      b.rank = 0;
      b.belts++;
    } else if (b.rank !== undefined)
      b.rank = Math.max(1, b.rank - (b.manager === "vic" ? 3 : 2));
    note(
      title
        ? defended
          ? `You beat ${name} and kept the title. The belt has started to squeak.`
          : `You beat ${name} and became champion. Marge polished the belt with her sleeve and blamed the dust for her eyes.`
        : `You beat ${name}. You are ${b.rank === undefined ? "learning fast" : standing(b)}.`,
    );
  } else {
    const champion = b.rank === 0;
    b.losses++;
    b.slump++;
    if (b.rank !== undefined)
      b.rank = champion ? 2 : Math.min(10, b.rank + (title ? 3 : 2));
    note(
      champion
        ? `You lost the title to ${name}, who asked if the belt came in other colours.`
        : `You lost to ${name} on points. Marge put the kettle on and said nothing useful.`,
    );
    if (b.manager === "vic" && b.slump >= 2) {
      b.manager = "marge";
      note(
        "Vic stopped answering both phones. Marge took you back and handed you the broom.",
      );
    }
  }
  if (b.damage >= limit) {
    retire(s, b, "doctor");
    s.fitness = clamp(s.fitness - 15);
    s.mood = clamp(s.mood - 10);
    note(
      "The doctor showed you the scan and wouldn’t sign your licence again. Your boxing career is over, and some mornings your hands shake.",
    );
  }
}
export function doBoxing(s: Life, id: string) {
  if (!canBox(s)) return false;
  if (id === "box:back") return true;
  const b = s.boxing;
  const [, action, key] = id.split(":");
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (action === "go" || action === "belt" || action === "dive") {
    const title = action === "belt";
    if (
      !b ||
      !canFight(s, b) ||
      !Object.hasOwn(
        boxingPlan(s).options,
        title ? "box:title" : "box:fight",
      ) ||
      !Object.hasOwn(fightPlan(s, title).options, id)
    )
      return false;
    if (action !== "dive") {
      finishFight(s, b, title, key as Tactic);
      return true;
    }
    b.dive = { age: s.age };
    b.fought = s.age;
    b.losses++;
    b.slump++;
    b.rank = Math.min(10, b.rank! + 2);
    s.energy -= fightCost;
    s.cash += diveFee;
    missWork(s);
    s.mood = clamp(s.mood - 8);
    note(
      `You fell over in round four for ${money(diveFee)}. Marge watched the replay twice and went home without her coat.`,
    );
    return true;
  }
  if (action === "sign") {
    if (
      !b ||
      !Object.hasOwn(boxingPlan(s).options, "box:turn") ||
      !Object.hasOwn(turnPlan().options, id)
    )
      return false;
    b.status = "pro";
    b.rank = 10;
    b.slump = 0;
    b.manager = key as "marge" | "vic";
    note(
      key === "vic"
        ? "You turned professional with Vic Sparrow. He called you “a natural” and then checked your name."
        : "You turned professional with Marge. The contract was one page, and half of it was about sweeping.",
    );
    return true;
  }
  if (!Object.hasOwn(boxingPlan(s).options, id)) return false;
  if (action === "tie") {
    b!.tie = answerTie(s, key, voice);
    return true;
  }
  if (action === "join") {
    s.boxing = {
      status: "amateur",
      fought: 0,
      trained: 0,
      skill: 1,
      damage: 0,
      wins: 0,
      losses: 0,
      slump: 0,
      belts: 0,
      coached: { age: 0, years: 0 },
    };
    note("You joined Tully’s Boxing Gym and swept it twice.");
  } else if (action === "fight" || action === "title")
    s.choice = fightPlan(s, action === "title");
  else if (action === "turn") s.choice = turnPlan();
  else if (action === "train") {
    b!.trained = s.age;
    b!.skill++;
    s.energy -= trainCost;
    s.fitness = clamp(s.fitness + 3);
    note(
      "You trained with Marge until the carpet shop downstairs asked about the ceiling.",
    );
  } else if (action === "heal") {
    b!.trained = s.age;
    b!.damage = Math.max(0, b!.damage - 2);
    s.cash -= physio;
    note(
      "A physio put your shoulder back where it started. You can reach the top shelf again.",
    );
  } else if (action === "retire") {
    retire(s, b!, "choice");
    note(
      `You hung up your gloves${b!.rank === 0 ? " as champion" : ""}. Marge hung them somewhere better.`,
    );
  } else if (action === "return") {
    b!.comeback = true;
    delete b!.left;
    b!.status = b!.rank === undefined ? "amateur" : "pro";
    if (b!.rank !== undefined) b!.rank = 10;
    b!.skill = Math.max(0, b!.skill - 2);
    note("You announced a comeback. Your knees asked for more notice.");
  } else if (action === "coach") {
    b!.coached = { age: s.age, years: b!.coached.years + 1 };
    s.energy -= coachCost;
    s.mood = clamp(s.mood + 5);
    note(
      b!.coached.years === 1
        ? "You coached the juniors. A small one called Bea ducked everything, including the bill for a broken lamp."
        : "You coached another season of juniors. Bea now corrects your footwork.",
    );
  } else {
    const warned = action === "warn";
    b!.pupil = { age: s.age, warned };
    note(
      !warned
        ? "You told Bea it was her decision. She signed with Vic using his pen, which he asked for back."
        : b!.dive
          ? "You told Bea about the fight you threw. She was quiet for a while, then tore up the contract and swept the gym."
          : "You read Vic’s contract aloud to Bea. She stopped you at “forever” and threw it away.",
    );
  }
  return true;
}
// Adult years only. Professionals are always adults.
export function boxingYear(s: Life) {
  const b = s.boxing;
  if (!b) return;
  tieYear(s, b.tie, busy(b));
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (b.dive && b.dive.found === undefined && s.age > b.dive.age) {
    b.dive.found = luck(s, 48) < diveRisk;
    if (b.dive.found) {
      b.bannedTo = s.age + banYears;
      b.rank = 10;
      b.manager = "marge";
      s.mood = clamp(s.mood - 10);
      note(
        `A reporter found out that you lost on purpose. ${b.status === "retired" ? "Your name came off the gym wall." : `You are banned for ${banYears} years.`} Vic says he has never met you.`,
      );
    } else
      note("Nobody asked about the fight you threw. You still think about it.");
  }
  if (b.status !== "retired") {
    if (s.age > peak) b.skill = Math.max(0, b.skill - 1);
    if (s.age > lastAge) {
      retire(s, b, "age");
      note(
        "At 41 you are too old for a licence. The gym threw a party and the cake was shaped like an ear.",
      );
    }
  }
  if (b.pupil && s.age === b.pupil.age + pupilWait) {
    s.mood = clamp(s.mood + (b.pupil.warned ? 10 : -8));
    note(
      b.pupil.warned
        ? "Bea won the city title and thanked you by name. She got it slightly wrong, on purpose."
        : "Bea came back to the gym with a bad eye and no money. She asked why you hadn’t said anything.",
    );
  }
}
export function boxingStory(s: Life) {
  const b = s.boxing;
  if (!b || !(b.wins + b.losses)) return null;
  const parts = [
    `You boxed ${b.rank === undefined ? "as an amateur" : "professionally"}, with ${b.wins} ${b.wins === 1 ? "win" : "wins"} and ${b.losses} ${b.losses === 1 ? "loss" : "losses"}`,
  ];
  if (b.belts)
    parts.push(`won ${b.belts} title ${b.belts === 1 ? "fight" : "fights"}`);
  if (b.dive?.found) parts.push("were banned for losing on purpose");
  if (b.left?.why === "doctor") parts.push("stopped on a doctor’s orders");
  if (b.coached.years)
    parts.push(
      `coached juniors for ${b.coached.years} ${b.coached.years === 1 ? "season" : "seasons"}`,
    );
  const last = parts.length > 1 ? `, and ${parts.pop()}` : "";
  return parts.join(", ") + last + ".";
}
