import { arrest } from "../crime/law";
import { begin as beginCrime } from "../crime/state";
import type { Choice, Life } from "../life";
import { clamp } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { cast, demote, leaveOffice, note, shift, type Scandal } from "./state";

// Weight is how badly it lands: 1 embarrassing, 2 serious, 3 career-ending for most people.
const files: Record<
  Scandal,
  { weight: number; headline: string; text: string }
> = {
  affair: {
    weight: 2,
    headline: "The photographs",
    text: "has photographs of you outside a flat that isn’t yours, on three different mornings, in the same coat",
  },
  past: {
    weight: 2,
    headline: "The court file",
    text: "has a copy of your criminal record and wants to know why you never mentioned it",
  },
  crew: {
    weight: 3,
    headline: "Your old friends",
    text: "has two people on tape describing the jobs you did together, including what you were wearing",
  },
  gambling: {
    weight: 1,
    headline: "Table nine",
    text: "has your casino account, every line of it, going back years",
  },
  substances: {
    weight: 2,
    headline: "The cloakroom",
    text: "has a photo of you asleep in the parliament cloakroom at eleven in the morning, under somebody else’s coat",
  },
  nights: {
    weight: 1,
    headline: "Six people, one phone",
    text: "has spoken to six people who all have the same photo of you, taken in different kitchens",
  },
  bribe: {
    weight: 3,
    headline: "The brown envelope",
    text: "has the bank slip, the developer’s diary and a photo of the envelope",
  },
  leak: {
    weight: 1,
    headline: "A source close to you",
    text: "has worked out that the source close to the leadership was you",
  },
  smear: {
    weight: 2,
    headline: "The story you planted",
    text: "can prove your campaign invented the story about your opponent, whose daughter was moved to another school because of it",
  },
  expenses: {
    weight: 1,
    headline: "The hot tub",
    text: "has your expenses, and the public has paid for a hot tub",
  },
  report: {
    weight: 3,
    headline: "Page forty",
    text: "has the report you hid, with your handwriting in the margin",
  },
  nephew: {
    weight: 1,
    headline: "A job for a friend",
    text: "would like to know what your adviser is paid for, and whether they’ve ever been to the office",
  },
  promise: {
    weight: 1,
    headline: "Promises, promises",
    text: "has printed every promise from your campaign next to what happened. It runs to four pages and ends with a photo of you waving",
  },
};
const personal = ["affair", "past", "crew", "gambling", "substances", "nights"];

// Only things you really did can come out.
export function skeletons(s: Life): Scandal[] {
  const p = s.politics!;
  const { crime, lovers, habits } = s;
  const list: Scandal[] = p.dirt
    .filter((d) => d.age < s.age)
    .map((d) => d.kind);
  if (s.dating && lovers?.affair && !lovers.open) list.push("affair");
  if (crime?.record.length) list.push("past");
  if (crime && (crime.rank > 0 || crime.jobs >= 4)) list.push("crew");
  const bets = habits?.gambling;
  if (bets && (bets.hooked || bets.lost >= 20000)) list.push("gambling");
  if (habits?.drink?.hooked || habits?.drugs?.hooked) list.push("substances");
  if (s.nsfw && ((habits?.sex?.urge ?? 0) >= 45 || (lovers?.flings ?? 0) >= 6))
    list.push("nights");
  return [...new Set(list)].filter((k) => !p.seen.includes("told:" + k));
}
const denial = (s: Life, kind: Scandal) =>
  Math.min(
    80,
    Math.max(
      10,
      Math.round(58 + s.politics!.standing / 5 - files[kind].weight * 14),
    ),
  );

