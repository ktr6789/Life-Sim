import type { Life } from "../life";
import { money, spendEnergy } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { vary } from "../wording";
import {
  add,
  before,
  buildingWorth,
  chance,
  deed,
  did,
  hourEnergy,
  later,
  mixed,
  paused,
  plainly,
  note,
  ruleIds,
  setWage,
  taxDue,
  tell,
  trouble,
  working,
  type Nights,
  type Who,
} from "./state";
import { freeze, thaw, unaware } from "./who";

const years: Record<Nights["kind"], string[]> = {
  floor: [
    "You’ve worn out nine pairs of shoes this year. You’ve claimed for eight.",
    "There’s a new light over the stage. It makes everybody look like a very good painting of a ham.",
    "A man fell asleep at the front table every Friday, all through the winter. He said it was the only place that he felt safe.",
    "You learned the accordion from Ludmila, by accident, by sitting near it.",
    "It was a quiet year at the Nightjar. You did the splits for a coach party of auditors, and they wrote it down.",
  ],
  company: [
    "You’ve eaten in every good restaurant in the city, and you’ve paid in none of them. You go home and have toast.",
    "You listened to four hundred hours of other people this year. You could tell nobody any of it, and it was wonderful.",
    "You’ve sat through seven weddings. You’ve caught three bouquets, by reflex.",
    "Somebody paid you to help him choose a sofa. It took five weeks. He chose a chair.",
    "You were “a colleague”, “a cousin” and “Portuguese” this year.",
  ],
  page: [
    "The site’s changed its terms eleven times. You’re now a “maker”. Last year you were a “star”.",
    "You’ve learned lighting, editing, accounts and how to tell a cat to get out of shot.",
    "Your most popular post this year was the one where you dropped a lamp.",
    "Somebody’s subscribed for the whole year, and never opened a thing. They wrote to say that they just liked to know it was there.",
    "You took a week off, and told nobody. The machine told them that you were “resting your brand”.",
  ],
  line: [
    "You know what forty people are having for breakfast, and you’ve never seen one of their faces.",
    "Everybody rang on Christmas night. Nobody wanted anything. You all just stayed on.",
    "A caller asked you to describe where you were. You were in a cupboard, with a kettle. You described a balcony.",
    "You’ve knitted two jumpers on the line this year. One man could hear the needles. He rings for them.",
    "The switchboard got new headsets. You can hear people thinking now.",
  ],
  house: [
    "You’ve been a plumber, a bouncer, a referee and a mother this year. The licence says “proprietor”.",
    "Somebody proposed at table six. She said yes, and he dropped the ring through the stage, and you had to take up the boards. There were four others down there.",
    "You’ve counted the tills every night for a year. You’re four dollars out, and you know whose four dollars.",
    "The wages went out on time, every Friday. Nobody mentioned it. It’s how you know that you’re doing it right.",
    "You had the front painted. It was going to be midnight blue. It’s navy. The whole street has a view.",
  ],
};
const weight: Partial<Record<Who, number>> = {
  peer: 2.2,
  friend: 1,
  mum: 0.8,
  dad: 0.8,
  landlord: 0.8,
  bank: 1,
  boss: 0.9,
};
// How much worse, or better, a year of it leaves you.
export function wear(s: Life) {
  const n = s.nights!;
  const kept = ruleIds.reduce(
    (sum, id) =>
      sum +
      (n.rules[id]
        ? ((
            { clock: 5, no: 3, sober: 2, gifts: 2, home: 2 } as Record<
              string,
              number
            >
          )[id] ?? 1)
        : 0),
    0,
  );
  return (
    [-15, 4, 11, 19][n.hours] +
    { floor: 3, company: 2, page: 4, line: 5, house: 5 }[n.kind] +
    // Two jobs is two jobs.
    (n.hours === 2 && s.pay > 0 && s.age < retirementAge ? 9 : 0) +
    (n.why === "rent" && n.years < 4 ? 3 : n.why === "curious" ? -1 : 0) +
    (n.kind === "company" ? 4 * n.book.filter(trouble).length : 0) -
    kept -
    n.mates / 16 -
    (did(n, "coop") ? 4 : 0)
  );
}
export function show(s: Life) {
  const n = s.nights!;
  const law = did(n, "law") ? 0.6 : 1;
  return (
    ({ floor: 6, company: 5, page: 10, line: 2, house: 7 }[n.kind] *
      [0, 0.5, 0.8, 1.1][n.hours] +
      (n.books === "cash" ? 3 : 0) +
      (n.alias === "own" ? 4 : 0)) *
      law -
    (n.rules.face ? 5 : 0) -
    (n.rules.friends ? 2 : 0) -
    (n.rules.home ? 2 : 0) -
    2
  );
}
// Runs once each birthday, after the month’s money has been counted.
export function nightYear(s: Life) {
  const n = s.nights;
  if (!n) return;
  if (s.age >= s.end) {
    s.cash += n.held + buildingWorth(n);
    n.held = 0;
    delete n.heldAt;
    if (n.kind === "house" && !n.end) deed(s, "estate");
    return;
  }
  // A bank can only be “pending” for so long.
  if (n.held && s.age - (n.heldAt ?? s.age) >= 2) {
    const back = thaw(s);
    tell(
      s,
      `The bank gave you your ${money(back)} back. The review found that you’d been paid for working.`,
      `The bank finished its checks and gave you ${money(back)} back.`,
    );
  }
  if (n.owed >= 4000 && mixed(s) && chance(s, "taxman") < 0.22)
    later(s, "taxman", 0);
  if (n.end) {
    // The only person left who might come across it.
    const child = (["child", "second"] as const).find((id) =>
      unaware(s).includes(id),
    );
    if (child && mixed(s) && s.nsfw && chance(s, "loft") < 0.05)
      later(s, "found:" + child, 0);
    return;
  }
  if (!working(s)) {
    add(n, "strain", -15);
    add(n, "heat", -4);
    if (!paused(s)) add(n, "name", -3);
    n.crowd = Math.round(n.crowd * 0.75);
    setWage(s);
    return;
  }
  n.years++;
  n.made += Math.max(0, 12 * n.wage);
  if (n.books === "cash") n.owed += 12 * Math.max(0, taxDue(s, n.wage));
  const kept = ruleIds.filter((id) => (n.rules[id]?.kept ?? 0) >= 2).length;
  add(n, "strain", wear(s));
  add(n, "heat", show(s));
  add(n, "name", (2 + n.hours + kept) * (1 - n.name / 95));
  add(
    n,
    "mates",
    n.kind === "house"
      ? { 20: 4, 35: 0, 50: -8 }[n.cut]
      : n.mates < 50
        ? 2
        : -1,
  );
  if (n.kind === "page")
    n.crowd = Math.min(
      9000,
      Math.round(n.crowd * (0.86 + 0.05 * n.hours) + 14 * n.hours + n.name / 4),
    );
  spendEnergy(s, hourEnergy[n.hours]);
  if (did(n, "safe") && s.cash >= 1800) {
    s.cash -= 1800;
    s.mood = Math.min(100, s.mood + 2);
  }
  if (n.kind === "house" && n.mates < 12) {
    n.staff = Math.max(1, Math.floor(n.staff / 2));
    n.mates = 35;
    tell(
      s,
      "Half of them walked out, in costume, in the middle of a Friday. They went across the road. They’ve taken the accordion.",
      "Half of your staff left.",
      -8,
    );
  }
  if (n.strain >= 100) {
    n.hours = 0;
    n.strain = 72;
    deed(s, "burnout");
    tell(
      s,
      "You sat down on the edge of the bath to take your shoes off. That was a Tuesday. You’re told that you got up again on the Thursday.",
      "You wore yourself out and stopped work for now.",
      -12,
    );
    if (mixed(s)) later(s, "burnout", 0);
  }
  if (n.heat >= 100) {
    n.heat = 75;
    if (mixed(s) && !n.knows.some((k) => k.who === "town")) later(s, "leak", 0);
  }
  if (
    mixed(s) &&
    !did(n, "frozen") &&
    s.cash > 6000 &&
    n.years >= 2 &&
    chance(s, "freeze") < (n.books === "cash" ? 0.04 : 0.06)
  ) {
    deed(s, "frozen");
    freeze(s);
  }
  // Somebody works it out. One person at a time, and not every year.
  if (
    mixed(s) &&
    s.nsfw &&
    !n.due.some((d) => d.key.startsWith("found:")) &&
    !n.seen.some((d) => d.key.startsWith("found:") && d.age >= s.age - 2)
  ) {
    const who = unaware(s).find(
      (id) =>
        chance(s, "find:" + id) <
        (0.02 + (n.heat / 100) * 0.12) * (weight[id] ?? 0),
    );
    if (who) later(s, "found:" + who, 0);
  }
  if (chance(s, "line") < 0.4) {
    if (s.nsfw) note(s, vary(s, years[n.kind]));
    else if (n.wage > 0)
      plainly(s, `Private work brought in ${money(12 * n.wage)} this year.`);
  }
  setWage(s);
}
export function reconcileNights(s: Life) {
  const n = s.nights!;
  // Somebody gave you a day job.
  if (n.hours === 3 && s.pay > 0 && s.age < retirementAge && !paused(s)) {
    n.hours = 2;
    tell(
      s,
      "You can’t do both, all of the time. You cut the nights down to half the week.",
      "You cut your private work down to half the week, to fit round your job.",
    );
  }
  setWage(s);
}
export const takings = (s: Life) => Math.round(before(s));
