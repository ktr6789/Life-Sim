import { expect, it } from "vitest";
import {
  act,
  actions,
  cost,
  nextRole,
  jobSearch,
  start,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";
function mover() {
  const s = act(start(41, "Jo", 18), "food");
  s.age = 32;
  s.cash = 16000;
  s.home = "Studio";
  return s;
}
function move(s: Life) {
  const offer = act(s, "relocate");
  expect(offer.choice?.options["city:go"]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(offer)), "city:go");
}
it("moves once a year and previews local pay across a promotion and a return home", () => {
  const s = mover();
  s.skill = 100;
  const moved = move(s);
  expect(moved.cash).toBe(13000);
  expect(moved.energy).toBe(s.energy - 20);
  expect(moved.pay).toBe(3200);
  expect(cost(moved)).toBe(2250);
  expect(actions(moved).move).toBeUndefined();
  expect(act(moved, "relocate").choice?.options["city:go"]).toBeUndefined();
  expect(nextRole(moved)?.pay).toBe(3900);
  const promoted = act(moved, "raise");
  expect(promoted.pay).toBe(3900);
  const returned = move(act(promoted, "age"));
  expect(returned.pay).toBe(4100);
  expect(cost(returned)).toBe(3000);
  expect(storySnapshot(returned).text).toContain("Newcastle");
});
it("keeps shared housing, then applies local rates to rehire and retirement", () => {
  const s = mover();
  s.age = 43;
  s.dating = true;
  s.people.peer.closeness = 90;
  s.home = "Studio with " + s.people.peer.name;
  const moved = move(s);
  expect(cost(moved)).toBe(1250);
  expect(moved.people.friend.trust).toBeLessThan(s.people.friend.trust);
  const laidOff = act(act(moved, "age"), "redundancy");
  expect(jobSearch(laidOff)?.pay).toBe(3200);
  laidOff.skill = 100;
  const hired = act(laidOff, "apply");
  expect(hired.pay).toBe(3200);
  hired.age = 64;
  const retired = act(hired, "age");
  expect(retired.pay).toBe(3100);
  expect(storySnapshot(retired).lifespan).toContain("Newcastle");
});
it("does not abandon a mortgage or reuse an expired moving quote", () => {
  const s = mover();
  const quote = act(s, "relocate");
  quote.cash = 100;
  expect(act(quote, "city:go")).toBe(quote);
  s.cash = 100000;
  const owner = act(act(s, "property"), "unit:buy");
  const next = act(owner, "age");
  expect(act(next, "relocate").choice?.options["city:go"]).toBeUndefined();
  const moved = move(s);
  const comparison = act(act(moved, "age"), "move");
  expect(comparison.choice?.options.stay).toBeUndefined();
});
