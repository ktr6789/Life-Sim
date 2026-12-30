import { it, expect } from "vitest";
import {
  act,
  start,
  monthlyBalance,
  netWorth,
  housingReview,
  type Life,
} from "../src/life";
import { successor } from "../src/legacy";
function client() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  s.cash = 5000;
  return s;
}
function banking(s: Life, ...keys: string[]) {
  let r = act(s, "bank");
  for (const key of [...keys, "back"]) {
    const id = "bank:" + key;
    expect(r.choice?.options[id], id).toBeTruthy();
    r = act(JSON.parse(JSON.stringify(r)), id);
  }
  return r;
}
it("moves cash without creating wealth, pays interest and stops saving at the target", () => {
  const s = client();
  const a = banking(s, "grove", "deposit", "auto");
  expect(a.cash).toBe(4000);
  expect(netWorth(a)).toBe(netWorth(s));
  const b = act(a, "age");
  expect(b.bank?.balance).toBe(1230 + 1000);
  expect(b.cash).toBe(a.cash + 12 * monthlyBalance(a) - 1200);
  const c = act(
    banking(s, "grove", "deposit", "deposit", "deposit", "deposit", "auto"),
    "age",
  );
  expect(c.bank?.balance).toBe(5000);
  expect(banking(c, "withdraw").bank?.balance).toBe(0);
});
it("uses deposits before a housing crisis without charging a paused year", () => {
  const s = banking(client(), "quay", "deposit", "deposit");
  s.cash = 0;
  s.pay = 850;
  expect(housingReview(s)).toBeNull();
  const covered = act(s, "age");
  expect(covered.cash).toBe(0);
  expect(covered.bank?.balance).toBe(816);
  const review = act(covered, "age");
  expect(review.age).toBe(covered.age);
  expect(review.bank).toEqual(covered.bank);
});
it("charges one fee and defers repayment when income cannot cover essentials", () => {
  const s = client();
  s.missing = ["temptation"];
  const a = banking(s, "quay", "borrow");
  expect(a.cash).toBe(7000);
  expect(netWorth(a)).toBe(netWorth(s) - 100);
  expect(act(a, "bank").choice?.options["bank:borrow"]).toBeUndefined();
  a.pay = 950;
  a.cash = 0;
  const pause = act(a, "age");
  expect(pause.bank?.debt).toBe(2100);
  pause.pay = 3000;
  const resumed = act(pause, "age");
  expect(resumed.bank?.debt).toBe(1000);
  expect(banking(resumed, "repay").bank?.debt).toBe(0);
});
it("settles both savings and borrowing before an inheritance", () => {
  const s = client();
  s.age = s.end - 1;
  s.pay = 950;
  s.memories.push("child:arrival:32", "will:child");
  const final = act(banking(s, "quay", "deposit", "borrow"), "age");
  expect(final.cash).toBe(4920);
  expect(final.bank?.debt).toBe(0);
  expect(successor(final)?.inheritance).toBe(4920);
});
it("only invests surplus left after a loan payment and automatic saving", () => {
  const s = banking(client(), "quay", "auto", "borrow");
  s.pay = 1100;
  const auto = act(act(s, "invest"), "trade:auto");
  expect(auto.portfolio?.auto).toBe(true);
  const p = act(act(auto, "trade:back"), "age");
  expect(p.bank?.debt).toBe(1000);
  expect(p.bank?.balance).toBe(700);
  expect(p.portfolio?.fund).toBe(0);
  expect(p.cash).toBe(auto.cash);
});
