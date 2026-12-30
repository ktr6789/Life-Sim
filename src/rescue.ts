import { away, inside } from "./crime";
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

export type Rescue = {
  // How the person closest to you took it.
  tie?: Tie;
  since: number;
  // The year of the latest plan. Zero means none yet.
  acted: number;
  room: number;
  animals: number;
  // Left on the doorstep this year and not yet answered.
  waiting: number;
  // How well the animals are doing, from 0 to 10.
  health: number;
  homed: number;
  // How Mr Abbott next door feels about you, from 0 to 10.
  abbott: number;
  adopted?: true;
  wren?: { age: number; answer: "paid" | "kept" | "refused" };
  ended?: { age: number; why: "handed" | "closed" | "inspector" };
};
const fromAge = 18,
  startCost = 1500,
  startRoom = 6,
  maxRoom = 18,
  shedCost = 3000,
  shedRoom = 4,
  feed = 250,
  vetFeed = 150,
  wrenAfter = 8,
  studyFee = 4000,
  studyYears = 5,
  stopAt = 75,
  handFrom = 60;
const energy = { care: 20, homes: 30, fete: 30, shed: 25 };

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validRescue(s: Life) {
  const r = s.rescue;
  if (r === undefined) return true;
  if (!r || !whole(r.since, fromAge, s.age)) return false;
  const year = (n: unknown) => whole(n, r.since, s.age);
  return (
    validTie(s, r.tie, r.since) &&
    (r.acted === 0 || year(r.acted)) &&
    whole(r.room, startRoom, maxRoom) &&
    whole(r.animals, 0, 200) &&
    whole(r.waiting, 0, 5) &&
    whole(r.health, 0, 10) &&
    whole(r.homed, 0, 2000) &&
    whole(r.abbott, 0, 10) &&
    [undefined, true].includes(r.adopted) &&
    (r.wren === undefined ||
      (!!r.wren &&
        whole(r.wren.age, r.since + wrenAfter, s.age) &&
        ["paid", "kept", "refused"].includes(r.wren.answer))) &&
    (r.ended === undefined
      ? s.age <= stopAt
      : !!r.ended &&
        year(r.ended.age) &&
        ["handed", "closed", "inspector"].includes(r.ended.why) &&
        r.animals === 0 &&
        r.waiting === 0)
  );
}
export const canRescue = (s: Life) =>
  s.rescue ? !s.rescue.ended : s.age >= fromAge && s.age < stopAt;
const isVet = (s: Life, r: Rescue) =>
  r.wren?.answer === "paid" && s.age >= r.wren.age + studyYears;
const asksToStudy = (s: Life, r: Rescue) =>
  !r.wren && s.age >= r.since + wrenAfter;
const successor = (s: Life, r: Rescue) =>
  isVet(s, r) || r.wren?.answer === "kept";
const yearly = (s: Life, r: Rescue) =>
  r.animals * (isVet(s, r) ? vetFeed : feed);
const gifts = (r: Rescue) => 200 + 20 * Math.min(100, r.homed);
const homes = (r: Rescue) => Math.min(r.animals, 2 + Math.floor(r.health / 2));
const fete = (r: Rescue) => 400 + 150 * r.abbott;
const state = (n: number) =>
  n >= 8
    ? "The animals are thriving"
    : n >= 5
      ? "The animals are doing well"
      : n >= 3
        ? "Some of the animals are thin"
        : "The animals are suffering";
const count = (n: number) => `${n} ${n === 1 ? "animal" : "animals"}`;

