import type { Life } from "../life";
import { money } from "../relationships/shared";
import { unitName } from "./duty";
import {
  branches,
  cast,
  rankName,
  serving,
  type Branch,
  type Deed,
} from "./state";

const span = (n: number) => `${n} ${n === 1 ? "year" : "years"}`;
const lines: Record<string, (d: Deed) => string> = {
  took: (d) => `You took ${d.name}’s envelope.`,
  reported: (d) => `You reported ${d.name} for taking money.`,
  quiet: (d) => `You knew what ${d.name} was doing and never said.`,
  recanted: (d) => `You changed your evidence and ${d.name} walked free.`,
  confessed: () => "You confessed to taking money and lost your job for it.",
  cleared: () => "An investigation later showed you’d been right to report it.",
  "buddy:died": (d) => `${d.name} was killed on a shift you’d swapped.`,
  "buddy:covered": (d) =>
    `You covered for ${d.name}’s drinking until it killed them.`,
  drove: (d) => `You drove ${d.name} home one morning and it saved them.`,
  "inquiry:truth": () => "A man died and you told the inquiry the truth.",
  "inquiry:story": () => "A man died and you signed the agreed version.",
  "inquiry:blame": (d) => `A man died and you let ${d.name} take the blame.`,
  "inquiry:changed": () =>
    "You lied to an inquiry and then stood up and put it right.",
  "told voss": () => "Years later you told Mrs Voss what really happened.",
  followed: () => "You followed an order you still think about.",
  refused: () => "You refused an order.",
  leaked: () => "You rang a journalist from a stairwell.",
  saved: (d) => `You went in for ${d.name} and brought them out.`,
  thanked: (d) => `${d.name} came back to say thank you.`,
  waited: (d) => `You waited for the right crew, and ${d.name} lived.`,
  lost: (d) => `You couldn’t save ${d.name}.`,
  mother: (d) => `You had coffee with ${d.name}’s mother.`,
  tea: (d) => `You always stayed for tea with ${d.name}.`,
  club: (d) => `You found ${d.name} a lunch club. They took it over.`,
  viral: () => "Eleven million people watched you do your job badly.",
  prank: () => "You turned a whole office to face the wall.",
  crooked: (d) => `You did a favour for ${d.name} in uniform.`,
  exposed: (d) => `Photographs of you with ${d.name} ended your career.`,
  ownup: () => "You told your bosses about your past yourself.",
  sold: (d) => `You gave ${d.name} up to protect yourself.`,
  coached: (d) => `You trained ${d.name}, who’d once frozen on a job.`,
  salute: (d) => `${d.name} ran a region and saved you a front seat.`,
  "sent:lost": (d) => `You gave an order and ${d.name} didn’t come back.`,
  front: () => "You went in first when your rank said to stay outside.",
  "held:lost": () => "You held your crew back, and people died waiting.",
  published: () => "You published a report that everyone wanted buried.",
  buried: () => "You buried a report on a Friday in August.",
  finch: () => "You lived as someone called Marlow and put Marlo Finch away.",
  "finch:lost": () => "You lived as someone called Marlow. Finch walked free.",
  burned: () => "Your cover was blown. It took you a long time to walk right.",
  skimmed: () => "Some of Marlo Finch’s money never reached the evidence room.",
  back: () => "They said you’d never pass the test again. You passed it.",
  walkers: () => "You walked round a reservoir every Thursday with the others.",
  taught: () => "You taught first aid to half the neighbourhood.",
  housed: (d) => `You got ${d.name} out of a car and into a home.`,
  turnout: (d) => `You turned out for ${d.name}’s funeral.`,
  "turnout:back": (d) =>
    `You watched ${d.name}’s funeral from across the road.`,
};
const endings: Record<string, (years: number) => string> = {
  failed: () => "You didn’t finish the training.",
  resigned: (n) => `You resigned after ${span(n)}.`,
  dismissed: (n) => `You were dismissed after ${span(n)}.`,
  convicted: (n) => `A conviction ended it after ${span(n)}.`,
  injured: (n) => `An injury ended it after ${span(n)}.`,
  pension: (n) => `You took your pension after ${span(n)}.`,
  retired: (n) => `You retired after ${span(n)}.`,
  died: (n) => `You died on duty after ${span(n)}.`,
};
const undertaking = (branch: Branch, rank: number) =>
  rank
    ? `You served in ${branches[branch].name} and reached ${rankName(branch, rank).toLowerCase()}.`
    : `You trained for ${branches[branch].name}.`;

export function serviceStories(s: Life): string[] {
  const v = s.service;
  if (!v) return [];
  const out = v.past.map(
    (p) => undertaking(p.branch, p.rank) + " " + endings[p.how](p.to - p.from),
  );
  if (v.left === undefined)
    out.push(
      serving(s)
        ? s.rank
          ? undertaking(v.branch, s.rank) + ` ${span(s.age - v.since)} so far.`
          : `You’re training for ${branches[v.branch].name}.`
        : `You served in ${branches[v.branch].name}.`,
    );
  if (did(v.deeds, "top"))
    out.push("You ran the whole service, and it noticed.");
  const units = v.deeds.filter((d) => d.key.startsWith("unit:"));
  if (units.length)
    out.push(
      `You were ${units.map((d) => unitName(d.key.slice(5))).join(" and later ")}.`,
    );
  if (did(v.deeds, "deployed"))
    out.push(`You were sent to ${did(v.deeds, "deployed")!.name}.`);
  for (const d of v.deeds) {
    const line = Object.hasOwn(lines, d.key) ? lines[d.key](d) : null;
    if (line && !out.includes(line)) out.push(line);
  }
  if (v.medals)
    out.push(
      v.medals === 1
        ? "You were given a medal."
        : `You were given ${v.medals} medals.`,
    );
  if (v.pension && v.left !== undefined && v.how !== "died")
    out.push(`Your service pension was ${money(v.pension)} a month.`);
  const long = v.past.some(
    (p) => p.to - p.from >= 10 && !["dismissed", "convicted"].includes(p.how),
  );
  if (s.age >= s.end && long)
    out.push(
      v.how === "died"
        ? `${cast(s).boss} read your name out. Every radio in the city went quiet for a minute.`
        : "At your funeral people in uniform lined the road. Most of them had never met you.",
    );
  return out;
}
const did = (deeds: Deed[], key: string) => deeds.find((d) => d.key === key);
