import { terraceYear as pass } from "../src/terrace";
import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { terraceYear, type Terrace } from "../src/terrace";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed = 42, age = 40): Life => ({
  ...act(start(seed, "Jo", 18), "food"),
  age,
  cash: 9000,
  energy: 85,
  mood: 50,
});
const following: Terrace = {
  since: 30,
  acted: 39,
  seasons: 4,
  division: 4,
  club: 5,
};
const fan = (change: Partial<Terrace> = {}, seed = 42): Life => ({
  ...adult(seed),
  terrace: { ...following, ...change },
});
const go = (s: Life, id: string) => act(act(s, "terrace"), "fan:" + id);
const menu = (s: Life) => act(s, "terrace").choice!;
const year = (s: Life) => {
  const next = structuredClone({ ...s, choice: null, age: s.age + 1 });
  terraceYear(next);
  return next;
};
const text = (s: Life) => s.log.map((l) => l.text).join(" ");
const seeds = (n: number) => Array.from({ length: n }, (_, seed) => seed);

it("starts at 18 and follows one season a year", () => {
  expect(actions(adult(42, 17)).terrace).toBeUndefined();
  const s = go(adult(), "join");
  expect(s.terrace).toMatchObject({ seasons: 0, division: 4 });
  const home = go(s, "season");
  expect(home.terrace!.seasons).toBe(1);
  expect(home.cash).toBe(8700);
  expect(home.energy).toBe(70);
  for (const id of ["season", "away", "bucket"])
    expect(menu(home).options["fan:" + id]).toBeUndefined();
  expect(go(s, "bucket").terrace!.club).toBe(5);
  expect(go(s, "away").cash).toBe(8300);
});

it("goes up and down as often as the menu says", () => {
  const s = fan();
  expect(menu(s).text).toContain("15% chance of promotion");
  expect(menu(s).text).toContain("15% chance of relegation");
  const n = 1000;
  const after = seeds(n).map((seed) => year(fan({}, seed)).terrace!.division);
  const share = (d: number) => (after.filter((x) => x === d).length * 100) / n;
  expect(Math.abs(share(3) - 15)).toBeLessThan(4);
  expect(Math.abs(share(5) - 15)).toBeLessThan(4);
  expect(menu(fan({ division: 1 })).text).toContain("0% chance of promotion");
  expect(menu(fan({ division: 6 })).text).toContain("0% chance of relegation");
});

it("marching works as often as it says, and losing closes the club", async () => {
  expect(menu(fan()).options["fan:vance:let"]).toBeUndefined();
  const ready = fan({ seasons: 10, clive: { age: 40, choice: "kept" } });
  expect(menu(ready).text).toContain("60% chance of stopping him");
  const n = 600;
  const all = seeds(n).map((seed) => go({ ...ready, seed }, "vance:march"));
  const won = all.filter((s) => s.terrace!.vance!.choice === "won");
  expect(Math.abs((won.length * 100) / n - 60)).toBeLessThan(6);
  expect(year(year(year(year(won[0])))).terrace!.folded).toBeUndefined();
  let s = all.find((x) => x.terrace!.vance!.choice === "lost")!;
  s = year(year(year(s)));
  expect(s.terrace!.folded).toBe(43);
  expect(Object.keys(menu(s).options)).toEqual([
    "fan:again",
    "fan:gone",
    "fan:back",
  ]);
  expect(await restore(s)).toEqual(s);
  const again = go(s, "again");
  expect(again.terrace).toMatchObject({ division: 6, reborn: 43 });
  expect(menu(again).title).toBe("Marrow Town Again");
  expect(year(year(again)).terrace!.folded).toBe(43);
  expect(year(year(year(year(again)))).log.at(-1)!.text).not.toContain(
    "closed",
  );
  expect(storySnapshot(again).text).toContain("start the club again");
  const gone = go(s, "gone");
  expect(actions(gone).terrace).toBeUndefined();
  expect(storySnapshot(gone).text).toContain("until the ground became flats");
});

