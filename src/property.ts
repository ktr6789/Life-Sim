import type { Choice, Life } from "./life";
import { monthlyPayment } from "./loans";
import { changeHome } from "./neighbours";
import { fieldsOf, moveIn } from "./land/state";
import { income } from "./workload";
import { rentalIncome } from "./rentals";
import { homeIncome } from "./homeLife";
import { memoryOfDebt, refused } from "./lifestyle/state";
import { ownerBills } from "./lifestyle/wages";
import { money, rentIn } from "./relationships/shared";

const flat = "Wattle Street flat";
const value = 300000;
const deposit = 60000;
const loan = value - deposit;
const fees = 6000;
const principal = 1000;
const annualPrincipal = 12 * principal;
const upkeep = 1000;
const inspectionFee = 400;
const repair = 4800;

function balconyLeaks(s: Life) {
  return s.seed % 3 === 1;
}

export function validProperty(s: Life) {
  const debt = s.mortgage;
  if (s.inspection !== undefined) {
    if (
      s.age < 24 ||
      !Array.isArray(s.memories) ||
      s.memories.includes("unit:sold")
    )
      return false;
    if (debt !== undefined) {
      if (s.inspection !== "pending" || !balconyLeaks(s)) return false;
    } else if (
      balconyLeaks(s)
        ? s.inspection !== "leak" && s.inspection !== "credit"
        : s.inspection !== "sound"
    )
      return false;
  }
  return debt === undefined
    ? s.home !== flat
    : s.home === flat &&
        s.age >= 24 &&
        Number.isInteger(debt) &&
        debt >= 0 &&
        debt <= loan &&
        debt % annualPrincipal === 0;
}

const bills = (s: Life) => (s.living ? ownerBills : upkeep);
export function ownershipCost(s: Life, debt: number) {
  return bills(s) + monthlyPayment(debt, principal, 0.004);
}
export function equity(s: Life) {
  return s.mortgage === undefined ? 0 : value - s.mortgage;
}
export function advanceLoan(s: Life) {
  settleRepair(s);
  if (!s.mortgage) return;
  s.mortgage -= annualPrincipal;
  if (!s.mortgage)
    s.log.push({
      age: s.age,
      text: "The last mortgage payment cleared. The Wattle Street flat was yours outright.",
    });
}

export function saleProceeds(s: Life) {
  return equity(s) - fees - (s.inspection === "pending" ? repair : 0);
}

function settleRepair(s: Life) {
  if (s.inspection !== "pending") return;
  delete s.inspection;
  s.cash -= repair;
  s.log.push({
    age: s.age,
    text:
      "Rain seeped through the balcony into the flat below. Resealing it cost " +
      money(repair) +
      "." +
      (s.cash < 0 ? " Your balance includes the arrears." : ""),
  });
}

