import { expect, it } from "vitest";
import { act, actions, netWorth, start, type Life } from "../src/life";
import { scenes } from "../src/rich/scenes";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, yearRoll } from "../src/storyMix";

// Seeded rich lives, pressing things at random, saved and reloaded every year and inside every scene.
const seen = new Set<string>();
const ends = new Set<string>();
let inherited = 0;
async function live(seed: number) {
  // Small seeds next to each other roll alike.
  let s: Life = act(
    mixStories(start((seed * 2654435761) >>> 0, "Jo", 18)),
    "food",
  );
  const check = async () => {
    const back = await readBackup(
      new File([await exportBackup(s)], "life.json"),
    );
    expect(back, `seed ${seed} age ${s.age}`).toEqual(s);
    expect(Number.isFinite(netWorth(s))).toBe(true);
    s = back;
  };
  const press = (id: string) => {
    const next = act(s, id);
    expect(next, `seed ${seed} age ${s.age} ${id}`).not.toBe(s);
    s = next;
  };
  const pick = (ids: string[], tag: string) =>
    ids[Math.floor(yearRoll(s, "rich:test:" + tag) * ids.length)];
  // Read afresh each time, because pressing something changes it.
  const shown = () => s.choice?.options ?? {};
  s.cash += [5e6, 6e7, 3e7, 9e7][seed % 4];
  if (seed % 3) s.memories.push("child:arrival:18", "child:name:Kit");
  for (let turn = 0; turn < 90 && s.age < s.end; turn++) {
    const age = s.age;
    for (let n = 0; n < 40 && (s.age === age || s.choice); n++) {
      if (s.age >= s.end) break;
      if (s.choice) {
        const ids = Object.keys(s.choice.options);
        const mine = ids[0]?.startsWith("rich:ev:");
        if (mine) seen.add(ids[0].split(":")[2]);
        const quiet = ids.filter((k) =>
          /(:back|:later|:keep|:no|:leave|:refuse|:pass|:decline|:wait|:close)$/.test(
            k,
          ),
        );
        press(pick(mine || !quiet.length ? ids : quiet, "a" + n));
        if (mine) await check();
        continue;
      }
      // A few visits a year. Endings are left until later so that there’s something to end.
      if (n < 4 && actions(s)["rich:home"]) {
        press("rich:home");
        const open = pick(
          Object.keys(shown()).filter((k) => k !== "rich:close"),
          "b" + n,
        );
        press(open);
        const finishing = turn < 15 + ((seed * 7) % 60);
        const deals = Object.entries(shown()).filter(
          ([, text]) => !(finishing && / · finish$/.test(text)),
        );
        if (deals.length)
          press(
            pick(
              deals.map((d) => d[0]),
              "c" + n,
            ),
          );
        if (Object.hasOwn(shown(), "rich:close")) press("rich:close");
        continue;
      }
      press("age");
    }
    if (s.rich?.end) ends.add(s.rich.end.how);
    await check();
    if (s.age === age) break;
  }
  if (s.age >= s.end) {
    expect(Object.keys(s.rich?.own ?? {})).toEqual([]);
    const next = act(s, "continueChild");
    if (next !== s) {
      s = next;
      if (s.rich) inherited++;
      await check();
      for (let n = 0; n < 60 && s.age < next.age + 4 && s.age < s.end; n++)
        press(s.choice ? Object.keys(s.choice.options)[0] : "age");
      await check();
    }
  }
}
it("survives reloading in every year of many rich lives", async () => {
  for (let seed = 1; seed <= 14; seed++) await live(seed);
  console.log(
    `${seen.size} of ${Object.keys(scenes).length} scenes, endings ${[...ends]}, ${inherited} heirs`,
    Object.keys(scenes)
      .filter((k) => !seen.has(k))
      .join(" "),
  );
  expect(seen.size).toBeGreaterThan(40);
  expect(ends.size).toBeGreaterThan(2);
}, 120000);
