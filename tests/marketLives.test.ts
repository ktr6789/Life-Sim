import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, roll, yearRoll } from "../src/storyMix";
import { marketStories } from "../src/market/story";

it("reloads every year of lives that play the markets at random, and leaves everybody else alone", async () => {
  const count = { years: 0, scenes: 0, later: 0, quietYears: 0, others: 0 };
  const seen = new Set<string>();
  const ends = new Set<string>();
  let children = 0;
  for (let seed = 1; seed <= 36; seed++) {
    const engaged = seed % 3 !== 0;
    let s: Life = act(mixStories(start(seed * 31, "Jo", 18)), "food");
    const check = async () => {
      const again = await readBackup(
        new File([await exportBackup(s)], "life.json"),
      );
      expect(again, `seed ${seed} age ${s.age}`).toEqual(s);
      s = again;
    };
    while (s.age < s.end) {
      const age = s.age;
      if (engaged && !s.choice && actions(s)["market:home"]) {
        // Enough money to get into trouble with.
        if (s.cash < 3000 && seed % 2) s.cash += 9000;
        s = act(s, "market:home");
        for (let n = 0; n < 16 && s.choice; n++) {
          const all = Object.keys(s.choice.options);
          // Leaving is rare, or nobody would get far enough to test anything else.
          const keys = all.filter(
            (k) =>
              !/^market:(end|own|shut|take)/.test(k) ||
              roll(seed + age, k) < 0.03,
          );
          const list = keys.length ? keys : all;
          const climb = list.find((k) => k.startsWith("market:rank"));
          const next = act(
            s,
            climb ?? list[Math.floor(yearRoll(s, "test:" + n) * list.length)],
          );
          expect(next, `seed ${seed} age ${age} ${list}`).not.toBe(s);
          s = next;
        }
        // Close whatever’s open, a screen at a time.
        for (let n = 0; n < 5 && s.choice; n++) {
          const keys = Object.keys(s.choice.options);
          const back = ["close", "home", "see"]
            .map((k) => keys.find((id) => id.startsWith("market:" + k)))
            .find((k) => k);
          if (!back) break;
          s = act(s, back);
        }
      }
      if (engaged) count.years++;
      else count.quietYears++;
      for (let n = 0; n < 40 && s.age === age; n++) {
        const keys = Object.keys(s.choice?.options ?? {});
        s = act(
          s,
          keys.length
            ? keys[Math.floor(yearRoll(s, "answer:" + n) * keys.length)]
            : "age",
        );
      }
      await check();
      for (let n = 0; n < 40 && s.choice && s.age < s.end; n++) {
        const keys = Object.keys(s.choice.options);
        const event = keys[0].startsWith("market:ev:");
        if (event) {
          seen.add(keys[0].split(":")[2]);
          if (!engaged) count.others++;
          else if (s.market!.end) count.later++;
          else count.scenes++;
        }
        const next = act(
          s,
          keys[Math.floor(yearRoll(s, "reply:" + n) * keys.length)],
        );
        if (event) {
          expect(next, `${seed} ${keys}`).not.toBe(s);
          s = next;
          await check();
        } else s = next === s ? act(s, keys[0]) : next;
      }
      if (s.age === age)
        throw Error(
          `Stuck · ${seed} at ${age} · ${JSON.stringify(s.choice)} · ${s.cash}`,
        );
      if (s.log.length > 120) s.log = s.log.slice(-80);
    }
    if (engaged && s.market) {
      expect(s.market.pot + s.market.clients + s.market.short).toBe(0);
      expect(marketStories(s).join(" ")).not.toMatch(/undefined|NaN/);
      ends.add(s.market.end ?? "died trading");
    }
    const heir = act(s, "continueChild");
    if (heir !== s) {
      children++;
      expect(heir.market).toBeUndefined();
      s = heir;
      await check();
    }
  }
  console.log("Markets", count, [...seen].sort(), [...ends].sort(), children);
  expect(count.others).toBe(0);
  // Chosen paths rest on Normal too, after a few full years (D143).
  expect(count.scenes).toBeGreaterThan(45);
  expect(count.later).toBeGreaterThan(0);
  expect(seen.size).toBeGreaterThan(10);
  expect(ends.size).toBeGreaterThan(3);
}, 60000);
