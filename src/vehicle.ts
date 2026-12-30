import type { Choice, Life } from "./life";
import { monthlyPayment } from "./loans";
import { refused } from "./lifestyle/state";
import { money } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
const models = {
  Small: {
    name: "Kestrel Mini",
    price: 9000,
    loan: 7200,
    monthly: 200,
    rate: 0.01,
    cost: 160,
    fee: 2200,
  },
  Van: {
    name: "Kestrel Van",
    price: 15000,
    loan: 12000,
    monthly: 250,
    rate: 0.008,
    cost: 250,
    fee: 4000,
  },
};
type Model = keyof typeof models;
export type Vehicle = {
  model: Model;
  debt: number;
  years: number;
  sinceService: number;
};
export function validVehicle(s: Life) {
  const v = s.vehicle;
  if (v === undefined) return true;
  if (
    !v ||
    !s.memories.includes("car:licence") ||
    !Object.hasOwn(models, v.model)
  )
    return false;
  const m = models[v.model];
  return (
    [v.years, v.sinceService, v.debt].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) &&
    v.sinceService <= v.years &&
    v.years <= s.age - 18 &&
    (v.debt === 0 || v.debt === m.loan - 12 * m.monthly * v.years)
  );
}
function payments(v: Vehicle) {
  const m = models[v.model];
  return m.cost + monthlyPayment(v.debt, m.monthly, m.rate);
}
export function vehicleCost(s: Life) {
  return s.vehicle ? payments(s.vehicle) : 0;
}
function value(v: Vehicle) {
  return (models[v.model].price * Math.max(2, 10 - v.years)) / 10;
}
export function vehicleEquity(s: Life) {
  return s.vehicle ? value(s.vehicle) - s.vehicle.debt : 0;
}
export function needsService(v: Vehicle) {
  return v.sinceService >= 3;
}
export function delivery(s: Life) {
  const v = s.vehicle;
  if (
    v &&
    !needsService(v) &&
    !s.used.includes("deliver") &&
    s.energy >= 20 &&
    s.age < retirementAge
  )
    return "Take a delivery route · " + money(models[v.model].fee);
}
export function deliver(s: Life) {
  const v = s.vehicle!;
  const pay = models[v.model].fee;
  s.cash += pay;
  if (!s.memories.includes("car:delivery")) s.memories.push("car:delivery");
  s.log.push({
    age: s.age,
    text:
      "You earned " +
      money(pay) +
      " on a weekend delivery route in your " +
      models[v.model].name +
      ".",
  });
}
export function vehicleYear(s: Life) {
  const v = s.vehicle;
  if (!v) return;
  v.years++;
  v.sinceService++;
  if (v.debt) {
    v.debt -= 12 * models[v.model].monthly;
    if (!v.debt)
      s.log.push({
        age: s.age,
        text:
          "You made the final payment on your " + models[v.model].name + ".",
      });
  }
  if (v.sinceService === 3)
    s.log.push({
      age: s.age,
      text: "Your vehicle needs a service before the next delivery route. See Assets.",
    });
}
function purchase(model: Model, finance: boolean): Vehicle {
  return {
    model,
    debt: finance ? models[model].loan : 0,
    years: 0,
    sinceService: 0,
  };
}
export function garage(s: Life, surplus: number): Choice {
  const options: Record<string, string> = {};
  const v = s.vehicle;
  let text: string;
  if (!s.memories.includes("car:licence")) {
    text =
      "A driving course and test cost $400 and 20 energy. A licence lets you buy a car or van and take delivery work.";
    if (s.cash >= 400 && s.energy >= 20)
      options["car:licence"] = "Earn your licence · $400";
  } else if (!v) {
    text =
      "Pay upfront or borrow with a 20% deposit if your monthly surplus covers the first year. The $9,000 Mini costs $160/month to run (12% annual interest). The $15,000 van costs $250/month (9.6% annual interest). Finance includes running costs in the figures below. Delivery work requires a $600 service every three years.";
    for (const model of ["Small", "Van"] as const) {
      const m = models[model];
      const down = m.price - m.loan;
      const first = payments(purchase(model, true));
      if (s.cash >= m.price)
        options["car:buy" + model] = "Buy " + m.name + " · " + money(m.price);
      if (s.cash >= down && surplus >= first && !refused(s))
        options["car:finance" + model] =
          "Finance " +
          m.name +
          " · " +
          money(down) +
          " down · " +
          money(first) +
          "/mo initially · " +
          m.loan / m.monthly +
          " months";
    }
    if (!Object.keys(options).length)
      text +=
        " The Mini needs $1,800 down and $421/month initially, or $9,000 upfront.";
  } else {
    const m = models[v.model];
    text =
      m.name +
      " · Value " +
      money(value(v)) +
      " · Debt " +
      money(v.debt) +
      ". Costs " +
      money(payments(v)) +
      "/mo including loan payments. " +
      (needsService(v)
        ? "Service due · $600. Delivery work is paused."
        : s.age < retirementAge
          ? "Earn " + money(m.fee) + " per year with a delivery route in Work."
          : "You use it for local trips.");
    if (needsService(v) && s.cash >= 600)
      options["car:service"] = "Service vehicle · $600";
    if (v.debt && s.cash >= v.debt)
      options["car:repay"] = "Clear loan · " + money(v.debt);
    options["car:sell"] =
      "Sell and settle · receive " + money(vehicleEquity(s));
  }
  options["car:back"] = "Back to life";
  return { title: "Transport", text, options };
}
export function garageAction(s: Life, id: string, surplus: number) {
  if (s.age < 18 || !Object.hasOwn(garage(s, surplus).options, id))
    return false;
  if (id === "car:back") return true;
  let text: string;
  const v = s.vehicle;
  if (id === "car:licence") {
    s.energy -= 20;
    s.cash -= 400;
    s.memories.push(id);
    text =
      "You earned your driving licence. Check Transport in Assets for vehicles.";
  } else if (!v) {
    const model = id.endsWith("Van") ? "Van" : "Small";
    s.vehicle = purchase(model, id.startsWith("car:finance"));
    s.cash -= models[model].price - s.vehicle.debt;
    text =
      "You picked up your " +
      models[model].name +
      ". Delivery work is available before retirement.";
  } else if (id === "car:service") {
    s.cash -= 600;
    v.sinceService = 0;
    text = "Your vehicle passed its service.";
  } else if (id === "car:repay") {
    s.cash -= v.debt;
    v.debt = 0;
    text = "You paid off your vehicle loan early.";
  } else {
    const payout = vehicleEquity(s);
    s.cash += payout;
    delete s.vehicle;
    text =
      "You sold your " +
      models[v.model].name +
      " and received " +
      money(payout) +
      " after settlement.";
  }
  s.log.push({ age: s.age, text });
  return true;
}
