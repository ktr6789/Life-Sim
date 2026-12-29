import { expect, it } from "vitest";
import { act, start, netWorth, monthlyBalance, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
function investor(seed = 41) {
  const s = act(start(seed, "Jo", 18), "food");
  s.cash = 100000;
  return s;
}
function trade(s: Life, id: string) {
  const offer = act(s, "invest");
  expect(offer.choice?.options["trade:" + id]).toBeTruthy();
  const next = act(JSON.parse(JSON.stringify(offer)), "trade:" + id);
  return act(next, "trade:back");
}
it("trades at the same price on reload, and cannot spend the same cash twice", () => {
  const s = investor();
  const held = trade(s, "fund");
  expect(held.cash).toBe(99000);
  expect(held.portfolio?.fund).toBe(10);
  expect(trade(held, "sellFund").cash).toBe(s.cash);
  const stale = act(s, "invest");
  stale.cash = 0;
  expect(act(stale, "trade:fund")).toBe(stale);
});
it("a workplace closure hits the employer holding harder than a diversified fund", () => {
  const s = investor();
  s.age = 43;
  const both = trade(trade(s, "firm"), "fund");
  const year = act(both, "skipYears");
  expect(year).toEqual(act(JSON.parse(JSON.stringify(both)), "age"));
  expect(year.choice?.options.transfer).toBeTruthy();
  const transfer = act(year, "transfer");
  const employer = trade(transfer, "sellFirm").cash - transfer.cash;
  const diversified = trade(transfer, "sellFund").cash - transfer.cash;
  expect(employer).toBeLessThan(0.8 * (s.cash - trade(s, "firm").cash));
  expect(diversified).toBeGreaterThan(0.8 * (s.cash - trade(s, "fund").cash));
  expect(storySnapshot(transfer).text).toContain("investments");
});
it("recurring purchases use only new surplus, including skipped years", () => {
  const s = investor(42);
  s.age = 32;
  const on = trade(s, "auto");
  const year = act(on, "age");
  expect(year.portfolio?.fund).toBeGreaterThan(0);
  expect(year.cash).toBeGreaterThanOrEqual(
    on.cash + 12 * monthlyBalance(on) - 1200,
  );
  const skipped = act(on, "skipYears");
  let manual = on;
  while (manual.age < skipped.age) manual = act(manual, "age");
  expect(skipped).toEqual(manual);
  on.pay = 0;
  const loss = act(on, "age");
  expect(loss.portfolio?.fund).toBe(0);
  expect(loss.cash).toBe(on.cash + 12 * monthlyBalance(on));
});
it("counts personal assets once and excludes cash spent on fees", () => {
  const s = investor();
  s.age = 32;
  const bought = act(act(s, "property"), "unit:buy");
  expect(bought.mortgage).toBe(240000);
  expect(netWorth(bought)).toBe(s.cash);
  const firm = act(act(act(bought, "business"), "firm:open"), "firm:back");
  expect(netWorth(firm)).toBe(s.cash - 600);
  const diversified = trade(firm, "fund");
  expect(netWorth(diversified)).toBe(netWorth(firm));
  const year = act(diversified, "age");
  expect(year.business?.due).toBe(1200);
  const sold = trade(year, "sellFund");
  expect(netWorth(sold)).toBe(sold.cash + 72000 + 3950);
});
