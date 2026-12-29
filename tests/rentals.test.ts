import { expect, it } from "vitest";
import {
  act,
  actions,
  start,
  monthlyBalance,
  netWorth,
  canSkipYears,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";
function owner() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 31;
  s.home = "Studio";
  s.cash = 600000;
  return s;
}
function doRental(s: Life, ...commands: string[]) {
  let next = act(s, "rentals");
  for (const key of commands) {
    const id = "rent:" + key;
    expect(next.choice?.options[id], id).toBeTruthy();
    next = act(JSON.parse(JSON.stringify(next)), id);
  }
  return next.choice?.options["rent:back"] ? act(next, "rent:back") : next;
}
it("charges a cash purchase once, collects three years then pauses for repairs", () => {
  const first = doRental(owner(), "buy", "long");
  expect(first.cash).toBe(360000);
  expect(netWorth(first)).toBe(600000);
  expect(monthlyBalance(first)).toBe(1600);
  expect(first.home).toBe("Studio");
  const end = act(first, "skipYears");
  expect(end.age).toBe(34);
  expect(end.cash).toBe(first.cash + 3 * 12 * 1600);
  expect(monthlyBalance(end)).toBe(400);
  expect(canSkipYears(end)).toBe(false);
  const review = doRental(end, "1", "repair", "short");
  expect(review.cash).toBe(end.cash - 3600);
  expect(monthlyBalance(review)).toBe(1900);
  expect(storySnapshot(review).text).toContain("rent");
});
it("keeps stable IDs across moves, management, renovation and sale with a tenant", () => {
  const first = doRental(owner(), "buy", "manage");
  expect(monthlyBalance(first)).toBe(1350);
  const relocated = act(act(first, "relocate"), "city:go");
  const two = doRental(relocated, "buy", "upgrade", "long");
  expect(two.cash).toBe(177000);
  expect(two.rentals?.units.map((u) => u.place)).toEqual([
    "Sydney",
    "Newcastle",
  ]);
  expect(monthlyBalance(two)).toBe(950 + 950 + 1000);
  const sale = doRental(two, "1", "sell", "confirm");
  expect(sale.cash).toBe(two.cash + 235200);
  expect(sale.rentals?.units[0].id).toBe(2);
  expect(monthlyBalance(sale)).toBe(1950);
  const third = doRental(sale, "buy");
  expect(third.rentals?.units.map((u) => u.id)).toEqual([2, 3]);
  expect(act(third, "rent:confirm")).toBe(third);
});
it("uses net rent in purchase and moving quotes and protects an expired offer", () => {
  const s = owner();
  s.pay = 2400;
  expect(act(s, "property").choice?.options["unit:buy"]).toBeUndefined();
  const quote = act(s, "rentals");
  quote.cash = 0;
  expect(act(quote, "rent:buy")).toBe(quote);
  const rented = doRental(s, "buy", "long");
  expect(act(rented, "property").choice?.options["unit:buy"]).toBeTruthy();
  expect(act(rented, "relocate").choice?.text).toContain("$1,150 left");
  expect(actions(start(1, "Jo", 18)).rentals).toBeUndefined();
});
