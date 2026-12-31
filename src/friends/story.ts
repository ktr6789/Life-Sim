import type { Life } from "../life";
import { money } from "../relationships/shared";
import { causes, type Way } from "./people";
import { portrait } from "./plan";
import {
  bond,
  circle,
  dead,
  did,
  feuds,
  foe,
  isOld,
  pals,
  short,
  type Ending,
} from "./state";

const and = (list: string[]) =>
  list.length < 2
    ? (list[0] ?? "")
    : list.slice(0, -1).join(", ") + " and " + list.at(-1);
const top = (s: Life) =>
  Object.entries(s.friends?.ways ?? {}).sort((a, b) => b[1] - a[1])[0] as
    [Way, number] | undefined;

const kinds: Record<Way, string> = {
  loyal: "You were the one who turned up.",
  fun: "You were the one people rang when it was good.",
  organiser: "You booked the table, for years, and washed the glasses.",
  rescuer: "You went in after people, whether or not they’d called.",
  user: "You kept an address book with prices in.",
  gossip: "You told everybody everything, and improved it.",
  vanisher: "You disappeared, and there were posters.",
  loner: "You kept your own company, on purpose, and it kept you.",
};
const over: Record<Ending, (n: string) => string> = {
  won: (n) => `You beat ${n}, and it was smaller than you’d thought.`,
  ruin: (n) => `You watched ${n} lose everything.`,
  tired: (n) => `You and ${n} forgot to go on hating each other.`,
  court: (n) => `You and ${n} were told by a judge to stop.`,
  peace: (n) => `You made it up with ${n}.`,
  friends: (n) => `${n} was your enemy, and then your friend.`,
  died: (n) => `You outlived ${n}, and missed it.`,
};
const lines: Record<string, (name: string) => string> = {
  "wrong funeral": (n) => `You met ${n} at the wrong funeral.`,
  nyngan: (n) => `You and ${n} once ran a small country beside a broken bus.`,
  "late friend": (n) =>
    `You made a new friend, ${n}, when you’d thought that was over.`,
  "the dish": () => "You ended a feud with a casserole dish, and never said.",
  reunited: (n) => `You got ${n} back together.`,
  "both of them": () => "You fell off a chair for your friends, and it worked.",
  "business won": (n) => `You and ${n} got rich from a stupid idea.`,
  "business lost": (n) =>
    `You and ${n} started a company. There’s still a shed.`,
  ditch: (n) => `You and ${n} got as far as kilometre 612.`,
  intervention: (n) => `You sat ${n} down in a circle, and it took.`,
  alibi: (n) => `You once told somebody that you’d had soup with ${n}.`,
  hid: (n) => `You hid ${n} in your attic for three weeks.`,
  "heron again": (n) =>
    `You and ${n} passed a pottery heron back and forth for years.`,
  "kept pact": (n) => `At sixty you moved in next door to ${n}, as agreed.`,
  "broke pact": (n) => `You told ${n} it was only a beer mat.`,
  "broke tontine": (n) => `You and ${n} broke open the tin and hired a boat.`,
  "won tontine": () => "You were the last one left, and got the money.",
  "tontine bar": () =>
    "You put the tin behind the bar, in your friends’ names.",
  ward: (n) =>
    `You brought up ${n}, whose parent had written your name on a form.`,
  "sent away": (n) => `You sent ${n} to an aunt in Adelaide.`,
  "final trip": (n) => `You took ${n} on one last trip.`,
  "every month": (n) => `You visited ${n} in prison every month but one.`,
  eulogy: (n) => `You spoke at ${n}’s funeral.`,
  "lost both": (n) => `You lost your partner and ${n} on the same evening.`,
  testified: (n) => `${n} signed a statement about you.`,
  "sat in the chair": () =>
    "Your friends put out a chair for you, and you sat in it.",
  "last race": (n) =>
    `You raced ${n} to the end of the street in old age. It’s disputed.`,
  "room nine": (n) => `You and ${n} knocked on the same wall every night.`,
  granted: (n) => `You helped ${n} do the one thing they’d always wanted.`,
  pie: () => "Somebody left you pies for years. You never met.",
};
export function mateStories(s: Life) {
  const f = s.friends;
  if (!f) return [];
  const out: string[] = [];
  const way = top(s);
  if (way && way[1] >= 3) out.push(kinds[way[0]]);
  const group = did(s, "named")?.name;
  if (group) out.push(`There was a group of you. It was called ${group}.`);
  for (const d of f.deeds)
    if (Object.hasOwn(lines, d.key)) {
      const line = lines[d.key](d.name ?? "someone");
      if (!out.includes(line)) out.push(line);
    }
  for (const e of feuds(s))
    out.push(
      (e.over
        ? over[e.over.how](e.name)
        : `You never made it up with ${e.name}, who ${causes[e.why]}.`) +
        (e.cost >= 1000 ? ` It cost you ${money(e.cost)}.` : ""),
    );
  if (dead(s).length)
    out.push(`You buried ${and(dead(s).map((m) => m.name))}.`);
  return out.slice(0, 14);
}

