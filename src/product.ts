import type { Business } from "./business";
import type { Choice, Life } from "./life";
import { money, spendEnergy } from "./relationships/shared";

const recall = 900;
const printDiscount = 200;
const products = {
  bar: {
    name: "Tideway Salt Bar",
    label: "Salt soap bar",
    cost: 800,
    sales: 600,
    limited: 600,
    launch:
      "You poured the first Tideway Salt Bars into old loaf tins. The whole flat smelt like a clean beach.",
    order:
      "The ferry company put Tideway Salt Bars in every washroom. You used one on your way to work.",
  },
  spray: {
    name: "Lemon Tide",
    label: "Lemon cleaning spray",
    cost: 1500,
    sales: 1300,
    limited: 500,
    launch:
      "You bottled the first batch of Lemon Tide. Batch zero had taken the varnish off a chopping board, so nobody talks about batch zero.",
    order:
      "A bakery wrote Lemon Tide into its closing checklist. Somebody had added “smells better than Kev”.",
  },
};
export type Product = {
  id: keyof typeof products;
  // Tideway's trading years when it launched.
  since: number;
  fault?: "open" | "recalled" | "labelled";
};
const orderAfter = 4;
const story = "firm:product:";

export function validProduct(b: Business) {
  const p = b.product;
  return (
    p === undefined ||
    (!!p &&
      typeof p.id === "string" &&
      Object.hasOwn(products, p.id) &&
      Number.isInteger(p.since) &&
      p.since >= 3 &&
      p.since <= b.years &&
      (p.fault === undefined ||
        (p.id === "spray" &&
          p.since < b.years &&
          ["open", "recalled", "labelled"].includes(p.fault))))
  );
}
export function productSales(b: Business) {
  if (!b.product) return 0;
  const { sales, limited } = products[b.product.id];
  return b.product.fault === "open" || b.product.fault === "labelled"
    ? limited
    : sales;
}
function cost(s: Life, id: Product["id"]) {
  const labels = s.memories.includes("promise:shop:kept") ? printDiscount : 0;
  return products[id].cost - labels;
}
// The caller checks that Tideway can still pay its bills afterwards.
type CanPay = (amount: number) => boolean;
export function canDevelop(s: Life, b: Business, canPay: CanPay) {
  return (
    !b.product &&
    !b.managed &&
    !b.rival &&
    b.years >= 3 &&
    s.energy >= 20 &&
    canPay(cost(s, "bar"))
  );
}
export function productPlan(s: Life, canPay: CanPay): Choice {
  const options: Record<string, string> = {
    "firm:bar": `${products.bar.label} · ${money(cost(s, "bar"))}`,
  };
  if (canPay(cost(s, "spray")))
    options["firm:spray"] =
      `${products.spray.label} · ${money(cost(s, "spray"))}`;
  options["firm:review"] = "Keep to cleaning";
  return {
    title: "Something with your name on it",
    text:
      `Clients keep asking what you clean with. Tideway can pay to make one product. The soap bar adds ${money(products.bar.sales)} profit a year. ` +
      `The spray adds ${money(products.spray.sales)}, with a 1 in 3 chance that it marks stone benches in its first year. ` +
      `You could then recall it for ${money(recall)} or add a warning label and sell less.` +
      (cost(s, "bar") < products.bar.cost
        ? ` ${s.people.friend.name} will print the labels, which saves ${money(printDiscount)}.`
        : "") +
      (options["firm:spray"]
        ? ""
        : ` The spray costs ${money(cost(s, "spray"))}, more than Tideway can spare.`) +
      " Testing takes 20 energy.",
    options,
  };
}
export function productTerms(b: Business) {
  const p = b.product;
  if (!p) return "";
  const { name, sales, limited } = products[p.id];
  if (p.fault === "open")
    return `${name} left marks on three stone benches. Recall it for ${money(recall)} to fix the recipe and sell ${money(sales)} a year again. Or add a warning label for free and sell ${money(limited)}. `;
  return `${name} adds ${money(productSales(b))} a year. `;
}
export function productOptions(b: Business, canPay: CanPay) {
  const options: Record<string, string> = {};
  if (b.product?.fault !== "open") return options;
  if (canPay(recall)) options["firm:recall"] = "Recall it · " + money(recall);
  options["firm:label"] = "Add a warning label · free";
  return options;
}
const recalled =
  "You recalled Lemon Tide, resealed three stone benches and fixed the recipe. One client framed the apology.";
const labelled =
  "You added “Not for stone” to every Lemon Tide label. Sales settled at the smaller shops.";

// Applies firm:bar, firm:spray, firm:recall and firm:label. Returns the journal text.
export function changeProduct(s: Life, b: Business, id: string) {
  if (id === "firm:bar" || id === "firm:spray") {
    const key = id === "firm:bar" ? "bar" : "spray";
    b.cash -= cost(s, key);
    spendEnergy(s, 20);
    b.product = { id: key, since: b.years };
    if (!s.memories.includes(story + key)) s.memories.push(story + key);
    return products[key].launch;
  }
  if (!b.product) return "";
  if (id === "firm:recall") {
    b.cash -= recall;
    b.product.fault = "recalled";
    remember(s, "recalled");
    return recalled;
  }
  b.product.fault = "labelled";
  remember(s, "labelled");
  return labelled;
}
function remember(s: Life, fact: string) {
  if (!s.memories.includes(story + fact)) s.memories.push(story + fact);
}
// Called after a trading year has been counted.
export function productYear(s: Life, b: Business) {
  const p = b.product;
  if (!p) return;
  const age = b.years - p.since;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (p.id === "spray" && age === 1 && (s.seed >>> 3) % 3 === 0) {
    if (b.managed) {
      p.fault = "labelled";
      remember(s, "labelled");
      note(
        "Lemon Tide marked three stone benches. Rowan added a warning label and sales dropped.",
      );
    } else {
      p.fault = "open";
      note(
        "Lemon Tide marked three stone benches. Open Work → Manage Tideway to decide what to do.",
      );
    }
  }
  if (age === orderAfter && p.fault !== "open") {
    remember(s, "order:" + p.id);
    note(products[p.id].order);
  }
}
export function productStories(s: Life) {
  const has = (fact: string) => s.memories.includes(story + fact);
  const lines: string[] = [];
  for (const id of ["bar", "spray"] as const) {
    if (has(id)) lines.push(products[id].launch);
    if (id === "spray" && has("recalled")) lines.push(recalled);
    if (id === "spray" && has("labelled"))
      lines.push("Lemon Tide carried a “Not for stone” label after that.");
    if (has("order:" + id)) lines.push(products[id].order);
  }
  return lines;
}
