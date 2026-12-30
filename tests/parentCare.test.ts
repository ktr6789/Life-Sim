import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
import { familyNotice } from "../src/relationships/parentCare";
function family() {
  const s = act(start(42, "Jo", 18, "dad", "twin"), "food");
  s.age = s.people.dad.lostAt - 2;
  return s;
}
function choose(s: Life, id: string) {
  const r = act(s, "dad:arrange");
  expect(r.choice?.options["family:dad:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(r)), "family:dad:" + id);
}
it("makes annual home help a choice and settles an equal share only once", () => {
  const s = family();
  expect(actions(s)["mum:arrange"]).toBeUndefined();
  const a = choose(s, "visit");
  expect(a.energy).toBe(s.energy - 20);
  expect(a.people.dad.closeness).toBeGreaterThan(s.people.dad.closeness);
  expect(actions(a)["dad:arrange"]).toBeUndefined();
  const last = act(a, "age");
  const b = choose(last, "service");
  expect(b.cash).toBe(last.cash - 900);
  expect(b.energy).toBe(last.energy);
  const loss = act(b, "age");
  const inherit = choose(loss, "keep");
  expect(inherit.cash - loss.cash).toBe(3000);
  expect(actions(inherit)["dad:arrange"]).toBeUndefined();
  expect(storySnapshot(inherit).text).toContain("2 years of support");
  const donate = choose(loss, "donate");
  expect(donate.cash).toBe(loss.cash);
  expect(donate.mood).toBeGreaterThan(loss.mood);
});
it("shares errands with a willing sibling and rechecks cost and timing", () => {
  const s = family();
  s.sibling!.bond = 75;
  const share = choose(s, "share");
  expect(share.energy).toBe(s.energy - 10);
  expect(share.sibling!.bond).toBeGreaterThan(75);
  const plan = act(s, "dad:arrange");
  const stale = { ...plan, cash: 899 };
  expect(act(stale, "family:dad:service")).toBe(stale);
  const late = { ...plan, age: s.people.dad.lostAt };
  expect(act(late, "family:dad:visit")).toBe(late);
  const tired = { ...s, energy: 0 };
  expect(
    act(tired, "dad:arrange").choice?.options["family:dad:visit"],
  ).toBeUndefined();
  expect(choose(tired, "service").cash).toBe(tired.cash - 900);
});
it("keeps a deceased predecessor's will out of the second generation's estate choices", () => {
  const s = family();
  s.age = s.people.dad.lostAt;
  s.lineage = { generation: 2, entry: 40, memory: "A photo", inheritance: 75 };
  s.people.mum.lostAt = 40;
  s.memories = [];
  expect(actions(s)["mum:arrange"]).toBeUndefined();
  expect(actions(s)["dad:arrange"]).toBeTruthy();
});
it("pauses a quiet skip when a parent asks for help and when they die, matching annual play", () => {
  const s = act(start(42, "Jo", 18, "dad"), "food");
  s.home = "Studio";
  const lost = s.people.dad.lostAt;
  s.age = lost - 5;
  s.cash = 50000;
  expect(familyNotice(s)).toBeNull();
  // Clear unrelated birthday decisions so only family news can stop the skip.
  const skip = (life: Life) => {
    let next = act(JSON.parse(JSON.stringify(life)), "skipYears");
    expect(next).not.toEqual(life);
    while (!familyNotice(next)) {
      next.choice = null;
      next = act(next, "skipYears");
    }
    return next;
  };
  const asks = skip(s);
  expect(asks.age).toBe(lost - 3);
  expect(familyNotice(asks)).toMatchObject({ action: "dad:arrange" });
  asks.choice = null;
  expect(actions(asks)["dad:arrange"]).toBeTruthy();
  const helped = choose(asks, "service");
  expect(familyNotice(helped)).toBeNull();
  const loss = skip(asks);
  expect(loss.age).toBe(lost);
  loss.choice = null;
  expect(familyNotice(loss)?.text).toContain("Dad");
  let yearly = asks;
  while (yearly.age < lost) yearly = { ...act(yearly, "age"), choice: null };
  expect(loss).toEqual(yearly);
  // Settling is optional. The pause never repeats or blocks another skip.
  expect(familyNotice(choose(loss, "donate"))).toBeNull();
  const later = act(loss, "skipYears");
  expect(later.age).toBeGreaterThan(lost);
  expect(familyNotice(later)).toBeNull();
});
