import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
function director() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  return s;
}
function film(s: Life, ...ids: string[]) {
  let next = act(s, "film");
  for (const id of ids) {
    expect(next.choice?.options["film:" + id]).toBeTruthy();
    next = act(JSON.parse(JSON.stringify(next)), "film:" + id);
  }
  return next;
}
it("saves a cut across a birthday and pays streaming revenue exactly once", () => {
  const s = director();
  const cut = film(s, "city", "crew");
  expect(cut.cash).toBe(s.cash - 600);
  expect(cut.energy).toBe(s.energy - 20);
  const later = act(cut, "age");
  const stream = film(later, "stream");
  expect(stream.studio?.followers).toBeGreaterThan(0);
  const due = stream.studio!.due;
  expect(due).toBeGreaterThan(0);
  const paid = act(stream, "age");
  expect(paid.studio?.due).toBe(0);
  expect(paid.cash).toBe(act(later, "age").cash + due);
  expect(
    act(paid, "age").log.filter((e) => e.text.includes("royalties")),
  ).toHaveLength(1);
  expect(act(paid, "publicLife").choice?.options["civic:ad"]).toBeTruthy();
  expect(storySnapshot(paid).text).toContain("Lantern Reel");
});
it("licensing earns a fixed fee while a private screening stays out of public life", () => {
  const s = director();
  const solo = film(s, "city", "solo");
  const licensed = film(solo, "license");
  expect(licensed.cash).toBe(s.cash + 800);
  expect(film(licensed).choice?.options["film:city"]).toBeUndefined();
  const privateCut = film(solo, "private");
  expect(privateCut.people.friend.trust).toBeGreaterThan(s.people.friend.trust);
  expect(privateCut.studio?.followers).toBe(0);
  expect(
    act(privateCut, "publicLife").choice?.options["civic:ad"],
  ).toBeUndefined();
  expect(storySnapshot(privateCut).text).not.toContain("Last Ferry");
});
it("career footage needs a real subject, and a saved quote rechecks the fee", () => {
  const s = director();
  expect(film(s).choice?.options["film:club"]).toBeUndefined();
  const signed = act(act(s, "football"), "kick:bonus");
  const played = act(act(signed, "kick:finish"), "kick:back");
  const quote = film(played, "club");
  quote.cash = 500;
  expect(act(quote, "film:crew")).toBe(quote);
  expect(act(quote, "film:back")).toEqual({ ...played, cash: 500 });
});
