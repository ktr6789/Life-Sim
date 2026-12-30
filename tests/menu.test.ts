import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const texts = (s: Life) => s.log.map((e) => e.text).join("\n");
function cook(change: Partial<Life> = {}): Life {
  const s = act(start(42, "Jo", 18), "food");
  return { ...s, age: 26, rank: 1, cash: 9000, choice: null, ...change };
}
const serve = (s: Life, id: string) => act(act(s, "menu"), "menu:" + id);
const birthday = (s: Life) => act({ ...s, choice: null }, "age");

it("only a promoted, working café cook with energy gets the board", () => {
  expect(actions(cook()).menu).toBe("A gap on the specials board");
  for (const change of [
    { rank: 0 },
    { track: "tech" as const },
    { energy: 19 },
    { age: 65, job: "Retired" },
  ])
    expect(actions(cook(change)).menu).toBeUndefined();
});

it("earlier memories put their own dishes on offer first", async () => {
  const plain = act(cook(), "menu");
  expect(Object.keys(plain.choice!.options)).toEqual([
    "menu:soup",
    "menu:toast",
    "menu:pie",
    "menu:later",
  ]);
  expect(act(plain, "menu:dumplings")).toBe(plain);
  const memories = [...cook().memories, "dad:cook", "fairFood"];
  const open = await resume(act(cook({ memories }), "menu"));
  expect(Object.keys(open.choice!.options).slice(0, 2)).toEqual([
    "menu:dumplings",
    "menu:toastie",
  ]);
  const later = act(open, "menu:later");
  expect(later.memories).toEqual(memories);
  expect(actions(later).menu).toBeDefined();
});

it("a dish costs energy once a year and its story arrives next birthday", async () => {
  const s = cook({ mood: 50 });
  const done = await resume(serve(s, "soup"));
  expect([done.energy, done.mood, done.cash]).toEqual([
    s.energy - 20,
    56,
    s.cash,
  ]);
  expect(actions(done).menu).toBeUndefined();
  const next = birthday(done);
  const same = birthday({ ...done, memories: s.memories });
  expect(next.skill - same.skill).toBe(3);
  expect(texts(next)).toContain("named your soup Gary");
  expect(texts(birthday(next)).match(/named your soup Gary/g)).toHaveLength(1);
  expect(texts(birthday({ ...done, track: "tech" }))).not.toContain("Gary");
});

it("the dumpling story follows whether the parent is alive", () => {
  const s = cook();
  s.memories.push("mum:cook");
  const done = serve(s, "dumplings");
  expect(texts(birthday(done))).toContain("Your mum came in");
  done.people.mum.lostAt = 26;
  const after = texts(birthday(done));
  expect(after).toContain("who taught you");
  expect(after).not.toContain("Your mum came in");
});

it("a dish in the last working year leaves no result behind", () => {
  const s = cook({ age: 64 });
  s.end = 80;
  expect(act(s, "menu").choice!.text).toContain("before the reviews");
  expect(texts(birthday(serve(s, "pie")))).not.toContain("truck driver");
});

it("the third dish pays for one booklet and closes the board", async () => {
  let s = cook();
  for (const id of ["soup", "toast", "pie"]) {
    s = { ...s, energy: 100, choice: null, used: [] };
    const cash = s.cash;
    s = serve(s, id);
    expect(s.cash - cash).toBe(id === "pie" ? 500 : 0);
    s = { ...s, age: s.age + 1 };
  }
  s = await resume({ ...s, energy: 100, used: [] });
  expect(actions(s).menu).toBeUndefined();
  expect(s.memories.filter((m) => m === "menu:book")).toHaveLength(1);
  const story = JSON.stringify(storySnapshot(s));
  expect(story).toContain("Soup with no name, Burnt toast ice cream");
  expect(story).toContain("recipe booklet");
});
