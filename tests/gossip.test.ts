import { expect, it } from "vitest";
import { gossipYear, type Gossip } from "../src/gossip";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed = 42): Life => ({
  ...act(start(seed, "Jo", 18), "food"),
  age: 30,
  cash: 5000,
  energy: 85,
  mood: 50,
});
const running: Gossip = {
  since: 26,
  acted: 29,
  readers: 1000,
  heat: 5,
  harm: 0,
};
const writer = (change: Partial<Gossip> = {}, seed = 42): Life => ({
  ...adult(seed),
  gossip: { ...running, ...change },
});
const post = (s: Life, id: string) => act(act(s, "gossip"), "anon:" + id);
const menu = (s: Life) => act(s, "gossip").choice!;
const year = (s: Life) => {
  const next = structuredClone({ ...s, choice: null, age: s.age + 1 });
  gossipYear(next);
  return next;
};
const text = (s: Life) => s.log.map((l) => l.text).join(" ");
const seeds = (n: number) => Array.from({ length: n }, (_, seed) => seed);

it("starts at 18 and posts once a year", () => {
  expect(actions({ ...adult(), age: 17 }).gossip).toBeUndefined();
  const s = post(adult(), "start");
  expect(s.gossip).toMatchObject({ readers: 50, heat: 0 });
  const kind = post(s, "kind");
  expect(kind.gossip).toMatchObject({ readers: 205, heat: 0 });
  expect(kind.energy).toBe(70);
  for (const id of ["kind", "true", "rumour", "quiet"])
    expect(menu(kind).options["anon:" + id]).toBeUndefined();
});

it("riskier posts bring more readers and more people looking", () => {
  const s = writer();
  expect(menu(s).text).toContain("20% chance");
  expect(post(s, "kind").gossip).toMatchObject({ readers: 1248, heat: 5 });
  expect(post(s, "true").gossip).toMatchObject({ readers: 1597, heat: 6 });
  expect(post(s, "rumour").gossip).toMatchObject({ readers: 2093, heat: 7 });
  expect(post(s, "quiet").gossip).toMatchObject({ readers: 900, heat: 2 });
  // Growth slows as the town runs out of people who haven’t read it.
  const grown = (readers: number) =>
    post(writer({ readers }), "true").gossip!.readers - readers;
  expect(grown(50000)).toBeLessThan(grown(30000));
  const wrong = seeds(500).filter(
    (seed) => post(writer({}, seed), "rumour").gossip!.harm,
  ).length;
  expect(Math.abs(wrong / 5 - 40)).toBeLessThan(7);
});

it("is found out as often as the menu says, and a lie costs a friend", () => {
  const found = seeds(600)
    .map((seed) => year(writer({}, seed)))
    .filter((s) => s.gossip!.outed);
  expect(Math.abs(found.length / 6 - 20)).toBeLessThan(6);
  const seed = found[0].seed;
  const told = (honest: boolean) =>
    year(writer({ friend: { age: 29, honest } }, seed)).people.friend.closeness;
  expect(told(false)).toBe(Math.max(0, told(true) - 25));
  expect(Object.keys(menu(found[0]).options)).toEqual([
    "anon:own",
    "anon:delete",
    "anon:back",
  ]);
});

it("owning up costs half the readers and a claim for each person hurt", async () => {
  expect(menu(writer({ outed: 30, harm: 2 })).options["anon:own"]).toBe(
    "Put your name on every post · pay $5,000 in claims",
  );
  expect(menu(writer({ outed: 30 })).options["anon:own"]).toBe(
    "Put your name on every post",
  );
  const s = post(writer({ outed: 30, harm: 2 }), "own");
  expect(s.cash).toBe(0);
  expect(s.gossip).toMatchObject({ named: true, readers: 500, heat: 0 });
  const { options } = menu(s);
  expect(options["anon:true"]).toBeTruthy();
  expect(options["anon:rumour"]).toBeUndefined();
  expect(options["anon:sell"]).toBeUndefined();
  expect(year(s).gossip!.outed).toBe(30);
  expect(storySnapshot(s).text).toContain("and then you signed it.");
  expect(await restore(s)).toEqual(s);
});

