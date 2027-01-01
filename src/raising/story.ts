import type { Life } from "../life";
import {
  became,
  bond,
  brood,
  did,
  gifts,
  kindness,
  natures,
  near,
  retell,
  sore,
  wounds,
  type Ctx,
  type Style,
} from "./state";
import { turns } from "./turns";

const main = (c: Ctx) =>
  (Object.entries(c.kid.styles) as [Style, number][]).sort(
    (a, b) => b[1] - a[1],
  )[0];
const ways: Record<Style, string> = {
  steady: "were there",
  friend: "were their friend first",
  strict: "ran a tight ship",
  push: "pushed them",
  through: "had your second go through them",
  spoil: "gave them everything they pointed at",
  ignore: "left them to it",
  poison: "made them pick a side",
};
const asHeir: Record<Style, string> = {
  steady: "was there",
  friend: "wanted to be your friend",
  strict: "ran a tight ship",
  push: "pushed you",
  through: "had a second go through you",
  spoil: "gave you everything you pointed at",
  ignore: "left you to it",
  poison: "made you pick a side",
};
// Lines for one child in Life story.
export function raisedMemories(s: Life, id: string) {
  const c = brood(s).find((x) => x.id === id);
  if (!c || c.age < 1) return [];
  const lines: string[] = [];
  const top = main(c);
  lines.push(`${c.name} ${natures[c.nature]}.`);
  if (top && top[1] >= 3) lines.push(`Mostly, you ${ways[top[0]]}.`);
  const good = kindness(c);
  const bad = sore(c);
  if (good) lines.push(`They remember the time you ${gifts[good]}.`);
  if (bad) lines.push(`They also remember the time you ${wounds[bad]}.`);
  const now = became(s, c);
  if (c.age >= 18 && now) lines.push(`They grew up to be ${turns[now].as}.`);
  if (c.kid.gone !== undefined)
    lines.push(`You haven’t spoken since you were ${c.kid.gone}.`);
  else if (did(c, "came back")) lines.push("You found your way back.");
  return lines;
}
export function raisedGuests(s: Life) {
  return brood(s)
    .filter((c) => c.kid.guest)
    .map((c) => ({
      id: "raised:" + c.id,
      title: (c.id === "step" ? "Stepchild · " : "Foster child · ") + c.name,
      detail:
        `${c.name} came to you at ${c.kid.guest!.was}, when you were ${c.kid.since}.` +
        (c.kid.guest!.left !== undefined
          ? ` They left when you were ${c.kid.guest!.left}.`
          : did(c, "kept")
            ? " You signed the papers."
            : ""),
      memories: raisedMemories(s, c.id),
    }));
}
export function raisingStories(s: Life) {
  const p = s.raising?.past;
  if (!p) return [];
  return [
    `You were brought up by ${p.parent}, who ${p.style ? asHeir[p.style] : "took it as it came"}. ${p.warm >= 60 ? "You were close." : p.warm >= 35 ? "You got on, in small doses." : "You weren’t close."}` +
      (p.turn ? ` You’d been ${turns[p.turn].as}.` : ""),
    ...(p.gift
      ? [`You remember the time they ${retell(gifts[p.gift], "they")}.`]
      : []),
    ...(p.wound
      ? [`You remember the time they ${retell(wounds[p.wound], "they")}.`]
      : []),
  ];
}
// For the obituary. The paper only prints what it can stand up.
export function raisingFacts(s: Life) {
  const grown = brood(s).filter(
    (c) => c.age >= 18 && near(c) && became(s, c) !== undefined,
  );
  if (!grown.length) return [];
  const names = grown.map((c) => {
    const role = became(s, c)!;
    return role === "comic"
      ? "a comedian whose act was all about them"
      : retell(turns[role].as, "they");
  });
  const distinct = [...new Set(names)];
  const lines = [
    distinct.length === 1 && names.length > 1
      ? `Raised ${names.length} children. Each became ${distinct[0]}.`
      : `Raised ${distinct.length > 1 ? distinct.slice(0, -1).join(", ") + " and " + distinct.at(-1) : distinct[0]}.`,
  ];
  if (grown.some((c) => did(c, "read it") || did(c, "sued")))
    lines.push("Appears in chapter four of a memoir.");
  return lines;
}
// What a child who came to the funeral did there.
export function rites(s: Life, id: string) {
  const c = brood(s).find((x) => x.id === id);
  const now = c && became(s, c);
  const def: { rites?: (name: string) => string } | undefined =
    now && turns[now];
  return c && c.kid.gone === undefined && bond(s, c) >= 30
    ? def?.rites?.(c.name)
    : undefined;
}
