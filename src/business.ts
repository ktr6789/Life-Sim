import type { Life, Choice } from "./life";
import { money } from "./relationships/shared";
import { lately, tally, vary } from "./wording";
import { leftOut } from "./storyMix";
import {
  canPartner,
  changePartner,
  leaveToMina,
  minaShare,
  partnerOptions,
  partnerPlan,
  partnerTerms,
  partnerWage,
  partnerYear,
  validPartner,
  type Partner,
} from "./cofounder";
import {
  canDevelop,
  changeProduct,
  productOptions,
  productPlan,
  productSales,
  productTerms,
  productYear,
  validProduct,
  type Product,
} from "./product";

const demand = { 900: 6, 1200: 5, 1600: 3 };
type Price = keyof typeof demand;
export type Business = {
  cash: number;
  due: number;
  price: Price;
  staffed: boolean;
  years: number;
  lost: boolean;
  stake?: 60 | 35;
  managed?: boolean;
  rival?: "offer" | "hold" | "service";
  product?: Product;
  mina?: Partner;
};
const capital = 2400;
const managementFee = 600;
const visitCost = 300;
const renewals = {
  service:
    "A service visit kept the arcade with Tideway despite Bristle Bay’s lower quote.",
  managed:
    "Rowan kept the arcade with Tideway by guaranteeing a regular crew against Bristle Bay’s cheaper bid.",
  lost: "The arcade left Tideway for Bristle Bay, taking three sites with it.",
  stayed:
    "The arcade turned down Bristle Bay and renewed with Tideway at your usual rate.",
  moved:
    "Moving ended Tideway’s bid for the arcade before Bristle Bay could win it.",
};
export function rivalStory(s: Life) {
  const result = (Object.keys(renewals) as (keyof typeof renewals)[]).find(
    (key) => s.memories.includes("firm:renewal:" + key),
  );
  return result && renewals[result];
}

function shortOfClients(b: Business) {
  return b.lost && !b.managed;
}

function rivalTerms(b: Business) {
  if (!b.rival) return "";
  if (shortOfClients(b))
    return "The move put the arcade renewal on hold. Replace lost clients before your birthday to revive it. No visit fee while on hold. ";
  if (b.rival === "service")
    return (
      "The arcade will renew despite Bristle Bay’s lower quote. The forecast includes one " +
      money(visitCost) +
      " service visit. "
    );
  if (b.managed)
    return "Rowan will keep the arcade despite Bristle Bay’s lower quote at no extra cost. ";
  return (
    "Bristle Bay has undercut Tideway for the arcade. " +
    (b.rival === "offer"
      ? "A one-off " +
        money(visitCost) +
        " service visit guarantees renewal. Otherwise you hold steady"
      : "You chose to hold steady") +
    " at no cost with a 1 in 3 chance of losing three sites next birthday. "
  );
}
// The percentage you own.
export function ownership(b: Business) {
  return b.stake ?? (b.mina ? 100 - minaShare : 100);
}
function share(b: Business, total: number) {
  return Math.floor((total * ownership(b)) / 100);
}
export function businessEquity(b: Business) {
  return share(b, b.cash + b.due);
}
function delegate(b: Business) {
  b.managed = true;
  b.price = 1200;
  b.staffed = true;
  b.lost = false;
}
// Leaves enough for next year's bills after spending from Tideway's cash.
function canPay(b: Business) {
  return (amount: number) => b.cash >= amount && outlook(b).closing >= amount;
}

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
      (b.rival === undefined ||
        (b.years >= 2 &&
          Array.isArray(s.memories) &&
          s.memories.includes("firm:bid") &&
          !rivalStory(s) &&
          (b.rival === "offer" ||
            b.rival === "hold" ||
            b.rival === "service"))) &&
      validProduct(b) &&
      validPartner(b) &&
      typeof b.price === "number" &&
      Object.hasOwn(demand, b.price) &&
      typeof b.staffed === "boolean" &&
      typeof b.lost === "boolean" &&
      (b.stake === undefined || b.stake === 60 || b.stake === 35) &&
      (b.managed === undefined || typeof b.managed === "boolean") &&
      (b.stake !== 35 || b.managed === true) &&
      (!b.managed || (!!b.stake && b.staffed && b.price === 1200)) &&
      (b.due === 0 ||
        (b.years === 1 && [900, 1200, 1600, 2700, 3600].includes(b.due))))
  );
}