export function scandalPlan(s: Life): Choice {
  const p = s.politics!;
  const kind = p.story!;
  const { aide, reporter } = cast(s);
  const f = files[kind];
  const options: Record<string, string> = {
    "pol:news:own":
      f.weight === 3
        ? "Tell the truth and take what comes"
        : "Say it’s true and say sorry",
    "pol:news:deny": `Deny everything · ${denial(s, kind)}% to get away with it`,
  };
  if (!personal.includes(kind))
    options["pol:news:blame"] = `Say ${aide} did it without asking`;
  options["pol:news:quit"] = "Resign before it’s printed";
  return {
    title: f.headline,
    text: `${reporter} rings at ten at night. They’re printing in the morning. The paper ${f.text}. ${aide} is watching you from the other side of the desk.`,
    options,
  };
}
export function breakStory(s: Life): Choice | null {
  const p = s.politics!;
  const list = skeletons(s);
  if (!p.role || !list.length) return null;
  // Nobody rings at ten at night once they need a licence to print.
  const chance =
    Math.min(0.45, 0.05 + p.role * 0.05 + list.length * 0.04) *
    (s.rule?.on?.iron.includes("press") ? 0.3 : 1);
  if (yearRoll(s, "pol:story") >= chance) return null;
  const kind = list[Math.floor(yearRoll(s, "pol:which") * list.length)];
  p.story = kind;
  p.seen.push("told:" + kind);
  p.dirt = p.dirt.filter((d) => d.kind !== kind);
  return scandalPlan(s);
}
function charge(s: Life, kind: Scandal, evidence: number) {
  if (kind !== "bribe") return;
  beginCrime(s);
  arrest(s, "corruption", evidence);
}
function atHome(s: Life, kind: Scandal) {
  if ((kind !== "affair" && kind !== "nights") || !s.dating || s.lovers?.open)
    return;
  const peer = s.people.peer;
  peer.trust = clamp(peer.trust - 20);
  if (s.lovers) s.lovers.risk = 100;
  note(s, `${peer.name} read it on the train, like everybody else.`);
}
export function answerStory(s: Life, id: string) {
  const p = s.politics;
  if (!p?.story) return false;
  const kind = p.story;
  const { weight } = files[kind];
  const { aide, reporter } = cast(s);
  const failed = (evidence: number, line: string) => {
    shift(p, { voice: -9 * weight, standing: -8 * weight });
    s.mood = clamp(s.mood - 12);
    note(s, line);
    if (p.role >= 2 && weight >= 2) {
      demote(s);
      note(
        s,
        "The party asked for your resignation, in the voice people use with a dog near a road. You went back to the ordinary seats.",
      );
    }
    atHome(s, kind);
    charge(s, kind, evidence);
  };
  delete p.story;
  switch (id) {
    case "own":
      shift(p, { voice: -4 * weight, standing: -4 * weight });
      note(
        s,
        weight === 3
          ? `You told ${reporter} all of it. They stopped typing halfway through.`
          : "You said it was true and that you were sorry. You stood at the front gate until there were no more questions. It took two hours and rained for one.",
      );
      if (weight === 3 && p.role >= 2) {
        demote(s);
        note(s, "You gave up your job that afternoon and kept your seat.");
      }
      atHome(s, kind);
      charge(s, kind, 60);
      return true;
    case "deny":
      if (yearRoll(s, "pol:deny") * 100 < denial(s, kind)) {
        shift(p, { voice: -2 });
        note(
          s,
          `You denied it, and it held. ${reporter} sent you a card at Christmas with nothing written in it.`,
        );
      } else
        failed(
          80,
          `You denied it on the steps. ${reporter} played the recording at noon.`,
        );
      return true;
    case "blame":
      shift(p, { voice: -3 * weight, standing: -4 });
      p.seen.push("aide");
      note(
        s,
        `You said ${aide} had acted alone. ${aide} was twenty-six and had believed every speech you gave.`,
      );
      return true;
    case "quit":
      leaveOffice(s);
      shift(p, { voice: -3 * weight, standing: -6 });
      p.seen.push("resigned");
      s.mood = clamp(s.mood - 15);
      note(
        s,
        "You resigned at midnight, in one paragraph. By breakfast it was a smaller story about someone who used to matter.",
      );
      atHome(s, kind);
      charge(s, kind, 50);
      return true;
  }
  return false;
}
