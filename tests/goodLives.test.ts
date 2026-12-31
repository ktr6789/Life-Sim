import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { mixStories, yearRoll } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
import { kinds } from "../src/good/state";

it("reloads every year, including decisions for a cause and returns decades later", async () => {
  const stats = [
    { years: 0, scenes: 0, later: 0 },
    { years: 0, scenes: 0, later: 0 },
  ];
  for (const engaged of [0, 1]) {
    const count = stats[engaged];
    for (let seed = 1; seed <= 21; seed++) {
      let s: Life = act(mixStories(start(seed, "Jo", 18)), "food");
      const check = async () => {
        const restored = await readBackup(
          new File([await exportBackup(s)], "life.json"),
        );
        expect(restored, "seed " + seed + " age " + s.age).toEqual(s);
        s = restored;
      };
      for (let turn = 0; turn < 40 && s.age < s.end; turn++) {
        const age = s.age;
        if (engaged && actions(s)["good:home"]) {
          if (!s.good) {
            s.cash = 500000;
            const plan = act(s, "good:home");
            const kind = plan.choice?.options["good:start:" + kinds[seed % 7]]
              ? kinds[seed % 7]
              : "kitchen";
            s = act(
              act(plan, "good:start:" + kind),
              "good:why:" +
                kind +
                ":" +
                ["love", "guilt", "applause", "tax"][seed % 4],
            );
          }
          const menu = act(s, "good:home");
          const moves = [
            ...(turn >= 12 && seed % 2 ? ["hand", "statue", "quit"] : []),
            ...(s.good!.strain >= 70 ? ["rest"] : []),
            ...(seed % 4 === 0 ? ["wrong"] : []),
            "work",
            "rest",
            "close",
          ];
          s = act(
            menu,
            "good:" + moves.find((m) => menu.choice?.options["good:" + m]),
          );
          await check();
        }
        const active = !!s.good && !s.good.end;
        if (active || !engaged) count.years++;
        for (
          let n = 0;
          n < 24 && (s.age === age || s.choice) && s.age < s.end;
          n++
        ) {
          const ids = Object.keys(s.choice?.options ?? {});
          if (ids[0]?.startsWith("good:ev:")) {
            if (s.good?.end) count.later++;
            else count.scenes++;
            await check();
          }
          s = act(
            s,
            ids.length
              ? ids[Math.floor(yearRoll(s, "good:test:" + n) * ids.length)]
              : "age",
          );
        }
        await check();
        if (s.age === age) break;
      }
    }
  }
  console.log("Doing good, inactive and active", stats);
  expect(stats[0].scenes + stats[0].later).toBe(0);
  expect(stats[1].scenes).toBeGreaterThan(25);
  expect(stats[1].later).toBeGreaterThan(0);
}, 180000);
