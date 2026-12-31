import type { Life } from "../life";
import { clamp } from "../relationships/shared";

// How the house sees you, and what you make of it all.
export function raise(s: Life, faith: number, standing: number) {
  const b = s.belief;
  if (!b) return;
  b.faith = clamp(b.faith + faith);
  b.standing = clamp(b.standing + standing);
}
