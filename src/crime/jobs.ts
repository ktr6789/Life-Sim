import type { Choice, Life } from "../life";
import { loseJob } from "../justice";
import { clamp, money } from "../relationships/shared";
import { vary } from "../wording";
import { arrest } from "./law";
import {
  begin,
  cast,
  chance,
  note,
  remember,
  shift,
  type Crime,
  type Offence,
} from "./state";

type Job = {
  label: string;
  kind: Offence;
  text: string;
  pay: number;
  odds: number;
  heat: number;
  craft: number;
  rank: number;
  won: string[];
  lost: string;
  caught: string;
};
const jobs = {
  lift: {
    label: "Shoplift to order",
    kind: "theft",
    text: "Someone wants headphones and doesn’t care where they come from. It’s small money and small trouble.",
    pay: 400,
    odds: 82,
    heat: 5,
    craft: 0,
    rank: 0,
    won: [
      "You walked out with three pairs of headphones and said thank you to the guard.",
      "You took the headphones. The kid on the till got the blame for the count.",
      "You got greedy and took a coffee machine as well. You carried it out like a baby.",
      "You held the door for a woman with a pram on your way out. The bag beeped and she apologised.",
      "You paid for a sandwich and nothing else. The sandwich was the expensive part.",
      "You delivered the headphones. The buyer asked whether you’d kept the receipt.",
      "Outside the shop you found a sticker on your sleeve. STAFF PICK.",
      "The buyer tried the headphones on and started shouting about the bass. You shut the windows.",
      "You got the headphones out. A week later you were still turning round whenever a till beeped.",
      "You handed over the box. The buyer shook it next to one ear, as if that would tell them anything.",
      "The headphones went straight into birthday paper. You held a finger on the knot.",
      "The buyer wanted to know what colours they came in. You said this one.",
    ],
    lost: "A guard followed you round two aisles. You bought chewing gum and left.",
    caught:
      "A hand landed on your shoulder outside the shop. The headphones were still in their box.",
  },
  car: {
    label: "Steal a parked car for a buyer",
    kind: "theft",
    text: "A buyer wants a particular model by Friday. You know a street where three of them park.",
    pay: 7000,
    odds: 68,
    heat: 12,
    craft: 8,
    rank: 0,
    won: [
      "You delivered the car before sunrise. There was a child seat in the back. The buyer threw it in a skip.",
      "You left the car where you were told and walked four kilometres home, grinning.",
      "The tank was empty. You bought petrol for a car you were stealing.",
      "The radio came on at full volume and you didn’t know how to stop it. You drove nine suburbs with a choir.",
      "There was a birthday cake on the passenger seat. You left it on the owner’s wall.",
    ],
    lost: "The alarm went off and every light in the street came on. You ran.",
    caught:
      "A patrol car pulled out behind you at the second set of lights. You’d been driving for six minutes.",
  },
  house: {
    label: "Break into an empty house",
    kind: "burglary",
    text: "The family is away until Sunday. Their neighbour puts the bins out and doesn’t look up much.",
    pay: 15000,
    odds: 62,
    heat: 15,
    craft: 18,
    rank: 0,
    won: [
      "You were out in nine minutes with watches, cash and a ring. The ring had an inscription. You sold it anyway.",
      "You emptied the study. On the fridge was a list for the house-sitter, who was due in the morning.",
      "You took the jewellery box and a dead man’s medals. The medals were worth more.",
    ],
    lost: "Someone was asleep upstairs. You left through the garden with nothing.",
    caught:
      "The neighbour did look up. Two officers were waiting by the side gate.",
  },
  listing: {
    label: "Run a fake rental listing",
    kind: "fraud",
    text: "One set of photos, one flat you don’t own and a dozen people desperate enough to send a deposit.",
    pay: 16000,
    odds: 64,
    heat: 13,
    craft: 10,
    rank: 0,
    won: [
      "Eleven people paid a deposit on the same flat. One of them turned up with a removal van.",
      "The deposits came in over a weekend. You stopped reading the messages after the third one from a student.",
      "A couple sent the deposit and a photo of their baby. You sent back a move-in date.",
    ],
    lost: "The bank froze the account before you could touch it.",
    caught:
      "One of the renters worked for the bank. The police had your name by Wednesday.",
  },
  books: {
    label: "Skim from the accounts at work",
    kind: "fraud",
    text: "You sign off the invoices. Nobody would question one more supplier. If this goes wrong your job goes with it.",
    pay: 30000,
    odds: 66,
    heat: 12,
    craft: 15,
    rank: 0,
    won: [
      "You invented a stationery supplier and paid it for a year. Someone else’s bonus was cut to balance the books.",
      "The money moved in amounts too dull to notice. You got a card for five years’ service the same week.",
    ],
    lost: "An auditor asked for a receipt. You called it a mistake and paid it back.",
    caught:
      "An auditor asked for a receipt. Your manager was already in the room with two officers.",
  },
  pills: {
    label: "Move pills for the crew",
    kind: "supply",
    text: "The crew has a delivery and needs someone the clubs already know. The money is steady. So are the ambulances.",
    pay: 30000,
    odds: 72,
    heat: 14,
    craft: 15,
    rank: 1,
    won: [
      "You sold the lot in two weekends. A boy you’d served was carried out on the second night. He lived.",
      "You shifted everything by Sunday. People you’d never met started nodding to you in the street.",
      "Your best customer was a paramedic. You didn’t ask and they didn’t say.",
    ],
    lost: "There were police dogs at the station. You put the bag in a bin and kept walking.",
    caught:
      "The friendly customer was a police officer. The next four were too.",
  },
  warehouse: {
    label: "Empty a warehouse",
    kind: "burglary",
    text: "Phones, four pallets of them. There’s one night guard and somebody has given the crew the roster.",
    pay: 65000,
    odds: 58,
    heat: 18,
    craft: 30,
    rank: 1,
    won: [
      "You loaded two vans in twenty minutes. The night guard lost their job over it.",
      "The roster was right to the minute. By morning the phones were in three different suburbs.",
      "You tied the guard to a chair and left the radio on. The crew argued about the station all the way home.",
    ],
    lost: "The roster was a week old. You drove past four guards and didn’t stop.",
    caught:
      "The loading door came down behind you. Somebody had given the police the roster as well.",
  },
  van: {
    label: "Rob a cash van",
    kind: "robbery",
    text: "Two guards, forty seconds and a road with no cameras. People get hurt on jobs like this. You could go away for years.",
    pay: 240000,
    odds: 48,
    heat: 32,
    craft: 50,
    rank: 2,
    won: [
      "It took thirty-eight seconds. You can still hear one of the guards asking you not to.",
      "You got the bags and burned the car. The papers printed a photo of the driver’s wife outside the hospital.",
      "One of your own was shot in the leg. You counted the money in a vet’s waiting room.",
    ],
    lost: "The van took another road. Four of you sat in a stolen car for two hours and went home.",
    caught:
      "The road had been closed behind you. You lay face down on wet tar with your hands out.",
  },
} satisfies Record<string, Job>;
type JobId = keyof typeof jobs;
const ids = Object.keys(jobs) as JobId[];
const styles = {
  careful: { label: "Plan it carefully", pay: 0.7, odds: 12, heat: 0.6 },
  bold: { label: "Go for everything", pay: 1.3, odds: -8, heat: 1.3 },
};
type Style = keyof typeof styles;
const effort = 20;
// What reaches you after the crew takes its share.
const share = (c: Crime | undefined, job: Job) =>
  !job.rank ? 1 : c?.rank === 1 ? 0.6 : 0.8;

