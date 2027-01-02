import { awardGroups } from "./awards";
import type { Life } from "./life";

export type Unlock = { id: string; age: number; sandbox: boolean };
const collection = awardGroups.flatMap((g) => g.awards);

export function collect(previous: Unlock[] | undefined, s: Life) {
  const records = Array.isArray(previous)
    ? previous.filter(
        (u) =>
          u &&
          typeof u.id === "string" &&
          Number.isInteger(u.age) &&
          u.age >= 0 &&
          typeof u.sandbox === "boolean",
      )
    : [];
  const sandbox = !!s.sandbox;
  const known = new Set(
    records.filter((u) => u.sandbox === sandbox).map((u) => u.id),
  );
  for (const award of collection)
    if (!known.has(award.id) && award.earned(s))
      records.push({ id: award.id, age: s.age, sandbox });
  return records;
}
// A secret that hasn’t been earned is left out altogether, so nothing gives it away.
export function shelf(records: Unlock[] | undefined, sandbox: boolean) {
  const ages = new Map(
    records?.filter((u) => u.sandbox === sandbox).map((u) => [u.id, u.age]),
  );
  return awardGroups.flatMap((group) => {
    const awards = group.awards.flatMap(
      ({ id, title, tier, goal, secret, art }) => {
        const age = ages.get(id);
        if (age === undefined && secret) return [];
        return [{ id, title, tier, goal, art, age, secret: !!secret }];
      },
    );
    return awards.length
      ? [{ id: group.id, name: group.name, art: group.art, awards }]
      : [];
  });
}
export const badges = (records: Unlock[] | undefined, sandbox: boolean) =>
  shelf(records, sandbox).flatMap((g) => g.awards);
export type Badge = ReturnType<typeof badges>[number];
// What’s been earned, oldest first.
export function earnedBadges(records: Unlock[] | undefined, sandbox: boolean) {
  const all = new Map(badges(records, sandbox).map((b) => [b.id, b]));
  return (records ?? [])
    .filter((u) => u.sandbox === sandbox)
    .flatMap((u) => all.get(u.id) ?? []);
}
// What one action earned.
export function newlyEarned(
  before: Unlock[] | undefined,
  after: Unlock[] | undefined,
  sandbox: boolean,
) {
  const had = new Set(
    before?.filter((u) => u.sandbox === sandbox).map((u) => u.id),
  );
  return earnedBadges(after, sandbox).filter((b) => !had.has(b.id));
}
