import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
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
