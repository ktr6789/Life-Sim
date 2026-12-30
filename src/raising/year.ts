import { away } from "../crime/state";
import { begin as beginCrime, remember } from "../crime/state";
import type { Life } from "../life";
import { begin as beginPolitics } from "../politics/state";
import { childInfo, type ChildId } from "../relationships/parenting";
import { clamp } from "../relationships/shared";
import { roll } from "../storyMix";
import { vary } from "../wording";
import {
  apart,
  became,
  begin,
  bond,
  brood,
  chance,
  deed,
  did,
  find,
  hooked,
  isOwn,
  kindness,
  minor,
  mixed,
  near,
  note,
  sore,
  styles,
  wear,
  type Ctx,
  type Nature,
  type Style,
} from "./state";
import { decide, turnAge, turns } from "./turns";

export const schoolFee = 9000;
// Each kind of parent finds one sort of child who’s made for it and one who isn’t.
const suits: Partial<Record<Nature, Style>> = {
  watcher: "steady",
  charmer: "friend",
  scrapper: "strict",
  worrier: "steady",
  dreamer: "ignore",
  boss: "push",
  clown: "friend",
  mule: "ignore",
};
const grates: Partial<Record<Nature, Style>> = {
  watcher: "poison",
  charmer: "strict",
  scrapper: "ignore",
  worrier: "push",
  dreamer: "push",
  boss: "strict",
  clown: "through",
  mule: "strict",
};
const effects: Record<Style, Parameters<typeof wear>[2]> = {
  steady: { warm: 3, trust: 3, load: -2 },
  friend: { warm: 3, trust: 2, free: 5, load: 1 },
  strict: { warm: -2, trust: -1, free: -6 },
  push: { warm: -1, trust: -2, free: -2, load: 2 },
  through: { warm: -1, trust: -3, free: -5, load: 3 },
  spoil: { warm: 3, trust: -1, free: 3 },
  ignore: { warm: -4, trust: -4, free: 7, load: 2 },
  poison: { warm: 1, trust: -3, load: 6 },
};
const lines: Record<Style, string[]> = {
  steady: [
    "You were there. It doesn’t make much of a story. NAME hasn’t noticed yet.",
    "You and NAME have a thing you do on Wednesdays. Nobody else would think it was a thing.",
    "You know the names of all of NAME’s teachers, and which one to worry about.",
    "NAME shouted “I’m home” and didn’t wait for an answer, because there’s always one.",
  ],
  friend: [
    "You and NAME watched something unsuitable and swore each other to secrecy.",
    "NAME calls you by your first name. You suggested it. You’re not sure about it now.",
    "You asked NAME’s advice about your haircut and got it.",
    "NAME asked what time to be home. You said, “What do you think?” and NAME told you.",
  ],
  strict: [
    "Lights went out at eight. There was a chart. You laminated the chart.",
    "NAME asked why. You said, “Because.” You’d sworn once that you never would.",
    "NAME’s bed could be inspected, and was.",
    "NAME has started asking other adults for permission to use their toilets.",
  ],
  push: [
    "NAME has a tutor, a coach and a second tutor to help with the first one.",
    "NAME came top. You asked who’d come second, and how close it was.",
    "NAME did the extra paper. There was an extra paper after that.",
    "You timed it. NAME’s getting faster. You haven’t asked at what.",
  ],
  through: [
    "You’ve got your own chair at the side now, with your name on it. NAME hasn’t got one.",
    "You told somebody, “We’ve got a big final on Saturday,” and heard the “we”.",
    "You cried when NAME won. NAME patted you.",
    "You bought NAME the shoes you’d wanted when you were twelve. They’re your size, nearly.",
  ],
  spoil: [
    "NAME wanted the blue one. You’d bought the blue one. It was the wrong blue.",
    "NAME has two bicycles, so there’s one for each mood.",
    "You asked NAME to say please. NAME offered to wait while you thought about it.",
    "NAME gave you a birthday present. It was a list.",
  ],
  ignore: [
    "NAME makes their own breakfast. You found out how long that’s been going on from a neighbour.",
    "NAME told you about a school trip. It had been in March.",
    "You couldn’t remember how old NAME was, for a second, on a form.",
    "NAME had tea at someone else’s house every day for a fortnight. Their mother rang to see if you existed.",
  ],
  poison: [
    "NAME repeated something you’d said about CO, to CO, word for word.",
    "NAME has started asking you how you are, before you’ve taken your coat off.",
    "NAME said CO had a nice new kitchen, and then checked your face and said it was small.",
    "NAME won’t have the photograph with CO in it. You didn’t ask for that. You didn’t say no.",
  ],
};
// Which bits of what you’re doing are too much for you this year.
function live(s: Life, c: Ctx, style: Style) {
  const x: { name: string; cost?: number; energy?: number } = styles[style];
  const k = c.kid;
  if ((x.cost ?? 0) > s.cash || (style === "poison" && !apart(s, c))) {
    delete k.style;
    if (x.cost)
      note(
        s,
        `The money for ${c.name}’s ${style === "spoil" ? "treats" : "lessons"} ran out. ${style === "spoil" ? `${c.name} asked if you’d checked your other pockets.` : `${c.name} tried to look sorry.`}`,
      );
    return;
  }
  s.cash -= x.cost ?? 0;
  s.energy = clamp(s.energy - (x.energy ?? 0) + (style === "ignore" ? 5 : 0));
  k.styles[style] = Math.min(18, (k.styles[style] ?? 0) + 1);
  wear(s, c, effects[style]);
  if (suits[c.nature] === style) wear(s, c, { warm: 2, trust: 2 });
  if (grates[c.nature] === style) wear(s, c, { warm: -3, trust: -2, load: 2 });
  if (style === "poison" && !did(c, "poisoned")) deed(s, c, "poisoned");
  // Every third year, so a habit doesn’t fill the journal.
  if (k.styles[style]! % 3 === 1)
    note(
      s,
      vary(
        s,
        lines[style].map((line) =>
          line
            .replaceAll("NAME", c.name)
            .replaceAll("CO", isOwn(c) ? other(s, c) : ""),
        ),
      ),
    );
}
const other = (s: Life, c: Ctx) =>
  s.connections?.others.find((r) => r.id === s.connections!.parent)?.person
    .name ?? (c.id ? s.people.peer.name : "");