it.each([
  [true, "asleep behind it", 11000],
  [false, "nobody behind it", 5000],
] as const)(
  "the wall on Pike Street remembers · paid %s",
  (took, later, cash) => {
    expect(menu(writer()).options["anon:crane:take"]).toBeUndefined();
    const s = post(
      writer({ readers: 2000, heat: 0 }),
      took ? "crane:take" : "crane:print",
    );
    expect(s.cash).toBe(cash);
    expect(menu(s).options["anon:crane:take"]).toBeUndefined();
    s.gossip!.heat = 0;
    expect(text(year(year(year(s))))).toContain(later);
    // Leaving the account behind doesn’t change what happens.
    expect(text(year(year(year(post(s, "delete")))))).toContain(later);
  },
);

it("a friend asks once", () => {
  const s = writer({ readers: 3000 });
  const honest = post(s, "friend:yes");
  expect(honest.gossip).toMatchObject({ friend: { honest: true }, heat: 6 });
  expect(menu(honest).options["anon:friend:yes"]).toBeUndefined();
  expect(post(s, "friend:no").gossip!.heat).toBe(5);
});

it("can be sold, and then writes about you", async () => {
  const s = post(writer({ readers: 5000 }), "sell");
  expect(s.cash).toBe(6000);
  expect(actions(s).gossip).toBeUndefined();
  expect(text(year(year(s)))).toContain("posted something about you");
  expect(await restore(s)).toEqual(s);
});

it("resumes a decision and rejects impossible accounts", async () => {
  const s = act(writer(), "gossip");
  expect(act(await restore(s), "anon:rumour")).toEqual(act(s, "anon:rumour"));
  for (const change of [
    { since: 17 },
    { acted: 25 },
    { readers: -1 },
    { heat: 11 },
    { harm: 9 },
    { crane: { age: 31, took: true } },
    { crane: { age: 30, took: "yes" } },
    { friend: { age: 30 } },
    { outed: 31 },
    { named: true },
    { ended: { age: 30, why: "bored" } },
  ])
    await expect(
      restore(writer(change as unknown as Partial<Gossip>)),
      JSON.stringify(change),
    ).rejects.toThrow();
});

it("an account loses readers while its writer is on the run", () => {
  const s = writer();
  s.crime = { run: {} } as Life["crime"];
  expect(year(s).gossip).toMatchObject({ readers: 800 });
  expect(year(s).gossip!.outed).toBeUndefined();
});

it("a partner takes it better when they already knew", async () => {
  const seed = seeds(200).find(
    (n) => year(writer({ heat: 5 }, n)).gossip!.outed !== undefined,
  )!;
  const s = writer({ heat: 4 }, seed);
  s.dating = true;
  s.people.peer = { ...s.people.peer, trust: 50, closeness: 50 };
  const { name } = s.people.peer;
  const told = post(s, "tell");
  expect(told.gossip).toMatchObject({ told: name, heat: 5 });
  expect(menu(told).options["anon:tell"]).toBeUndefined();
  await expect(restore(told)).resolves.toBeTruthy();
  expect(year(told).people.peer.closeness).toBeGreaterThan(50);
  const secret = structuredClone(s);
  secret.gossip!.heat = 5;
  const after = year(secret);
  expect(after.people.peer).toMatchObject({ trust: 35, closeness: 40 });
  expect(text(after)).toContain(name);
  expect(menu({ ...s, dating: false }).options["anon:tell"]).toBeUndefined();
});

it("being named for a false rumour follows you to work", () => {
  const seed = seeds(200).find(
    (n) => year(writer({ heat: 5 }, n)).gossip!.outed !== undefined,
  )!;
  const named = (harm: number) =>
    year({ ...writer({ heat: 5, harm }, seed), skill: 50 });
  expect(named(1).skill).toBe(45);
  expect(named(0).skill).toBe(50);
});