const busy = (s: Life, r: Rescue) => !r.ended && s.age >= r.since + 3;
const voice: Voice = {
  id: "den",
  asks: (n) =>
    `${n} found a ferret in the airing cupboard and said nothing, which was worse.`,
  invite: (n) => `Ask ${n} to help on Saturdays`,
  came: (n) =>
    `${n} came for one Saturday and now has a broom with a name on it.`,
  refused: (n) => `${n} loves you, and is allergic to most of what you love.`,
};
export function rescuePlan(s: Life): Choice {
  const r = s.rescue;
  const options: Record<string, string> = {};
  const back = { "den:back": "Close the gate" };
  if (!r) {
    if (s.cash >= startCost)
      options["den:open"] = `Open a rescue · ${money(startCost)}`;
    return {
      title: "Animal rescue",
      text: `An old nursery on Fig Lane is empty. For ${money(startCost)} you could turn it into a rescue with room for ${startRoom}. The first resident is already there: a one-eyed goat called Gravy, who seems to think it’s his. Each animal costs ${money(feed)} a year.`,
      options: { ...options, ...back },
    };
  }
  const text = [
    `You have ${count(r.animals)} and room for ${r.room}. ${state(r.health)}. They cost ${money(yearly(s, r))} a year, and gifts bring in about ${money(gifts(r))}.`,
  ];
  if (r.animals > r.room)
    text.push(
      "It is too crowded. If they get much worse, the inspector will close you down.",
    );
  if (r.waiting) {
    text.push(
      `${r.waiting === 1 ? "One was" : `${r.waiting} were`} left at the gate this year, in a box marked “sorry”.`,
    );
    options["den:take"] =
      `Take in ${r.waiting === 1 ? "the new arrival" : `all ${r.waiting}`}`;
    options["den:refuse"] = "Send them to the city pound";
  }
  const home = tieMenu(s, r.tie, busy(s, r), voice);
  text.push(...home.text);
  Object.assign(options, home.options);
  if (asksToStudy(s, r)) {
    text.push(
      `Wren has helped every Saturday since the age of ten and now has a place to study as a vet. The fees are ${money(studyFee)} more than the family has.`,
    );
    if (s.cash >= studyFee)
      options["den:wren:paid"] = `Pay Wren’s fees · ${money(studyFee)}`;
    options["den:wren:kept"] = "Ask Wren to stay and work here";
    options["den:wren:refused"] = "Wish Wren luck and leave it there";
  }
  text.push(
    r.adopted
      ? "Mr Abbott next door walks his three-legged dog past every morning."
      : r.abbott >= 7
        ? "Mr Abbott next door has started asking their names."
        : r.abbott >= 4
          ? "Mr Abbott next door keeps a diary of the barking."
          : "Mr Abbott next door has written to the council. Again.",
  );
  if (r.acted === s.age) text.push("You have done all you can this year.");
  else {
    if (s.energy >= energy.care)
      options["den:care"] =
        `Spend the year on their care · ${energy.care} energy`;
    if (s.energy >= energy.homes && r.animals)
      options["den:homes"] =
        `Find homes for ${homes(r)} · ${energy.homes} energy`;
    if (s.energy >= energy.fete)
      options["den:fete"] =
        `Hold an open day · earn ${money(fete(r))} · ${energy.fete} energy`;
    if (s.energy >= energy.shed && r.room < maxRoom && s.cash >= shedCost)
      options["den:shed"] =
        `Build a shed · room for ${shedRoom} more · ${money(shedCost)} · ${energy.shed} energy`;
  }
  if (successor(s, r) && s.age >= handFrom)
    options["den:hand"] = "Hand the rescue to Wren";
  options["den:close"] = "Close the rescue";
  return {
    title: "Animal rescue",
    text: text.join(" "),
    options: { ...options, ...back },
  };
}
function end(s: Life, r: Rescue, why: "handed" | "closed" | "inspector") {
  r.ended = { age: s.age, why };
  r.animals = 0;
  r.waiting = 0;
}
const friendlier = (r: Rescue, by: number) =>
  (r.abbott = Math.min(10, Math.max(0, r.abbott + by)));
const better = (r: Rescue, by: number) =>
  (r.health = Math.min(10, Math.max(0, r.health + by)));
