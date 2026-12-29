import { it, expect } from "vitest";
import {
  act,
  start,
  actions,
  monthlyBalance,
  netWorth,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";
function commuter() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  s.cash = 20000;
  return s;
}
function garage(s: Life, id: string) {
  const deal = act(s, "transport");
  expect(deal.choice?.options["car:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(deal)), "car:" + id);
}
it("requires a licence and separates loan interest from principal, resale and running costs", () => {
  const s = commuter();
  expect(
    act(s, "transport").choice?.options["car:financeSmall"],
  ).toBeUndefined();
  const licensed = garage(s, "licence");
  expect(licensed.cash).toBe(s.cash - 400);
  const car = garage(licensed, "financeSmall");
  expect(car.cash).toBe(licensed.cash - 1800);
  expect(netWorth(car)).toBe(licensed.cash);
  expect(monthlyBalance(car)).toBe(monthlyBalance(licensed) - 421);
  const next = act(car, "age");
  expect(next.vehicle?.debt).toBe(4800);
  expect(next.cash).toBe(car.cash + monthlyBalance(car) * 12);
  const sold = garage(next, "sell");
  expect(sold.cash).toBe(next.cash + 3300);
  expect(netWorth(sold)).toBe(netWorth(next));
  expect(actions(sold).deliver).toBeUndefined();
});
it("the van earns one delivery fee per year and needs a service after three", () => {
  const van = garage(garage(commuter(), "licence"), "financeVan");
  const paid = act(van, "deliver");
  expect(paid.cash).toBe(van.cash + 4000);
  expect(actions(paid).deliver).toBeUndefined();
  const next = act(act(act(paid, "age"), "age"), "age");
  expect(next.vehicle?.debt).toBe(3000);
  expect(actions(next).deliver).toBeUndefined();
  const serviced = garage(next, "service");
  expect(serviced.cash).toBe(next.cash - 600);
  expect(actions(serviced).deliver).toBeTruthy();
  const cleared = act(serviced, "age");
  expect(cleared.vehicle?.debt).toBe(0);
  expect(monthlyBalance(cleared)).toBe(monthlyBalance(commuter()) - 250);
  expect(storySnapshot(cleared).text).toContain("delivery");
});
it("checks affordability, service and early payoff at confirmation", () => {
  const licensed = garage(commuter(), "licence");
  const plan = act(licensed, "transport");
  plan.cash = 50;
  expect(act(plan, "car:financeVan")).toBe(plan);
  licensed.pay = 1100;
  expect(
    act(licensed, "transport").choice?.options["car:financeSmall"],
  ).toBeUndefined();
  licensed.pay = 3400;
  const vehicle = garage(licensed, "financeSmall");
  const clear = garage(vehicle, "repay");
  expect(clear.cash).toBe(licensed.cash - 9000);
  expect(clear.vehicle?.debt).toBe(0);
  expect(act(clear, "car:repay")).toBe(clear);
});
