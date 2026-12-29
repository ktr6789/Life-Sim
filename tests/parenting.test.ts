import { expect, it } from "vitest";
import { act, actions, monthlyBalance, start, type Life } from "../src/life";
import { storySnapshot } from "../src/story";

function couple() {
  let s = act(act(act(start(42, "Jo", 18), "food"), "age"), "date");
  s.age = 28;
  return s;
}
function resume(s: Life): Life {
  return JSON.parse(JSON.stringify(s));
}
function family() {
  const plan = act(couple(), "family");
  expect(plan.choice?.options["child:welcome"]).toBeTruthy();
  return act(resume(plan), "child:welcome");
}
function year(s: Life) {
  let next = act(s, "age");
  while (next.choice) next = act(next, Object.keys(next.choice.options)[0]);
  return next;
}

it("planning is optional, mutual and free to reconsider", () => {
  const s = couple();
  expect(act(act(s, "family"), "child:later")).toEqual(s);
  expect(act({ ...s, dating: false }, "family").choice).toBeNull();
  const newPair = { ...s, age: 19 };
  expect(actions(newPair).family).toBeUndefined();
  const parent = family();
  expect(actions(parent).family).toBeUndefined();
  expect(monthlyBalance(parent)).toBe(monthlyBalance(s));
  expect(act(parent, "skipYears").age).toBe(29);
});

it("care survives separation, changes housing forecasts and ends at adulthood", () => {
  const parent = family();
  const split = act(act(parent, "peer:breakup"), "peer:end");
  const born = year(resume(split));
  expect(born.dating).toBe(false);
  expect(monthlyBalance(born, "studio")).toBe(50);
  const care = act(act(born, "care"), "child:schooldays");
  expect(monthlyBalance(care, "studio")).toBe(-150);
  expect(actions(care).care).toBeUndefined();
  let s = year(care);
  expect(s.cash).toBe(care.cash + 12 * monthlyBalance(care));
  while (s.age < 47) s = year(s);
  expect(monthlyBalance(s, "studio")).toBe(400);
  expect(actions(s).care).toBeUndefined();
  expect(actions(s).child).toBeTruthy();
  expect(storySnapshot(s).text).toContain("Child ·");
});

it("shared activities shape a child's plans and can only happen once a year", () => {
  const born = year(family());
  const time = act(born, "child");
  expect(act(time, "child:later")).toEqual(born);
  const read = act(resume(time), "child:stories");
  expect(read.energy).toBe(born.energy - 20);
  expect(act(read, "child")).toBe(read);
  let s = read;
  while (s.age < 47) s = year(s);
  expect(storySnapshot(s).text).toContain("radio");
  expect(s.log.some((e) => e.age === 47 && e.text.includes("radio"))).toBe(
    true,
  );
});
it("a co-parent can return to equal care and a child can choose a trade", () => {
  const s = year(family());
  const split = act(act(s, "peer:breakup"), "peer:end");
  const primary = act(act(split, "care"), "child:schooldays");
  const next = year(primary);
  const shared = act(act(next, "care"), "child:shared");
  expect(monthlyBalance(shared)).toBe(monthlyBalance(s));
  let current = act(act(shared, "child"), "child:build");
  while (current.age < 47) current = year(current);
  expect(storySnapshot(current).text).toContain("boatbuilding");
  expect(act(act(current, "child"), "child:stories").energy).toBe(
    current.energy - 20,
  );
});
