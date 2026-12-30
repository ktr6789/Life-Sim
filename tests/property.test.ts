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
import { exportBackup, readBackup } from "../src/save";

function buyer(seed = 42) {
  const s = act(start(seed, "Jo", 18), "food");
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

async function reload(s: Life) {
  return readBackup(new File([await exportBackup(s)], "flat.json"));
}
it("keeps one sound report and rechecks savings after the fee", async () => {
  const s = buyer();
  s.cash = 60000;
  const report = await reload(choose(s, "inspect"));
  expect(report.cash).toBe(59600);
  expect(report.choice?.text).toContain("sound");
  expect(report.choice?.options["unit:buy"]).toBeUndefined();
  expect(act(report, "unit:inspect")).toBe(report);
  const reopened = act(act(report, "unit:back"), "property");
  expect(reopened.choice).toEqual(report.choice);
  expect(reopened.choice?.options["unit:inspect"]).toBeUndefined();
  s.cash = 399;
  expect(act(s, "property").choice?.options["unit:inspect"]).toBeUndefined();
});
it("lets you wait and negotiate a repair without changing the loan or pocketing cash", async () => {
  const report = await reload(choose(buyer(43), "inspect"));
  expect(report.choice?.text).toContain("leaking balcony");
  const later = act(act(report, "unit:back"), "age");
  const deal = await reload(choose(later, "credit"));
  expect(deal.cash).toBe(later.cash);
  expect(deal.choice?.options["unit:credit"]).toBeUndefined();
  const bought = await reload(act(deal, "unit:buy"));
  expect(bought.cash).toBe(later.cash - 60000);
  expect(bought.mortgage).toBe(240000);
  const next = act(bought, "age");
  expect(next.cash).toBe(bought.cash + 12 * monthlyBalance(bought));
  const sold = await reload(choose(next, "sell"));
  expect(sold.cash).toBe(next.cash + 66000);
  const again = act(sold, "property");
  expect(again.choice?.options["unit:inspect"]).toBeUndefined();
  expect(again.choice?.options["unit:credit"]).toBeUndefined();
});
it("charges a hidden leak once, including in arrears after early repayment", async () => {
  const s = buyer(43);
  expect(act(s, "property").choice?.text).toContain("$4,800");
  s.cash = 300000;
  const paid = choose(choose(s, "buy"), "repay");
  paid.pay = 1000;
  const next = await reload(act(await reload(paid), "age"));
  expect(next.cash).toBe(-4800);
  expect(next.log.some((e) => e.text.includes("arrears"))).toBe(true);
  expect(act(next, "age").cash).toBe(-4800);
});
it("settles a leak on immediate sale and never charges a previous owner again", async () => {
  const owner = choose(buyer(43), "buy");
  const sold = await reload(choose(owner, "sell"));
  expect(sold.cash).toBe(59200);
  const legacy = { ...owner };
  delete legacy.inspection;
  expect(act(await reload(legacy), "age").cash).toBe(
    10000 + 12 * monthlyBalance(legacy),
  );
  for (const previous of [sold, choose(legacy, "sell")]) {
    const rebought = choose(act(await reload(previous), "age"), "buy");
    expect(act(rebought, "age").cash).toBe(
      rebought.cash + 12 * monthlyBalance(rebought),
    );
  }
});
it("rejects impossible reports in backups", async () => {
  for (const inspection of [
    "unknown",
    "pending",
    "leak",
    "credit",
    "fixed",
    null,
  ]) {
    await expect(reload({ ...buyer(), inspection } as Life)).rejects.toThrow(
      "damaged",
    );
  }
});
it("shows the risk before accepting a purchase from an older saved menu", async () => {
  const old = act(buyer(43), "property");
  delete old.choice!.options["unit:inspect"];
  old.choice!.text = "A flat for sale.";
  const refreshed = act(await reload(old), "unit:buy");
  expect(refreshed.choice?.text).toContain("$4,800");
  expect(refreshed.cash).toBe(old.cash);
  const bought = act(refreshed, "unit:buy");
  const skipped = act(await reload(bought), "skipYears");
  expect(skipped.age).toBeGreaterThan(32);
  expect(skipped.log.filter((e) => e.text.includes("Resealing"))).toHaveLength(
    1,
  );
});
