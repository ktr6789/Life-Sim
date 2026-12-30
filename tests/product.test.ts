import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import type { Business } from "../src/business";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const books = (s: Life) => act({ ...s, choice: null }, "business");
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((life, id) => act(life, "firm:" + id), books(s));
const texts = (s: Life) => s.log.map((e) => e.text).join("\n");

// Seeds 0 to 7 have a spray that marks stone. Seed 8 doesn't.
function owner(seed = 8, change: Partial<Business> = {}): Life {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = 32;
  s.memories.push("firm:bid", "firm:renewal:stayed");
  s.business = {
    cash: 4000,
    due: 0,
    price: 1200,
    staffed: false,
    years: 4,
    lost: false,
    ...change,
  };
  return s;
}

it("offers a product after three years when Tideway can afford it", () => {
  const s = books(owner());
  expect(s.choice?.options["firm:product"]).toContain("20 energy");
  const plan = act(s, "firm:product");
  expect(plan.choice?.text).toContain("1 in 3");
  expect(act(plan, "firm:review").choice?.title).toBe("Tideway Cleaning");
  for (const early of [
    owner(8, { years: 2 }),
    owner(8, { cash: 700 }),
    { ...owner(), energy: 15 },
  ])
    expect(books(early).choice?.options["firm:product"]).toBeUndefined();
  const poor = act(books(owner(8, { cash: 1200 })), "firm:product");
  expect(poor.choice?.options["firm:spray"]).toBeUndefined();
  expect(poor.choice?.text).toContain("more than Tideway can spare");
});

it.each([
  ["bar", 800, 600, "Tideway Salt Bar adds $600 a year"],
  ["spray", 1500, 1300, "Lemon Tide adds $1,300 a year"],
] as const)(
  "the %s costs %i once and adds %i a year",
  async (id, cost, sales, terms) => {
    const s = owner();
    const plain = act(s, "age").business!;
    const plan = await resume(act(books(s), "firm:product"));
    const made = act(plan, "firm:" + id);
    expect(made.business!.cash).toBe(4000 - cost);
    expect(made.energy).toBe(s.energy - 20);
    expect(made.choice?.text).toContain(terms);
    expect(made.choice?.options["firm:product"]).toBeUndefined();
    const later = act(await resume(act(made, "firm:back")), "age");
    expect(later.business!.cash).toBe(plain.cash - cost + sales);
    expect(later.business!.product).toEqual({ id, since: 4 });
    expect(storySnapshot(later).text).toContain(made.log.at(-1)!.text);
  },
);

it("a friend from the print shop saves $200 on labels", () => {
  const s = owner();
  s.memories.push("promise:shop:kept");
  const plan = act(books(s), "firm:product");
  expect(plan.choice?.text).toContain(s.people.friend.name);
  expect(act(plan, "firm:bar").business!.cash).toBe(3400);
});

it("a marked bench can be recalled or labelled, and never comes back", async () => {
  const launched = act(pick(owner(1), "product", "spray"), "firm:back");
  const marked = await resume(act(launched, "age"));
  expect(marked.business!.product?.fault).toBe("open");
  const open = books(marked);
  expect(open.choice?.text).toContain("left marks");
  const recall = act(open, "firm:recall");
  expect(recall.business!.cash).toBe(marked.business!.cash - 900);
  expect(recall.choice?.text).toContain("adds $1,300 a year");
  const label = act(open, "firm:label");
  expect(label.business!.cash).toBe(marked.business!.cash);
  expect(label.choice?.text).toContain("adds $500 a year");
  for (const s of [recall, label]) {
    const next = act(act(s, "firm:back"), "age");
    expect(next.business!.product).toEqual(s.business!.product);
    expect(books(next).choice?.options["firm:recall"]).toBeUndefined();
  }
  expect(storySnapshot(await resume(recall)).text).toContain(
    "framed the apology",
  );
  expect(storySnapshot(await resume(label)).text).toContain("Not for stone");
  const broke = { ...marked, business: { ...marked.business!, cash: 100 } };
  expect(books(broke).choice?.options["firm:recall"]).toBeUndefined();
  expect(books(broke).choice?.options["firm:label"]).toBeTruthy();
});

it("Rowan labels a faulty spray, and a steady product earns an order", () => {
  const rowan = owner(1, {
    managed: true,
    staffed: true,
    stake: 60,
    product: { id: "spray", since: 4 },
  });
  expect(act(rowan, "age").business!.product?.fault).toBe("labelled");
  let s = act(pick(owner(), "product", "bar"), "firm:back");
  for (let i = 0; i < 4; i++) s = act({ ...s, choice: null }, "age");
  expect(texts(s)).toContain("The ferry company");
  const closed = pick(s, "close", "confirm");
  expect(closed.business).toBeUndefined();
  expect(storySnapshot(closed).text).toContain("The ferry company");
});

it("old businesses load unchanged and damaged products are rejected", async () => {
  const s = owner();
  expect(await resume(s)).toEqual(s);
  for (const product of [
    null,
    { id: "wax", since: 4 },
    { id: "bar", since: 2 },
    { id: "bar", since: 5 },
    { id: "bar", since: 4, fault: "open" },
    { id: "spray", since: 3, fault: "burnt" },
  ])
    await expect(
      resume({ ...s, business: { ...s.business!, product } as Business }),
    ).rejects.toThrow(/damaged/);
});