it("supporters can buy the club, and trusting Vance costs it", () => {
  const ready = fan({ seasons: 5 });
  const bought = go(ready, "vance:buy");
  expect(bought.cash).toBe(5000);
  expect(year(year(year(bought))).terrace!.folded).toBeUndefined();
  const trusted = go(ready, "vance:let");
  expect(trusted.terrace!.club).toBe(8);
  expect(year(year(year(trusted))).terrace!.folded).toBe(43);
});

it.each([
  ["found", "your seat number"],
  ["kept", "her grandad"],
] as const)("Clive is remembered · %s", (choice, later) => {
  const ready = fan({ seasons: 10, vance: { age: 38, choice: "won" } });
  const s = go(ready, "clive:" + choice);
  expect(menu(s).options["fan:clive:found"]).toBeUndefined();
  expect(text(year(year(s)))).toContain(later);
});

it("results only reach you in years you followed", () => {
  const promoted = seeds(200).find(
    (seed) => year(fan({ acted: 40 }, seed)).terrace!.division === 3,
  )!;
  expect(text(year(fan({ acted: 40 }, promoted)))).toContain("went up to");
  expect(text(year(fan({}, promoted)))).not.toContain("went up to");
});

it("resumes a decision and rejects impossible supporters", async () => {
  const s = act(fan(), "terrace");
  expect(act(await restore(s), "fan:away")).toEqual(act(s, "fan:away"));
  const lost = { age: 36, choice: "lost" };
  for (const change of [
    { since: 17 },
    { acted: 41 },
    { seasons: 12 },
    { division: 0 },
    { club: 11 },
    { clive: { age: 41, choice: "found" } },
    { clive: { age: 40, choice: "lost" } },
    { vance: { age: 40, choice: "sued" } },
    { folded: 39 },
    { vance: lost, folded: 35 },
    { reborn: 40 },
    { gone: 40 },
    { vance: lost, folded: 39, reborn: 40, gone: 40 },
  ])
    await expect(
      restore(fan(change as unknown as Partial<Terrace>)),
      JSON.stringify(change),
    ).rejects.toThrow();
});

it("results do not reach someone on the run", () => {
  const seed = seeds(200).find((n) =>
    text(year(fan({ acted: 40 }, n))).includes("went up to"),
  )!;
  const s = fan({ acted: 40 }, seed);
  s.crime = { run: {} } as Life["crime"];
  expect(year(s).terrace!.division).toBe(3);
  expect(text(year(s))).not.toContain("went up to");
});

it("whoever is closest to you has a say, and can say no", async () => {
  const home = (trust: number, seed = 42): Life => {
    const s = fan({}, seed);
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
  const came = go(home(100), "tie:along");
  expect(came.terrace!.tie).toMatchObject({ who: "peer", answer: "along" });
  expect(go(home(0), "tie:along").terrace!.tie!.answer).toBe("refused");
  expect(menu(came).options["fan:tie:along"]).toBeUndefined();
  expect(
    menu({ ...came, age: came.age + 6 }).options["fan:tie:along"],
  ).toBeDefined();
  const time = next(go(home(50), "tie:time"));
  const alone = next(go(home(50), "tie:alone"));
  expect(time.people.peer.closeness).toBe(53);
  expect(alone.people.peer).toMatchObject({ trust: 45, closeness: 46 });
  expect(alone.energy - time.energy).toBe(10);
  await expect(restore(came)).resolves.toBeTruthy();
  const bad = structuredClone(came);
  bad.terrace!.tie!.age = 99;
  await expect(restore(bad)).rejects.toThrow();
  const single: Life = { ...home(50), dating: false };
  expect(menu(single).options["fan:tie:time"]).toContain(
    single.people.friend.name,
  );
});

it("time away costs you at work unless you cut your hours", () => {
  const s = fan();
  const after = (hours: 30 | 40) => {
    const at: Life = {
      ...s,
      skill: 50,
      workload: { hours, strain: 0, burned: false },
    };
    return go(at, "away").skill;
  };
  expect(after(40)).toBe(47);
  expect(after(30)).toBe(50);
});
