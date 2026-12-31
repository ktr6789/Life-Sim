import type { Life } from "../life";
import {
  been,
  cast,
  did,
  first,
  title,
  type Belief,
  type Exit,
  type Road,
} from "./state";

const n = (x: number) => x.toLocaleString("en-AU");
const span = (from: number, to: number) =>
  to <= from
    ? "less than a year"
    : to - from === 1
      ? "a year"
      : `${to - from} years`;
const spent: Record<Road, string> = {
  flock: "You went to the Ninth Bell",
  cloister: "You lived in the Quiet House",
  stage: "You healed people, or said you did,",
  group: "You belonged to the Bright Field",
  own: "You had a movement of your own",
  against: "You argued against all of it",
  quiet: "You kept something to yourself",
};
const ends: Record<Exit, string> = {
  drifted: "and stopped without deciding to",
  doubt: "and stopped believing it",
  scandal: "until everybody found out",
  expelled: "until they threw you out",
  escaped: "and got out at night",
  love: "and left for somebody",
  "handed on": "and gave it to somebody else",
  closed: "and closed it yourself",
  ruined: "until there was nothing left of it",
  right: "and told the truth about it",
  called: "and then went somewhere else",
};

const lines: Record<string, (name: string) => string> = {
  "rang nine": (n) => `You rang the ninth bell for ${n}, and it was in F.`,
  "lied kindly": (n) => `You told ${n} you’d heard it.`,
  "told the truth": (n) => `You told ${n} the truth, and ${first(n)} laughed.`,
  "thrown out": () => "You were asked to give back the coat.",
  "saved it": () => "You saved a bellhouse with some cabbages.",
  "closed it": () => "You closed a bellhouse. It’s a gym.",
  "opened it": () => "You found thirty years of letters and rang the paper.",
  "shut it": () => "You found thirty years of letters and added an index.",
  "honest funeral": () =>
    "You told the truth at a funeral, and people asked for you after that.",
  blamed: (n) => `You let ${n} take the blame for the tin.`,
  confessed: () => "You stood up on a Sunday and said what you’d done.",
  cabbage: () => "You won a prize for a cabbage, in disguise.",
  "sat with": (n) =>
    `You sat with Companion ${n} for nineteen days, and learned the tune.`,
  gin: () => "You kept a silent house warm with gin.",
  flour: (n) => `You left in ${n}’s van, with flour on you.`,
  stayed: (n) => `You wrote “No” to ${n} on a sack of flour.`,
  earpiece: (n) => `${n} told you what was wrong with people, in one ear.`,
  jet: () => "You owned a jet called Humility.",
  bus: () => "You did a hundred and forty towns in a bus.",
  "gave it back": () => "You gave everybody their money back, once.",
  "the goat": () =>
    "A man got up and walked while you were talking about a goat. You never said why.",
  died: (n) => `${n} stopped taking the tablets because of you.`,
  "named them": () => "You stopped the show and said the name.",
  exposed: (n) => `${n} had it on tape.`,
  renamed: (n) => `For a while you were called ${n}.`,
  "told on": (n) => `You told on ${n}, over some shoes.`,
  "gave shoes": (n) => `You gave ${n} your shoes.`,
  "rang for joy": () => "You broke the rules to get Joy to a doctor.",
  "joy died": () => "You brought warm water when it should have been a doctor.",
  blankets: () => "You taught long division under the blankets.",
  "over the wall": () => "You went over a wall at two in the morning.",
  witness: () => "You opened the green cabinet to the whole country.",
  "bought off": () => "You took $20,000 to say you’d made it up.",
  "opened gates": () => "You gave a hundred and forty people their shoes back.",
  "became them": () => "You sat in the chair, and got good at it.",
  "phones back": () => "You sat in the chair, and gave back the phones.",
  "said sorry": () =>
    "You told a hill full of people that you’d been wrong, and were given half a sandwich.",
  inside: () => "You said that it had happened on the inside.",
  party: () =>
    "The world didn’t change on the day you’d said. There was dancing.",
  exempt: () => "The tax office confirmed that you were a religion.",
  lomas: () => "You converted a tax inspector by asking him to supper.",
  walked: () => "You walked eleven kilometres in the snow, in a robe.",
  froze: (n) => `${n} died of a bad winter and something you’d once said.`,
  "gave farm back": () => "You were left a farm, and gave it back.",
  "expelled by own": () => "You were expelled from your own religion.",
  moustache: () => "You joined it again, in a moustache.",
  "gave to child": (n) => `You gave it to ${n}, who changed the scones.`,
  "gave to all": () => "You burned the robe and left them the kettle.",
  "will ring": (n) => `You promised ${n} you’d ring the bell, and practised.`,
  alec: (n) => `You spent your Fridays with ${n}, talking about Alec.`,
  fair: (n) => `You wouldn’t call ${n} an idiot on the radio.`,
  "told one": (n) => `You told ${n} about the sink.`,
};
// Doing all of these is possible. The worst and the best come out first.
const loud = [
  "froze",
  "died",
  "joy died",
  "witness",
  "opened gates",
  "rang nine",
  "expelled by own",
  "jet",
  "said sorry",
];
export function beliefStories(s: Life) {
  const b = s.belief;
  if (!b) return [];
  const out: string[] = [];
  const paths = [...b.past].sort((a, c) => c.to - c.from - (a.to - a.from));
  for (const p of paths.slice(0, 4))
    out.push(
      `${spent[p.road]} for ${span(p.from, p.to)}, ${ends[p.how]}.` +
        (p.crowd >= 100
          ? ` At the end there were ${n(p.crowd)} people listening.`
          : ""),
    );
  if (b.road)
    out.unshift(
      `${title(s)} · since you were ${b.since}.` +
        (b.crowd >= 100 ? ` ${n(b.crowd)} people listen to you.` : ""),
    );
  const said = b.deeds
    .filter((d) => Object.hasOwn(lines, d.key))
    .sort((a, c) => Number(loud.includes(c.key)) - Number(loud.includes(a.key)))
    .slice(0, 8)
    .sort((a, c) => a.age - c.age);
  for (const d of said) {
    const line = lines[d.key](d.name ?? "somebody");
    if (!out.includes(line)) out.push(line);
  }
  return out;
}

