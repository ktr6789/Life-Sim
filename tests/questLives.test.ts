import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { mixStories, yearRoll } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
import { kinds } from "../src/quest/projects";
import { scenes } from "../src/quest/scenes";

it("round trips every year of seeded lives with and without a pursuit", async () => {
  const totals = [
    { years: 0, scenes: 0 },
    { years: 0, scenes: 0 },
  ];
  for (const engaged of [0, 1])
    for (let seed = 1; seed <= 16; seed++) {
      let s: Life = act(mixStories(start(seed, "Jo", 18)), "food");
      const checked = async () => {
        const restored = await readBackup(
          new File([await exportBackup(s)], "save.json"),
        );
        expect(restored).toEqual(s);
        s = restored;
      };
      for (let turn = 0; turn < 35 && s.age < s.end; turn++) {
        const choose = (ids: string[], key: string) =>
          ids[Math.floor(yearRoll(s, key) * ids.length)];
        if (engaged && actions(s)["quest:home"]) {
          s = act(s, "quest:home");
          const ids = Object.keys(s.choice!.options);
          const startIds = ids.filter((id) => id.startsWith("quest:start:"));
          const jobs = ids.filter((id) => id === "quest:job");
          const moves = ids.filter(
            (id) =>
              !["quest:quit", "quest:close", "quest:correct"].includes(id),
          );
          const id =
            jobs[0] ??
            (startIds.length
              ? startIds[(seed + turn) % startIds.length]
              : choose(moves, "move")) ??
            "quest:close";
          s = act(s, id);
          await checked();
        }
        const active = !!s.quest?.on;
        const age = s.age;
        for (let n = 0; n < 12 && (s.age === age || s.choice); n++) {
          if (s.age >= s.end) break;
          const ids = Object.keys(s.choice?.options ?? {});
          if (ids[0]?.startsWith("quest:ev:")) {
            if (active || !engaged) totals[engaged].scenes++;
            await checked();
          }
          s = act(s, ids.length ? choose(ids, "answer") : "age");
        }
        if (s.age === age) break;
        if (active || !engaged) totals[engaged].years++;
        await checked();
      }
    }
  console.log("Quest scenes and years (unengaged, active)", totals);
  expect(totals[0].scenes).toBe(0);
  expect(totals[1].scenes).toBeGreaterThan(20);
  expect(kinds).toHaveLength(8);
  expect(Object.keys(scenes)).toHaveLength(72);
}, 90000);
