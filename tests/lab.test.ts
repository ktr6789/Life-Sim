import { it, expect } from "vitest";
import { start, act, actions, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
const life = (seed = 7): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  age: 35,
  end: 90,
  energy: 85,
  cash: 12000,
  choice: null,
});
function pick(s: Life, ...keys: string[]) {
  for (const key of keys) {
    const next = act(s, "lab:" + key);
    expect(next !== s, key + " " + s.choice?.title).toBe(true);
    s = next;
  }
  return s;
}
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("enters at 18 and keeps the question",async()=>{
 const s={...life(), age:18};
 expect(actions(s)["lab:home"]).toBe("Science");
 const a=pick(s,"home","field:sea","back","field:sea","join:shed:sea");
 expect(a.lab?.field).toBe("sea");
 expect(await restore(a)).toEqual(a)
})