const height = (b: Belief, road: Road) =>
  Math.max(
    b.road === road ? b.rank : -1,
    ...b.past.filter((p) => p.road === road).map((p) => p.rank),
  );
const most = (b: Belief) => Math.max(b.crowd, ...b.past.map((p) => p.crowd));
const time = (s: Life, road: Road) => {
  const b = s.belief!;
  return (
    b.past
      .filter((p) => p.road === road)
      .reduce((sum, p) => sum + p.to - p.from, 0) +
    (b.road === road ? s.age - b.since : 0)
  );
};
// For the obituary. Three sentences at most, and only what happened.
export function beliefFacts(s: Life) {
  const b = s.belief;
  if (!b) return [];
  const flock = height(b, "flock");
  const crowd = n(most(b));
  const facts = [
    flock === 4 ? "Was First Keeper of the Ninth Bell, and waved." : "",
    did(s, "rang nine") ? "Rang the ninth bell. It was in F." : "",
    flock >= 2 && flock < 4
      ? `Kept a bellhouse${did(s, "saved it") ? ", and kept a gym out of it" : ""}.`
      : "",
    time(s, "cloister") >= 5
      ? `Said very little for ${time(s, "cloister")} years.${did(s, "cabbage") ? " There was a cabbage." : ""}`
      : "",
    did(s, "expelled by own")
      ? "Founded a religion and was expelled from it."
      : been(s, "own") && most(b) >= 100
        ? `Founded a religion. It had ${crowd} people in it at the end.`
        : "",
    did(s, "exposed") && been(s, "stage")
      ? "Healed thousands, and then there was a tape."
      : been(s, "stage") && height(b, "stage") >= 2
        ? "Laid hands on a great many people, some of whom felt better."
        : "",
    did(s, "jet") ? "Owned a jet, for the pensioners." : "",
    did(s, "witness") || did(s, "opened gates")
      ? "Ended the Bright Field, and would like to be remembered for something else."
      : height(b, "group") === 4
        ? "Led the Bright Field, and nobody has liked to say more."
        : height(b, "group") >= 1
          ? "Left the Bright Field and never ate another bean."
          : "",
    height(b, "against") >= 1
      ? "Said for years that there was nobody there, and by now will know."
      : "",
  ].filter(Boolean);
  return facts.slice(0, 3);
}
// What was said and rung at the funeral.
export function beliefRites(s: Life) {
  const b = s.belief;
  if (!b) return [];
  const { zeal, doubt, owed } = cast(s);
  const out: string[] = [];
  if (did(s, "rites zeal"))
    out.push(
      `${zeal} did the service. It ran to forty minutes, with the sung bit, and nobody was quite sure who it was about.`,
    );
  else if (did(s, "rites doubt"))
    out.push(
      `${doubt} said that you’d been wrong about nearly everything, stopped, and had to be handed a sandwich.`,
    );
  else if (did(s, "rites bell"))
    out.push(
      "They rang eight, and waited. Somebody’s stomach went. Nobody wanted to be the first to move.",
    );
  if (b.road === "cloister")
    out.push(
      "The Quiet House buried you under the bean rows. Nobody spoke. Somebody hummed.",
    );
  else if (did(s, "died") && !did(s, "named them"))
    out.push(
      "A woman in a nurse’s uniform stood by the gate for the whole of it, and then went in and signed the book.",
    );
  else if (did(s, "house back") || did(s, "made it right"))
    out.push(`${owed} brought the biggest wreath, and carried it by bus.`);
  else if (did(s, "told on") || did(s, "thanked them"))
    out.push(
      `${owed} came, and stood at the back with folded arms, and stayed.`,
    );
  if (did(s, "moustache"))
    out.push("Six people came for Colin. They hadn’t known.");
  return out.slice(0, 2);
}
// Anybody who’d cross a road for you will usually cross one more.
export function beliefMourners(s: Life) {
  const b = s.belief;
  if (!b) return 0;
  const back = b.past.reduce(
    (sum, p) => sum + (p.road === "flock" ? 3 * p.rank : p.rank),
    0,
  );
  if (!b.road) return Math.min(30, back);
  return Math.min(
    400,
    Math.round(
      b.standing / 6 +
        b.crowd * 0.08 +
        back +
        (b.road === "flock" ? [0, 6, 40, 60, 200][b.rank] : 0) +
        (b.road === "cloister" ? 12 : 0),
    ),
  );
}
