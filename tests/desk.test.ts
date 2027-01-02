import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { openDesks, pagesOf, settle, take } from "../src/desk";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, roll } from "../src/storyMix";

const grown = (seed = 7) =>
  Object.assign(act(mixStories(start(seed, "Jo", 18)), "food"), {
    choice: null,
    cash: 900000,
    energy: 90,
    end: 88,
  }) as Life;
const reload = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "x.json"));
// Sign up for each thing a desk can show.
const begun: Record<string, (s: Life) => Life> = {
  company: (s) => take(s, ["empire", "corp:cafe"])!,
  tideway: (s) =>
    settle(openDesk(s, "business"), take(s, ["business", "firm:open"])!),
  tv: (s) => take(s, ["tv:home", "tv:join:weather"])!,
};
function openDesk(s: Life, home: string) {
  const s2 = take(s, ["business", "firm:open", "firm:back"])!;
  return openDesks(s2, actions(s2)).find((d) => d.home === home)!;
}

describe("desks", () => {
  it("has none until you run something, and one for each thing you do", () => {
    const s = grown();
    expect(openDesks(s, actions(s))).toEqual([]);
    for (const [id, begin] of Object.entries(begun)) {
      const on = begin(s);
      expect(openDesks(on, actions(on)).map((d) => d.id)).toEqual([id]);
      expect(openDesks({ ...on, end: on.age }, {})).toEqual([]);
    }
  });
  it("offers only what the menus would, and every button does something", async () => {
    for (const [id, begin] of Object.entries(begun))
      for (const seed of [7, 8]) {
        let s = begin(grown(seed));
        for (let n = 0; n < 60 && s.age < 60; n++) {
          const d = openDesks(s, actions(s)).find((d) => d.id === id);
          if (!d || s.choice) {
            const ids = Object.keys(s.choice?.options ?? { age: "" });
            const pick = ids[Math.floor(roll(seed, "c" + n) * ids.length)];
            const next = act(s, pick);
            s = next === s ? act({ ...s, choice: null }, "age") : next;
            continue;
          }
          const pages = pagesOf(d, s);
          expect(new Set(pages.map((p) => p.name)).size).toBe(pages.length);
          const deeds = pages.flatMap((p) =>
            p.blocks.flatMap((b) => (b.kind === "deeds" ? b.deeds : [])),
          );
          for (const { steps, label } of deeds) {
            const done = take(s, steps);
            expect(done, id + " " + label).toBeDefined();
            // Back at the desk, or on a decision that isn’t just the menu again.
            expect(settle(d, done!).choice?.options[d.close]).toBeUndefined();
          }
          if (deeds.length && roll(seed, "play" + n) < 0.6) {
            const { steps } =
              deeds[Math.floor(roll(seed, "d" + n) * deeds.length)];
            s = { ...settle(d, take(s, steps)!), energy: 90 };
          } else s = { ...act(s, "age") };
          if (n % 10 === 0) await reload(s);
        }
      }
  }, 60000);
  it("keeps a number a year while you’re at it, and starts again after a gap", async () => {
    let s = begun.company(grown());
    for (let i = 0; i < 3; i++) {
      s = act({ ...s, choice: null }, "age");
      if (s.empire!.firm) delete s.empire!.firm.issue;
    }
    const c = s.charts!.company;
    expect(c.from).toBe(19);
    expect(c.points).toHaveLength(s.age - 18);
    expect((await reload(s)).charts).toEqual(s.charts);
    const gap = act({ ...s, choice: null, age: s.age + 2 }, "age");
    if (gap.empire?.firm) expect(gap.charts!.company.points).toHaveLength(1);
    const shut = structuredClone(s);
    delete shut.empire!.firm;
    expect(act({ ...shut, choice: null }, "age").charts).toBeUndefined();
    await expect(
      reload({ ...s, charts: { company: { from: 90, points: [1] } } }),
    ).rejects.toThrow();
  });
});
