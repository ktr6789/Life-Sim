import { trailYear as pass } from "../src/trail";
import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { trailYear, type Trail } from "../src/trail";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed = 42, age = 40): Life => ({
  ...act(start(seed, "Jo", 18), "food"),
  age,
  cash: 5000,
  energy: 85,
  mood: 50,
});
const begun: Trail = {
  since: 30,
  acted: 39,
  done: 5,
  missed: 0,
  knees: 2,
  mended: 0,
  olwen: { age: 34, joined: false },
};
const walker = (change: Partial<Trail> = {}, seed = 42, age = 40): Life => ({
  ...adult(seed, age),
  trail: { ...begun, ...change },
});
const trek = (s: Life, id: string) => act(act(s, "trail"), "trek:" + id);
const menu = (s: Life) => act(s, "trail").choice!;
const year = (s: Life) => {
  const next = structuredClone({ ...s, choice: null, age: s.age + 1 });
  trailYear(next);
  return next;
};
const text = (s: Life) => s.log.map((l) => l.text).join(" ");
const seeds = (n: number) => Array.from({ length: n }, (_, seed) => seed);

it("starts at 18, ends at 80 and allows one walk a year", () => {
  expect(actions(adult(42, 17)).trail).toBeUndefined();
  expect(actions(adult(42, 80)).trail).toBeTruthy();
  expect(actions(adult(42, 81)).trail).toBeUndefined();
  const s = trek(adult(), "start");
  expect(s.trail).toMatchObject({ since: 40, done: 0 });
  const bus = trek(s, "bus");
  expect(bus.trail).toMatchObject({ done: 1, missed: 1, knees: 0 });
  expect(bus.cash).toBe(4850);
  for (const id of ["walk", "push", "bus", "rest"])
    expect(menu(bus).options["trek:" + id]).toBeUndefined();
});

it("the risks on the menu are the real ones", () => {
  expect(menu(walker()).text).toContain("20% chance");
  expect(menu(walker()).options["trek:push"]).toContain("30% chance");
  const n = 800;
  const back = seeds(n).filter(
    (seed) => trek(walker({}, seed), "walk").trail!.done === 5,
  ).length;
  expect(Math.abs((back * 100) / n - 20)).toBeLessThan(5);
  const pushed = seeds(n).map((seed) => trek(walker({}, seed), "push"));
  const hurt = pushed.filter((s) => s.trail!.rest);
  expect(Math.abs((hurt.length * 100) / n - 30)).toBeLessThan(6);
  expect(hurt[0].trail).toMatchObject({ done: 5, knees: 5, rest: 42 });
  expect(pushed.find((s) => !s.trail!.rest)!.trail).toMatchObject({
    done: 7,
    knees: 4,
  });
});

it("injured walkers rest and worn knees rule out long days", () => {
  const { options } = menu(walker({ rest: 42, knees: 5 }));
  expect(options["trek:walk"]).toBeUndefined();
  expect(options["trek:bus"]).toBeUndefined();
  expect(trek(walker({ rest: 42, knees: 5 }), "rest").trail!.knees).toBe(1);
  expect(menu(walker({ knees: 8 })).options["trek:push"]).toBeUndefined();
  expect(menu(walker({ knees: 8 })).options["trek:walk"]).toBeTruthy();
});

it("Olwen makes the walk safer until her hip goes", async () => {
  const met = walker({ done: 3, olwen: undefined });
  expect(menu(walker({ done: 2, olwen: undefined })).text).not.toContain(
    "Olwen",
  );
  const s = trek(met, "olwen:yes");
  expect(menu(met).text).toContain("20% chance");
  expect(menu(s).text).toContain("12% chance");
  expect(menu(s).options["trek:later:slow"]).toBeUndefined();
  const old = walker({ olwen: { age: 34, joined: true } });
  const slow = trek(old, "later:slow");
  expect(slow.trail).toMatchObject({ acted: 40, done: 5 });
  expect(text(year(year(slow)))).toContain("a pear drawn on the box");
  const ahead = trek(old, "later:ahead");
  expect(menu(ahead).options["trek:walk"]).toBeTruthy();
  expect(text(year(year(ahead)))).toContain("thought you already knew");
  expect(await restore(slow)).toEqual(slow);
});

