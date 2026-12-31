import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

function mixed(seed: number, rest: Partial<Life> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  Object.assign(s, { age: 19, used: [], energy: 85, mood: 60, choice: null });
  return mixStories(Object.assign(s, rest));
}
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));

it(
  "restores every save through random friendships",
  { timeout: 60000 },
  async () => {
    const ends = new Set<string>();
    for (let seed = 1; seed <= 10; seed++) {
      let s = mixed(seed, { cash: 30000, end: 76 });
      let n = seed * 7919;
      const roll = (max: number) => {
        n = (Math.imul(n, 1103515245) + 12345) >>> 0;
        return Math.floor((n / 4294967296) * max);
      };
      for (let step = 0; step < 260 && s.age < s.end; step++) {
        const list = s.choice
          ? Object.keys(s.choice.options)
          : roll(3) === 0
            ? ["age"]
            : roll(4) && actions(s).mates
              ? ["mates"]
              : Object.keys(actions(s));
        const id = list[roll(list.length)] ?? "age";
        const next = act(s, id);
        if (next === s) {
          expect(id, "stuck on " + id).not.toMatch(/^mate/);
          s = s.choice ? { ...s, choice: null } : act(s, "age");
          continue;
        }
        s = await save(next);
        expect(s, seed + " " + id).toEqual(next);
      }
      ends.add(JSON.stringify(s.friends));
    }
    expect(ends.size).toBe(10);
  },
);
