import { expect, it } from "vitest";
import {
  start,
  act,
  actions,
  cost,
  monthlyBalance,
  housingPreview,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";

function buyer() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  s.cash = 70000;
  return s;
}
function choose(s: Life, id: string) {
  const plan = act(s, "property");
  expect(plan.choice?.options["unit:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(plan)), "unit:" + id);
}
it("separates the deposit from principal, interest and living expenses across a skip", () => {
  const s = buyer();
  const bought = choose(s, "buy");
  expect(bought.cash).toBe(10000);
  expect(bought.mortgage).toBe(240000);
  expect(cost(bought)).toBe(2938);
  expect(housingPreview(bought, "studio")).toBe(s.pay - 3000);
  expect(actions(bought).move).toBeUndefined();
  const next = act(bought, "age");
  expect(next.cash).toBe(10000 + 12 * monthlyBalance(bought));
  expect(next.mortgage).toBe(228000);
  expect(cost(next)).toBe(2890);
  const skipped = act(next, "skipYears");
  expect(skipped.age).toBeGreaterThan(33);
  expect(skipped.mortgage).toBe(240000 - 12000 * (skipped.age - 32));
  expect(storySnapshot(next).text).toContain("$72,000");
});
it("charges the final instalment once and allows early repayment", () => {
  const s = choose(buyer(), "buy");
  s.mortgage = 12000;
  const next = act(s, "age");
  expect(next.mortgage).toBe(0);
  expect(cost(next)).toBe(1000);
  expect(act(next, "age").cash).toBe(next.cash + 12 * (next.pay - 1000));
  s.cash = 12000;
  const paid = choose(s, "repay");
  expect(paid.cash).toBe(0);
  expect(paid.mortgage).toBe(0);
  expect(act(paid, "unit:repay")).toEqual(paid);
});
it("stops before a forced sale and returns only net proceeds after loan and fees", () => {
  const s = choose(buyer(), "buy");
  s.pay = 0;
  const alert = act(s, "age");
  expect(alert.age).toBe(32);
  expect(act(alert, "unit:back")).toEqual(s);
  const sold = act(alert, "unit:sell");
  expect(sold.home).toBe("Studio");
  expect(sold.cash).toBe(64000);
  expect(sold.mortgage).toBeUndefined();
  expect(act(sold, "age").cash).toBe(28000);
});
it("rechecks affordability and prevents buying twice in a move year", () => {
  const s = buyer();
  const plan = act(s, "property");
  plan.cash = 59999;
  expect(act(plan, "unit:buy")).toBe(plan);
  s.pay = 2000;
  expect(act(s, "property").choice?.options["unit:buy"]).toBeUndefined();
  s.pay = 3400;
  s.used.push("move");
  expect(act(s, "property").choice?.options["unit:buy"]).toBeUndefined();
});
