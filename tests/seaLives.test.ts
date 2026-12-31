import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { mixStories, yearRoll } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
import { kinds } from "../src/sea/state";

it("reloads every year, including decisions at sea and returns decades later", async () => {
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
        if (engaged && actions(s)["sea:home"]) {
          if (!s.sea)
            s = act(
              act(s, "sea:home"),
              "sea:join:" + kinds[seed % kinds.length],
            );
          for (const move of [
            "up",
            "buy",
            "fleet",
            ...(turn === 13 && seed % 2 ? ["quit"] : []),
            ...(s.sea!.hull < 38 ? ["yard"] : []),
            ...(seed % 3 ? ["long"] : []),
            "short",
            "close",
          ]) {
            if (!actions(s)["sea:home"]) break;
            const menu = act(s, "sea:home");
            const id = "sea:" + move;
            if (menu.choice?.options[id]) s = act(menu, id);
            if (s.sea!.last === age || s.choice) break;
          }
          await check();
        }
        const active = !!s.sea && !s.sea.end;
        if (active || !engaged) count.years++;
        for (
          let n = 0;
          n < 24 && (s.age === age || s.choice) && s.age < s.end;
          n++
        ) {
          const ids = Object.keys(s.choice?.options ?? {});
          if (ids[0]?.startsWith("sea:ev:")) {
            if (s.sea?.end) count.later++;
            else count.scenes++;
            await check();
          }
          s = act(
            s,
            ids.length
              ? ids[Math.floor(yearRoll(s, "sea:test:" + n) * ids.length)]
              : "age",
          );
        }
        await check();
        if (s.age === age) break;
      }
    }
  }
  console.log("At sea, ashore and active", stats);
  expect(stats[0].scenes + stats[0].later).toBe(0);
  expect(stats[1].scenes).toBeGreaterThan(25);
  expect(stats[1].later).toBeGreaterThan(0);
}, 180000);
