import type { Life } from "../life";

// Whoever you last split up with, or split up with around a certain age.
export function exName(s: Life, age?: number) {
  const ex =
    age === undefined
      ? s.exes?.at(-1)
      : s.exes?.filter((e) => e.age <= age).at(-1);
  if (!ex) return null;
  // You’ve got back together, so there’s nothing to divide.
  const now = s.connections?.active ?? "original";
  if (ex.id === now) return s.dating ? null : s.people.peer.name;
  return s.connections?.others.find((r) => r.id === ex.id)?.person.name ?? null;
}
