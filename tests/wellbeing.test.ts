import { it, expect } from "vitest";
import { act, start, canSkipYears, type Life } from "../src/life";

function worker() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 31;
  s.cash = 2000;
  return s;
}
function help(s: Life, id: string) {
  const plan = act(s, "mind");
  expect(plan.choice?.options["mind:" + id], id).toBeTruthy();
  return act(JSON.parse(JSON.stringify(plan)), "mind:" + id);
}
it("allows a quiet year of grief without treating it as persistent distress", () => {
  const s = worker();
  s.age = s.people.dad.lostAt - 1;
  const loss = act(s, "age");
  expect(loss.mind?.stress).toBe(3);
  expect(loss.mind?.struggling).toBe(false);
  expect(loss.mood).toBe(s.mood - 12);
  expect(act(loss, "mind").choice?.text).toContain("grief");
  const talk = help(loss, "talk");
  expect(talk.people.friend.trust).toBeGreaterThan(loss.people.friend.trust);
  expect(talk.mind?.stress).toBe(1);
  expect(act(talk, "mind").choice?.options["mind:talk"]).toBeUndefined();
  expect(act(talk, "age").mind?.stress).toBe(0);
});
it("offers a free appointment during sustained pressure and follows up after shorter hours", () => {
  let s = act(act(worker(), "hours"), "hours:50");
  for (let y = 0; y < 4; y++) s = act(s, "age");
  expect(s.mind?.struggling).toBe(true);
  s = act(act(s, "hours"), "hours:30");
  expect(canSkipYears(s)).toBe(false);
  s.cash = 0;
  s.energy = 0;
  expect(act(s, "mind").choice?.options["mind:now"]).toBeUndefined();
  const waiting = help(s, "book");
  const seen = act(JSON.parse(JSON.stringify(waiting)), "age");
  expect(seen.mind?.waiting).toBe(false);
  expect(seen.mind?.stress).toBeLessThan(s.mind!.stress);
  expect(seen.log.some((e) => e.text.includes("counsellor"))).toBe(true);
  const recovered = act(seen, "age");
  expect(recovered.mind?.struggling).toBe(false);
});
it("counts arrears once after a housing pause and checks a paid session on confirmation", () => {
  const s = worker();
  s.home = "Studio";
  s.cash = 0;
  s.pay = 2000;
  const pause = act(s, "age");
  expect(pause.mind).toBeUndefined();
  const debt = act(pause, "arrears");
  expect(debt.mind?.stress).toBe(2);
  debt.cash = 180;
  const offer = act(debt, "mind");
  expect(offer.choice?.options["mind:now"]).toBeTruthy();
  const broke = { ...offer, cash: 179 };
  expect(act(broke, "mind:now")).toBe(broke);
  const paid = act(offer, "mind:now");
  expect(paid.cash).toBe(0);
  expect(paid.mind?.stress).toBe(0);
});
