import { expect, it } from "vitest";
import {
  act,
  start,
  actions,
  canSkipYears,
  monthlyBalance,
  housingPreview,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";
function grown() {
  const s = act(start(41, "Jo", 18), "food");
  s.age = 44;
  s.cash = 5000;
  return s;
}
function plan(s: Life, id: string) {
  const offer = act(s, "health");
  expect(offer.choice?.options["well:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(offer)), "well:" + id);
}
it("recurring routines affect cost and fitness once per birthday and can stop for free", () => {
  const s = grown();
  expect(actions(start(42, "Jo")).health).toBeUndefined();
  const pool = plan(s, "pool");
  expect(monthlyBalance(pool)).toBe(monthlyBalance(s) - 60);
  expect(housingPreview(pool, "studio")).toBe(340);
  const next = act(pool, "age");
  expect(next.fitness).toBe(s.fitness + 3);
  expect(next.cash).toBe(s.cash + monthlyBalance(pool) * 12);
  next.energy = 0;
  expect(monthlyBalance(plan(next, "stop"))).toBe(monthlyBalance(s));
});
it("a new symptom pauses skips and a free appointment and family support lead to recovery", () => {
  const s = grown();
  const sore = act(s, "skipYears");
  expect(sore.age).toBe(45);
  expect(canSkipYears(sore)).toBe(false);
  expect(sore.wellness?.stage).toBe("sore");
  const list = plan(sore, "wait");
  const seen = act(list, "age");
  expect(seen.wellness?.stage).toBe("seen");
  expect(seen.energy).toBe(65);
  const rehab = plan(seen, "help");
  expect(rehab.energy).toBe(45);
  expect(rehab.people.mum.trust).toBeGreaterThan(seen.people.mum.trust);
  const recovered = act(rehab, "age");
  expect(recovered.energy).toBe(85);
  expect(recovered.wellness?.stage).toBe("recovered");
  expect(canSkipYears(recovered)).toBe(true);
  expect(storySnapshot(recovered).text).toContain("recovery");
});
it("checks the immediate fee and ends the paid programme after one year", () => {
  const s = act(grown(), "age");
  const offer = act(s, "health");
  offer.cash = 0;
  expect(act(offer, "well:now")).toBe(offer);
  const seen = plan(s, "now");
  expect(seen.cash).toBe(s.cash - 120);
  const rehab = plan(seen, "clinic");
  expect(monthlyBalance(rehab)).toBe(monthlyBalance(s) - 80);
  const next = act(rehab, "age");
  expect(monthlyBalance(next)).toBe(monthlyBalance(s));
  expect(next.cash).toBe(rehab.cash + monthlyBalance(rehab) * 12);
});