// For the obituary. Two sentences at most, and only what happened.
export function mateFacts(s: Life) {
  const f = s.friends;
  if (!f) return [];
  const long = feuds(s)
    .map((e) => ({ e, years: (e.over?.age ?? s.age) - e.since }))
    .sort((a, b) => b.years - a.years)[0];
  const best = pals(s).sort((a, b) => b.bond - a.bond)[0];
  const way = top(s);
  return [
    long && long.years >= 8 && long.e.over?.how !== "friends"
      ? `Hated ${long.e.name} for ${long.years} years, with great attention.`
      : "",
    did(s, "foe:friends")
      ? `Was best friends with ${did(s, "foe:friends")!.name}, whom they’d once taken to be the enemy.`
      : "",
    did(s, "ward") ? `Brought up ${did(s, "ward")!.name}, for a friend.` : "",
    did(s, "won tontine") || did(s, "tontine bar")
      ? "Won the tontine. Would rather not have."
      : "",
    did(s, "kept pact") ? "Kept a promise made on a beer mat." : "",
    way && way[1] >= 12 && way[0] === "loner"
      ? "Preferred people through a window."
      : "",
    way && way[1] >= 12 && way[0] === "loyal" ? "Turned up." : "",
    best && best.bond >= 70 && s.age - best.met >= 25
      ? `Leaves ${best.name}, after ${s.age - best.met} years, with nobody to ring.`
      : "",
  ]
    .filter(Boolean)
    .slice(0, 2);
}
// Who came, and what they did with their hats.
export function mateRites(s: Life) {
  const lines: string[] = [];
  const all = pals(s).filter((m) => m.place !== "inside" && m.bond >= 30);
  const heron = did(s, "heron");
  if (all.length >= 2)
    lines.push(
      `${and(all.slice(0, 3).map((m) => m.name))} sat together and argued in whispers about how the story went.`,
    );
  else if (all.length)
    lines.push(
      `${all[0].name} told the one about you that you’d asked them not to.`,
    );
  if (heron && all.some((m) => m.name === heron.name))
    lines.push(`${heron.name} had brought the heron. It had a black tie on.`);
  const e = foe(s);
  if (e)
    lines.push(
      `${e.name} stood by the gate in the rain, a long time after everybody had gone.`,
    );
  return lines;
}
export const mateMourners = (s: Life) =>
  2 * pals(s).filter((m) => m.bond >= 30).length + (foe(s) ? 1 : 0);

// For People. One line each, and what the enemy’s been up to.
export function circleView(s: Life) {
  if (!s.friends) return null;
  const all = circle(s).filter((m) => !isOld(m));
  const e = foe(s);
  if (!all.length && !e) return null;
  return {
    friends: all.map((m) => ({
      name: m.name,
      line: portrait(s, m).join(" "),
      close: bond(s, m) >= 55,
    })),
    enemy: e && { name: e.name, line: `${short(e)} ${causes[e.why]}.` },
  };
}
