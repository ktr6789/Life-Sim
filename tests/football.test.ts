import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
import { exportBackup, readBackup } from "../src/save";

async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "football.json"));
}
function afterFive(s: Life) {
  for (let i = 0; i < 5; i++) s = play(s, "next");
  return s;
}
it("resumes the same derby chance and settles the winner, table and bonus once", async () => {
  const s = afterFive(play(sign(13, "bonus"), "train"));
  expect(s.choice?.text).toContain("keeper hugs the near post");
  expect(s.choice?.options["kick:next"]).toContain("far post");
  const saved = await resume(s);
  const win = play(saved, "next");
  const draw = play(saved, "switch");
  expect(play(s, "finish")).toEqual(win);
  expect(play(s, "switch")).toEqual(draw);
  expect(win.football!.matches[5]).toContain("Rivergate · 2–1");
  expect(draw.football!.matches[5]).toContain("Rivergate · 1–1");
  expect(win.cash - draw.cash).toBe(400);
  expect(win.football!.seasonGoals - draw.football!.seasonGoals).toBe(1);
  const [us, a, b, them] = draw.football!.table!;
  expect(win.football!.table).toEqual([
    {
      points: us.points + 2,
      difference: us.difference + 1,
      goals: us.goals + 1,
    },
    a,
    b,
    { ...them, points: them.points - 1, difference: them.difference - 1 },
  ]);
  expect(act(win, "kick:switch")).toBe(win);
  expect(await resume(win)).toEqual(win);
  win.football!.derbies!.coast.wins++;
  await expect(resume(win)).rejects.toThrow();
});
it("can beat the balanced shot by switching posts", () => {
  const s = afterFive(sign(38));
  expect(s.choice?.text).toContain("keeper hugs the near post");
  expect(s.choice?.options["kick:switch"]).toContain("far post");
  expect(play(s, "finish").football!.derbies!.coast.draws).toBe(1);
  expect(play(s, "switch").football!.derbies!.coast.wins).toBe(1);
});
it("finishes a legacy contract from mid-season with the original draws", async () => {
  const s = play(play(sign(42), "train"), "next");
  delete s.football!.derbies;
  const restored = await resume(s);
  const final = play(restored, "finish");
  expect(final.football).toMatchObject({
    points: 10,
    played: 6,
    goals: 0,
    earnings: 900,
    matches: [
      "Glass Bay · 0–1. You played.",
      "Bell Yard · 1–1. You played.",
      "Rivergate · 0–3. You played.",
      "Glass Bay · 1–0. You played.",
      "Bell Yard · 2–1. You played.",
      "Rivergate · 2–1. You played.",
    ],
  });
  expect(final.football?.derbies).toBeUndefined();
  expect(await resume(final)).toEqual(final);
});
it("lets substitutes and injured players watch the derby", () => {
  const sub = afterFive(sign(999));
  let hurt = sign(5);
  for (let i = 0; i < 4; i++) hurt = play(hurt, "next");
  hurt = play(hurt, "press");
  expect(hurt.football?.injured).toBe(true);
  for (const s of [sub, hurt]) {
    expect(s.choice?.options["kick:switch"]).toBeUndefined();
    const done = play(s, "next");
    expect(done).toEqual(play(s, "finish"));
    expect(done.cash).toBe(s.cash);
    expect(storySnapshot(done).text).toContain("Rivergate derby");
  }
});
it("remembers three local derbies and keeps national results separate", async () => {
  let s = play(play(sign(1), "train"), "finish");
  const pro = play(act(act(play(s, "back"), "age"), "football"), "transfer");
  const end = play(pro, "finish");
  expect(storySnapshot(end).text).toContain("Cape United derby");
  expect(storySnapshot(end).text).toContain("Rivergate derby");
  for (let i = 0; i < 2; i++) {
    const next = play(s, "back");
    next.age++;
    next.energy = 100;
    s = play(play(act(next, "football"), "fee"), "finish");
  }
  expect(storySnapshot(await resume(s)).text).toContain("swap shirts");
});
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
it.each([1, 2, 41, 42, 77, 999])(
  "identical football results in a skip or six individual games for seed %i",
  (seed) => {
    const s = play(sign(seed), "train");
    expect(s.energy).toBe(45);
    expect(act(s, "kick:train")).toBe(s);
    let manual = s;
    for (let n = 0; n < 6; n++) manual = play(manual, "next");
    const skipped = play(s, "finish");
    expect(skipped).toEqual(manual);
    const f = skipped.football!;
    expect(f.matches).toHaveLength(6);
    expect(f.appearances).toBeLessThanOrEqual(6);
    expect(skipped.cash).toBe(2400 + f.appearances * 150);
    expect(act(skipped, "kick:finish")).toBe(skipped);
    const done = play(skipped, "back");
    expect(actions(done).football).toBeUndefined();
    expect(storySnapshot(done).text).toContain("football");
  },
);
it("carries goals and earnings through a second contract, including a move", () => {
  const s = play(sign(42, "bonus"), "press");
  const season = play(s, "finish");
  expect(season.cash).toBe(2400 + season.football!.goals * 400);
  const next = act(play(season, "back"), "age");
  next.age = 32;
  const moved = act(act(next, "relocate"), "city:go");
  const offer = act(moved, "football");
  expect(offer.choice?.text).toContain("Newcastle");
  const signed = play(offer, "fee");
  expect(signed.football?.goals).toBe(season.football?.goals);
  const second = play(signed, "finish");
  expect(second.football?.seasons).toBe(2);
  expect(second.football?.matches).toHaveLength(6);
  expect(second.football!.earnings).toBe(
    second.cash - moved.cash + season.cash - 2400,
  );
});
it("requires energy to sign, with late entry and a final season", () => {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 40;
  const offer = act(s, "football");
  offer.energy = 10;
  expect(act(offer, "kick:fee")).toBe(offer);
  s.age = 41;
  expect(actions(s).football).toBeUndefined();
});
it("a knock costs one appearance and cannot be rerolled by pressing again", () => {
  const hurt = play(sign(256), "press");
  expect(hurt.football?.injured).toBe(true);
  expect(act(hurt, "kick:press")).toBe(hurt);
  const recovered = play(hurt, "next");
  expect(recovered.cash).toBe(hurt.cash);
  expect(recovered.football?.injured).toBe(false);
  expect(play(recovered, "finish")).toEqual(play(hurt, "finish"));
});
it("offers a school season at 16 without choosing a job", () => {
  const s = start(9, "Jo");
  s.age = 16;
  const season = play(play(act(s, "football"), "bonus"), "finish");
  expect(season.track).toBe("");
  expect(season.pay).toBe(0);
  expect(season.football?.seasons).toBe(1);
});
it("offers a national transfer for two goals, tracks the table and replays the whole contract", () => {
  const first = play(play(sign(1), "train"), "finish");
  const table = first.football!.table!;
  expect(table).toHaveLength(4);
  expect(table.reduce((sum, row) => sum + row.difference, 0)).toBe(0);
  expect(table[0].points).toBe(first.football!.points);
  const next = act(play(first, "back"), "age");
  const offer = act(next, "football");
  expect(offer.choice?.options["kick:transfer"]).toContain("Sydney");
  const pro = play(offer, "transfer");
  expect(pro.football?.national).toBe(true);
  expect(pro.choice?.text).toContain("North Quay");
  let manual = pro;
  for (let i = 0; i < 6; i++) manual = play(manual, "next");
  const quick = play(pro, "finish");
  expect(quick).toEqual(manual);
  expect(quick.cash - next.cash).toBe(quick.football!.played * 900);
  expect(quick.choice?.text).toContain("National League");
  expect(storySnapshot(quick).text).toContain("National League");
  expect(quick.football?.seasons).toBe(2);
  const gap = structuredClone(next);
  gap.age++;
  expect(act(gap, "football").choice?.options["kick:transfer"]).toBeUndefined();
});
it("keeps old saves playable and drops a bottom side without scoring form", () => {
  const first = play(play(sign(1), "train"), "finish");
  const next = act(play(first, "back"), "age");
  const f = next.football!;
  delete f.table;
  expect(act(next, "football").choice?.options["kick:transfer"]).toBeTruthy();
  f.national = true;
  f.seasonGoals = 0;
  f.points = 0;
  f.table = [0, 6, 9, 10].map((points) => ({
    points,
    difference: 0,
    goals: 0,
  }));
  expect(
    act(next, "football").choice?.options["kick:transfer"],
  ).toBeUndefined();
  expect(act(next, "football").choice?.options["kick:fee"]).toBeTruthy();
});
