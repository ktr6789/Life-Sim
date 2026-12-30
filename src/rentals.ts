import type { Choice, Life } from "./life";
import { city, money } from "./relationships/shared";
const markets = {
  Sydney: { price: 240000, rent: 1500 },
  Newcastle: { price: 168000, rent: 1100 },
  Wellington: { price: 216000, rent: 1350 },
};
const repair = 3600,
  upgrade = 12000,
  upkeep = 300,
  agent = 250;
type Unit = {
  id: number;
  place: keyof typeof markets;
  managed: boolean;
  improved: boolean;
  wear: number;
  term: number;
  short: boolean;
  tenant: string;
};
export type Rentals = { next: number; units: Unit[]; earned: number };
export function validRentals(s: Life) {
  const r = s.rentals;
  return (
    r === undefined ||
    (!!r &&
      s.age >= 24 &&
      Number.isSafeInteger(r.next) &&
      r.next > 0 &&
      Number.isSafeInteger(r.earned) &&
      Array.isArray(r.units) &&
      r.units.every(
        (u) =>
          u &&
          Number.isSafeInteger(u.id) &&
          u.id > 0 &&
          u.id < r.next &&
          Object.hasOwn(markets, u.place) &&
          typeof u.managed === "boolean" &&
          typeof u.improved === "boolean" &&
          typeof u.short === "boolean" &&
          typeof u.tenant === "string" &&
          Number.isInteger(u.wear) &&
          u.wear >= 0 &&
          u.wear <= 3 &&
          Number.isInteger(u.term) &&
          u.term >= 0 &&
          u.term + u.wear <= 3 &&
          (!u.managed || u.term > 0),
      ) &&
      new Set(r.units.map((u) => u.id)).size === r.units.length)
  );
}
function value(u: Unit) {
  return (
    markets[u.place].price +
    (u.improved ? upgrade : 0) -
    (u.wear === 3 ? repair : 0)
  );
}
function rate(u: Unit, short = u.short) {
  return markets[u.place].rent + (u.improved ? 200 : 0) + (short ? 300 : 0);
}
function net(u: Unit) {
  return u.term ? rate(u) - upkeep - (u.managed ? agent : 0) : 0;
}
export function rentalIncome(s: Life) {
  return s.rentals?.units.reduce((n, u) => n + net(u), 0) ?? 0;
}
export function rentalValue(s: Life) {
  return s.rentals?.units.reduce((n, u) => n + value(u), 0) ?? 0;
}
export function vacancy(s: Life) {
  return s.rentals?.units.some((u) => !u.term);
}
function name(u: Unit) {
  return u.place + " studio " + u.id;
}
function tenant(s: Life, u: Unit, short: boolean) {
  return (short ? ["Perry", "Vic", "Bryn"] : ["Lina", "Adel", "Zara"])[
    (s.seed + s.age + u.id) % 3
  ];
}
function lease(s: Life, u: Unit, short: boolean) {
  u.short = short;
  u.term = short ? 1 : 3 - u.wear;
  u.tenant = tenant(s, u, short);
}
export function rentYear(s: Life) {
  const r = s.rentals;
  if (!r) return;
  // The monthly surplus already settled the cash. Only update the history here.
  r.earned += 12 * rentalIncome(s);
  for (const u of r.units) {
    if (!u.term) continue;
    u.wear++;
    u.term--;
    if (u.term) continue;
    if (u.managed) {
      u.wear = 0;
      lease(s, u, false);
    } else {
      s.log.push({
        age: s.age,
        text:
          u.tenant +
          " moved out of " +
          name(u) +
          ". " +
          (u.wear === 3
            ? "The kitchen needs repairs before the next tenant. "
            : "") +
          "Review Rental properties in Assets.",
      });
      u.tenant = "";
    }
  }
}
const back = { "rent:back": "Back to life" };
// Limits and the strongest rival are percentages of the market price.
const limits = {
  low: ["Bid carefully", 96],
  fair: ["Bid to market price", 100],
  high: ["Bid to win", 106],
} as const;
type Limit = keyof typeof limits;
const rooms = [
  "A quiet morning. Two bidders are waiting and one keeps checking the bus times.",
  "Five bidders stand around the kitchen. Nobody wants to be seen measuring first.",
  "The queue reaches the stairs. Three people have already chosen curtains.",
];
const percent = (s: Life, share: number) =>
  (markets[city(s)].price / 100) * share;
