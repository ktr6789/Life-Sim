import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { familyNotice } from "../src/relationships/parentCare";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
function family(age = 45, ...extra: string[]) {
  const s = act(start(40, "Jo", 18), "food");
  s.age = age;
  s.energy = 40;
  s.memories.push("child:arrival:30", ...extra);
  return s;
}
const birthday = (s: Life) => act({ ...s, choice: null }, "age");
const journal = (s: Life) =>
  s.log
    .filter((e) => e.age === s.age)
    .map((e) => e.text)
    .join("\n");

it("stops a skip for a conversation without taking over a birthday or penalising silence", async () => {
  const s = family(44);
  const next = act(s, "skipYears");
  expect(next.age).toBe(45);
  expect(next.choice).toEqual(act(s, "age").choice);
  expect(journal(next)).toContain("choir");
  const open = act({ ...next, choice: null }, "teen:child");
  expect(open.choice?.title).toContain("choir");
  expect(act(open, "age")).toBe(open);
  const later = act(await resume(open), "teen:later");
  expect(actions(later)["teen:child"]).toBeTruthy();
  const missed = act(later, "age");
  expect(actions({ ...missed, choice: null })["teen:child"]).toBeUndefined();
  expect(missed).toEqual(act({ ...next, choice: null }, "age"));
  expect(journal(birthday(missed))).not.toContain("choir");
});

it("keeps a reply through separation, a second child's question and adulthood", async () => {
  const open = act(
    family(
      45,
      "second:arrival:32",
      "child:stories:41",
      "second:build:44",
      "peer:end",
    ),
    "teen:child",
  );
  expect(open.choice?.text).toContain("stories");
  expect(await resume(open)).toEqual(open);
  const done = act(open, "teen:child:join");
  expect(done.energy).toBe(20);
  expect(actions(done)["teen:child"]).toBeUndefined();
  expect(storySnapshot(done).text).toContain("last rehearsal");
  const next = act(
    { ...birthday(await resume(done)), choice: null },
    "skipYears",
  );
  expect(next.age).toBe(47);
  expect(journal(next)).toContain("duet");
  expect(journal(next)).toContain("race");
  const other = act({ ...next, choice: null }, "teen:second");
  expect(other.choice?.text).toContain("projects");
  expect(other.choice?.text).not.toContain("choir");
  const second = act(other, "teen:second:leave");
  const echo = birthday(birthday(second));
  expect(journal(echo)).toContain("bike");
  const adult = birthday(birthday(echo));
  expect(journal(adult)).toContain("two tickets");
  const story = storySnapshot(await resume(adult)).text;
  expect(story).toContain("two tickets");
  expect(story).toContain("bike");
  expect(journal(adult)).not.toContain("  ");
  const heir = act({ ...adult, end: adult.age, choice: null }, "continueChild");
  expect(heir.age).toBe(21);
  expect(heir.memories.some((k) => k.startsWith("teen:"))).toBe(false);
});

it("offers two free answers even after adopting at thirteen with no energy left at fifteen", async () => {
  const s = { ...act(start(41, "Jo", 18), "food"), age: 42, energy: 80 };
  const prepared = act(act(s, "adopt"), "adopt:prepare");
  const adopted = act(
    act({ ...birthday(prepared), choice: null }, "adopt"),
    "adopt:solo",
  );
  const teen = { ...birthday(birthday(adopted)), choice: null, energy: 0 };
  const open = act(teen, "teen:child");
  expect(open.choice?.text).toContain("20 energy");
  expect(open.choice?.options["teen:child:join"]).toBeUndefined();
  expect(act(open, "teen:child:join")).toBe(open);
  const leave = act(await resume(open), "teen:child:leave");
  const pause = act(open, "teen:child:pause");
  expect(leave.energy).toBe(0);
  expect(pause.energy).toBe(0);
  expect(journal(birthday(birthday(leave)))).not.toEqual(
    journal(birthday(birthday(pause))),
  );
});

it("keeps a bereavement notice and waits for another decision to close", async () => {
  const parent = family(44);
  parent.people.dad.lostAt = 45;
  const loss = await resume(act(parent, "age"));
  expect(familyNotice(loss)?.text).toContain("Dad");
  expect(journal(loss)).toContain("choir");
  const care = act({ ...loss, choice: null }, "dad:arrange");
  expect(care.choice).toBeTruthy();
  expect(act(care, "teen:child")).toBe(care);
  const settled = act(care, Object.keys(care.choice!.options)[0]);
  expect(actions(settled)["teen:child"]).toBeTruthy();
});

it("accepts an older child without history and rejects malformed or conflicting replies", async () => {
  const old = family(50);
  for (const rank of [0, 1, 2, 3]) {
    const saved = { ...old, rank };
    expect(await resume(saved)).toEqual(saved);
    expect(birthday(await resume(saved))).toEqual(birthday(saved));
  }
  expect(actions(old)["teen:child"]).toBeUndefined();
  expect(journal(birthday(old))).not.toContain("two tickets");
  for (const keys of [
    ["teen:child:what"],
    ["teen:second:join"],
    ["teen:child:leave", "teen:child:pause"],
  ]) {
    await expect(resume(family(45, ...keys))).rejects.toThrow();
  }
});