function ready(s: Life, id: JobId) {
  const job: Job = jobs[id];
  const c = s.crime;
  if (s.age < 18) return id === "lift";
  if (id === "books" && !(s.track === "finance" && s.pay > 0 && s.rank > 0))
    return false;
  return (c?.craft ?? 0) >= job.craft && (c?.rank ?? 0) >= job.rank;
}
function terms(s: Life, id: JobId, style: Style) {
  const job: Job = jobs[id];
  const c = s.crime;
  const how = styles[style];
  const help = c?.mate === "in" && c.loyalty >= 40 && job.pay > 1000 ? 6 : 0;
  const wit = job.kind === "fraud" ? s.skill / 10 : s.fitness / 20;
  const odds = Math.round(
    job.odds +
      how.odds +
      help +
      wit +
      ((c?.craft ?? 0) - job.craft) * 0.35 -
      (c?.heat ?? 0) * 0.25,
  );
  return {
    odds: Math.min(95, Math.max(10, odds)),
    pay: Math.round((job.pay * how.pay * share(c, job)) / 100) * 100,
    heat: Math.round(job.heat * how.heat),
  };
}
export function jobOptions(s: Life) {
  const options: Record<string, string> = {};
  if (s.energy < effort) return options;
  for (const id of ids)
    if (ready(s, id) && !s.used.includes("crime:job:" + id))
      options["crime:plan:" + id] = jobs[id].label;
  return options;
}
// Names what practice would open up, without listing work you'd never be offered.
export function nextJob(s: Life) {
  const c = s.crime;
  if (!c || s.age < 18) return "";
  const next = ids.find(
    (id) =>
      id !== "books" && jobs[id].rank <= c.rank && jobs[id].craft > c.craft,
  );
  return next
    ? `“${jobs[next].label}” needs ${jobs[next].craft} street skill. You have ${c.craft}.`
    : "";
}
export function jobPlan(s: Life, id: string): Choice | null {
  if (!Object.hasOwn(jobs, id) || !ready(s, id as JobId)) return null;
  const job: Job = jobs[id as JobId];
  const options: Record<string, string> = {};
  for (const key of Object.keys(styles) as Style[]) {
    const t = terms(s, id as JobId, key);
    options[`crime:go:${id}:${key}`] =
      `${styles[key].label} · about ${money(t.pay)} · ${t.odds}% · ${effort} energy`;
  }
  return {
    title: job.label,
    text:
      job.text +
      (job.rank && s.crime?.rank === 1
        ? ` ${cast(s).boss} takes 40%. Amounts below are your share.`
        : ""),
    options: { ...options, "crime:back": "Walk away" },
  };
}

