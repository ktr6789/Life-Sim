import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
function pupil(tier: "tight" | "steady" | "roomy") {
  const s = start(42, "Jo", 0, "mum", undefined, tier);
  s.age = 13;
  return s;
}
function extras(s: Life, id: string) {
  const plan = act(s, "extras");
  expect(plan.choice?.options["budget:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(plan)), "budget:" + id);
}
it("shares one family allowance between pocket money and lessons and resets it annually", () => {
  const s = pupil("tight");
  expect(act(s, "extras").choice?.options["budget:lesson"]).toBeUndefined();
  const paid = act(s, "mum:money");
  expect(paid.cash).toBe(20);
  paid.cash = 80;
  const classmate = extras(paid, "lesson");
  expect(classmate.cash).toBe(0);
  expect(classmate.energy).toBe(paid.energy - 20);
  const next = act(classmate, "age");
  expect(actions(next)["mum:money"]).toBeTruthy();
  const free = extras(s, "library");
  expect(free.energy).toBe(45);
  expect(act(free, "age").report).toEqual(next.report);
  expect(next.report!.tech).toBeGreaterThan(act(s, "age").report!.tech);
});
it("previews top-ups and keeps a refused request out of spending", () => {
  const s = pupil("tight");
  s.cash = 60;
  s.people.mum.trust = 10;
  const refused = act(s, "mum:money");
  expect(act(refused, "extras").choice?.options["budget:lesson"]).toContain(
    "$60",
  );
  const result = extras(refused, "lesson");
  expect(result.cash).toBe(0);
  expect(actions(extras(s, "lesson"))["mum:money"]).toBeUndefined();
});
it("keeps graduation money separate until 18 and pays once", () => {
  const s = pupil("roomy");
  s.age = 17;
  const paid = extras(extras(s, "save"), "lesson");
  expect(paid.cash).toBe(0);
  expect(act(paid, "extras").choice?.options["budget:save"]).toBeUndefined();
  expect(actions(paid)["mum:money"]).toBeTruthy();
  const adult = act(paid, "age");
  expect(adult.cash).toBe(act(s, "age").cash + 100);
  expect(act(adult, "food").cash).toBe(adult.cash);
  expect(actions(act(adult, "food")).extras).toBeUndefined();
  const base = pupil("steady");
  expect(actions(extras(base, "save"))["mum:money"]).toBeUndefined();
});
