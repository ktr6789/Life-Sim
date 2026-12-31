import { leftOut } from "./storyMix";
import type { Choice, Life } from "./life";
import {
  clamp,
  currentHousing,
  spendEnergy,
  withinEnergy,
} from "./relationships/shared";

const name = "Magda";
const settled = 2; // Years in one home before she knocks.
const replyYears = 2; // Years from your answer to what comes of it.
const stayYears = 8; // Years from your answer to Magda moving out herself.
const goodbye = 4;

const plans = {
  move: {
    label: "Help her rehang it in the hall",
    cost: 20,
    mood: 6,
    story: `You helped ${name} carry the clock to the hall. It struck twice on the way, both times by your ear.`,
    later: `${name}’s clock now keeps the whole hallway company. The postie sets his watch by it and has been late ever since. ${name} left you a jar of plums for your trouble.`,
    laterMood: 4,
    youLeave: `On moving day ${name} carried your lamp all the way down. “You did my clock,” she said, and wouldn’t hear another word.`,
    sheLeaves: `${name} moved in with her niece by the river. You carried the clock down for her. This time she’d put a sock on the bird.`,
  },
  ask: {
    label: "Ask her to stop it at ten each night",
    cost: 0,
    mood: 0,
    story: `You asked ${name} to stop the clock at ten each night. She agreed, a little stiffly. The bird got its last word in at 9:59.`,
    later: `${name} still stops the clock at ten. She knocks twice on the wall to say it’s done. Lately you can’t get to sleep until you’ve knocked back.`,
    laterMood: 6,
    youLeave: `On your last night, two knocks came through the wall at ten. You knocked back. In the morning ${name} had left a warm loaf on your boxes.`,
    sheLeaves: `${name} moved in with her niece by the river. On her last night, two knocks came through the wall at ten. You knocked back, then once more for luck.`,
  },
  praise: {
    label: "Tell her you love it",
    cost: 0,
    mood: -4,
    story: `You told ${name} you loved the clock. She was so pleased that she wound it again. You bought earplugs.`,
    later: `${name} had been looking for two years and finally found you a cuckoo clock of your own. It runs a quarter of an hour behind hers, so now you hear everything twice. You’ve grown fond of them both.`,
    laterMood: 10,
    youLeave: `${name} wrapped your cuckoo clock in her best towels for the move. It called from inside the box all the way to your new place.`,
    sheLeaves: `${name} moved in with her niece by the river. She left you her clock so that yours wouldn’t be lonely. The two of them have never agreed on the time.`,
  },
} as const;
const early = `${name} waved you off from her front step. Behind her the clock struck eleven. It was ten past four.`;

export type Neighbour = {
  // Your age when you answered her.
  age: number;
  plan: keyof typeof plans;
  // Your age when one of you moved away.
  left?: number;
};

export function validNeighbour(s: Life) {
  const { movedIn, neighbour: n } = s;
  if (
    movedIn !== undefined &&
    !(Number.isInteger(movedIn) && movedIn >= 18 && movedIn <= s.age)
  )
    return false;
  if (n === undefined) return true;
  if (
    !n ||
    movedIn === undefined ||
    !Number.isInteger(n.age) ||
    n.age < 18 + settled ||
    n.age > s.age ||
    typeof n.plan !== "string" ||
    !Object.hasOwn(plans, n.plan)
  )
    return false;
  const leaves = n.age + stayYears;
  return n.left === undefined
    ? movedIn + settled <= n.age && (s.age < leaves || s.age === s.end)
    : Number.isInteger(n.left) &&
        n.left >= n.age &&
        n.left <= leaves &&
        n.left <= s.age;
}

function note(s: Life, text: string, mood: number) {
  s.mood = clamp(s.mood + mood);
  s.log.push({ age: s.age, text });
}

const heardBack = (n: Neighbour, age: number) => age >= n.age + replyYears;

function farewell(n: Neighbour) {
  if (n.left === undefined) return;
  if (n.left === n.age + stayYears) return plans[n.plan].sheLeaves;
  return heardBack(n, n.left) ? plans[n.plan].youLeave : early;
}

// Call after every move, before any birthday that follows it. A breakup that
// leaves you in the same studio isn't a move.
export function changeHome(s: Life) {
  s.movedIn = s.age;
  const n = s.neighbour;
  if (!n || n.left !== undefined) return;
  n.left = s.age;
  note(s, farewell(n)!, goodbye);
}

// Runs once each birthday.
export function neighbourYear(s: Life) {
  // Everyone moves at 23. A save from before moves were recorded counts from now.
  if (s.age > 23) s.movedIn ??= s.age;
  const n = s.neighbour;
  if (!n || n.left !== undefined) return;
  if (s.age === n.age + replyYears)
    note(s, plans[n.plan].later, plans[n.plan].laterMood);
  if (s.age === n.age + stayYears) {
    n.left = s.age;
    note(s, farewell(n)!, goodbye);
  }
}

export function neighbourOffer(s: Life): Choice | null {
  if (leftOut(s, "neighbour")) return null;
  if (
    s.neighbour ||
    s.movedIn === undefined ||
    s.age < s.movedIn + settled ||
    ["temporary", "farm", "big"].includes(currentHousing(s))
  )
    return null;
  let choice: Choice = {
    title: "A cuckoo next door",
    text: `${name} from next door has won a cuckoo clock in a raffle. She hung it on the other side of your bedroom wall. At midnight it calls thirteen times. “It isn’t bothering you, is it?” she asks. She has never won anything before. She’ll remember what you say, and there’s no rush to answer.`,
    options: {},
  };
  for (const id of ["move", "ask", "praise"] as const) {
    const { label, cost, mood } = plans[id];
    const change = clamp(s.mood + mood) - s.mood;
    const key = "wall:" + id;
    choice.options[key] =
      label +
      " · " +
      (cost ? cost + " energy" : "free") +
      (mood ? ` · ${mood < 0 ? "−" : "+"}${Math.abs(change)} mood` : "");
    choice = withinEnergy(s, choice, key, cost, "Moving the clock");
  }
  choice.options["wall:later"] = "Decide later · free";
  return choice;
}

export function neighbourAction(s: Life, id: string) {
  const offer = neighbourOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  if (id === "wall:later") return true;
  const plan = id.slice("wall:".length) as Neighbour["plan"];
  s.neighbour = { age: s.age, plan };
  spendEnergy(s, plans[plan].cost);
  note(s, plans[plan].story, plans[plan].mood);
  return true;
}

export function neighbourStories(s: Life) {
  const n = s.neighbour;
  if (!n) return [];
  const { story, later } = plans[n.plan];
  const lines: string[] = [story];
  // The last birthday ends the life before any news from next door.
  if (heardBack(n, n.left ?? Math.min(s.age, s.end - 1))) lines.push(later);
  const last = farewell(n);
  if (last) lines.push(last);
  return lines;
}

export function neighbourSummary(s: Life) {
  if (s.neighbour?.left === undefined) return neighbourStories(s).at(-1);
}
