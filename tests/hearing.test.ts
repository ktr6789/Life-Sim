import {
  act,
  start,
  canSkipYears,
  monthlyBalance,
  type Life,
} from "../src/life";
import { it, expect } from "vitest";
import { storySnapshot } from "../src/story";
function worker() {
  const s = act(start(43, "Jo", 18), "food");
  s.age = 59;
  s.cash = 9000;
  return s;
}
function step(s: Life, ...ids: string[]) {
  return ids.reduce((p, id) => act(JSON.parse(JSON.stringify(p)), id), s);
}
function support(s: Life, key: string) {
  return step(s, "health", "well:" + key);
}
it("pauses at new hearing difficulties, awaits an assessment and arranges free access at home and work", () => {
  const s = worker();
  const noticed = act(s, "skipYears");
  expect(noticed.age).toBe(60);
  expect(canSkipYears(noticed)).toBe(false);
  expect(noticed.energy).toBe(65);
  const wait = support(noticed, "hearingWait");
  expect(canSkipYears(wait)).toBe(true);
  const seen = act(wait, "age");
  expect(canSkipYears(seen)).toBe(false);
  expect(act(seen, "health").choice?.text).toContain("hearing loss");
  const home = support(seen, "captions");
  expect(act(home, "age").energy).toBe(75);
  const work = support(home, "notes");
  expect(canSkipYears(work)).toBe(true);
  expect(act(work, "age").energy).toBe(85);
  expect(monthlyBalance(work)).toBe(monthlyBalance(s));
  expect(storySnapshot(work).text).toContain("written briefings");
  const next = step(
    { ...work, skill: 65 },
    "jobs",
    "hire:education",
    "hire:auto",
    "hire:accept",
  );
  expect(next.track).toBe("education");
  expect(act(next, "health").choice?.options["well:notes"]).toBeTruthy();
});
it("keeps regional waiting time through a move and checks the price of hearing aids on resume", () => {
  const s = worker();
  s.memories.push("city:newcastle");
  const wait = support(act(s, "age"), "hearingWait");
  expect(act(wait, "health").choice?.text).toContain("age 62");
  const moved = step(wait, "relocate", "city:go", "age");
  expect(act(moved, "health").choice?.text).toContain("age 62");
  const seen = act(moved, "age");
  const quote = act(seen, "health");
  expect(quote.choice?.options["well:aids"]).toBeTruthy();
  quote.cash = 0;
  expect(act(quote, "well:aids")).toBe(quote);
  const aids = support(seen, "aids");
  expect(monthlyBalance(aids)).toBe(monthlyBalance(seen) - 25);
  expect(monthlyBalance(support(aids, "captions"))).toBe(monthlyBalance(seen));
});
it("supports two unrelated care needs without charging a wrist penalty after recovery", () => {
  const s = worker();
  s.wellness = { routine: "walk", stage: "recovered" };
  const next = act(s, "age");
  expect(next.energy).toBe(55);
  const quick = support(next, "hearingNow");
  expect(quick.cash).toBe(next.cash - 120);
  const supported = support(support(quick, "notes"), "captions");
  expect(act(supported, "age").energy).toBe(75);
});
