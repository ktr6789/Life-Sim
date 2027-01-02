import { it, expect } from "vitest";
import { act, actions, heldUp, start, type Life } from "../src/life";
import { footballPlan } from "../src/football";
import { sideYear } from "../src/matchday";
import { storySnapshot } from "../src/story";
import { exportBackup, readBackup } from "../src/save";

async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "football.json"));
}
function sign(seed: number, deal = "fee") {
  const s = act(start(seed, "Jo", 18), "food");
  const offer = act(s, "football");
  expect(offer.choice?.options["kick:" + deal]).toBeTruthy();
  expect(act(offer, "kick:back")).toEqual(s);
  return act(offer, "kick:" + deal);
}
function play(s: Life, id: string) {
  expect(s.choice?.options["kick:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(s)), "kick:" + id);
}
it("requires energy to sign, with late entry and a final season", () => {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 40;
  const offer = act(s, "football");
  offer.energy = 10;
  expect(act(offer, "kick:fee")).toBe(offer);
  s.age = 41;
  expect(actions(s).football).toBeUndefined();
});
it("offers a school season at 16 without choosing a job", () => {
  const s = start(9, "Jo");
  s.age = 16;
  const season = play(play(act(s, "football"), "bonus"), "finish");
  expect(season.track).toBe("");
  expect(season.pay).toBe(0);
  expect(season.football?.seasons).toBe(1);
});
// Plays every moment by picking the first thing on offer.
function matchOf(s: Life): Life {
  s = play(s, "next");
  while (s.choice!.options["kick:do:0"]) s = play(s, "do:0");
  return s;
}
it("plays a match as a few moments and settles pay, goals and the table once", async () => {
  let s = sign(42);
  const before = s.cash;
  let moments = 0;
  s = play(s, "next");
  while (s.choice!.options["kick:do:0"]) {
    moments++;
    expect(s.choice!.options["kick:do:0"]).toMatch(/\d+% chance$/);
    // The same answer after a reload.
    const again = play(await resume(s), "do:0");
    s = play(s, "do:0");
    expect(again).toEqual(s);
  }
  expect(moments).toBeGreaterThan(1);
  const f = s.football!;
  expect(f.matches).toHaveLength(1);
  expect(f.games).toHaveLength(1);
  expect(s.cash - before).toBe(f.played * 150);
  expect(f.seasonGoals).toBe(f.games![0].own);
  expect(f.table!.reduce((sum, row) => sum + row.difference, 0)).toBe(0);
  expect(await resume(s)).toEqual(s);
});
it("lets the rest of the year go on, and holds the birthday until the last match", () => {
  const s = matchOf(sign(42));
  const away = play(s, "back");
  expect(away.choice).toBeNull();
  expect(actions(away).run).toBeTruthy();
  const studied = { ...act(away, "run"), choice: null };
  expect(studied.energy).toBeLessThan(away.energy);
  expect(act(studied, "age")).toBe(studied);
  expect(heldUp(studied)).toMatchObject({ left: 5, sport: "football" });
  const done = play(act(studied, "side:football"), "finish");
  expect(heldUp({ ...done, choice: null })).toBeNull();
  expect(act(play(done, "back"), "age").age).toBe(19);
});
it("can be put down in the middle of a match and picked up on the same moment", () => {
  const s = play(sign(42), "next");
  const back = act(play(s, "back"), "side:football");
  expect(back.choice).toEqual(s.choice);
});
it.each([1, 2, 41, 42, 77, 999])(
  "gives the same season skipped at once or a match at a time for seed %i",
  (seed) => {
    const s = sign(seed);
    let single = s;
    for (let n = 0; n < 6; n++)
      single = play(
        single,
        single.choice!.options["kick:skip"] ? "skip" : "next",
      );
    const all = play(s, "finish");
    expect(all.football).toEqual(single.football);
    expect(all.football!.matches).toHaveLength(6);
    expect(all.cash).toBe(2400 + all.football!.appearances * 150);
    expect(act(all, "kick:finish")).toBe(all);
    expect(actions(play(all, "back")).football).toBeUndefined();
    expect(storySnapshot(all).text).toContain("football");
  },
);
it("finishes a contract that an older version left half played", async () => {
  const s = play(sign(42), "back");
  const f = s.football!;
  delete f.games;
  delete f.assists;
  delete f.derbies;
  delete s.sides;
  f.matches = ["Glass Bay · 1–1. You played.", "Bell Yard · 0–2. You played."];
  f.points = f.table![0].points = 1;
  f.played = f.appearances = 2;
  const old = await resume(s);
  expect(act(old, "age")).toBe(old);
  const end = play(act(old, "side:football"), "finish");
  expect(end.football!.matches).toHaveLength(6);
  expect(await resume(end)).toEqual(end);
});
it("carries goals and earnings into a second contract and keeps derbies", () => {
  let s = play(sign(1, "bonus"), "finish");
  const first = s.football!;
  expect(s.cash).toBe(2400 + first.goals * 400);
  const c = first.derbies!.coast;
  expect(c.wins + c.draws + c.losses).toBe(1);
  s = act(play(s, "back"), "age");
  s = { ...s, choice: null, energy: 90 };
  s = play(play(act(s, "football"), "fee"), "finish");
  expect(s.football!.seasons).toBe(2);
  expect(s.football!.goals).toBeGreaterThanOrEqual(first.goals);
  expect(storySnapshot(s).text).toContain("Rivergate derby");
});
it("offers the National League after a good season, for one year only", () => {
  const s = play(sign(1), "finish");
  s.football!.seasonGoals = 2;
  const next = { ...act(play(s, "back"), "age"), choice: null, energy: 90 };
  const pro = play(act(next, "football"), "transfer");
  expect(pro.football!.national).toBe(true);
  const end = play(pro, "finish");
  expect(end.cash - next.cash).toBe(end.football!.played * 900);
  expect(
    act({ ...next, age: next.age + 1 }, "football").choice?.options[
      "kick:transfer"
    ],
  ).toBeUndefined();
});
it("lets you train between the matches of a paid season", () => {
  const s = matchOf(sign(42));
  expect(s.choice!.options["side:football:train"]).toBe("Train first");
  const drilled = act(act(s, "side:football:train"), "side:football:drill:0");
  expect(drilled.sides!.football!.trained).toEqual({ age: 18, times: 1 });
  const back = act(drilled, "side:football:home");
  expect(back.choice!.options["kick:next"]).toBeDefined();
});
it("shows the season as it is now when an old button no longer exists", () => {
  const s = matchOf(sign(42));
  const old: Life = {
    ...s,
    choice: { title: "Match", text: "", options: { "kick:press": "Press" } },
  };
  const now = act(old, "kick:press");
  expect(now.choice).toEqual({ ...s.choice });
  expect(now.football).toEqual(s.football);
});
it("records a paid season you couldn’t finish, once", async () => {
  const s: Life = { ...matchOf(sign(42)), choice: null };
  s.age++;
  sideYear(s);
  expect(s.log.at(-1)!.text).toContain("finished the season without you");
  expect(s.sides!.football!.past).toHaveLength(1);
  expect(s.sides!.football!.past[0].place).toBeUndefined();
  expect(await resume(s)).toEqual(s);
  s.age++;
  sideYear(s);
  expect(s.sides!.football!.past).toHaveLength(1);
});
it("only offers training and your page where you can get to them", () => {
  const s = matchOf(sign(42));
  const away: Life = { ...s, end: s.age };
  const ids = Object.keys(footballPlan(away).options);
  expect(ids.filter((id) => id.startsWith("side:"))).toEqual([]);
});
