import { act, type Life } from "../life";
import { company } from "./company";
import { office } from "./office";
import { forces, embassy } from "./publicService";
import { studio } from "./studio";
import { tideway } from "./tideway";
import type { Desk, Menu } from "./types";

export const desks: Desk[] = [
  office,
  company,
  studio,
  tideway,
  forces,
  embassy,
];
export const openDesks = (s: Life, offered: Record<string, string>) =>
  s.age >= s.end
    ? []
    : desks.filter((d) => d.on(s) && (s.choice || offered[d.home]));

// Takes each step in turn. Undefined if one of them isn’t there to take.
export function take(s: Life, steps: string[]): Life | undefined {
  let now = s;
  for (const id of steps) {
    const next = act(now, id);
    if (next === now) return;
    now = next;
  }
  return now;
}
// A path puts its own menu back up after most things. The desk is that menu, so it’s closed again.
export const settle = (d: Desk, next: Life) =>
  next.choice?.options[d.close] && !d.keepMenu?.(next)
    ? act(next, d.close)
    : next;

export function pagesOf(d: Desk, s: Life) {
  const seen = new Map<string, Life["choice"]>();
  const menu: Menu = (steps = [], only, not) => {
    const path = [d.home, ...steps];
    const key = path.join(" ");
    if (!seen.has(key))
      seen.set(key, s.choice ? null : (take(s, path)?.choice ?? null));
    const choice = seen.get(key);
    return {
      text: choice?.text ?? "",
      deeds: Object.entries(choice?.options ?? {})
        .filter(
          ([id]) =>
            id !== d.home &&
            id !== d.close &&
            (!only || only.test(id)) &&
            !not?.test(id),
        )
        .map(([id, label]) => ({ steps: [...path, id], label })),
    };
  };
  return d
    .pages(s, menu)
    .map((p) => ({
      ...p,
      blocks: p.blocks.filter(
        (b) =>
          (b.kind !== "deeds" || b.deeds.length || b.none) &&
          (b.kind !== "say" || b.text) &&
          (!("items" in b) || b.items.length),
      ),
    }))
    .filter((p) => p.blocks.length);
}