function bringUp(s: Life, c: Ctx) {
  const k = c.kid;
  const time = s.used.includes(c.id);
  const gone = away(s);
  wear(s, c, time ? { warm: 5, trust: 3 } : { warm: -1 });
  if (gone) {
    wear(s, c, { warm: -5, trust: -3, load: 5 });
    if (s.crime?.inside && !did(c, "prison")) deed(s, c, "prison");
    return;
  }
  if (hooked(s)) wear(s, c, { warm: -3, trust: -5, load: 7 });
  if (s.dropout) wear(s, c, { load: 4 });
  if ((s.crime?.rank ?? 0) >= 2) wear(s, c, { load: 3, trust: -1 });
  if (s.memories.includes(c.id + ":maintenance")) wear(s, c, { warm: -2 });
  // The year you split up is a long one for whoever’s smallest.
  if (apart(s, c) && s.exes?.some((e) => e.age === s.age - 1))
    wear(s, c, { load: 9, trust: -3 });
  if (bond(s, c) > 55) wear(s, c, { load: -2 });
  if (k.place) {
    wear(s, c, { warm: -5, trust: -3, free: 3 });
    if (k.place === "school") {
      if (s.cash < schoolFee) {
        delete k.place;
        note(
          s,
          `The school stopped sending letters about ${c.name}’s fees and sent ${c.name}. There was a trunk, and an accent.`,
        );
      } else {
        s.cash -= schoolFee;
        k.styles.push = Math.min(18, (k.styles.push ?? 0) + 1);
      }
    }
    return;
  }
  if (k.style) live(s, c, k.style);
}
// Where they were heading at eighteen, before life had a word.
const plan = (s: Life, c: Ctx) =>
  isOwn(c)
    ? {
        radio: "the radio station",
        boats: "the boatyard",
        marine: "marine biology",
      }[childInfo(s, c.id as ChildId)!.field]
    : "their first job";
