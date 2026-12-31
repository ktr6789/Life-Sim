import type { Choice, Life } from "../life";
import { yearRoll } from "../storyMix";
import { vary } from "../wording";
import { isToy, takesTo, toys, type Toy } from "./afterDark";
import { afterNight, begin, bondWith, crushKey, type Crush } from "./flirting";
import { surprise } from "./pregnancy";
import { clamp } from "./shared";

// Detailed loving mode. A night is three moments, and the other person answers each one.
// Everyone is an adult, everyone can stop, and a “not that” is always the end of it.
// Somebody you’re seeing in secret, or somebody you met tonight.
type Who = Crush | "affair" | "fling";
export type Bed = {
  with: Who;
  // Only a one-night stand needs this. Everybody else has a name elsewhere.
  name?: string;
  heat: number;
  done: string[];
};
type Lines = { label: string; loved: string[]; fine: string };
const moves: Record<string, Lines> = {
  kiss: {
    label: "Kiss them slowly",
    loved: [
      "You kiss @ like there’s nowhere to be tomorrow. They make a small sound and forget what they were saying.",
      "You kiss the corner of @’s mouth, then their neck, then the place under their ear that makes them grab your shirt.",
    ],
    fine: "You kiss @ until you both need to breathe. Your glasses, or theirs, end up in the fruit bowl.",
  },
  undress: {
    label: "Undress each other",
    loved: [
      "You take turns, one button each. @ watches your face the whole time, and not your hands.",
      "@ lets you do all of it, slowly, and shivers when it isn’t cold.",
    ],
    fine: "It goes well until the socks. Nobody has ever solved the socks. @ laughs into your shoulder.",
  },
  tease: {
    label: "Tease them",
    loved: [
      "You stop just before, and wait. “You’re awful,” @ says, pulling you back by the belt.",
      "You trace one finger down @’s back and tell them what you’re thinking about. They ask you to stop thinking about it and do it.",
    ],
    fine: "You take your time. @ checks the clock with one eye, then shuts it and lets you.",
  },
  hands: {
    label: "Use your hands",
    loved: [
      "Your hands go where @ puts them, and then a little further. They hold on to your arm and say, “There. Don’t move. Move.”",
      "You find the right pace and keep to it. @ stops being able to finish sentences.",
    ],
    fine: "You take directions. Left. No, their left. @ says it’s nice, and means it.",
  },
  mouth: {
    label: "Kiss your way down",
    loved: [
      "You kiss your way down and take your time once you’re there. @ has one hand in your hair and the other over their own mouth.",
      "@ says your name, then something that isn’t a word. The neighbours turn their television up.",
    ],
    fine: "You kiss your way down. @ is ticklish at the hip. You nearly lose a tooth to a knee.",
  },
  talk: {
    label: "Tell them what you want",
    loved: [
      "You say it out loud, close to @’s ear. They go very still, then very much not.",
      "You tell @ exactly what you’ve been thinking about since Tuesday. “Since Tuesday?” they say, and take their shirt off.",
    ],
    fine: "You say something you’d practised. @ says, “Pardon?” You say it again. It’s worse the second time.",
  },
  lead: {
    label: "Take charge",
    loved: [
      "“Stay there,” you say. @ stays there. You can feel how much they like it.",
      "You hold @’s wrists above their head, and ask. “Yes,” they say, before you’ve finished asking.",
    ],
    fine: "You take charge. @ salutes. You both have to stop for a minute.",
  },
  yield: {
    label: "Let them take charge",
    loved: [
      "@ pushes you back on to the bed and takes their time deciding. You’ve never been so happy to wait.",
      "@ tells you what to do, one thing at a time. You do every one of them.",
    ],
    fine: "“Me?” says @. They think about it. They’d like you to move over, for a start.",
  },
};
const toyLines: Record<Toy, [loved: string, fine: string]> = {
  oil: [
    "You warm the oil in your hands first. @ goes loose, then not loose at all.",
    "The oil goes everywhere. @ slides gently off the bed and waves from the floor.",
  ],
  mask: [
    "You tie the blindfold on @ and wait a while before touching them. When you do, they gasp and laugh at once.",
    "@ wears the blindfold and walks into the wardrobe. You keep it on your list of good ideas.",
  ],
  rope: [
    "You tie @’s wrists, loosely, and ask if that’s good. “Tighter,” they say.",
    "The knot is excellent. Neither of you can undo it. You eat crackers and look it up.",
  ],
  lace: [
    "You come out of the bathroom in it. @ puts down their glass and misses the table.",
    "You get into it with one arm through the wrong hole. @ helps, and that turns out to be the good part.",
  ],
  wand: [
    "You take turns with it. @ grips the headboard and says something to God.",
    "The battery goes at the worst moment. @ takes two out of the television remote without a word.",
  ],
  grand: [
    "The Ambassador needs both hands. @ says it’s the most anyone’s ever gone to for them, and stops talking.",
    "You both look at the Ambassador for a while. @ says it can sit in the chair.",
  ],
};
const beats = 3;
const strangers = ["Romy", "Lowell", "Lux", "Dale", "Casper", "Emrys"];
const crushed = (who: Who): who is Crush => who === "friend" || who === "peer";
const nameOf = (s: Life, bed: Bed) =>
  crushed(bed.with)
    ? s.people[bed.with].name
    : bed.with === "affair"
      ? (s.lovers?.affair?.name ?? "They")
      : (bed.name ?? "They");