function rival(s: Life) {
  const roll = (Math.imul(s.seed + 1, 2654435761) >>> 8) + s.age * 5;
  const crowd = roll % 3;
  // Each crowd covers six possible prices, from 94% to 107% of the market.
  return { crowd, share: 94 + crowd * 4 + (Math.floor(roll / 3) % 6) };
}
function canAttend(s: Life) {
  return (
    s.energy >= 20 &&
    !s.used.includes("auction") &&
    s.cash >= percent(s, limits.low[1])
  );
}
function auctionPlan(s: Life): Choice {
  const options: Record<string, string> = {};
  if (canAttend(s))
    for (const [key, [label, share]] of Object.entries(limits))
      if (s.cash >= percent(s, share))
        options["rent:bid:" + key] =
          label + " · up to " + money(percent(s, share)) + " · 20 energy";
  return {
    title: "Studio auction",
    text:
      rooms[rival(s).crowd] +
      " The studio is sold as is and its kitchen needs " +
      money(repair) +
      " of repairs before anyone can rent it. The same studio in good order costs " +
      money(markets[city(s)].price) +
      " without an auction. If your limit wins, you pay just above the next bidder. If it loses, you keep your savings. One auction a year.",
    options: { ...options, "rent:leave": "Leave before bidding", ...back },
  };
}
function unitPlan(s: Life, u: Unit, selling = false): Choice {
  const options: Record<string, string> = {};
  const title = name(u);
  const text = "Value " + money(value(u)) + ". ";
  if (selling)
    return {
      title: "Sell " + title + "?",
      rentalId: u.id,
      text:
        text +
        "You receive " +
        money(Math.floor(value(u) * 0.98)) +
        " after a 2% sale fee." +
        (u.term ? " The buyer takes over " + u.tenant + "’s lease." : ""),
      options: {
        "rent:confirm": "Confirm sale",
        "rent:keep": "Keep studio",
        ...back,
      },
    };
  let detail = "";
  if (u.term) {
    detail =
      u.tenant +
      " · " +
      u.term +
      (u.term === 1 ? " year" : " years") +
      " on lease. Rent " +
      money(rate(u)) +
      " less $300 upkeep" +
      (u.managed ? " and $250 management" : "") +
      " = " +
      money(net(u)) +
      " a month. " +
      (u.managed
        ? "The agency handles repairs and renewals."
        : "Review the studio when the lease ends.");
    if (u.managed) options["rent:self"] = "Manage it myself";
  } else if (u.wear === 3) {
    detail = "Vacant. Repair the kitchen for $3,600 before leasing again.";
    if (s.cash >= repair)
      options["rent:repair"] = "Repair kitchen · " + money(repair);
  } else {
    detail =
      "Vacant. Upkeep costs $300 per occupied month. After three occupied years, repairs cost $3,600. An agency handles repairs and renewals for $250 a month on top of upkeep. A renovation adds $200 to monthly rent and $12,000 to value.";
    options["rent:long"] =
      tenant(s, u, false) +
      " · " +
      (3 - u.wear) +
      (u.wear === 2 ? " year" : " years") +
      " · " +
      money(rate(u, false)) +
      "/mo";
    options["rent:short"] =
      tenant(s, u, true) +
      " · 1 year · " +
      money(rate(u, true)) +
      "/mo · 20 energy";
    if (s.energy < 20) delete options["rent:short"];
    if (!u.wear)
      options["rent:manage"] =
        "Hire agency · " + money(rate(u, false) - upkeep - agent) + " net/mo";
    if (!u.improved && s.cash >= upgrade)
      options["rent:upgrade"] = "Renovate studio · " + money(upgrade);
  }
  return {
    title,
    rentalId: u.id,
    text: text + detail,
    options: {
      ...options,
      "rent:sell": "Sell studio",
      "rent:list": "All properties",
      ...back,
    },
  };
}
export function rentPlan(s: Life, page = 0): Choice {
  const place = city(s);
  const market = markets[place];
  const units = s.rentals?.units ?? [];
  const options: Record<string, string> = {};
  const size = 5;
  for (const u of units.slice(page * size, (page + 1) * size))
    options["rent:" + u.id] =
      name(u) +
      " · " +
      (u.term
        ? u.tenant + " · " + money(net(u)) + "/mo"
        : u.wear === 3
          ? "Needs repairs"
          : "Vacant");
  if (page > 0) options["rent:page:" + (page - 1)] = "Previous properties";
  if ((page + 1) * size < units.length)
    options["rent:page:" + (page + 1)] = "More properties";
  if (s.cash >= market.price && s.energy >= 20)
    options["rent:buy"] =
      "Buy " + place + " studio · " + money(market.price) + " · 20 energy";
  if (canAttend(s)) options["rent:auction"] = "Visit a studio auction";
  return {
    title: "Rental properties",
    rentalPage: page,
    text:
      units.length +
      " studios · " +
      money(rentalValue(s)) +
      " value · " +
      money(rentalIncome(s)) +
      " net per month. A studio in " +
      place +
      " costs " +
      money(market.price) +
      " cash and 20 energy. Rent starts at " +
      money(market.rent) +
      " a month before $300 upkeep. Buying leaves your home unchanged.",
    options: { ...options, ...back },
  };
}
export function manageRental(s: Life, id: string, previous: Choice) {
  if (s.age < 24) return false;
  if (id === "rent:back") return true;
  const u = s.rentals?.units.find((v) => v.id === previous.rentalId);
  const quote = u
    ? unitPlan(s, u, !!previous.options["rent:confirm"])
    : previous.options["rent:leave"]
      ? auctionPlan(s)
      : rentPlan(s, previous.rentalPage);
  if (!Object.hasOwn(quote.options, id)) return false;
  const note = (text: string) => s.log.push({ age: s.age, text });
  function buy(price: number, wear: number) {
    const r = (s.rentals ??= { next: 1, units: [], earned: 0 });
    const place = city(s);
    const unit: Unit = {
      place,
      id: r.next++,
      wear,
      term: 0,
      short: false,
      managed: false,
      improved: false,
      tenant: "",
    };
    s.cash -= price;
    s.energy -= 20;
    r.units.push(unit);
    s.choice = unitPlan(s, unit);
    return unit;
  }
  if (id === "rent:buy") {
    const unit = buy(markets[city(s)].price, 0);
    note("You bought " + name(unit) + " to rent out.");
    return true;
  }
  if (id === "rent:auction") {
    s.choice = auctionPlan(s);
    return true;
  }
  if (id === "rent:leave") {
    s.choice = rentPlan(s);
    return true;
  }
  if (id.startsWith("rent:bid:")) {
    const limit = limits[id.slice(9) as Limit][1];
    const { share } = rival(s);
    s.used.push("auction");
    if (limit > share) {
      const price = percent(s, share) + 500;
      const unit = buy(price, 3);
      note(
        "The hammer fell on your bid of " +
          money(price) +
          ". You won " +
          name(unit) +
          " and a kitchen tap that hums.",
      );
      return true;
    }
    s.energy -= 20;
    const text =
      "You were outbid. The studio sold for " +
      money(percent(s, share) + 500) +
      ".";
    note(text + " You walked home with your savings.");
    const plan = rentPlan(s);
    s.choice = { ...plan, text: text + " " + plan.text };
    return true;
  }
  if (id.startsWith("rent:page:") || id === "rent:list") {
    s.choice = rentPlan(s, id === "rent:list" ? 0 : Number(id.slice(10)));
    return true;
  }
  if (!u) {
    const selected = s.rentals?.units.find((v) => id === "rent:" + v.id);
    if (!selected) return false;
    s.choice = unitPlan(s, selected);
    return true;
  }
  if (id === "rent:confirm") {
    const price = Math.floor(value(u) * 0.98);
    s.cash += price;
    s.rentals!.units = s.rentals!.units.filter((v) => v.id !== u.id);
    note(
      "You sold " + name(u) + " and received " + money(price) + " after fees.",
    );
    s.choice = rentPlan(s);
    return true;
  }
  if (id === "rent:upgrade") {
    s.cash -= upgrade;
    u.improved = true;
    note("You renovated " + name(u) + ".");
  }
  if (id === "rent:repair") {
    s.cash -= repair;
    u.wear = 0;
    note("You repaired the kitchen in " + name(u) + ".");
  }
  if (id === "rent:self") {
    u.managed = false;
    note("You took over management of " + name(u) + ".");
  }
  if (["rent:short", "rent:long", "rent:manage"].includes(id)) {
    if (id === "rent:short") s.energy -= 20;
    u.managed = id === "rent:manage";
    lease(s, u, id === "rent:short");
    note(
      u.tenant +
        " moved into " +
        name(u) +
        ". Net rent is " +
        money(net(u)) +
        " a month.",
    );
  }
  s.choice = unitPlan(s, u, id === "rent:sell");
  return true;
}
