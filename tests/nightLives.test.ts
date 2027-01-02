import { expect, it } from "vitest";
import { act, actions, netWorth, start, type Life } from "../src/life";
import { scenes } from "../src/nights/scenes";
import { kindIds } from "../src/nights/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, yearRoll } from "../src/storyMix";

// Seeded lives that work nights, pressing things at random, with the switch going on and off,
// saved and reloaded every year and inside every scene.
const seen = new Set<string>();
const ends = new Set<string>();
const kinds = new Set<string>();
let heirs = 0;
async function live(seed: number) {
  // Small seeds next to each other roll alike.
  let s: Life = act(
    mixStories(start((seed * 2654435761) >>> 0, "Jo", 18)),
    ["trade", "food", "tech"][seed % 3],
  );
  s.nsfw = true;
  s.cash += seed % 2 ? 60000 : 500;
  if (seed % 3) s.memories.push("child:arrival:18", "child:name:Kit");
  const check = async () => {
    const back = await readBackup(
      new File([await exportBackup(s)], "life.json"),
    );
    expect(back, `seed ${seed} age ${s.age}`).toEqual(s);
    expect(Number.isFinite(netWorth(s))).toBe(true);
    expect(s.log.every((e) => e.text.trim())).toBe(true);
    s = back;
  };
  const press = (id: string) => {
    const next = act(s, id);
    expect(next, `seed ${seed} age ${s.age} ${id}`).not.toBe(s);
    s = next;
  };
  const pick = (ids: string[], tag: string) =>
    ids[Math.floor(yearRoll(s, "night:test:" + tag) * ids.length)];
  // Read afresh each time, because pressing something changes it.
  const shown = () => s.choice?.options ?? {};
  for (let turn = 0; turn < 90 && s.age < s.end; turn++) {
    const age = s.age;
    for (let n = 0; n < 40 && (s.age === age || s.choice); n++) {
      if (s.age >= s.end) break;
      if (s.choice) {
        // Now and then somebody turns the switch off with something open, and on again later.
        if (n % 5 === 1 && yearRoll(s, "night:test:flip" + n) < 0.12) {
          press("toggle");
          await check();
          continue;
        }
        const ids = Object.keys(shown());
        const mine = ids[0]?.startsWith("nights:ev:");
        if (mine) seen.add(ids[0].slice(9, ids[0].lastIndexOf(":")));
        const quiet = ids.filter((k) =>
          /(:back|:later|:keep|:no|:leave|:refuse|:pass|:decline|:wait|:close)$/.test(
            k,
          ),
        );
        press(pick(mine || !quiet.length ? ids : quiet, "a" + n));
        if (mine) await check();
        continue;
      }
      if (!s.nsfw && yearRoll(s, "night:test:on" + n) < 0.3) press("toggle");
      // A few visits a year. Endings are left until later so that there’s something to end.
      if (n < 4 && actions(s)["nights:home"]) {
        press("nights:home");
        for (let deep = 0; deep < 4 && s.choice; deep++) {
          const finishing = turn > 12 + ((seed * 7) % 45);
          const ids = Object.entries(shown())
            .filter(
              ([k, text]) =>
                !/nights:(close|open:home)$/.test(k) &&
                (finishing || !/ · finish|for good/.test(text)),
            )
            .map(([k]) => k);
          if (!ids.length) break;
          const kind = kindIds[seed % kindIds.length];
          press(
            ids.find((k) => k === "nights:start:" + kind) ??
              pick(ids, "b" + n + deep),
          );
          if (Object.keys(shown())[0]?.startsWith("nights:do:rule")) break;
        }
        if (Object.hasOwn(shown(), "nights:close")) press("nights:close");
        continue;
      }
      press("age");
    }
    if (s.nights) kinds.add(s.nights.kind);
    if (s.nights?.end) ends.add(s.nights.end.how);
    await check();
    if (s.age === age) break;
  }
  if (s.age >= s.end) {
    expect(s.nights?.held ?? 0).toBe(0);
    const next = act(s, "continueChild");
    if (next !== s) {
      s = next;
      expect(s.nights).toBeUndefined();
      heirs++;
      await check();
      for (let n = 0; n < 60 && s.age < next.age + 3 && s.age < s.end; n++)
        press(s.choice ? Object.keys(shown())[0] : "age");
      await check();
    }
  }
}
it("survives reloading in every year of many lives", async () => {
  for (let seed = 1; seed <= 8; seed++) await live(seed);
  console.log(
    `${seen.size} of ${Object.keys(scenes).length} scenes, kinds ${[...kinds]}, endings ${[...ends]}, ${heirs} heirs`,
  );
  // Chosen paths rest on Normal too, after a few full years (D143).
  expect(seen.size).toBeGreaterThan(25);
  expect(kinds.size).toBe(5);
  expect(ends.size).toBeGreaterThan(2);
}, 120000);