// Their tastes belong to them, whoever they are.
const tasteKey = (s: Life, who: Who) =>
  crushed(who)
    ? crushKey(s, who)
    : who === "affair"
      ? "affair:" + s.lovers?.affair?.id
      : "fling:" + s.age;
const memory = (s: Life, who: Who) =>
  crushed(who) ? bondWith(s, who) : undefined;
const said = (text: string, name: string) => text.replaceAll("@", name);

const ranked = (s: Life, who: Who) =>
  Object.keys(moves).sort(
    (a, b) => takesTo(s, tasteKey(s, who), a) - takesTo(s, tasteKey(s, who), b),
  );
// Three things they love, and one they’d rather not do.
export const loves = (s: Life, who: Who) => ranked(s, who).slice(0, 3);
const limit = (s: Life, who: Who) => ranked(s, who).at(-1)!;
const loved = (s: Life, who: Who, move: string) =>
  isToy(move)
    ? takesTo(s, tasteKey(s, who), move) < 0.6
    : loves(s, who).includes(move);

export function likes(s: Life, who: Crush) {
  if (!s.nsfw || !s.frank) return "";
  const known = memory(s, who)?.likes ?? [];
  return known
    .map((id) =>
      (isToy(id) ? toys[id][0] : moves[id].label).replace(/^./, (c) =>
        c.toLowerCase(),
      ),
    )
    .join(", ");
}
function learn(s: Life, who: Who, move: string) {
  const bond = memory(s, who);
  if (bond && !bond.likes?.includes(move)) (bond.likes ??= []).push(move);
}

function scene(s: Life, text: string): Choice {
  const bed = s.bed!;
  const name = nameOf(s, bed);
  const options: Record<string, string> = {};
  for (const [id, move] of Object.entries(moves))
    if (!bed.done.includes(id)) options["bed:" + id] = move.label;
  if (!bed.done.includes("ask"))
    options["bed:ask"] = `Ask ${name} what they’d like`;
  const own = (s.toys ?? []).filter((id) => !bed.done.includes(id));
  for (const id of own)
    options["bed:" + id] = `Use ${toys[id][0].toLowerCase()}`;
  if (!s.toys?.length && !bed.done.includes("none"))
    options["bed:none"] = "Reach for a toy · you haven’t bought any";
  options["bed:stop"] = "Stop here and stay close";
  return { title: `With ${name}`, text, options };
}
export function startBed(s: Life, who: Who) {
  if (crushed(who)) begin(s, who);
  s.bed = {
    with: who,
    heat: 0,
    done: [],
    ...(who === "fling"
      ? {
          name: strangers[
            Math.floor(yearRoll(s, "bed:name") * strangers.length)
          ],
        }
      : {}),
  };
  const name = nameOf(s, s.bed);
  if (who === "fling") {
    s.choice = scene(
      s,
      vary(s, [
        `Their name is ${name}. They tell you twice, over the music and again on the stairs. “This is me,” ${name} says, and drops the keys.`,
        `${name} apologises for the flat, the bike in the hall and the cat. Then ${name} runs out of things to apologise for. “Can I kiss you?”`,
      ]),
    );
    return;
  }
  if (who === "affair") {
    s.choice = scene(
      s,
      vary(s, [
        `${name} has put a chair against the hotel door, which opens outwards. “We’ve got until six,” they say.`,
        `${name} turns your phone face down on the table, next to theirs. “Hello, you.”`,
      ]),
    );
    return;
  }
  s.choice = scene(
    s,
    vary(s, [
      `${name} shuts the door with one foot and looks at you. “Hello,” they say, as if you’ve only just met.`,
      `The lamp is on. ${name} sits on the edge of the bed and holds out a hand. “Come here, then.”`,
      `It’s raining. ${name}’s hands are cold and they put them under your shirt. “Tell me if you want to stop. I will too.”`,
    ]),
  );
}

