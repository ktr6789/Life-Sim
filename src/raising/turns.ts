import type { Life } from "../life";
import { roll } from "../storyMix";
import {
  bond,
  did,
  hooked,
  years,
  type Ctx,
  type Nature,
  type Style,
} from "./state";

// Everything about an upbringing that can tip the scales.
type Upbringing = {
  is: (...list: Nature[]) => number;
  y: (style: Style) => number;
  had: (...keys: string[]) => number;
  warm: number;
  trust: number;
  free: number;
  load: number;
  s: Life;
};
type Def = {
  // Finishes “who grew up to be”.
  as: string;
  // How a parent sums it up, and the day they found out.
  now: string;
  line: (name: string, was: string) => string;
  // What they do at the funeral.
  rites?: (name: string) => string;
  // An ordinary career that fits, for anyone who carries on as them.
  track?: string;
  // What changed the year before, when none does.
  heir?: string;
  weigh: (x: Upbringing) => number;
};
const yes = (b: unknown, n: number) => (b ? n : 0);
const def = (d: Def) => d;

export const turns = {
  doctor: def({
    as: "a doctor",
    now: "A doctor, and very tired.",
    line: (n, was) =>
      `${n} left ${was} and got into medicine. They’ve told you what a mole should look like, and now they can’t stop looking at yours.`,
    rites: (n) => `${n} read the cause of death and disagreed with it.`,
    heir: "You were a doctor for years. Then one Monday you sat in the car park until it was dark, and handed in your badge.",
    weigh: (x) =>
      0.8 + x.y("push") * 0.45 + x.is("worrier", "watcher", "boss") * 1.8,
  }),
  lawyer: def({
    as: "a family lawyer",
    now: "A family lawyer. You’re the family.",
    line: (n, was) =>
      `${n} gave up ${was} for law. They chose divorces. “I’ve got the ear for it,” ${n} said, looking at you.`,
    rites: (n) => `${n} asked everyone to sign for their sandwich.`,
    track: "law",
    weigh: (x) =>
      0.8 +
      x.is("mule", "boss") * 1.8 +
      x.y("strict") * 0.2 +
      yes(x.load > 45 && x.trust < 45, 1.5),
  }),
  politician: def({
    as: "a politician you’d never vote for",
    now: "In politics, for the other lot.",
    line: (n, was) =>
      `${n} dropped ${was} and is standing for parliament. You read the leaflet twice, hoping it was a different ${n}.`,
    rites: (n) => `${n} shook hands at the door and mentioned the election.`,
    heir: "You stood for parliament twice and lost twice. The second time you demanded a recount and it got worse. You’ve still got four thousand pens.",
    weigh: (x) =>
      0.5 +
      x.is("boss", "charmer") * 2 +
      (x.y("push") + x.y("strict")) * 0.15 +
      yes(x.s.politics?.best, 2) +
      x.had("photographed"),
  }),
  con: def({
    as: "a con artist",
    now: "In “opportunities”. Don’t lend them anything.",
    line: (n) =>
      `${n} has business cards. There are four sorts, with four different jobs on them. One of them says “Dr”.`,
    rites: (n) => `${n} took a collection. Nobody’s sure what for.`,
    heir: "You sold other people things that weren’t there, and you were good at it. You stopped when somebody’s grandmother thanked you.",
    weigh: (x) =>
      0.3 +
      x.is("charmer") * 2.5 +
      x.had("covered", "alibi", "homework", "cut") * 1.5 +
      yes(x.trust < 35, 1) +
      x.y("spoil") * 0.15 +
      x.y("poison") * 0.25,
  }),
  crook: def({
    as: "a burglar",
    now: "Works nights. Has no uniform.",
    line: (n, was) =>
      `${n} stopped turning up to ${was} and started having money. The money’s in a sock. You found the sock.`,
    rites: (n) => `${n} came in through the side door out of habit.`,
    heir: "You broke into houses until you broke into one with a cot in it. You went out the way you’d come and never did another.",
    weigh: (x) =>
      0.25 +
      x.is("scrapper") * 1.8 +
      yes(x.s.crime?.record.length, 2) +
      yes(x.load > 60, 1.5) +
      x.y("ignore") * 0.2 +
      x.had("overnight"),
  }),
  missionary: def({
    as: "a missionary",
    now: "A missionary. You’re in their prayers, by name.",
    line: (n, was) =>
      `${n} heard a voice in the car park of ${was} and is going overseas to pass on what it said. They’ve left you a pamphlet with a page folded down.`,
    rites: (n) => `${n} led a prayer that you’d have walked out of.`,
    heir: "You spent nine years telling people the good news in a language you’d learnt from a cassette. Then you found out what you’d been saying, and came home.",
    weigh: (x) =>
      0.6 +
      x.is("dreamer", "worrier") +
      x.y("strict") * 0.3 +
      yes(x.load > 50, 1),
  }),
  nest: def({
    as: "someone who never left home",
    now: "Still in the back bedroom.",
    line: (n, was) =>
      `${n} finished with ${was}, or it finished with them, and moved back into the back bedroom for a fortnight. That was in March.`,
    rites: (n) => `${n} asked who’d be keeping the house on.`,
    heir: "You’d never moved out. You didn’t know which day the bins went, and there was nobody left to ask.",
    weigh: (x) =>
      0.6 +
      x.is("worrier", "dreamer") * 1.1 +
      x.y("spoil") * 0.4 +
      yes(x.free < 25, 1.5) +
      yes(x.warm > 80, 0.8),
  }),
  comic: def({
    as: "a comedian whose act is you",
    now: "A comedian. You’re most of the act.",
    line: (n, was) =>
      `${n} walked out of ${was} and does stand-up now. You went. You were the first ten minutes, and the voice was very good.`,
    rites: (n) => `${n} did eleven minutes. It was mostly the old material.`,
    heir: "You did stand-up about your family for years. The act stopped working when they stopped being able to come.",
    weigh: (x) =>
      0.5 + x.is("clown") * 2.8 + yes(x.load > 40, 1) + x.had("laughed"),
  }),
  teacher: def({
    as: "a teacher",
    now: "A teacher. Uses your voice on thirty other people’s children.",
    line: (n, was) =>
      `${n} left ${was} and trained as a teacher. They rang after the first day to say sorry for all of it.`,
    rites: (n) => `${n} counted everybody back on to the bus.`,
    track: "education",
    weigh: (x) =>
      0.9 + yes(x.warm > 60, 1.5) + x.y("steady") * 0.2 + x.had("came"),
  }),
  soldier: def({
    as: "a soldier",
    now: "In the army. Irons everything.",
    line: (n, was) =>
      `${n} left ${was} and signed up. They made the bed before they went. You stood and looked at the corners.`,
    rites: (n) => `${n} stood very straight the whole time.`,
    heir: "You did your years in the army and handed back everything except the way you fold a towel.",
    weigh: (x) =>
      0.4 +
      x.is("scrapper", "mule") * 1.4 +
      x.y("strict") * 0.3 +
      yes(x.s.service, 2.5),
  }),
  artist: def({
    as: "a painter",
    now: "A painter. Everybody in the paintings has your chin.",
    line: (n, was) =>
      `${n} gave up ${was} to paint. The first show was in a garage. The biggest one was of your kitchen, from low down.`,
    rites: (n) => `${n} drew you during the readings.`,
    heir: "You painted the same kitchen for years, from the height of a table. When you finally got it right you put the brushes in a drawer.",
    weigh: (x) =>
      0.7 +
      x.is("dreamer", "clown") * 1.3 +
      yes(x.free > 62, 1.3) +
      x.y("friend") * 0.2,
  }),
  money: def({
    as: "someone who works in finance",
    now: "Rich. It can’t be explained to you, but there’s a boat.",
    line: (n, was) =>
      `${n} left ${was} for a job moving numbers to where they’re worth more. They explained it over lunch with a salt cellar. They paid for lunch.`,
    rites: (n) => `${n} paid for it and had the invoice sent to the others.`,
    track: "finance",
    weigh: (x) => 0.7 + x.is("boss", "charmer") * 1.2 + x.y("push") * 0.35,
  }),
  guru: def({
    as: "an expert on raising children",
    now: "Writes about raising children. Hasn’t got any.",
    line: (n, was) =>
      `${n} has left ${was} to give advice to parents. There’s a newsletter. This week’s is called “What I Needed and Didn’t Get”.`,
    rites: (n) => `${n} took notes.`,
    heir: "You used to tell strangers how to raise children. The column stopped the week somebody asked who’d raised you.",
    weigh: (x) =>
      0.3 +
      x.y("through") * 0.35 +
      yes(x.load > 50, 0.6) +
      x.is("watcher") * 0.6,
  }),
  drifter: def({
    as: "a wanderer who sends postcards from the wrong town",
    now: "Last heard of in a town with one ferry a week.",
    line: (n, was) =>
      `${n} walked out of ${was} at lunchtime and got on a bus. You’ve had a postcard. It’s of a different place from the stamp.`,
    rites: (n) => `${n} got there as people were stacking the chairs.`,
    heir: "You’d lived out of one bag for years. You came back for the funeral, and the bus you meant to catch went without you.",
    weigh: (x) =>
      0.5 +
      yes(x.free > 72, 1.6) +
      x.y("ignore") * 0.35 +
      x.is("dreamer") * 0.8 +
      yes(
        x.s.memories.some((k) => k.startsWith("drift:")),
        1.5,
      ),
  }),
  lost: def({
    as: "someone who had a hard time staying well",
    now: "Not well, and not always where they say they are.",
    line: (n, was) =>
      `${n} isn’t at ${was} any more. They’ve borrowed the same twenty dollars from you four times. They were always going to pay it back on Friday.`,
    rites: (n) => `${n} came, sober, and sat near the door.`,
    heir: "You haven’t had a drink in three years. You know the number of days, too, but you’ve stopped saying it out loud.",
    weigh: (x) =>
      0.35 +
      yes(x.load > 55, 1.8) +
      yes(x.load > 72, 1.6) +
      yes(x.warm < 30, 0.8) +
      yes(hooked(x.s), 1),
  }),
  ranger: def({
    as: "a warden on an island with no phone signal",
    now: "Counts seabirds on an island. Chose it for the signal.",
    line: (n, was) =>
      `${n} has swapped ${was} for a hut on an island with nine thousand birds and no phone signal. They said it was the birds.`,
    rites: (n) => `${n} stood at the back, by the window.`,
    track: "marine",
    weigh: (x) => 0.7 + x.is("watcher", "mule") * 1.3 + yes(x.warm < 35, 1),
  }),
  undertaker: def({
    as: "an undertaker",
    now: "An undertaker. Great company, surprisingly.",
    line: (n, was) =>
      `${n} left ${was} and works at a funeral home. They’re kind and exact, and they looked at you slightly too long on your birthday.`,
    rites: (n) => `${n} did the whole thing, and did it beautifully.`,
    heir: "You buried half the town and could do it with a straight back. Yours was the one you couldn’t do. You didn’t go back in.",
    weigh: (x) => 0.45 + x.is("watcher", "worrier") * 0.8,
  }),
  nurse: def({
    as: "a nurse",
    now: "A nurse. Looks after everyone, as usual.",
    line: (n, was) =>
      `${n} left ${was} to be a nurse. “I’ve been doing it since I was nine,” they said, and then, “Joking.”`,
    rites: (n) => `${n} made sure everybody else had eaten.`,
    track: "nursing",
    weigh: (x) =>
      0.7 +
      yes(x.load > 40 && x.warm > 45, 2) +
      x.is("worrier") * 0.8 +
      x.had("thanked"),
  }),
  quit: def({
    as: "someone who was going to be a champion",
    now: "Was going to be a champion. Works at a garden centre.",
    line: (n) =>
      `${n} put eleven years of trophies in a skip and got a job at a garden centre. They’re brown and calm. They don’t compete with the plants.`,
    rites: (n) => `${n} grew the flowers.`,
    heir: "You worked at a garden centre and nobody there timed you. When it closed you had to think of something.",
    weigh: (x) =>
      x.y("through") + x.y("push") >= 6
        ? 1.5 + x.y("through") * 0.3 + x.had("forced") * 2
        : 0,
  }),
  plain: def({
    as: "someone with an ordinary job who seems to like it",
    now: "Works in an office. Seems happy. You keep checking.",
    line: (n, was) =>
      `${n} moved on from ${was} to an office that sells carpet to other offices. They’ve got a mug there. They like it. You’ve looked for the catch.`,
    rites: (n) => `${n} thanked everybody for coming and meant it.`,
    heir: "You sold carpet to offices, and liked it, and the firm was bought by people who sold the building.",
    weigh: (x) =>
      1.6 +
      yes(x.warm > 52 && x.trust > 48 && x.load < 35, 2.2) +
      x.y("steady") * 0.15,
  }),
  // These two only come from what you’ve built. See became().
  crew: def({
    as: "part of the family business, which was crime",
    now: "Works with you. Doesn’t bring anyone home.",
    line: (n) => `${n} works with you now.`,
    rites: (n) => `${n} knew everybody who’d come, and what they owed.`,
    weigh: () => 0,
  }),
  firm: def({
    as: "the boss of what you built",
    now: "Runs your company. Has moved your chair.",
    line: (n) => `${n} runs your company now.`,
    rites: (n) => `${n} gave the office the morning off, unpaid.`,
    weigh: () => 0,
  }),
};
export type Turn = keyof typeof turns;

export const turnAge = (s: Life, c: Ctx) =>
  23 + Math.floor(roll(s.seed, "kid:turnage:" + c.id) * 5);
export function chances(s: Life, c: Ctx): [Turn, number][] {
  const x: Upbringing = {
    is: (...list) => (list.includes(c.nature) ? 1 : 0),
    // The first few years of anything matter most.
    y: (style) => 1.8 * Math.sqrt(years(c, style)),
    had: (...keys) => keys.filter((k) => did(c, k)).length,
    warm: bond(s, c),
    trust: c.kid.trust,
    free: c.kid.free,
    load: c.kid.load,
    s,
  };
  // Upbringing leans on the scales. It never settles them.
  return (Object.entries(turns) as [Turn, Def][]).map(([key, d]) => [
    key,
    d.weigh(x) ** 1.3,
  ]);
}
export function decide(s: Life, c: Ctx): Turn {
  const list = chances(s, c);
  let at =
    roll(s.seed, "kid:turn:" + c.id) * list.reduce((n, [, w]) => n + w, 0);
  for (const [key, w] of list) {
    at -= w;
    if (at < 0) return key;
  }
  return "plain";
}