export function runRescue(s: Life, id: string) {
  if (!canRescue(s) || !Object.hasOwn(rescuePlan(s).options, id)) return false;
  if (id === "den:back") return true;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  const [, action, key] = id.split(":");
  if (action === "open") {
    s.cash -= startCost;
    s.rescue = {
      since: s.age,
      acted: 0,
      room: startRoom,
      animals: 2,
      waiting: 0,
      health: 6,
      homed: 0,
      abbott: 4,
    };
    note(
      "You opened a rescue on Fig Lane. Gravy the goat ate the ribbon, the sign and part of the mayor’s sleeve.",
    );
    return true;
  }
  const r = s.rescue!;
  if (action === "tie") {
    r.tie = answerTie(s, key, voice);
    return true;
  }
  if (action === "take") {
    r.animals += r.waiting;
    r.waiting = 0;
    mood(3);
    if (r.animals > r.room) friendlier(r, -1);
    note(
      r.animals > r.room
        ? "You took them all in. The bath is now a kennel, and so is the hall."
        : "You took them in. Gravy inspected each one and allowed it.",
    );
  } else if (action === "refuse") {
    r.waiting = 0;
    mood(-4);
    note(
      "You sent them to the city pound. You didn’t ask what happens there, because you know.",
    );
  } else if (action === "wren") {
    const answer = key as "paid" | "kept" | "refused";
    r.wren = { age: s.age, answer };
    if (answer === "paid") {
      s.cash -= studyFee;
      mood(6);
    }
    note(
      {
        paid: "You paid Wren’s fees. Wren cried, then asked who would clip the goat.",
        kept: "Wren gave up the place and stayed. The letter from the college is still pinned up in the feed room.",
        refused:
          "You wished Wren luck. Wren said thank you and swept the yard one last time.",
      }[answer],
    );
  } else if (action === "hand") {
    end(s, r, "handed");
    mood(12);
    note(
      "You handed the rescue to Wren, with the keys and a list of who bites. Gravy’s great-grandson ate the list.",
    );
  } else if (action === "close") {
    const left = r.animals;
    end(s, r, "closed");
    mood(left > 4 ? -10 : -4);
    note(
      left
        ? `You closed the rescue. It took a month to find places for the last ${left}, and you remember every car that drove away.`
        : "You closed the rescue with every kennel empty, which was the idea all along.",
    );
  } else {
    r.acted = s.age;
    s.energy -= energy[action as keyof typeof energy];
    if (action === "care") {
      better(r, 3);
      mood(2);
      note(
        "You spent the year on brushing, feeding and listening. A dog who never barked said something.",
      );
    } else if (action === "homes") {
      const n = homes(r);
      r.animals -= n;
      r.homed += n;
      mood(5);
      note(
        `You found homes for ${n}. One family came for a kitten and left with ${n > 1 ? "the oldest dog in the yard" : "a firm promise from you to visit"}.`,
      );
    } else if (action === "fete") {
      const earned = fete(r);
      s.cash += earned;
      friendlier(r, 2);
      note(
        `Your open day raised ${money(earned)}. Gravy won the cake competition by eating the other cakes.`,
      );
    } else {
      s.cash -= shedCost;
      r.room = Math.min(maxRoom, r.room + shedRoom);
      friendlier(r, -2);
      note(
        "You built another shed. Mr Abbott measured it twice, from his side.",
      );
    }
    if (!r.adopted && r.abbott >= 9) {
      r.adopted = true;
      if (r.animals) {
        r.animals--;
        r.homed++;
      }
      s.cash += 2000;
      note(
        `Mr Abbott came round to complain and left with a three-legged dog. A cheque for ${money(2000)} arrived the next day, with no note.`,
      );
    }
  }
  return true;
}
export function rescueYear(s: Life) {
  const r = s.rescue;
  if (!r || r.ended) return;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  if (away(s) || s.age > stopAt) {
    const where = inside(s) ? "in prison" : "on the run";
    const kept = successor(s, r);
    end(s, r, kept ? "handed" : "closed");
    note(
      kept
        ? `Wren took over the rescue${away(s) ? ` while you were ${where} and sent you a photo of the goat` : " when you turned 76 and gave you the good chair"}.`
        : away(s)
          ? `The rescue closed while you were ${where}. Someone found places for most of them.`
          : "The rescue closed when you turned 76. The last dog went home with you.",
    );
    return;
  }
  tieYear(s, r.tie, busy(s, r));
  s.cash += gifts(r);
  const cost = yearly(s, r);
  if (s.cash >= cost) s.cash -= cost;
  else {
    better(r, -3);
    note("There wasn’t enough money to feed everyone properly at the rescue.");
  }
  const over = r.animals - r.room;
  better(r, over > 0 ? -1 - Math.ceil(over / 2) : -1);
  if (r.health === 0) {
    end(s, r, "inspector");
    mood(-15);
    note(
      "An inspector closed your rescue. You had meant to save them all. She wrote down how many you hadn’t, and read it to you.",
    );
    return;
  }
  if (r.waiting) {
    mood(-2);
    note("Nobody answered the gate, and the box was gone by morning.");
  }
  r.waiting = 1 + (luck(s, 70) % 4);
  if (r.wren && s.age === r.wren.age + studyYears) {
    if (r.wren.answer === "paid") mood(8);
    note(
      {
        paid: "Wren came back as a vet and hung a coat on the old hook. The animals cost less to look after now.",
        kept: "Wren runs half the rescue now and never mentions the college. You notice that.",
        refused:
          "Wren sent a card from the city. It had a goat on it and no address.",
      }[r.wren.answer],
    );
  }
}
export function rescueStory(s: Life) {
  const r = s.rescue;
  if (!r) return null;
  const years = (r.ended?.age ?? s.age) - r.since;
  const homed = r.homed ? ` and found homes for ${count(r.homed)}` : "";
  return (
    `You ran an animal rescue${years > 1 ? ` for ${years} years` : ""}${homed}.` +
    (r.ended?.why === "handed"
      ? " Wren runs it now."
      : r.ended?.why === "inspector"
        ? " An inspector had to close it."
        : "")
  );
}
