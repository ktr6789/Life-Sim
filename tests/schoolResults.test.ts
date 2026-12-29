import { it, expect } from "vitest";
import { start, act, actions, nextRole, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
function high() {
  let s = act(start(42, "Jo"), "startSchool");
  for (const id of ["map", "team", "coding"]) {
    while (!s.choice) s = act(s, "age");
    s = act(s, id);
  }
  return s;
}
function finish(s: Life, study = false) {
  while (s.age < 18) {
    if (s.choice) s = act(s, s.age === 15 ? "shifts" : "fairGame");
    if (study) s = act(s, "study");
    s = act(s, "age");
  }
  return s;
}
it("a sustained subject focus and revision can earn one scholarship and advanced standing", () => {
  const s = high();
  const options = act(s, "subjects");
  const selected = act(JSON.parse(JSON.stringify(options)), "focus:tech");
  expect(selected.energy).toBe(s.energy);
  expect(actions(selected).subjects).toBeUndefined();
  const results = finish(selected, true);
  expect(results.report!.tech).toBeGreaterThanOrEqual(80);
  expect(results.choice?.text).toContain("$1,800");
  const engineer = act(results, "tech");
  expect(engineer.cash).toBe(4200);
  expect(nextRole(engineer)?.qualifyAt).toBe(21);
  const twenty = act(act(engineer, "age"), "age");
  const qualified = act(act(twenty, "decline"), "age");
  expect(qualified.job).toBe("Junior developer");
  expect(act(qualified, "age").rank).toBe(1);
  expect(storySnapshot(qualified).text).toContain("scholarship");
  expect(act(results, "trade").cash).toBe(2400);
});
it("switching electives preserves earlier marks, with no invented credit on a quick start", () => {
  const first = act(act(high(), "subjects"), "focus:trade");
  const next = act(first, "age");
  const switched = act(act(next, "subjects"), "focus:food");
  const last = act(switched, "age");
  expect(last.report!.food).toBeGreaterThan(next.report!.food);
  expect(last.report!.trade).toBeGreaterThanOrEqual(next.report!.trade);
  const normal = finish(high());
  expect(act(normal, "food").cash).toBe(2400);
  const quick = act(start(42, "Jo", 18), "tech");
  expect(quick.report).toBeUndefined();
  expect(nextRole(quick)?.qualifyAt).toBe(22);
});
