import { it, expect } from "vitest";
import {
  act,
  actions,
  start,
  monthlyBalance,
  netWorth,
  careerPath,
  canSkipYears,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";
const run = (s: Life, ...steps: string[]) => steps.reduce(act, s);
function student() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  s.home = "Studio";
  s.cash = 8000;
  return s;
}
function course(s: Life, id: string) {
  const plan = act(s, "university");
  expect(plan.choice?.options["uni:" + id], id).toBeTruthy();
  return act(JSON.parse(JSON.stringify(plan)), "uni:" + id);
}
it("checks admissions, keeps the current wage and graduates into nursing with a repayable loan", () => {
  const s = student();
  expect(act(s, "university").choice?.options["uni:planning"]).toBeUndefined();
  const enrol = course(s, "nursing");
  expect(enrol.choice?.text).toContain("$2,400");
  const year = act(enrol, "uni:borrow");
  expect(year.cash).toBe(s.cash);
  expect(year.pay).toBe(s.pay);
  expect(year.tuitionDebt).toBe(2400);
  expect(monthlyBalance(year)).toBe(monthlyBalance(s) - 100);
  expect(netWorth(year)).toBe(5600);
  expect(act(year, "university").choice?.options["uni:pay"]).toBeUndefined();
  const next = act(year, "age");
  expect(next.cash).toBe(year.cash + 12 * monthlyBalance(year));
  expect(next.tuitionDebt).toBe(1200);
  expect(canSkipYears(next)).toBe(false);
  const final = course(act(course(next, "pay"), "age"), "borrow");
  expect(final.degree?.credits).toBe(3);
  expect(final.track).toBe("food");
  const nurse = course(final, "take");
  expect(careerPath(nurse)).toEqual(["Barista", "Registered nurse"]);
  expect(nurse.tuitionDebt).toBe(2400);
  expect(storySnapshot(nurse).text).toContain("Nursing");
  expect(actions(nurse).repayTuition).toBeTruthy();
  const settled = run(nurse, "repayTuition", "uni:clear");
  expect(netWorth(settled)).toBe(netWorth(nurse));
  expect(settled.cash).toBe(nurse.cash - 2400);
  expect(actions(settled).repayTuition).toBeUndefined();
});
it("offers a design scholarship, preserves debt after withdrawal and accepts mature applicants", () => {
  const s = student();
  s.report = { tech: 51, trade: 85, food: 60 };
  const offer = course(s, "planning");
  expect(offer.choice?.text).toContain("$1,800");
  const first = act(offer, "uni:borrow");
  expect(first.tuitionDebt).toBe(1800);
  const leave = course(first, "withdraw");
  expect(leave.degree).toBeUndefined();
  const next = act(leave, "age");
  expect(next.tuitionDebt).toBe(600);
  expect(monthlyBalance(next)).toBe(monthlyBalance(s) - 50);
  expect(act(next, "age").tuitionDebt ?? 0).toBe(0);
  const mature = student();
  mature.skill = 40;
  expect(course(mature, "planning").choice?.text).toContain("$3,600");
});
it("keeps university separate from retraining and prevents duplicate fees", () => {
  const s = student();
  const offer = course(s, "nursing");
  offer.cash = 1;
  expect(act(offer, "uni:pay")).toBe(offer);
  expect(act(offer, "uni:back")).toEqual({ ...s, cash: 1 });
  expect(actions(act(offer, "uni:borrow")).retrain).toBeUndefined();
  expect(act(s, "retrain").choice?.options["learn:nursing"]).toBeUndefined();
  expect(
    actions(run(s, "retrain", "learn:education")).university,
  ).toBeUndefined();
  expect(actions(act(start(1, "Jo", 18), "tech")).university).toBeUndefined();
});
it("pauses with credits, resumes later and unlocks a new assignment", () => {
  const s = student();
  s.skill = 80;
  const one = act(course(s, "planning"), "uni:borrow");
  const paused = course(one, "pause");
  expect(canSkipYears(act(paused, "age"))).toBe(true);
  const later = act(act(paused, "age"), "age");
  const two = course(later, "pay");
  expect(two.degree?.credits).toBe(2);
  const finished = course(act(two, "age"), "borrow");
  const employed = course(finished, "take");
  expect(employed.job).toBe("Town planner");
  expect(actsAfterPromotion(employed)).toBeTruthy();
});
function actsAfterPromotion(s: Life) {
  const raised = act(s, "raise");
  expect(raised.job).toBe("Senior planner");
  return actions(raised).assignment;
}
