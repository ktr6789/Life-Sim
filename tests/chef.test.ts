import { it, expect } from "vitest";
import { start, act, actions, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
const life = (seed = 7, age = 18): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  age,
  end: 99,
  energy: 85,
  cash: 12000,
  choice: null,
});
function pick(s: Life, ...keys: string[]) {
  for (const key of keys) {
    const next = act(s, "chef:" + key);
    expect(next !== s, key + " " + s.choice?.title).toBe(true);
    s = next;
  }
  return s;
}
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("learns on pots and can back out without spending", async () => {
  const s = pick(
    life(),
    "home",
    "join:pots",
    "home",
    "style",
    "back",
    "style",
    "style:0",
    "home",
    "dish",
    "dish:1",
  );
  expect(s.energy).toBe(65);
  expect(s.chef?.dish).toBe(1);
  expect(await restore(s)).toEqual(s);
});
