import type { Life } from "../life";
import { away } from "../crime/state";
import { clamp, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { esteem } from "./resident";
import {
  begin,
  chance,
  cheer,
  forgetful,
  grown,
  kin,
  lateAge,
  mixed,
  movePlace,
  note,
  shift,
  warm,
  warmth,
  ways,
  type Way,
} from "./state";

const thrift = 2400;
const wander = 3000;
export const wayTerms: Record<Way, string> = {
  menace: "keeps everyone on their toes",
  romantic: "closer to a partner each year",
  miser: `saves ${money(thrift)} a year, costs you warmth and health`,
  rebel: "good for the spirits, hard on the knees",
  recluse: "peaceful, and people drift away",
  head: "closer to your children, tiring",
  rover: `${money(wander)} a year, good for you`,
};
const lines: Record<Way, string[]> = {
  menace: [
    "You wrote to the council about the noise of the council.",
    "You taught the children next door a word. Their father came round. You taught him one too.",
    "You were banned from the garden centre until they retire, or you do.",
    "You parked across the vicar. He forgave you, which spoiled it.",
  ],
  romantic: [
    "You wore the good scarf to buy stamps, in case.",
    "You cried at a wedding you’d only walked past.",
    "You sent yourself flowers to see how the florist wrote it.",
    "You put clean sheets on for no reason and slept in the middle.",
  ],
  miser: [
    "You turned off the fridge to see if it made a difference. It did.",
    "You reused a stamp. You reused an envelope. You reused a birthday card, and it had somebody else’s age on it.",
    "You sat in the library until it closed, for the radiator.",
    "You’ve worked out what a bath costs. You haven’t enjoyed one since.",
  ],
  rebel: [
    "You stood outside the town hall with a sign. It rained. The sign now says something ruder.",
    "You were carried out of a planning meeting, still talking.",
    "You signed eleven petitions and started two.",
    "You glued something to something. The solicitor says not to be more specific.",
  ],
  recluse: [
    "You unplugged the phone in March and noticed in July.",
    "You went nine days without speaking and then said, “Hm,” to a bird.",
    "You watched the postman through the slats. He’s got a new bag.",
    "It snowed. Nobody’s feet had been up your path but yours.",
  ],
  head: [
    "You held court on Sunday from the armchair. Two arguments were settled and one was started.",
    "Nobody carved until you’d sat down. You took your time.",
    "You were asked for the recipe, the story and the money. You gave them two of them.",
    "You rang everybody on the same evening and told each of them they were your favourite.",
  ],
  rover: [
    "You took a night train because of its name.",
    "You were asked to leave a museum in Hobart for sleeping in the exhibit.",
    "You’ve got a window seat, a hard-boiled egg and nobody expecting you.",
    "You learned to say “Where is the toilet?” in a fourth language, and were understood.",
  ],
};

// Runs once each birthday, before the year’s used activities are cleared.
export function lateYear(s: Life) {
  if (s.age < lateAge || s.age >= s.end) return;
  if (!s.late && !mixed(s)) return;
  const l = begin(s);
  shift(s, {
    body:
      -1 -
      (s.age > 75 ? 1 : 0) -
      (s.age > 83 ? 1 : 0) -
      (chance(s, "body") < 0.35 ? 2 : 0) +
      (s.fitness >= 55 ? 1 : 0),
  });
  if (forgetful(s) && s.age >= 73 + (s.seed % 8))
    shift(s, { fog: 4 + Math.floor(chance(s, "haze") * 5), say: -2 });
  for (const c of grown(s))
    warm(
      s,
      s.used.includes(c.id) || s.used.includes("visited:" + c.id) ? 5 : -1,
      c.id,
    );
  if (!away(s) && !s.dropout) {
    if (l.way) livedAs(s, l.way);
    helped(s);
    housed(s);
  }
  // A strong body keeps a full year. A frail one doesn’t, with or without help.
  s.energy = clamp(
    Math.min(s.energy, Math.round(45 + l.body * 0.55)) + (l.carer ? 10 : 0),
  );
}
function livedAs(s: Life, way: Way) {
  const l = begin(s);
  if (!Object.hasOwn(ways, way)) return;
  l.ways[way] = (l.ways[way] ?? 0) + 1;
  const n = l.ways[way]!;
  switch (way) {
    case "menace":
      shift(s, { say: 3 });
      cheer(s, 2);
      warm(s, -1);
      break;
    case "romantic":
      cheer(s, 2);
      if (s.dating)
        s.people.peer.closeness = clamp(s.people.peer.closeness + 5);
      break;
    case "miser":
      s.cash += thrift;
      shift(s, { body: -1 });
      warm(s, -2);
      break;
    case "rebel":
      cheer(s, 3);
      shift(s, { body: -1, say: 1 });
      break;
    case "recluse":
      warm(s, -3);
      s.people.friend.closeness = clamp(s.people.friend.closeness - 4);
      break;
    case "head":
      warm(s, 3);
      shift(s, { say: 2 });
      s.energy = Math.max(0, s.energy - 10);
      break;
    case "rover":
      if (s.cash < wander) {
        delete l.way;
        note(s, "You ran out of fare. You’re home, for now, with a tan.");
        return;
      }
      s.cash -= wander;
      cheer(s, 4);
      shift(s, { body: 1 });
      warm(s, -1);
  }
  // Every other year, so a long habit doesn’t fill the journal.
  if (n % 2) {
    const own = lines[way];
    note(s, own[(s.seed + (n - 1) / 2) % own.length]);
  }
}
function helped(s: Life) {
  const l = begin(s);
  if (l.carer) {
    if (l.carer.bent) {
      const gone = Math.min(
        3000,
        Math.floor((Math.max(0, s.cash) * 0.06) / 100) * 100,
      );
      s.cash -= gone;
      l.carer.taken += gone;
    }
    if (s.cash < 0) {
      note(
        s,
        `You couldn’t pay ${l.carer.name} any more. ${l.carer.name} came for two more weeks anyway, then couldn’t.`,
      );
      delete l.carer;
      shift(s, { body: -5 });
    }
  }
  if (l.guard) {
    const id = l.guard.id;
    const greedy = id ? warmth(s, id) < 40 : true;
    const cost = greedy
      ? Math.min(6000, Math.floor((Math.max(0, s.cash) * 0.08) / 100) * 100)
      : 0;
    s.cash -= cost;
    if (cost && (s.age - l.guard.since) % 2 === 1)
      note(
        s,
        `${l.guard.name} took ${money(cost)} for “expenses”. One of the expenses is parked outside ${l.guard.name}’s house.`,
      );
  }
}
function housed(s: Life) {
  const l = begin(s);
  const p = l.place;
  if (!p) return;
  if (p.racket) s.cash += 1200;
  esteem(s, 2 + p.post * 2);
  if (p.kind === "private" && s.cash < 0) {
    movePlace(s, "council");
    note(
      s,
      "The money ran out in the spring. You were moved to the council home on a Monday, with the good lamp on your knees. The tea’s better. You’d never tell them.",
    );
  }
  if (p.kind === "bolt" && s.cash < -3000 && s.age >= retirementAge)
    note(
      s,
      `The bait shop let you owe the rent again. ${kin(s).name} paid it without telling you, and the bait shop told you.`,
    );
}
