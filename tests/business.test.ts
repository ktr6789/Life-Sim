import { expect, it } from "vitest";
import {
  act,
  actions,
  start,
  canSkipYears,
  monthlyBalance,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";

function manage(s: Life, command: string) {
  const plan = act(s, "business");
  expect(plan.choice?.options["firm:" + command]).toBeTruthy();
  const next = act(JSON.parse(JSON.stringify(plan)), "firm:" + command);
  return next.choice?.options["firm:back"] ? act(next, "firm:back") : next;
}
function founder() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  s.cash = 5000;
  return manage(s, "open");
}
it("protects wages before advancing and collects late bills once", () => {
  const s = manage(founder(), "hire");
  expect(s.cash).toBe(3000);
  expect(canSkipYears(s)).toBe(false);
  const review = act(s, "age");
  expect(review.age).toBe(32);
  expect(review.choice?.text).toContain("$1,050");
  expect(review.choice?.options["firm:fund"]).toContain("$1,150");
  expect(act(review, "firm:back")).toEqual(s);
  const funded = act(act(review, "firm:fund"), "firm:back");
  expect(funded.cash).toBe(1850);
  const next = act(funded, "age");
  expect(next.energy).toBe(funded.energy);
  expect(next.cash).toBe(1850 + 12 * monthlyBalance(funded));
  expect(next.business).toMatchObject({ cash: 0, due: 3600, lost: true });
  const down = act(next, "age");
  expect(down.business).toMatchObject({ cash: 1500, due: 0 });
  expect(act(down, "age").choice?.options["firm:fund"]).toContain("$600");
  const saved = manage(next, "recover");
  expect(saved.energy).toBe(next.energy - 40);
  expect(act(saved, "age").business?.cash).toBe(4650);
  expect(storySnapshot(saved).text).toContain("cleaning");
});
it("can cut shifts, reprice, draw and settle the remaining invoices on closure", () => {
  const s = founder();
  const solo = manage(manage(s, "hire"), "solo");
  const year = act(manage(solo, "1600"), "age");
  expect(year.energy).toBe(solo.energy - 20);
  expect(year.business).toMatchObject({ cash: 3550, due: 1600 });
  const draw = manage(year, "draw");
  expect(draw.cash).toBe(year.cash + 1000);
  const closed = manage(manage(draw, "close"), "confirm");
  expect(closed.cash).toBe(year.cash + 5150);
  expect(closed.business).toBeUndefined();
  expect(act(closed, "firm:confirm")).toEqual(closed);
  expect(canSkipYears(closed)).toBe(true);
});
it("checks cash again and permits recovery through an earlier favour", () => {
  expect(actions(start(42, "Jo", 0)).business).toBeUndefined();
  const offer = act(act(start(42, "Jo", 18), "food"), "business");
  offer.cash = 0;
  expect(act(offer, "firm:open")).toBe(offer);
  const next = act(founder(), "age");
  next.energy = 0;
  next.memories.push("promise:shop:kept");
  expect(manage(next, "recover").business?.lost).toBe(false);
});