export function doJob(s: Life, id: string, style: string) {
  if (
    !Object.hasOwn(styles, style) ||
    s.energy < effort ||
    s.used.includes("crime:job:" + id) ||
    !jobPlan(s, id)
  )
    return false;
  const job: Job = jobs[id as JobId];
  const t = terms(s, id as JobId, style as Style);
  const c = begin(s);
  const result = chance(s, "job:" + id) * 100;
  const text = vary(s, job.won);
  s.energy -= effort;
  s.used.push("crime:job:" + id);
  c.last = s.age;
  delete c.left;
  c.jobs++;
  if (result < t.odds) {
    c.earned += t.pay;
    shift(c, {
      craft: 4,
      heat: t.heat,
      respect: 1 + job.rank * 2,
      loyalty: 2,
    });
    remember(c, job.kind, s.age);
    if (c.run) c.run.hunt = Math.min(100, c.run.hunt + 10);
    // Pocket change goes straight in your pocket. Bigger sums need cleaning.
    if (job.pay < 1000 && !c.run) s.cash += t.pay;
    else c.stash += t.pay;
    note(s, `${text} Your share was ${money(t.pay)}.`);
    return true;
  }
  shift(c, { craft: 2, heat: t.heat });
  if (chance(s, "away") < 0.68) {
    note(s, job.lost);
    return true;
  }
  note(s, job.caught);
  if (s.age < 18) {
    c.seen.push("teen");
    s.mood = clamp(s.mood - 10);
    for (const who of ["mum", "dad"] as const)
      s.people[who].trust = clamp(s.people[who].trust - 15);
    note(
      s,
      "The police gave you a formal caution because of your age. Nobody at home spoke on the drive back.",
    );
    return true;
  }
  if (id === "books") loseJob(s);
  arrest(s, job.kind, 72 + Math.round(chance(s, "proof") * 18));
  return true;
}
