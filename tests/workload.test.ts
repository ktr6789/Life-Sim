import { it, expect } from "vitest";
import {
  act,
  start,
  actions,
  monthlyBalance,
  canSkipYears,
  nextRole,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";
function worker(seed = 42) {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = 31;
  s.cash = 80000;
  s.home = "Studio";
  return s;
}
function schedule(s: Life, hours: string) {
  const offer = act(s, "hours");
  expect(offer.choice?.options["hours:" + hours]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(offer)), "hours:" + hours);
}
it("budgets actual weekly hours across housing, a move, promotion and the birthday", () => {
  const s = worker();
  const part = schedule(s, "30");
  expect(monthlyBalance(part)).toBe(-450);
  expect(act(part, "property").choice?.options["unit:buy"]).toBeUndefined();
  expect(nextRole(part)?.pay).toBe(3075);
  const overtime = schedule(s, "50");
  expect(monthlyBalance(overtime)).toBe(1250);
  const quote = act(overtime, "relocate");
  expect(quote.choice?.text).toContain("$4,000");
  const moved = act(quote, "city:go");
  expect(monthlyBalance(moved)).toBe(1750);
  const next = act(moved, "age");
  expect(next.cash).toBe(moved.cash + 21000);
  expect(next.energy).toBe(65);
  expect(act(part, "age").energy).toBe(100);
  expect(act(s, "age").energy).toBe(85);
});
it("warns before burnout, pauses skipping, then recovers on reduced hours", () => {
  let s = schedule(worker(), "50");
  s = act(s, "age");
  expect(canSkipYears(s)).toBe(false);
  expect(s.log.some((e) => e.text.includes("long hours"))).toBe(true);
  s = act(act(s, "age"), "age");
  expect(s.workload?.burned).toBe(true);
  expect(s.energy).toBe(45);
  expect(monthlyBalance(s)).toBe(740);
  expect(storySnapshot(s).text).toContain("burnout");
  s = act(schedule(s, "30"), "age");
  expect(s.workload?.burned).toBe(true);
  s = act(s, "age");
  expect(s.workload?.burned).toBe(false);
  expect(storySnapshot(s).text).toContain("recovered");
});
it("builds pressure faster when combining study and long hours, and ends hours on job loss", () => {
  const s = schedule(worker(), "50");
  const enrolled = act(act(act(s, "university"), "uni:nursing"), "uni:borrow");
  expect(act(enrolled, "age").workload?.strain).toBe(2);
  const closing = worker(41);
  closing.age = 43;
  const layoff = act(act(schedule(closing, "50"), "age"), "redundancy");
  expect(actions(layoff).hours).toBeUndefined();
  expect(monthlyBalance(layoff)).toBe(-3000);
  expect(layoff.workload?.hours).not.toBe(50);
  const old = worker();
  old.age = 64;
  const retired = act(schedule(old, "50"), "age");
  expect(actions(retired).hours).toBeUndefined();
  expect(monthlyBalance(retired)).toBe(100);
});
