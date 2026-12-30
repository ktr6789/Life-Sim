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
import { exportBackup, readBackup } from "../src/save";
const reload = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "studio.json"));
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
const bids = ["low", "fair", "high"] as const;
it("runs one auction a year, charges only winners and hands over a studio that needs repairs", async () => {
  let won = 0;
  let lost = 0;
  for (let age = 24; age < 60; age++) {
    const s = { ...owner(), age };
    const room = act(s, "rentals");
    const floor = act(room, "rent:auction");
    expect(act(floor, "rent:leave").choice?.options["rent:auction"]).toBe(
      room.choice?.options["rent:auction"],
    );
    let previousWin = false;
    for (const bid of bids) {
      const limit = Number(
        floor
          .choice!.options["rent:bid:" + bid].match(/\$([\d,]+)/)![1]
          .replace(/,/g, ""),
      );
      const done = act(floor, "rent:bid:" + bid);
      expect(act(await reload(floor), "rent:bid:" + bid)).toEqual(done);
      expect(done.energy).toBe(s.energy - 20);
      const win = !!done.rentals;
      // A higher limit never turns a win into a loss.
      if (previousWin) expect(win).toBe(true);
      previousWin = win;
      if (win) {
        won++;
        const paid = s.cash - done.cash;
        expect(paid).toBeLessThanOrEqual(limit);
        // No quick flip can clear more than 3% of the market price.
        const flip = act(
          act(act(done, "rent:repair"), "rent:sell"),
          "rent:confirm",
        );
        expect(flip.cash - s.cash).toBeLessThan(240000 * 0.03);
        expect(done.choice?.options["rent:repair"]).toBeTruthy();
        expect(done.choice?.options["rent:long"]).toBeUndefined();
        await reload(done);
      } else {
        lost++;
        expect(done.cash).toBe(s.cash);
        expect(done.choice?.text).toContain("outbid");
      }
      const again = act(act(done, "rent:back"), "rentals");
      expect(again.choice?.options["rent:auction"]).toBeUndefined();
      expect(again.choice?.options["rent:buy"]).toBeTruthy();
    }
  }
  expect(won).toBeGreaterThan(20);
  expect(lost).toBeGreaterThan(20);
});
it("only offers bids the player can cover and rechecks a saved auction", async () => {
  const s = owner();
  s.cash = 230400;
  const floor = act(act(s, "rentals"), "rent:auction");
  expect(floor.choice?.options["rent:bid:low"]).toBeTruthy();
  expect(floor.choice?.options["rent:bid:fair"]).toBeUndefined();
  const broke = await reload({ ...floor, cash: 100 });
  expect(act(broke, "rent:bid:low")).toBe(broke);
  expect(act(broke, "rent:leave").choice?.title).toBe("Rental properties");
  s.energy = 19;
  expect(act(s, "rentals").choice?.options["rent:auction"]).toBeUndefined();
});
