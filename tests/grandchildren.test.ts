import { expect, it } from "vitest";
import { act, actions, monthlyBalance, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { childInfo } from "../src/relationships/parenting";
import { grandchild } from "../src/relationships/grandchildren";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const texts = (s: Life) => s.log.map((e) => e.text).join("\n");

// Seed 40: the first child becomes a parent at 32.
function family(change: Partial<Life> = {}, ...memories: string[]): Life {
  const s = act(start(40, "Jo", 18), "food");
  s.age = 61;
  s.energy = 85;
  s.mood = 50;
  s.memories.push("child:arrival:30", ...memories);
  return { ...s, ...change };
}
const grandparent = (...memories: string[]) =>
  act(family({}, ...memories), "age");

it("a grown child has a baby at a seeded age and the skip stops for it", async () => {
  const s = family();
  expect(childInfo(s)!.age).toBe(31);
  expect(grandchild(s, "child")).toBeNull();
  const born = act(s, "age");
  const baby = grandchild(born, "child")!;
  expect(baby).toMatchObject({ age: 0, parent: childInfo(s)!.name });
  expect(texts(born)).toContain("You have a grandchild");
  expect(await resume(born)).toEqual(born);
  expect(act(family({ age: 58 }), "skipYears").age).toBe(62);
  expect(storySnapshot(born).text).toContain("Grandchild · " + baby.name);
  expect(texts(act(born, "age")).match(/You have a grandchild/g)).toHaveLength(
    1,
  );
});

it("old saves catch up until a child turns 40 and some children stay child-free", () => {
  const older = act(family({ age: 67 }), "age");
  expect(grandchild(older, "child")?.age).toBe(0);
  expect(grandchild(act(family({ age: 70 }), "age"), "child")).toBeNull();
  let families = 0;
  for (let seed = 0; seed < 64; seed++) {
    let s: Life = { ...family(), seed };
    s.age = 57;
    for (; s.age < 65;) s = act({ ...s, choice: null, cash: 90000 }, "age");
    if (grandchild(s, "child")) families++;
  }
  expect(families).toBe(48);
});

it("one visit a year costs 20 energy and can pass on what a parent taught you", async () => {
  const s = { ...grandparent("dad:cook"), age: 70, choice: null };
  expect(actions(s)["grand:child"]).toContain("Visit");
  const plan = await resume(act(s, "grand:child"));
  expect(plan.choice?.options["grand:child:dumplings"]).toBeTruthy();
  expect(plan.choice?.options["grand:child:boats"]).toBeUndefined();
  expect(act(plan, "grand:child:boats")).toBe(plan);
  expect(act(plan, "grand:later").energy).toBe(s.energy);
  const cooked = act(plan, "grand:child:dumplings");
  expect(cooked.energy).toBe(s.energy - 20);
  expect(cooked.mood).toBe(s.mood + 5);
  expect(storySnapshot(await resume(cooked)).text).toContain(
    "You taught them the family dumplings.",
  );
  expect(
    act({ ...cooked, cash: 0 }, "grand:child").choice?.options,
  ).toBeUndefined();
  expect(actions({ ...s, energy: 15, cash: 0 })["grand:child"]).toBe(undefined);
});

it("Fridays are remembered at six and need the energy", () => {
  const s = { ...grandparent(), age: 64, choice: null };
  const tired = act({ ...s, energy: 25 }, "grand:child");
  expect(tired.choice?.options["grand:child:fridays"]).toBeUndefined();
  expect(tired.choice?.text).toContain("Fridays take 40 energy");
  const minded = act(act(s, "grand:child"), "grand:child:fridays");
  expect(minded.energy).toBe(s.energy - 40);
  const later = act({ ...minded, age: 67, choice: null }, "age");
  expect(texts(later)).toContain("drew you");
  const declined = act({ ...s, age: 67 }, "age");
  expect(texts(declined)).not.toContain("drew you");
});

it("a savings tin costs $1,000 once, even after a visit, and opens at 18", () => {
  const s = { ...grandparent(), age: 70, choice: null, cash: 5000 };
  const visited = act(act(s, "grand:child"), "grand:child:stories");
  const saved = act(act(visited, "grand:child"), "grand:child:tin");
  expect(saved.cash).toBe(4000);
  expect(saved.energy).toBe(visited.energy);
  expect(actions(saved)["grand:child"]).toBeUndefined();
  const grown = act({ ...saved, age: 79, end: 95 }, "age");
  expect(texts(grown)).toContain("opened the biscuit tin");
  expect(storySnapshot(grown).text).toContain("bought their first guitar");
});

it("continuing as your child brings the grandchild along with their name and age", async () => {
  const s = grandparent("will:child");
  const baby = grandchild(s, "child")!;
  s.age = s.end = 76;
  s.choice = null;
  const heir = await resume(act(s, "continueChild"));
  expect(childInfo(heir)).toMatchObject({ name: baby.name, age: 14 });
  expect(texts(heir)).toContain(`raising ${baby.name} together`);
  // $350 for the child, and 15% more on food, clothes and fun.
  expect(monthlyBalance(heir)).toBe(
    monthlyBalance({ ...heir, memories: [] }) - 350 - 250,
  );
  expect(actions(heir).child).toContain(baby.name);
  const childless = family({ age: 76, end: 76 });
  expect(childInfo(act(childless, "continueChild"))).toBeNull();
});
