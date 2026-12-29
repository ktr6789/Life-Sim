import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";
import { sandboxCopy, editSandbox } from "../src/sandbox";
import { storySnapshot } from "../src/story";

const original = act(start(42, "Jo", 18), "food");
const edit = {
  cash: 12500,
  fitness: 91,
  energy: 100,
  skill: 0,
  mood: 65,
  promotion: "pass",
} as const;

it("edits stay on a sandbox copy and a promotion override expires on use", () => {
  expect(editSandbox(original, edit)).toBe(original);
  const copy = sandboxCopy(original);
  const changed = editSandbox(copy, edit);
  expect(changed.cash).toBe(12500);
  expect(original.cash).toBe(2400);
  expect(act(original, "raise").rank).toBe(0);
  const promoted = act(JSON.parse(JSON.stringify(changed)), "raise");
  expect(promoted.rank).toBe(1);
  expect(promoted.sandbox?.promotion).toBe("normal");
  expect(actions(promoted).raise).toBeUndefined();
  expect(storySnapshot(promoted).text).toContain("Sandbox");
  expect(storySnapshot(original).text).not.toContain("Sandbox");
});

it("a forced miss still respects the yearly review and pending choices cannot be edited", () => {
  const ready = editSandbox(sandboxCopy(original), {
    ...edit,
    skill: 100,
    promotion: "miss",
  });
  const missed = act(ready, "raise");
  expect(missed.rank).toBe(0);
  expect(missed.sandbox?.promotion).toBe("normal");
  const pending = act(ready, "shelter");
  expect(editSandbox(pending, edit)).toBe(pending);
  expect(act(act(missed, "age"), "raise").rank).toBe(1);
});
it("invalid amounts stay out of saves and a quick start cannot turn a sandbox into standard play", () => {
  const copy = sandboxCopy(original);
  for (const change of [
    { energy: 101 },
    { skill: -1 },
    { cash: 1.5 },
    { cash: Number.MAX_SAFE_INTEGER },
    { fitness: NaN },
  ]) {
    expect(editSandbox(copy, { ...edit, ...change })).toBe(copy);
  }
  const newLife = act(sandboxCopy(start(42, "Jo")), "skipSchool");
  expect(newLife.sandbox).toBeTruthy();
});
