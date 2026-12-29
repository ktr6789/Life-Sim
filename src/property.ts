import type { Choice, Life } from "./life";
import { money, city, rentIn } from "./relationships/shared";

const flat = "Wattle Street flat";
const value = 300000;
const deposit = 60000;
const loan = value - deposit;
const fees = 6000;
const principal = 1000;
const annualPrincipal = 12 * principal;
const upkeep = 1000;

export function validProperty(s: Life) {
  const debt = s.mortgage;
  return debt === undefined
    ? s.home !== flat
    : s.home === flat &&
        s.age >= 24 &&
        Number.isInteger(debt) &&
        debt >= 0 &&
        debt <= loan &&
        debt % annualPrincipal === 0;
}

// Each month pays the same principal. Interest uses that month's opening debt.
// The mean of twelve opening balances is halfway between months 1 and 12.
export function ownershipCost(debt: number) {
  if (!debt) return upkeep;
  const interest = (debt - 5.5 * principal) * 0.004;
  return upkeep + principal + interest;
}
export function equity(s: Life) {
  return s.mortgage === undefined ? 0 : value - s.mortgage;
}
export function advanceLoan(s: Life) {
  if (!s.mortgage) return;
  s.mortgage -= annualPrincipal;
  if (!s.mortgage)
    s.log.push({
      age: s.age,
      text: "The last mortgage payment cleared. The Wattle Street flat was yours outright.",
    });
}

export function propertyPlan(s: Life, otherCosts: number, gap = 0): Choice {
  const options: Record<string, string> = {};
  let text: string;
  const debt = s.mortgage;
  if (debt === undefined) {
    const need = ownershipCost(loan) + otherCosts;
    const reason = s.used.includes("move")
      ? "You already moved this year."
      : s.energy < 20
        ? "Moving takes 20 energy."
        : s.cash < deposit
          ? "Save " + money(deposit - s.cash) + " more for the deposit."
          : s.pay < need
            ? "You need " + money(need) + " monthly income to cover your costs."
            : "";
    if (!reason) options["unit:buy"] = "Buy and move in · $60,000 · 20 energy";
    text =
      "A $300,000 flat with a $60,000 deposit. Borrow $240,000 over 20 years at 4.8% per year. Each month pay $1,000 principal, interest on the balance and $1,000 living costs. First year average " +
      money(ownershipCost(loan)) +
      "/month. " +
      reason;
  } else {
    text =
      (gap
        ? "You’re " +
          money(gap) +
          " short for the coming year. Review your budget or sell before ageing. "
        : "") +
      "Value " +
      money(value) +
      " · Equity " +
      money(equity(s)) +
      ". " +
      (debt
        ? "Mortgage " +
          money(debt) +
          " · " +
          debt / annualPrincipal +
          " years left. Monthly average " +
          money(ownershipCost(debt)) +
          " includes " +
          money(ownershipCost(debt) - principal - upkeep) +
          " interest. "
        : "Owned outright. ") +
      "Selling pays off the loan and costs " +
      money(fees) +
      ". You move into a " +
      money(rentIn(city(s), "studio")) +
      "/month studio.";
    if (debt && s.cash >= debt)
      options["unit:repay"] = "Pay off mortgage · " + money(debt);
    if (debt > annualPrincipal && s.cash >= annualPrincipal)
      options["unit:extra"] =
        "Pay one extra year of principal · " + money(annualPrincipal);
    options["unit:sell"] = "Sell and rent · receive " + money(equity(s) - fees);
  }
  options["unit:back"] = "Back to life";
  return { title: gap ? "Before the housing bill" : flat, text, options };
}

export function changeProperty(s: Life, id: string, otherCosts: number) {
  if (s.age < 24 || !Object.hasOwn(propertyPlan(s, otherCosts).options, id))
    return false;
  if (id === "unit:back") return true;
  let text: string;
  if (id === "unit:buy") {
    s.home = flat;
    s.cash -= deposit;
    s.energy -= 20;
    s.used.push("move");
    s.mortgage = loan;
    text =
      "You picked up the keys to your Wattle Street flat and paid the deposit.";
  } else if (id === "unit:sell") {
    const proceeds = equity(s) - fees;
    s.cash += proceeds;
    delete s.mortgage;
    s.home = "Studio";
    if (!s.used.includes("move")) s.used.push("move");
    if (!s.memories.includes("unit:sold")) s.memories.push("unit:sold");
    text =
      "You sold your flat, banked " +
      money(proceeds) +
      " after settlement and rented a studio.";
  } else {
    const payment = id === "unit:extra" ? annualPrincipal : s.mortgage!;
    s.cash -= payment;
    s.mortgage! -= payment;
    text = s.mortgage
      ? "You paid an extra " + money(payment) + " off the mortgage."
      : "You paid off the mortgage early.";
  }
  s.log.push({ age: s.age, text });
  return true;
}