function grownYear(s: Life, c: Ctx) {
  const k = c.kid;
  delete k.style;
  delete k.place;
  if (isOwn(c) && s.late?.warm[c.id as ChildId] !== undefined)
    k.warm = s.late.warm[c.id as ChildId]!;
  else if (s.used.includes(c.id) || s.used.includes("visited:" + c.id))
    wear(s, c, { warm: 3 });
  if (!k.turn && c.age >= turnAge(s, c)) {
    k.turn = decide(s, c);
    // An older save meets its children as they already are.
    if (c.age <= 28 && near(c) && !["crew", "firm"].includes(became(s, c)!)) {
      const cold = k.gone !== undefined || bond(s, c) < 25;
      note(
        s,
        cold
          ? `You heard about ${c.name} from somebody in a queue. ${c.name} is ${turns[k.turn].as}. You said you knew.`
          : turns[k.turn].line(c.name, plan(s, c)),
      );
    }
  }
  if (
    isOwn(c) &&
    c.age >= 19 &&
    k.gone === undefined &&
    bond(s, c) < 17 &&
    became(s, c) !== "crew" &&
    // Plenty of people go on ringing somebody they don’t like.
    roll(s.seed, "kid:silence:" + c.id) < 0.6 &&
    chance(s, "silence:" + c.id) < 0.3
  ) {
    k.gone = s.age;
    note(
      s,
      vary(s, [
        `${c.name} has stopped answering. There wasn’t a row. You rang on a Sunday, and then you noticed how many Sundays it had been.`,
        `${c.name}’s number doesn’t work any more. The new people have had it since May. They were nice about it.`,
        `Your card to ${c.name} came back. It said “Moved” in ${c.name}’s own handwriting.`,
      ]),
    );
  }
}
// Runs once each birthday, before the year’s used activities are cleared.
export function raisingYear(s: Life) {
  if (s.age < 18 || s.age >= s.end) return;
  if (!s.raising) {
    if (!mixed(s) || !childrenHere(s)) return;
  }
  begin(s);
  const step = s.raising!.kids.step?.guest;
  if (step?.with && (!s.dating || s.people.peer.name !== step.with)) {
    const lost = s.memories.some((k) => k.startsWith("peer:lost:"));
    // Being widowed doesn’t take a stepchild away. Splitting up does.
    if (!lost || s.dating) step.left = s.age;
    delete step.with;
  }
  for (const c of brood(s))
    if (minor(c)) bringUp(s, c);
    else if (c.age >= 18) grownYear(s, c);
}
const childrenHere = (s: Life) =>
  (["child", "second"] as const).some(
    (id) => (childInfo(s, id)?.age ?? -1) >= 0,
  );

// Carrying on as your own child means living with how you brought them up.
export const heirTrack = (parent: Life, id: string) => {
  const c = find(parent, id);
  const turn = c && became(parent, c);
  return turn ? turns[turn].track : undefined;
};
export function inheritUpbringing(parent: Life, s: Life, id: string) {
  const c = find(parent, id);
  if (!parent.raising || !c || s.age >= s.end) return;
  const turn = became(parent, c);
  const wound = sore(c);
  const gift = kindness(c);
  const top = (Object.entries(c.kid.styles) as [Style, number][]).sort(
    (a, b) => b[1] - a[1],
  )[0];
  const r = begin(s);
  r.past = {
    parent: parent.name,
    nature: c.nature,
    warm: bond(parent, c),
    trust: c.kid.trust,
    load: c.kid.load,
    ...(top && top[1] >= 3 ? { style: top[0] } : {}),
    ...(turn ? { turn } : {}),
    ...(wound ? { wound } : {}),
    ...(gift ? { gift } : {}),
  };
  r.due.push("boxes:self");
  s.mood = clamp(
    Math.round(s.mood + (r.past.warm - 50) / 5 - (r.past.load - 25) / 6),
  );
  // Favourites fall out with each other long after the car ride.
  if (s.sibling && (did(c, "secretfav") || did(c, "favourite")))
    s.sibling.bond = 30;
  if (!turn) return;
  const def: { as: string; heir?: string; track?: string } = turns[turn];
  if (def.heir) note(s, def.heir);
  else if (def.track) note(s, `By then you were ${def.as}.`);
  if (turn === "politician" && !s.politics) beginPolitics(s, 35);
  if ((turn === "con" || turn === "crook") && !s.crime) {
    const own = beginCrime(s);
    Object.assign(own, { craft: 35, respect: 8, jobs: 5, heat: 10 });
    remember(own, turn === "con" ? "fraud" : "burglary", s.age);
    own.left = s.age;
  }
}
