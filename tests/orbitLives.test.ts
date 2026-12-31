import { describe, expect, it } from "vitest";
import { act, actions, netWorth, start, type Life } from "../src/life";
import { scenes } from "../src/orbit/scenes";
import { giveUpWork } from "../src/orbit/effects";
import { begin, setPost } from "../src/orbit/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, yearRoll } from "../src/storyMix";

// Seeded lives that press this path at random, saved and reloaded each year and inside every scene.
const seen = new Set<string>();
const ends = new Set<string>();
const trips = new Set<string>();
async function live(seed: number) {
  // Small seeds next to each other roll alike.
  let s: Life = act(
    mixStories(start((seed * 2654435761) >>> 0, "Jo", 18)),
    ["trade", "food", "tech"][seed % 3],
  );
  s.cash += seed % 2 ? 60000 : 500;
  if (seed % 3) s.memories.push("child:arrival:18", "child:name:Kit");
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
    ids[Math.floor(yearRoll(s, "orbit:test:" + tag) * ids.length)];
  const shown = () => s.choice?.options ?? {};
  // Half of them keep at it. The other half press whatever’s there.
  const want =
    seed % 2 || seed % 3 === 0 ? ["go", "seat", "apply", "ready", "train"] : [];
  for (let turn = 0; turn < 90 && s.age < s.end; turn++) {
    const age = s.age;
    // Getting in is rare, so one in three is let in by the back door.
    if (age === 25 && seed % 3 === 0) {
      begin(s);
      giveUpWork(s);
      setPost(s, "corps");
      s.choice = null;
    }
    for (let n = 0; n < 60 && (s.age === age || s.choice); n++) {
      if (s.age >= s.end) break;
      if (s.choice) {
        const ids = Object.keys(shown());
        const mine = ids[0].startsWith("orbit:ev:");
        if (mine) {
          seen.add(ids[0].slice(9, ids[0].lastIndexOf(":")));
          if (n % 2) await check();
        }
        const quiet = ids.filter((k) =>
          /(:back|:later|:keep|:no|:refuse|:pass|:decline|:wait|:close)$/.test(
            k,
          ),
        );
        press(pick(mine || !quiet.length ? ids : quiet, "a" + n));
        continue;
      }
      if (n < 5 && actions(s)["orbit:home"]) {
        press("orbit:home");
        for (let deep = 0; deep < 3 && s.choice; deep++) {
          const finishing = turn > 14 + ((seed * 7) % 40);
          const ids = Object.entries(shown())
            .filter(
              ([k, text]) =>
                k !== "orbit:close" &&
                (finishing || !/ · finish|for good|Hand in/.test(text)),
            )
            .map(([k]) => k);
          if (!ids.length || ids[0].startsWith("orbit:ev:")) break;
          press(
            want.map((k) => "orbit:do:" + k).find((k) => ids.includes(k)) ??
              pick(ids, "b" + n + deep),
          );
        }
        if (Object.hasOwn(shown(), "orbit:close")) press("orbit:close");
        continue;
      }
      // Whatever else a life gets up to.
      const rest = Object.keys(actions(s)).filter((k) =>
        /^(date|apply|raise|gym|service:home|sea:home|good:home|quest:home|eye:home|market:home|nights:home|vote|run)$/.test(
          k,
        ),
      );
      if (n < 12 && rest.length) {
        const id = pick(rest, "c" + n);
        const next = act(s, id);
        if (next !== s) s = next;
        continue;
      }
      press("age");
    }
    for (const t of s.orbit?.trips ?? []) trips.add(t.kind);
    if (s.orbit?.end) ends.add(s.orbit.end.how);
    await check();
    expect(s.age, `seed ${seed} stuck at ${age}`).toBeGreaterThan(age);
  }
  expect(s.age).toBe(s.end);
  expect(s.orbit?.aboard).toBeUndefined();
  const next = act(s, "continueChild");
  if (next !== s) {
    s = next;
    expect(s.orbit).toBeUndefined();
    await check();
  }
}
describe("many lives", () => {
  it("survive reloading in every year", async () => {
    for (let seed = 1; seed <= 7; seed++) await live(seed);
    console.log(
      `${seen.size} of ${Object.keys(scenes).length} scenes, trips ${[...trips]}, endings ${[...ends]}`,
    );
    expect(seen.size).toBeGreaterThan(45);
    expect(trips.has("orbit") && trips.has("ice")).toBe(true);
    expect(ends.size).toBeGreaterThan(2);
  }, 60000);
});
