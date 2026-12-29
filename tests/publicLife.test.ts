import { expect, it } from "vitest";
import { act, start, actions, canSkipYears, type Life } from "../src/life";
import { storySnapshot } from "../src/story";

function local(s: Life, ...commands: string[]) {
  let p = act(s, "publicLife");
  for (const command of commands) {
    const id = "civic:" + command;
    expect(p.choice?.options[id]).toBeTruthy();
    p = act(JSON.parse(JSON.stringify(p)), id);
  }
  return p;
}
function player() {
  const s = act(start(41, "Jo", 18), "food");
  const signed = act(act(s, "football"), "kick:fee");
  const played = act(act(signed, "kick:finish"), "kick:back");
  played.age = 41;
  played.energy = 85;
  return played;
}
it("a former player can lose, keep working and run again four years later", () => {
  const s = player();
  const result = local(s, "run", "pitch", "doors");
  expect(result.civic?.share).toBeLessThan(50);
  expect(result.job).toBe(s.job);
  expect(actions(result).football).toBeUndefined();
  const lost = act(result, "civic:back");
  expect(local(lost).choice?.options["civic:run"]).toBeUndefined();
  const next = act(lost, "age");
  expect(next.age).toBe(42);
  next.age = 45;
  const elected = local(next, "run", "library", "forum");
  expect(elected.civic!.share).toBeGreaterThan(50);
  const office = act(elected, "civic:back");
  expect(canSkipYears(office)).toBe(false);
  const funded = local(office, "library");
  expect(funded.skill).toBe(office.skill);
  expect(local(funded).choice?.options["civic:library"]).toBeUndefined();
  const year = act(funded, "age");
  expect(year.skill).toBe(funded.skill + 5);
  expect(storySnapshot(year).text).toContain("election");
  expect(storySnapshot(year).text).toContain("library");
});
it("a community sponsor can pay once or supply junior teams", () => {
  const s = player();
  const paid = local(s, "ad");
  expect(paid.cash).toBe(s.cash + 900);
  expect(local(paid).choice?.options["civic:ad"]).toBeUndefined();
  const donated = local(s, "kits");
  expect(donated.cash).toBe(s.cash);
  expect(donated.people.friend.trust).toBeGreaterThan(s.people.friend.trust);
  expect(storySnapshot(donated).text).toContain("junior");
});
it("an independent campaign works without a sports career and validates the saved budget", () => {
  const s = act(start(42, "Jo", 18), "food");
  expect(local(s, "run", "pitch", "back")).toEqual(s);
  const rally = local(s, "run", "library");
  rally.cash = 0;
  expect(act(rally, "civic:forum")).toBe(rally);
  expect(actions(start(42, "Jo")).publicLife).toBeUndefined();
});
it("leaving the city ends the term and the local benefit", () => {
  const s = player();
  s.age = 45;
  const elected = act(local(s, "run", "library", "forum"), "civic:back");
  const grant = local(elected, "pitch");
  grant.cash = 5000;
  const quote = act(grant, "relocate");
  expect(quote.choice?.text).toContain("ends your council term");
  const moved = act(quote, "city:go");
  expect(moved.civic?.resigned).toBe(true);
  expect(act(moved, "age").fitness).toBe(moved.fitness - 1);
});
