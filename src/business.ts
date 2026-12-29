import type { Life, Choice } from "./life";
import { money } from "./relationships/shared";

const demand = { 900: 6, 1200: 5, 1600: 3 };
type Price = keyof typeof demand;
export type Business = {
  cash: number;
  due: number;
  price: Price;
  staffed: boolean;
  years: number;
  lost: boolean;
};

export function validBusiness(s: Life) {
  const b = s.business;
  return (
    b === undefined ||
    (!!b &&
      s.age >= 18 &&
      Number.isSafeInteger(b.cash) &&
      b.cash >= 0 &&
      Number.isInteger(b.years) &&
      b.years >= 0 &&
      b.years <= s.age - 18 &&
      typeof b.price === "number" &&
      Object.hasOwn(demand, b.price) &&
      typeof b.staffed === "boolean" &&
      typeof b.lost === "boolean" &&
      (b.due === 0 ||
        (b.years === 1 && [900, 1200, 1600, 2700, 3600].includes(b.due))))
  );
}

function bookings(b: Business, price = b.price) {
  return Math.min(b.staffed ? 6 : 3, demand[price] - (b.lost ? 3 : 0));
}
function forecast(b: Business) {
  const jobs = bookings(b);
  const wages = b.staffed ? 3600 : 0;
  const profit = jobs * (b.price - 150) - 600 - wages;
  // The property manager pays for up to three sites a year late.
  const late = b.years === 0 ? Math.min(3, Math.max(0, jobs - 2)) * b.price : 0;
  const closing = b.cash + profit + b.due - late;
  return { jobs, wages, profit, late, closing };
}
export function payrollRisk(s: Life) {
  return !!s.business && forecast(s.business).closing < 0;
}
const back = { "firm:back": "Back to life" };
export function businessPlan(s: Life, closingDown = false): Choice {
  const b = s.business;
  if (!b)
    return {
      title: "A weekend cleaning round",
      text:
        "Start Tideway Cleaning alongside your usual work. Of your $2,000, equipment costs $600 and $1,400 stays in the business. You can clean three sites alone for 20 energy each year. Review the books each year." +
        (s.cash < 2000
          ? " Save " + money(2000 - s.cash) + " more to start."
          : ""),
      options:
        s.cash >= 2000
          ? { "firm:open": "Start Tideway · $2,000", ...back }
          : back,
    };
  if (closingDown)
    return {
      title: "Close Tideway?",
      text:
        "Collect outstanding bills and return " +
        money(b.cash + b.due) +
        " to your savings." +
        (b.staffed ? " Mina will lose her weekend shifts." : ""),
      options: {
        "firm:confirm": "Close and settle",
        "firm:review": "Keep trading",
      },
    };
  const { jobs, wages, profit, late, closing } = forecast(b);
  const options: Record<string, string> = {};
  if (closing < 0 && s.cash >= -closing)
    options["firm:fund"] = "Add " + money(-closing) + " from savings";
  if (b.lost) {
    if (s.memories.includes("promise:shop:kept"))
      options["firm:recover"] = "Ask for print shop referrals · free";
    else if (s.energy >= 40)
      options["firm:recover"] = "Pitch to local shops · 40 energy";
  }
  if (b.staffed) options["firm:solo"] = "End Mina’s shifts and work solo";
  else
    options["firm:hire"] =
      "Hire Mina · up to 6 sites · $3,600/yr · save 20 energy";
  for (const price of [900, 1200, 1600] as const)
    if (price !== b.price)
      options["firm:" + price] =
        "Quote " + money(price) + " · " + bookings(b, price) + " sites";
  if (b.cash >= 1000 && closing >= 1000)
    options["firm:draw"] = "Withdraw $1,000";
  return {
    title:
      closing < 0 ? "Tideway needs " + money(-closing) : "Tideway Cleaning",
    text:
      (closing < 0
        ? "Cover the gap, change plans or close before ageing. "
        : "") +
      "Cash " +
      money(b.cash) +
      " · Owed " +
      money(b.due) +
      " · Asset value " +
      money(b.cash + b.due) +
      ". " +
      (b.lost
        ? "Harbour Flats left. Find three replacement sites through referrals or a 40-energy pitch. "
        : "") +
      (!wages && jobs ? "Solo work costs 20 energy. " : "") +
      "Next year, " +
      jobs +
      " sites at " +
      money(b.price) +
      " each. Costs include $150 per site, $600 overhead and " +
      money(wages) +
      " wages. " +
      (late ? "Harbour Flats will pay " + money(late) + " a year late. " : "") +
      "Profit " +
      money(profit) +
      " · Closing cash " +
      money(closing) +
      ".",
    options: { ...options, "firm:close": "Close business", ...back },
  };
}

export function changeBusiness(s: Life, id: string, previous: Choice) {
  const confirming = Object.hasOwn(previous.options, "firm:confirm");
  if (s.age < 18 || !Object.hasOwn(businessPlan(s, confirming).options, id))
    return false;
  if (id === "firm:back") return true;
  const b = s.business;
  let text = "";
  if (!b) {
    s.cash -= 2000;
    s.business = {
      cash: 1400,
      due: 0,
      staffed: false,
      years: 0,
      price: 1200,
      lost: false,
    };
    text = "You opened Tideway Cleaning with a second-hand floor polisher.";
  } else if (id === "firm:confirm") {
    s.cash += b.cash + b.due;
    text =
      "You closed Tideway and took home " +
      money(b.cash + b.due) +
      "." +
      (b.staffed ? " Mina handed back her keys." : "");
    delete s.business;
    if (!s.memories.includes("firm:closed")) s.memories.push("firm:closed");
  } else if (id === "firm:recover") {
    const referral = s.memories.includes("promise:shop:kept");
    if (!referral) s.energy -= 40;
    b.lost = false;
    text =
      (referral
        ? s.people.friend.name + " put your cards on the print shop counter. "
        : "You knocked on doors along the high street. ") +
      "Three shops asked for quotes.";
  } else if (id === "firm:fund" || id === "firm:draw") {
    const amount = id === "firm:draw" ? -1000 : -forecast(b).closing;
    s.cash -= amount;
    b.cash += amount;
    text =
      amount > 0
        ? "You put " + money(amount) + " into Tideway."
        : "You took $1,000 home from Tideway.";
  } else if (id === "firm:solo" || id === "firm:hire") {
    b.staffed = id === "firm:hire";
    text = b.staffed
      ? "Mina joined Tideway for weekend shifts."
      : "You took Mina off the roster and went solo.";
  } else if (id !== "firm:close" && id !== "firm:review") {
    b.price = Number(id.slice(5)) as Price;
  }
  if (text) s.log.push({ age: s.age, text });
  if (s.business) s.choice = businessPlan(s, id === "firm:close");
  return true;
}
export function tradeYear(s: Life) {
  const b = s.business;
  if (!b) return;
  const { jobs, wages, profit, late, closing } = forecast(b);
  s.log.push({
    age: s.age,
    text:
      "Tideway cleaned " +
      jobs +
      " sites. " +
      (wages ? "Mina earned " + money(wages) + ". " : "") +
      (b.due
        ? "Harbour Flats paid " + money(b.due) + " in overdue bills. "
        : "") +
      "Profit " +
      money(profit) +
      " · Cash " +
      money(closing) +
      "." +
      (late
        ? " Harbour Flats switched cleaners and still owes " + money(late) + "."
        : ""),
  });
  if (!wages && jobs) s.energy = Math.max(0, s.energy - 20);
  b.cash = closing;
  b.due = late;
  b.years++;
  if (late) b.lost = true;
}
