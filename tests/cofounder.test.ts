import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { businessEquity, type Business } from "../src/business";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const books = (s: Life) => act({ ...s, choice: null }, "business");
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((life, id) => act(life, "firm:" + id), books(s));
const texts = (s: Life) => s.log.map((e) => e.text).join("\n");
const birthday = (s: Life) => act({ ...s, choice: null }, "age");
function owner(change: Partial<Business> = {}): Life {
  const s = act(start(8, "Jo", 18), "food");
  s.age = 32;
  s.memories.push("firm:bid", "firm:renewal:stayed");
  s.business = {
    cash: 4000,
    due: 0,
    price: 1200,
    staffed: true,
    years: 4,
    lost: false,
    ...change,
  };
  return s;
}
const partners = () => pick(owner(), "mina", "partner");

it("Mina only asks an outright owner who has employed her for a while", () => {
  expect(books(owner()).choice?.options["firm:mina"]).toBeDefined();
  for (const change of [
    { staffed: false },
    { years: 1 },
    { stake: 60 as const },
    { cash: 0 },
  ])
    expect(books(owner(change)).choice?.options["firm:mina"]).toBeUndefined();
  const refused = pick(owner(), "mina", "review");
  expect(refused.business).toEqual(owner().business);
});

it.each([1, 701, 4000, 20001])(
  "buying in with %i in the bank never changes what the player owns",
  (cash) => {
    const s = owner({ cash });
    const done = pick(s, "mina", "partner");
    const gain = businessEquity(done.business!) - cash;
    expect(gain).toBeLessThanOrEqual(0);
    expect(gain).toBeGreaterThanOrEqual(-1);
    expect(done.cash).toBe(s.cash);
  },
);

it("a partner earns less in wages and takes 30% of withdrawals", async () => {
  const plain = birthday(owner()).business!.cash - 4000;
  const s = await resume(partners());
  const before = s.business!.cash;
  expect(birthday(s).business!.cash - before).toBe(plain + 1200);
  const options = books(s).choice!.options;
  expect(options["firm:solo"]).toBeUndefined();
  expect(options["firm:mina"]).toBeUndefined();
  expect(options["firm:draw"]).toContain("keep $700");
  expect(pick(s, "draw").cash - s.cash).toBe(700);
});

it("a partnership cannot also take Rowan’s money", () => {
  const s = partners();
  s.business = { ...s.business!, cash: 0, lost: true, price: 1600 };
  const options = books(s).choice!.options;
  expect(options["firm:capital"]).toBeUndefined();
  expect(options["firm:close"]).toBeDefined();
});

it.each([
  ["hall", 150, "raffle", 8, 0],
  ["nohall", 0, "bad contract", 0, 5],
] as const)(
  "answering %s has its own cost and result",
  async (id, cost, line, mood, skill) => {
    const asked = await resume(birthday(partners()));
    expect(texts(asked)).toContain("before it’s on the posters");
    asked.mood = 50;
    const done = await resume(pick(asked, id));
    expect(asked.business!.cash - done.business!.cash).toBe(cost);
    const next = birthday(done);
    const settled = birthday({
      ...done,
      business: {
        ...done.business!,
        mina: { ...done.business!.mina!, hall: "done" },
      },
    });
    expect(texts(next)).toContain(line);
    expect([next.mood - settled.mood, next.skill - settled.skill]).toEqual([
      mood,
      skill,
    ]);
    expect(texts(birthday(next)).split(line)).toHaveLength(2);
  },
);

it("an unanswered promise ends without costing Tideway", () => {
  const asked = birthday(partners());
  const next = birthday(asked);
  expect(texts(next)).toContain("receipt for the bleach");
  expect(next.business!.mina!.hall).toBe("done");
  expect(books(next).choice?.options["firm:nohall"]).toBeUndefined();
});

it("leaving pays the player’s share and Mina keeps the business", async () => {
  const s = partners();
  const left = pick(s, "close", "confirm");
  expect(left.cash - s.cash).toBe(businessEquity(s.business!));
  expect(left.business).toBeUndefined();
  expect(left.memories).not.toContain("firm:closed");
  const story = JSON.stringify(storySnapshot(await resume(left)));
  expect(story).toContain("Mina became your partner");
  expect(story).toContain("terrible logo");
});

it("rejects a partner alongside another owner or a future start", async () => {
  const s = partners();
  for (const change of [
    { stake: 60 as const },
    { staffed: false },
    { mina: { since: 9 } },
    { mina: { since: 4, hall: "ask" as const } },
  ])
    await expect(
      resume({ ...s, choice: null, business: { ...s.business!, ...change } }),
    ).rejects.toThrow();
});