const alibi = (s: Life) =>
  s.dating && !s.lovers?.open
    ? ` You told ${s.people.peer.name} you’d stayed at a friend’s.`
    : "";
function finish(s: Life, last: string, stopped = false) {
  const bed = s.bed!;
  const { heat, with: who } = bed;
  const name = nameOf(s, bed);
  const bond = memory(s, who);
  delete s.bed;
  const good = heat >= 80 ? 2 : heat >= 50 ? 1 : 0;
  if (stopped) {
    if (bond) bond.love = clamp(bond.love + 5);
    s.mood = clamp(s.mood + 4);
    s.log.push({
      age: s.age,
      private: who === "peer" && s.dating ? true : "solo",
      text: `You and ${name} stopped there and lay with your feet tangled up, talking about nothing.`,
    });
    return;
  }
  s.mood = clamp(s.mood + 4 * good);
  if (bond) bond.love = clamp(bond.love + [1, 4, 8][good]);
  const end = [
    vary(s, [
      `It wasn’t your best night. You and ${name} agreed on that at the same moment, and then couldn’t stop laughing.`,
      `You and ${name} got cramp in the same leg. You split a sandwich and called it a draw.`,
    ]),
    vary(s, [
      `Afterwards ${name} fell asleep on your arm. You let it go numb.`,
      `You and ${name} lay there grinning at the ceiling. Somebody’s phone had been ringing for a while.`,
    ]),
    vary(s, [
      `You and ${name} came apart about a minute from each other and lay there shaking and laughing. The picture had fallen off the wall. Neither of you had heard it.`,
      `Much later ${name} said, “Well,” and couldn’t think how to go on. You did it all again before breakfast.`,
    ]),
  ][good];
  // The last moment reads on into how it ended.
  const told = said(last, name).trim() + " " + end;
  if (crushed(who)) return afterNight(s, who, told);
  s.log.push({ age: s.age, private: "solo", text: told + alibi(s) });
  if (who === "fling" || s.lovers?.affair) surprise(s, who);
}

export function bedAction(s: Life, command: string) {
  const bed = s.bed;
  const id = command.slice(4);
  if (!s.nsfw || !bed) return false;
  const name = nameOf(s, bed);
  if (id === "stop") {
    finish(s, "", true);
    return true;
  }
  if (id === "none") {
    bed.done.push("none");
    s.choice = scene(
      s,
      `You reach into the drawer. There’s a torch, a takeaway menu and a tape measure. ${name} looks at the tape measure. “No,” they say.`,
    );
    return true;
  }
  if (id === "ask") {
    bed.done.push("ask");
    const known = memory(s, bed.with)?.likes ?? [];
    const next = loves(s, bed.with).find((x) => !known.includes(x));
    if (next) learn(s, bed.with, next);
    bed.heat += 10;
    s.choice = scene(
      s,
      next
        ? `${name} goes a bit pink. Then they lean over and tell you, in detail. You’ll remember: ${moves[next].label.toLowerCase()}.`
        : `“You know what I like,” says ${name}. You do.`,
    );
    return true;
  }
  if (!isToy(id) && !Object.hasOwn(moves, id)) return false;
  bed.done.push(id);
  if (!isToy(id) && id === limit(s, bed.with)) {
    s.choice = scene(
      s,
      `“Not that one,” says ${name}. “It’s just not for me.” You say that’s fine, and it is. They kiss you for it.`,
    );
    return true;
  }
  const yes = loved(s, bed.with, id);
  if (yes) learn(s, bed.with, id);
  bed.heat += yes ? 32 : 14;
  const text = isToy(id)
    ? toyLines[id][yes ? 0 : 1]
    : yes
      ? vary(s, moves[id].loved)
      : moves[id].fine;
  const played = bed.done.filter(
    (x) => x !== "ask" && x !== "none" && x !== limit(s, bed.with),
  ).length;
  if (played >= beats) finish(s, text);
  else s.choice = scene(s, said(text, name));
  return true;
}

export const isMove = (id: unknown) =>
  isToy(id) || (typeof id === "string" && Object.hasOwn(moves, id));
export function validBed(s: Life) {
  const b = s.bed;
  return (
    b === undefined ||
    (!!b &&
      s.age >= 19 &&
      ["friend", "peer", "affair", "fling"].includes(b.with) &&
      (b.name === undefined || strangers.includes(b.name)) &&
      Number.isInteger(b.heat) &&
      b.heat >= 0 &&
      b.heat <= 200 &&
      Array.isArray(b.done) &&
      b.done.length <= 20 &&
      b.done.every((x) => x === "ask" || x === "none" || isMove(x)))
  );
}