it("finishing honestly", async () => {
  const s = trek(walker({ done: 12 }), "sign:true");
  expect(menu(walker({ done: 12 })).options["trek:sign:lie"]).toBeUndefined();
  expect(s.trail!.signed).toEqual({ age: 40, honest: true });
  expect(storySnapshot(s).text).toContain("walked all 900 kilometres");
  const mended = trek(s, "mend");
  expect(mended.trail!.mended).toBe(1);
  expect(await restore(mended)).toEqual(mended);
  const partly = trek(walker({ done: 12, missed: 2 }), "sign:true");
  expect(storySnapshot(partly).text).toContain(
    "walked 750 kilometres of the Long Edge and wrote down the parts you missed.",
  );
  for (const seed of seeds(60))
    expect(year({ ...partly, seed }).trail!.caught).toBeUndefined();
});

it("a lie in the book can be found out and put right", async () => {
  const lied = trek(walker({ done: 12, missed: 1 }), "sign:lie");
  const caught = seeds(600)
    .map((seed) => year({ ...lied, seed }))
    .filter((s) => s.trail!.caught);
  expect(Math.abs(caught.length / 6 - 15)).toBeLessThan(5);
  const s = caught[0];
  expect(s.mood).toBe(lied.mood - 12);
  expect(menu(s).text).toContain("a neat line through it");
  expect(storySnapshot(s).text).toContain("until a bus driver read the book");
  expect(await restore(s)).toEqual(s);
  const walked = trek({ ...s, energy: 85 }, "again");
  expect(walked.trail!.missed).toBe(0);
  const signed = trek(walked, "sign:true");
  expect(signed.trail!.caught).toBeUndefined();
  expect(signed.trail!.signed!.honest).toBe(true);
  expect(menu(signed).options["trek:sign:true"]).toBeUndefined();
  expect(storySnapshot(signed).text).toContain("walked all 900 kilometres");
});

it("resumes a decision and rejects impossible walks", async () => {
  const s = act(walker(), "trail");
  expect(act(await restore(s), "trek:walk")).toEqual(act(s, "trek:walk"));
  for (const change of [
    { since: 17 },
    { acted: 41 },
    { done: 13 },
    { missed: 6 },
    { knees: 11 },
    { rest: 43 },
    { mended: 12 },
    { olwen: { age: 41, joined: true } },
    { olwen: { age: 39, joined: true, later: { age: 40, choice: "slow" } } },
    { olwen: { age: 34, joined: false, later: { age: 40, choice: "slow" } } },
    { signed: { age: 40, honest: true } },
    { caught: 40 },
  ])
    await expect(
      restore(walker(change as unknown as Partial<Trail>)),
      JSON.stringify(change),
    ).rejects.toThrow();
});

it("whoever is closest to you has a say, and can say no", async () => {
  const home = (trust: number, seed = 42): Life => {
    const s = walker({}, seed);
    s.dating = true;
    s.people.peer = { ...s.people.peer, trust, closeness: 50 };
    return s;
  };
  const next = (s: Life, years = 1) => {
    const after = structuredClone({ ...s, choice: null, age: s.age + years });
    pass(after);
    return after;
  };
  const partner = home(50).people.peer.name;
  expect(menu(home(50)).text).toContain(partner);
  const came = trek(home(100), "tie:along");
  expect(came.trail!.tie).toMatchObject({ who: "peer", answer: "along" });
  expect(trek(home(0), "tie:along").trail!.tie!.answer).toBe("refused");
  expect(menu(came).options["trek:tie:along"]).toBeUndefined();
  expect(
    menu({ ...came, age: came.age + 6 }).options["trek:tie:along"],
  ).toBeDefined();
  const time = next(trek(home(50), "tie:time"));
  const alone = next(trek(home(50), "tie:alone"));
  expect(time.people.peer.closeness).toBe(53);
  expect(alone.people.peer).toMatchObject({ trust: 45, closeness: 46 });
  expect(alone.energy - time.energy).toBe(10);
  await expect(restore(came)).resolves.toBeTruthy();
  const bad = structuredClone(came);
  bad.trail!.tie!.age = 99;
  await expect(restore(bad)).rejects.toThrow();
  const single: Life = { ...home(50), dating: false };
  expect(menu(single).options["trek:tie:time"]).toContain(
    single.people.friend.name,
  );
});

it("time away costs you at work unless you cut your hours", () => {
  const s = walker();
  const after = (hours: 30 | 40) => {
    const at: Life = {
      ...s,
      skill: 50,
      workload: { hours, strain: 0, burned: false },
    };
    return trek(at, "push").skill;
  };
  expect(after(40)).toBe(47);
  expect(after(30)).toBe(50);
});
