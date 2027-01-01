import { it, expect } from "vitest";
import { start, act, actions, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
const life = (seed = 7,age=18): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  age, end: 99, energy: 85, cash: 12000, choice: null,
});
function pick(s: Life, ...keys: string[]) {
  for (const key of keys) {
    const next = act(s, "odd:" + key);
    expect(next !== s, key + " " + s.choice?.title).toBe(true);
    s = next;
  }
  return s;
}
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("takes a late apprentice and charges before offering the shift", async () => {
 const s=life(7,60);
 expect(actions(s)["odd:home"]).toBe("Odd trades");
 const a=pick({...s,energy:25},"home","join:auction","home","shift");
 expect(a.energy).toBe(0);
 expect(a.cash).toBe(11400);
 expect(await restore(a)).toEqual(a);
});
