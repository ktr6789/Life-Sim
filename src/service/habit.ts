import type { Life } from "../life";
import { roll } from "../storyMix";

// Some people come home to the betting shop. The gambling system decides what happens next.
export function feedable(s: Life) {
  if (roll(s.seed, "svc:cards") >= 0.6) return null;
  const old = s.habits?.gambling;
  if (old?.hooked || old?.clean !== undefined) return null;
  return (by: number, lost = 0) => {
    const h = (s.habits ??= { seen: [] });
    const g = (h.gambling ??= { urge: 0, hooked: false, owed: 0, lost: 0 });
    // Only a bet the player chooses can take hold.
    g.urge = Math.min(55, Math.max(g.urge, g.urge + by));
    g.lost += lost;
  };
}