export function propertyPlan(s: Life, otherCosts: number, gap = 0): Choice {
  const options: Record<string, string> = {};
  let text: string;
  const debt = s.mortgage;
  if (debt === undefined) {
    const need = ownershipCost(s, loan) + otherCosts;
    const reason = s.used.includes("move")
      ? "You already moved this year."
      : s.energy < 20
        ? "Moving takes 20 energy."
        : s.cash < deposit
          ? "Save " + money(deposit - s.cash) + " more for the deposit."
          : refused(s)
            ? "The bank remembers your bankruptcy. Ask again at " +
              (s.living!.broke! + memoryOfDebt) +
              "."
            : income(s) + homeIncome(s, need) + rentalIncome(s) < need
              ? "You need " +
                money(need) +
                " monthly income to cover your costs."
              : "";
    let report: string;
    if (s.memories.includes("unit:sold")) {
      report = "You know this flat. No further balcony repairs are due.";
    } else if (s.inspection === "sound") {
      report = "Inspection report · The flat is sound. No repairs needed.";
    } else if (s.inspection === "leak") {
      report =
        "Inspection report · A leaking balcony needs resealing. Ask the seller to cover " +
        money(repair) +
        " before buying, or come back later.";
      options["unit:credit"] = "Negotiate a repair credit";
    } else if (s.inspection === "credit") {
      report =
        "The seller will pay the repairer " +
        money(repair) +
        " at settlement. Your deposit and loan stay the same.";
    } else {
      report =
        "Without an inspection, a hidden leak could cost you " +
        money(repair) +
        " next year or on an earlier sale. Any shortfall becomes arrears.";
      if (s.cash >= inspectionFee)
        options["unit:inspect"] = "Inspect the flat · " + money(inspectionFee);
    }
    if (!reason && s.inspection !== "leak")
      options["unit:buy"] = "Buy and move in · $60,000 · 20 energy";
    text =
      "A $300,000 flat with a $60,000 deposit. Borrow $240,000 over 20 years at 4.8% per year. Each month pay $1,000 principal, interest on the balance and " +
      money(bills(s)) +
      (s.living ? " in bills." : " living costs.") +
      " First year average " +
      money(ownershipCost(s, loan)) +
      "/month. " +
      report +
      (reason ? " " + reason : "");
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
          money(ownershipCost(s, debt)) +
          " includes " +
          money(ownershipCost(s, debt) - principal - bills(s)) +
          " interest. "
        : "Owned outright. ") +
      "Selling pays off the loan and costs " +
      money(fees) +
      ". You move into a " +
      money(rentIn(s, "studio")) +
      "/month studio.";
    if (debt && s.cash >= debt)
      options["unit:repay"] = "Pay off mortgage · " + money(debt);
    if (debt > annualPrincipal && s.cash >= annualPrincipal)
      options["unit:extra"] =
        "Pay one extra year of principal · " + money(annualPrincipal);
    if (s.inspection === "pending")
      text +=
        " The sale check found a leaking balcony. Repairs take " +
        money(repair) +
        " from your proceeds.";
    options["unit:sell"] = "Sell and rent · receive " + money(saleProceeds(s));
  }
  options["unit:back"] =
    s.inspection === "leak" ? "Walk away for now" : "Back to life";
  return { title: gap ? "Before the housing bill" : flat, text, options };
}

export function changeProperty(
  s: Life,
  id: string,
  otherCosts: number,
  previous: Choice,
) {
  const plan = propertyPlan(s, otherCosts);
  if (s.age < 24 || !Object.hasOwn(plan.options, id)) return false;
  // A backup can open on a purchase offer from before inspections existed.
  if (
    id === "unit:buy" &&
    plan.options["unit:inspect"] &&
    !previous.options["unit:inspect"]
  ) {
    s.choice = plan;
    return true;
  }
  if (id === "unit:back") return true;
  if (id === "unit:inspect" || id === "unit:credit") {
    if (id === "unit:inspect") {
      s.cash -= inspectionFee;
      s.inspection = balconyLeaks(s) ? "leak" : "sound";
    } else s.inspection = "credit";
    s.choice = propertyPlan(s, otherCosts);
    return true;
  }
  let text: string;
  if (id === "unit:buy") {
    s.home = flat;
    s.cash -= deposit;
    s.energy -= 20;
    s.used.push("move");
    s.mortgage = loan;
    text =
      "You picked up the keys to your Wattle Street flat and paid the deposit.";
    if (s.inspection === "credit")
      text += " The seller paid to reseal the balcony.";
    if (!s.inspection && !s.memories.includes("unit:sold") && balconyLeaks(s))
      s.inspection = "pending";
    else delete s.inspection;
  } else if (id === "unit:sell") {
    const proceeds = saleProceeds(s);
    s.cash += equity(s) - fees;
    settleRepair(s);
    // Somebody with a farm has another house to go to.
    const farm = fieldsOf(s);
    if (farm && !farm.town) moveIn(s);
    else s.home = "Studio";
    delete s.mortgage;
    if (!s.used.includes("move")) s.used.push("move");
    if (!s.memories.includes("unit:sold")) s.memories.push("unit:sold");
    text =
      "You sold your flat, banked " +
      money(proceeds) +
      " after settlement and " +
      (farm && !farm.town ? "handed over the keys." : "rented a studio.");
  } else {
    const payment = id === "unit:extra" ? annualPrincipal : s.mortgage!;
    s.cash -= payment;
    s.mortgage! -= payment;
    text = s.mortgage
      ? "You paid an extra " + money(payment) + " off the mortgage."
      : "You paid off the mortgage early.";
  }
  s.log.push({ age: s.age, text });
  if (id === "unit:buy" || id === "unit:sell") changeHome(s);
  return true;
}
