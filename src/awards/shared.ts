import { careers } from "../careers";
import type { Life } from "../life";
import { isBranch } from "../service/state";

export type Tier = "Common" | "Rare" | "Extraordinary";
export type Award = {
  id: string;
  title: string;
  goal: string;
  tier: Tier;
  // One of the drawings listed in look/Glyph.tsx.
  art: string;
  secret?: true;
  earned: (s: Life) => unknown;
};
export type AwardGroup = {
  id: string;
  name: string;
  art: string;
  awards: Award[];
};
const award =
  (tier: Tier) =>
  (
    id: string,
    title: string,
    goal: string,
    art: string,
    earned: Award["earned"],
  ): Award => ({ id, title, goal, tier, art, earned });
export const common = award("Common");
export const rare = award("Rare");
export const top = award("Extraordinary");
// Nothing about a secret is shown until it has been earned.
export const secret = (a: Award): Award => ({ ...a, secret: true });

// Every check below runs after each action, so they only look things up. None reads the journal.
export const has = (
  list: { key: string }[] | undefined,
  ...keys: string[]
): boolean => !!list?.some((d) => keys.includes(d.key));
export const times = (list: { key: string }[] | undefined, key: string) =>
  list?.filter((d) => d.key === key).length ?? 0;
export const knows = (s: Life, key: string) => s.memories.includes(key);
// The life is over, however it ended.
export const over = (s: Life) => s.age >= s.end;
// Work that went in the ordinary pay packet. Uniforms and private security are counted elsewhere.
export const jobsHeld = (s: Life) =>
  [
    ...(s.pastJobs ?? []),
    ...(s.homeLife?.never ? [] : [{ track: s.track, rank: s.rank }]),
  ].filter(
    (j) =>
      Object.hasOwn(careers, j.track) &&
      !isBranch(j.track) &&
      j.track !== "security",
  );
export const reached = (s: Life, track: string) =>
  jobsHeld(s).some((j) => j.track === track && j.rank >= 3);
export const sentence = (s: Life) =>
  s.crime?.record.reduce((sum, r) => sum + r.years, 0) ?? 0;
export const weddings = (s: Life) =>
  s.loveLife?.matches.filter((m) => m.wed !== undefined).length ?? 0;
export const everMarried = (s: Life) =>
  weddings(s) > 0 || knows(s, "vows:quiet") || knows(s, "vows:hall");
// The longest anybody has stayed with you, by years.
export const longest = (s: Life) =>
  Math.max(
    0,
    ...(s.loveLife?.matches.map((m) => (m.to ?? s.age) - m.since) ?? []),
  );
type Roads = NonNullable<Life["belief"]>["past"][number]["road"];
export const climbed = (s: Life, road: Roads) =>
  Math.max(
    s.belief?.road === road ? s.belief.rank : -1,
    ...(s.belief?.past.filter((p) => p.road === road).map((p) => p.rank) ?? []),
  );
export const yearsOn = (s: Life, road: Roads) =>
  (s.belief?.road === road ? s.age - s.belief.since : 0) +
  (s.belief?.past
    .filter((p) => p.road === road)
    .reduce((sum, p) => sum + p.to - p.from, 0) ?? 0);
export const followers = (s: Life) =>
  Math.max(
    s.belief?.road === "own" ? s.belief.crowd : 0,
    ...(s.belief?.past.filter((p) => p.road === "own").map((p) => p.crowd) ??
      []),
  );
