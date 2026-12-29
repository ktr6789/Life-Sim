import { it, expect } from "vitest";
import {
  act,
  start,
  actions,
  careerPath,
  canSkipYears,
  nextRole,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";
function adult() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  s.skill = 60;
  s.cash = 10000;
  return s;
}
function learn(s: Life, id: string) {
  const plan = act(s, "retrain");
  expect(plan.choice?.options["learn:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(plan)), "learn:" + id);
}
it("study part time, pause at a placement and join a new profession", () => {
  const s = adult();
  const first = learn(s, "education");
  expect(first.cash).toBe(8800);
  expect(first.energy).toBe(65);
  expect(first.job).toBe("Barista");
  expect(
    act(first, "retrain").choice?.options["learn:placement"],
  ).toBeUndefined();
  const due = act(first, "skipYears");
  expect(due.age).toBe(33);
  expect(canSkipYears(due)).toBe(false);
  const graduated = learn(due, "placement");
  expect(graduated.cash).toBe(due.cash - 1200);
  expect(graduated.job).toBe("Barista");
  const teacher = learn(graduated, "accept");
  expect(teacher.job).toBe("Community tutor");
  expect(teacher.pay).toBe(4400);
  expect(careerPath(teacher)).toEqual(["Barista", "Community tutor"]);
  const promoted = act(teacher, "raise");
  expect(promoted.job).toBe("Programme teacher");
  expect(actions(promoted).assignment).toBeTruthy();
  expect(storySnapshot(promoted).text).toContain("Community tutor");
  const older = { ...promoted, age: 64 };
  const retired = act(older, "age");
  expect(actions(retired).returnWork).toBeTruthy();
});
it("keeps existing employer shares and actual experience when switching cities and careers", () => {
  const s = adult();
  const invested = act(act(act(s, "invest"), "trade:firm"), "trade:back");
  const before = learn(invested, "trade");
  const moved = act(act(act(before, "age"), "relocate"), "city:go");
  const switched = learn(learn(moved, "placement"), "accept");
  expect(switched.pay).toBe(5600);
  expect(nextRole(switched)?.pay).toBe(7000);
  expect(careerPath(switched)).toEqual(["Barista", "Electrician"]);
  const quote = act(switched, "invest");
  expect(quote.choice?.options["trade:sellFirm"]).toContain("Sunroom Cafés");
  const sold = act(quote, "trade:sellFirm");
  expect(sold.choice?.options["trade:firm"]).toContain("Beacon Electrical");
});
it("a community scholarship reduces tuition, and withdrawal preserves work", () => {
  const s = adult();
  s.memories.push("race:help");
  const offer = act(s, "retrain");
  expect(offer.choice?.options["learn:education"]).toContain("$600");
  offer.cash = 50;
  expect(act(offer, "learn:education")).toBe(offer);
  const enrolled = learn(s, "education");
  const withdrawn = learn(enrolled, "withdraw");
  expect(withdrawn.course).toBeUndefined();
  expect(withdrawn.cash).toBe(s.cash - 600);
  expect(withdrawn.job).toBe("Barista");
  expect(actions(act(start(42, "Jo", 18), "food")).retrain).toBeUndefined();
});
