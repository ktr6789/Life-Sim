import { expect, it } from "vitest";
import { act, actions, cost, nextRole, start } from "../src/life";

function closure(track = "food") {
  const s = act(start(41, "Jo", 18), track);
  s.age = 43;
  s.rank = 2;
  s.pay = { food: 5200, tech: 6900, trade: 6600 }[track]!;
  s.skill = 30;
  s.people.friend.trust = 20;
  const offer = act(s, "skipYears");
  expect(offer.age).toBe(44);
  expect(offer.choice?.options.redundancy).toBeTruthy();
  return JSON.parse(JSON.stringify(offer)) as typeof s;
}

it.each(["food", "tech", "trade"])(
  "%s workers can transfer or train and reapply",
  (track) => {
    const offer = closure(track);
    expect(act(offer, "transfer")).toMatchObject({
      pay: offer.pay,
      cash: offer.cash,
    });
    const lost = act(offer, "redundancy");
    expect(lost).toMatchObject({ pay: 0, cash: offer.cash + 6 * offer.pay });
    expect(nextRole(lost)).toBeNull();
    expect(actions(lost).assignment).toBeUndefined();
    expect(act(lost, "raise")).toBe(lost);
    const hired = act(act(lost, "practice"), "apply");
    expect(hired).toMatchObject({
      pay: offer.pay,
      rank: 2,
      energy: lost.energy - 40,
    });
    expect(actions(hired).assignment).toBeTruthy();
    expect(actions(hired).apply).toBeUndefined();
  },
);

it("a rejection costs a year of living expenses before a guaranteed opening", () => {
  const lost = act(closure(), "redundancy");
  expect(act(lost, "skipYears")).toBe(lost);
  const rejected = act(lost, "apply");
  expect(rejected.pay).toBe(0);
  expect(act(rejected, "apply")).toBe(rejected);
  const later = act(JSON.parse(JSON.stringify(rejected)), "age");
  expect(later.cash).toBe(lost.cash - 12 * cost(lost));
  expect(act(later, "apply").pay).toBe(5200);
});

it("a trusted friend can vouch for you", () => {
  const lost = act(closure(), "redundancy");
  lost.people.friend.trust = 45;
  expect(act(lost, "apply").pay).toBe(5200);
});
