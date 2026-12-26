import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";

it("a trusted school friend can practise for an interview once, independently of your visit", () => {
  const s = act(start(46, "Jo", 18), "food");
  const help = act(s, "friend:interview");
  expect(help.people.friend.trust).toBeGreaterThan(s.people.friend.trust);
  expect(help.energy).toBe(s.energy - 20);
  expect(actions(help).visit).toBeTruthy();
  expect(act(act(help, "age"), "friend:interview").age).toBe(19);
  expect(actions(act(help, "age"))["friend:interview"]).toBeUndefined();
  const hurt = act(act(s, "friend:talk"), "friend:betray");
  expect(act(hurt, "friend:interview")).toBe(hurt);
});

it("after a missed promotion, the friend offers practice once and the usual review still decides the outcome", () => {
  for (const seed of [42, 46]) {
    const s = act(start(seed, "Jo", 18), "food");
    expect(act(act(s, "raise"), "age").choice).toBeNull();
    const helped = act(s, "friend:interview");
    expect(act(helped, "age").choice).toBeNull();
    const review = act(helped, "raise");
    const offer = act(JSON.parse(JSON.stringify(review)), "age");
    expect(offer.choice?.options["friend:rehearseReview"]).toBeTruthy();
    const pass = act(offer, "friend:passReview");
    expect(pass.people).toEqual(offer.people);
    expect(pass.energy).toBe(offer.energy);
    expect(act(pass, "raise").rank).toBe(0);
    const practice = act(offer, "friend:rehearseReview");
    expect(practice.skill).toBe(10);
    expect(practice.energy).toBe(offer.energy - 20);
    const result = act(practice, "raise");
    expect(result.rank).toBe(seed === 46 ? 1 : 0);
    const next = act(act(act(result, "age"), "host"), "age");
    expect(next.choice).toBeNull();
  }
});

it("housing comes first, and a promotion before the callback removes the need for practice", () => {
  const s = act(act(start(42, "Jo", 18), "food"), "age");
  const missed = act(act(s, "friend:interview"), "raise");
  const spare = act(missed, "age");
  expect(spare.choice?.options.host).toBeTruthy();
  const housed = act(spare, "host");
  expect(
    act(housed, "age").choice?.options["friend:rehearseReview"],
  ).toBeTruthy();
  const promoted = act(act(housed, "practice"), "raise");
  expect(promoted.rank).toBe(1);
  expect(act(promoted, "age").choice).toBeNull();
  const declined = act(act(housed, "age"), "friend:passReview");
  expect(act(act(declined, "raise"), "age").choice).toBeNull();
});