function bookings(b: Business, price = b.price) {
  return Math.min(
    b.staffed ? 6 : 3,
    demand[price] - (shortOfClients(b) ? 3 : 0),
  );
}
export function outlook(b: Business) {
  const jobs = bookings(b);
  const wages = b.staffed ? (b.mina ? partnerWage : 3600) : 0;
  const profit =
    jobs * (b.price - 150) -
    600 -
    wages +
    productSales(b) -
    (b.managed ? managementFee : 0) -
    (b.rival === "service" && !shortOfClients(b) ? visitCost : 0);
  // The property manager pays for up to three sites a year late.
  const late = b.years === 0 ? Math.min(3, Math.max(0, jobs - 2)) * b.price : 0;
  const closing = b.cash + profit + b.due - late;
  const payout = b.managed && closing >= 3000 ? 1000 : 0;
  return { jobs, wages, profit, late, closing: closing - payout, payout };
}
export function payrollRisk(s: Life) {
  return !!s.business && outlook(s.business).closing < 0;
}
const back = { "firm:back": "Back to life" };
type Review = "books" | "close" | "capital" | "sell" | "product" | "mina";
export function businessPlan(s: Life, review: Review = "books"): Choice {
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
  const { jobs, wages, profit, late, closing, payout } = outlook(b);
  const options: Record<string, string> = {};
  if (!b.managed && !b.lost && b.rival === "offer") {
    options["firm:service"] =
      "Book a service visit · " + money(visitCost) + " from Tideway";
    options["firm:hold"] = "Hold steady · free";
  }
  Object.assign(options, productOptions(b, canPay(b)));
  if (canDevelop(s, b, canPay(b))) {
    if (review === "product") return productPlan(s, canPay(b));
    options["firm:product"] = "Make a Tideway product · 20 energy";
  }
  Object.assign(options, partnerOptions(b, canPay(b)));
  if (canPartner(b) && !leftOut(s, "minaPartner")) {
    if (review === "mina") return partnerPlan(b, wages);
    options["firm:mina"] = "Hear Mina’s proposal · free";
  }
  const canRaise =
    closing < 0 &&
    !b.managed &&
    !b.mina &&
    (b.stake === 60 || (!b.stake && !s.memories.includes("firm:funded")));
  if (review === "capital" && canRaise)
    return {
      title: b.stake ? "Give up control?" : "Take on an investor?",
      text:
        "Rowan offers " +
        money(capital) +
        " for Tideway. " +
        (b.stake
          ? "You keep 35%. Rowan takes control permanently, keeps Mina on, replaces lost clients and charges $600 a year. You can collect dividends or sell your shares."
          : "You keep 60% and control of hiring and pricing. You can hand over management or run Tideway yourself. You receive 60% of distributions and closure proceeds. This investor backs one business per life."),
      options: {
        "firm:accept": b.stake
          ? "Accept rescue · keep 35%"
          : "Accept investment · keep 60%",
        "firm:review": "Keep current ownership",
      },
    };
  if (review === "sell" && b.stake)
    return {
      title: "Sell your shares?",
      text:
        "Rowan will pay " +
        money(businessEquity(b)) +
        " for your " +
        b.stake +
        "% share of cash and receivables. Tideway will carry on without you.",
      options: {
        "firm:exit": "Sell my stake",
        "firm:review": "Keep my shares",
      },
    };
  if (review === "close" && !b.managed)
    return {
      title: b.mina ? "Leave Tideway to Mina?" : "Close Tideway?",
      text: b.mina
        ? "Take " +
          money(businessEquity(b)) +
          " for your share. Mina keeps the clients and carries on without you."
        : "Collect outstanding bills and return " +
          money(businessEquity(b)) +
          " to your savings." +
          (b.staffed ? " Mina will lose her weekend shifts." : ""),
      options: {
        "firm:confirm": b.mina ? "Hand Mina the keys" : "Close and settle",
        "firm:review": "Keep trading",
      },
    };
  if (b.stake)
    options["firm:sell"] = "Sell shares · " + money(businessEquity(b));
  if (b.managed) {
    if (b.stake === 60) options["firm:resume"] = "Take management back";
    return {
      title: "Tideway Cleaning",
      text:
        rivalTerms(b) +
        productTerms(b) +
        "Rowan manages Tideway. You own " +
        b.stake +
        "% worth " +
        money(businessEquity(b)) +
        ". Cash " +
        money(b.cash) +
        " · Owed " +
        money(b.due) +
        ". Rowan secures five sites at $1,200 each, pays Mina $3,600 and charges $600 annually. Profit " +
        money(profit) +
        ". " +
        (late
          ? "Harbour Flats will pay " + money(late) + " a year late. "
          : "") +
        "At $3,000 cash the company distributes $1,000 each year. Your next dividend is " +
        money(share(b, payout)) +
        ". Closing cash " +
        money(closing) +
        ".",
      options: { ...options, ...back },
    };
  }
  if (canRaise)
    options["firm:capital"] = b.stake
      ? "Review rescue offer"
      : "Seek outside investment";
  if (
    b.stake === 60 &&
    outlook({ ...b, managed: true, staffed: true, price: 1200 }).closing >= 0
  )
    options["firm:delegate"] =
      "Let Rowan manage · $600/yr · 5 sites · keep Mina";
  if (closing < 0 && s.cash >= -closing)
    options["firm:fund"] = "Add " + money(-closing) + " from savings";
  if (b.lost) {
    if (s.memories.includes("promise:shop:kept"))
      options["firm:recover"] = "Ask for print shop referrals · free";
    else if (s.energy >= 40)
      options["firm:recover"] = "Pitch to local shops · 40 energy";
  }
  if (b.staffed) {
    if (!b.mina) options["firm:solo"] = "End Mina’s shifts and work solo";
  } else
    options["firm:hire"] =
      "Hire Mina · up to 6 sites · $3,600/yr · save 20 energy";
  for (const price of [900, 1200, 1600] as const)
    if (price !== b.price)
      options["firm:" + price] =
        "Quote " + money(price) + " · " + bookings(b, price) + " sites";
  if (b.cash >= 1000 && closing >= 1000)
    options["firm:draw"] =
      ownership(b) < 100
        ? "Distribute $1,000 · keep " + money(share(b, 1000))
        : "Withdraw $1,000";
  return {
    title:
      closing < 0 ? "Tideway needs " + money(-closing) : "Tideway Cleaning",
    text:
      (closing < 0
        ? "Cover the gap, change plans or close before ageing. "
        : "") +
      rivalTerms(b) +
      productTerms(b) +
      partnerTerms(b) +
      "Cash " +
      money(b.cash) +
      " · Owed " +
      money(b.due) +
      " · Asset value " +
      money(b.cash + b.due) +
      ". " +
      (ownership(b) < 100
        ? "You own " +
          ownership(b) +
          "% worth " +
          money(businessEquity(b)) +
          ". "
        : "") +
      (b.lost
        ? "You lost a client. Find three replacement sites through referrals or a 40-energy pitch. "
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
    options: {
      ...options,
      "firm:close": b.mina ? "Leave Tideway to Mina" : "Close business",
      ...back,
    },
  };
}

export function changeBusiness(s: Life, id: string, previous: Choice) {
  const review = previous.options["firm:confirm"]
    ? "close"
    : previous.options["firm:accept"]
      ? "capital"
      : previous.options["firm:exit"]
        ? "sell"
        : previous.options["firm:bar"]
          ? "product"
          : previous.options["firm:partner"]
            ? "mina"
            : "books";
  if (s.age < 18 || !Object.hasOwn(businessPlan(s, review).options, id))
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
    text = vary(
      s,
      [
        "You opened Tideway Cleaning with a second-hand floor polisher.",
        "You opened Tideway again. The floor polisher had been waiting under a sheet.",
        "Tideway’s back. You’ve painted over the old telephone number on the van, and then painted it on again.",
        "You started Tideway once more. The arcade manager said, “Oh, it’s you,” and gave you the keys.",
      ],
      0,
    );
  } else if (id === "firm:service" || id === "firm:hold") {
    b.rival = id === "firm:service" ? "service" : "hold";
    text =
      b.rival === "service"
        ? "You booked a Saturday walk-through with the arcade manager."
        : "You let Tideway’s work speak for itself.";
  } else if (
    ["firm:bar", "firm:spray", "firm:recall", "firm:label"].includes(id)
  ) {
    text = changeProduct(s, b, id);
  } else if (["firm:partner", "firm:hall", "firm:nohall"].includes(id)) {
    text = changePartner(s, b, id);
  } else if (id === "firm:accept") {
    b.cash += capital;
    b.stake = b.stake ? 35 : 60;
    if (b.stake === 35) delegate(b);
    else s.memories.push("firm:funded");
    text =
      "Rowan invested " +
      money(capital) +
      ". You kept " +
      b.stake +
      "% of Tideway" +
      (b.managed ? " and handed over control." : ".");
  } else if (id === "firm:delegate" || id === "firm:resume") {
    if (id === "firm:delegate") delegate(b);
    else b.managed = false;
    text = b.managed
      ? "Rowan took over the roster and secured five contracts."
      : "You returned to manage Tideway.";
  } else if (id === "firm:exit") {
    s.cash += businessEquity(b);
    text =
      "You sold your " +
      b.stake +
      "% of Tideway to Rowan for " +
      money(businessEquity(b)) +
      ".";
    s.memories.push("firm:sold");
    delete s.business;
  } else if (id === "firm:confirm") {
    s.cash += businessEquity(b);
    if (b.mina) text = leaveToMina(s);
    else {
      text =
        "You closed Tideway and took home " +
        money(businessEquity(b)) +
        "." +
        (b.staffed ? " Mina handed back her keys." : "");
      if (!s.memories.includes("firm:closed")) s.memories.push("firm:closed");
    }
    delete s.business;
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
    const amount = id === "firm:draw" ? -1000 : -outlook(b).closing;
    s.cash += amount < 0 ? share(b, -amount) : -amount;
    b.cash += amount;
    if (amount > 0) text = "You put " + money(amount) + " into Tideway.";
    else
      tally(
        s,
        /^You took \$([\d,]+) home from Tideway\.$/,
        share(b, 1000),
        3,
        (total) => "You took " + money(total) + " home from Tideway.",
      );
  } else if (id === "firm:solo" || id === "firm:hire") {
    b.staffed = id === "firm:hire";
    text = vary(
      s,
      b.staffed
        ? [
            "Mina joined Tideway for weekend shifts.",
            "Mina’s back on the roster. She’d kept the tabard.",
            "You rang Mina again. She named her Saturdays, and hung up before you could.",
            "Mina came back to Tideway, and moved all the mops to where they’d been.",
          ]
        : [
            "You took Mina off the roster and went solo.",
            "You’re doing Tideway’s rounds by yourself again. Mina left a list of which taps lie.",
            "You let Mina go for now. She said, “For now,” in your voice.",
            "It’s only you on the roster. You’ve got both ends of every table.",
          ],
      0,
    );
  } else if (
    id === "firm:close" ||
    id === "firm:sell" ||
    id === "firm:product" ||
    id === "firm:mina" ||
    id === "firm:capital"
  ) {
    s.choice = businessPlan(
      s,
      id === "firm:close"
        ? "close"
        : id === "firm:sell"
          ? "sell"
          : id === "firm:product"
            ? "product"
            : id === "firm:mina"
              ? "mina"
              : "capital",
    );
    return true;
  } else if (id !== "firm:review") {
    b.price = Number(id.slice(5)) as Price;
  }
  if (text) s.log.push({ age: s.age, text });
  if (s.business) s.choice = businessPlan(s);
  return true;
}
export function tradeYear(s: Life) {
  const b = s.business;
  if (!b) return;
  const { jobs, wages, profit, late, closing, payout } = outlook(b);
  s.cash += share(b, payout);
  // An ordinary year is in the books. The journal keeps the first, the bad and the unusual ones.
  if (
    profit < 0 ||
    b.due ||
    late ||
    b.rival ||
    !lately(s, "Tideway cleaned", 5)
  )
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
        (payout ? " Your dividend was " + money(share(b, payout)) + "." : "") +
        (late
          ? " Harbour Flats switched cleaners and still owes " +
            money(late) +
            "."
          : ""),
    });
  if (!wages && jobs) s.energy = Math.max(0, s.energy - 20);
  b.cash = closing;
  b.due = late;
  b.years++;
  if (late) b.lost = true;
  productYear(s, b);
  partnerYear(s, b);
  if (b.rival) {
    const result = shortOfClients(b)
      ? "moved"
      : b.rival === "service"
        ? "service"
        : b.managed
          ? "managed"
          : s.seed % 3 === 0
            ? "lost"
            : "stayed";
    if (result === "lost") b.lost = true;
    s.memories.push("firm:renewal:" + result);
    s.log.push({ age: s.age, text: renewals[result] });
    delete b.rival;
  } else if (
    b.years >= 2 &&
    !shortOfClients(b) &&
    s.age < s.end &&
    !leftOut(s, "rivalCleaner") &&
    !s.memories.includes("firm:bid")
  ) {
    s.memories.push("firm:bid");
    b.rival = "offer";
    s.log.push({
      age: s.age,
      text: rivalTerms(b) + "See Work → Manage Tideway.",
    });
  }
}
