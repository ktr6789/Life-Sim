import type { Life, Choice } from "./life";
import { refused } from "./lifestyle/state";
import { money } from "./relationships/shared";
import { lately, tally } from "./wording";

const offers = {
  quay: { name: "Quay Mutual", rate: 2, fee: 100 },
  grove: { name: "Grove Bank", rate: 3, fee: 200 },
};
const loan = 2000,
  payment = 1100,
  annual = 1200;
export type Bank = {
  provider: keyof typeof offers;
  balance: number;
  debt: number;
  target: number;
  auto: boolean;
};
export function validBank(s: Life) {
  const b = s.bank;
  return (
    b === undefined ||
    (!!b &&
      s.age >= 18 &&
      Object.hasOwn(offers, b.provider) &&
      Number.isSafeInteger(b.balance) &&
      b.balance >= 0 &&
      Number.isSafeInteger(b.debt) &&
      b.debt >= 0 &&
      b.debt <= loan + offers[b.provider].fee &&
      [5000, 30000].includes(b.target) &&
      typeof b.auto === "boolean")
  );
}
export function bankSummary(b: Bank) {
  return (
    offers[b.provider].name +
    " · " +
    money(b.balance) +
    " saved toward " +
    money(b.target) +
    " · " +
    money(b.debt) +
    " owed."
  );
}
export function bankPlan(s: Life): Choice {
  const b = s.bank;
  const options: Record<string, string> = {};
  let text =
    "Compare annual savings interest and the one-time fee for a " +
    money(loan) +
    " emergency loan. You can switch banks once the loan is cleared.";
  for (const [key, offer] of Object.entries(offers)) {
    if (!b?.debt && key !== b?.provider)
      options["bank:" + key] =
        (b ? "Switch to " : "Open an account at ") +
        offer.name +
        " · " +
        offer.rate +
        "% · " +
        money(offer.fee) +
        " loan fee";
  }
  if (b) {
    const { rate, fee } = offers[b.provider];
    text =
      bankSummary(b) +
      " " +
      rate +
      "% annual interest. Savings cover living shortfalls first. After bills, up to " +
      money(payment) +
      " of each year’s surplus repays borrowing. No extra charges for missed years. Automatic saving uses up to " +
      money(annual) +
      " of what remains before investing.";
    if (s.cash >= 1000) options["bank:deposit"] = "Deposit $1,000";
    if (b.balance) options["bank:withdraw"] = "Withdraw " + money(b.balance);
    options["bank:target"] =
      b.target === 5000
        ? "Save for a home · $30,000"
        : "Build an emergency fund · $5,000";
    options["bank:auto"] = b.auto
      ? "Stop automatic saving"
      : "Save automatically to target";
    if (!b.debt && !s.used.includes("bank:borrow") && !refused(s))
      options["bank:borrow"] =
        "Borrow " +
        money(loan) +
        " · repay " +
        money(loan + fee) +
        " including fee";
    if (b.debt && s.cash >= b.debt)
      options["bank:repay"] = "Clear loan · " + money(b.debt);
  }
  return {
    title: "Banking",
    text,
    options: { ...options, "bank:back": "Back to life" },
  };
}
export function banking(s: Life, id: string) {
  if (s.age < 18 || !Object.hasOwn(bankPlan(s).options, id)) return false;
  if (id === "bank:back") return true;
  const b = (s.bank ??= {
    provider: "quay",
    balance: 0,
    debt: 0,
    target: 5000,
    auto: false,
  });
  switch (id) {
    case "bank:quay":
    case "bank:grove":
      b.provider = id === "bank:quay" ? "quay" : "grove";
      break;
    case "bank:deposit":
      s.cash -= 1000;
      b.balance += 1000;
      break;
    case "bank:withdraw":
      s.cash += b.balance;
      b.balance = 0;
      break;
    case "bank:target":
      b.target = b.target === 5000 ? 30000 : 5000;
      break;
    case "bank:auto":
      b.auto = !b.auto;
      break;
    case "bank:borrow":
      s.cash += loan;
      b.debt = loan + offers[b.provider].fee;
      s.used.push(id);
      s.log.push({
        age: s.age,
        text:
          "You borrowed " +
          money(loan) +
          " from " +
          offers[b.provider].name +
          ". Total due · " +
          money(b.debt) +
          ".",
      });
      break;
    case "bank:repay":
      s.cash -= b.debt;
      b.debt = 0;
      break;
  }
  s.choice = bankPlan(s);
  return true;
}
// Apply the year's living balance first. Only the remaining surplus can be invested.
export function bankYear(s: Life, net: number) {
  const b = s.bank;
  if (!b) return net;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const before = b.balance;
  const draw = Math.min(b.balance, Math.max(0, -s.cash), Math.max(0, -net));
  if (draw) {
    b.balance -= draw;
    s.cash += draw;
    tally(
      s,
      /^Your bank covered \$([\d,]+) in living costs from savings\.$/,
      draw,
      4,
      (total) =>
        "Your bank covered " + money(total) + " in living costs from savings.",
    );
  }
  const interest = Math.floor((b.balance * offers[b.provider].rate) / 100);
  b.balance += interest;
  if (s.age === s.end) {
    s.cash += b.balance - b.debt;
    note(
      "Your estate received " +
        money(b.balance) +
        " in bank savings and settled " +
        money(b.debt) +
        " in loans.",
    );
    b.balance = b.debt = 0;
    b.auto = false;
    return net;
  }
  let surplus = Math.max(0, Math.min(s.cash, net));
  const paid = Math.min(payment, b.debt, surplus);
  if (b.debt) {
    b.debt -= paid;
    s.cash -= paid;
    surplus -= paid;
    // The bank does the same thing every year. The journal says so when it starts, stops or ends.
    if (paid && !b.debt) note("You made the last repayment on your bank loan.");
    else if (paid) {
      if (!lately(s, "on your bank loan", 5))
        note(
          "You repaid " +
            money(paid) +
            " on your bank loan. " +
            money(b.debt) +
            " left.",
        );
    } else if (!lately(s, "paused repayments", 8))
      note("Your bank paused repayments for a year without a fee.");
  }
  const saved = b.auto
    ? Math.min(annual, surplus, Math.max(0, b.target - b.balance))
    : 0;
  s.cash -= saved;
  b.balance += saved;
  const reached = before < b.target && b.balance >= b.target;
  if (
    (interest || saved) &&
    (reached || !lately(s, offers[b.provider].name + " · ", 10))
  )
    note(
      offers[b.provider].name +
        " · " +
        money(interest) +
        " interest and " +
        money(saved) +
        " automatic savings." +
        (reached ? " You reached your savings goal." : ""),
    );
  return net - paid - saved;
}
