import { expect, it } from "vitest";
import { act, actions, start, monthlyBalance } from "../src/life";
import { childInfo } from "../src/relationships/parenting";
import { storySnapshot } from "../src/story";

function apply(seed = 42) {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = 26;
  const plans = act(s, "adopt");
  expect(plans.choice?.options["adopt:prepare"]).toBeTruthy();
  expect(act(plans, "adopt:later")).toEqual(s);
  const application = act(JSON.parse(JSON.stringify(plans)), "adopt:prepare");
  expect(application.energy).toBe(s.energy - 20);
  expect(
    act(application, "adopt").choice?.options["adopt:solo"],
  ).toBeUndefined();
  return application;
}

it("a single parent can adopt, later date and remain the only parent", () => {
  const ready = act(apply(), "age");
  const match = act(ready, "adopt");
  expect(match.choice?.options["adopt:joint"]).toBeUndefined();
  const single = act(JSON.parse(JSON.stringify(match)), "adopt:solo");
  expect(childInfo(single)).toMatchObject({ age: 6, monthly: 550 });
  expect(actions(single).care).toBeUndefined();
  expect(actions(single).adopt).toBeUndefined();
  expect(monthlyBalance(single)).toBe(monthlyBalance(ready) - 550);
  const dating = act(single, "date");
  expect(dating.dating).toBe(true);
  expect(actions(dating).family).toBeUndefined();
  expect(childInfo(dating)?.monthly).toBe(550);
  const split = act(act(dating, "peer:breakup"), "peer:end");
  expect(actions(split).care).toBeUndefined();
  expect(storySnapshot(split).text).toContain("You adopted Kit at age 27");
  expect(storySnapshot(split).text).not.toContain("with Jamie at age 27");
});

it("a couple can adopt a teenager and keep shared care after separation", () => {
  const applied = apply(47);
  applied.dating = true;
  applied.memories.push("peer:since:22");
  expect(actions(applied).family).toBeUndefined();
  const ready = act(applied, "age");
  const joined = act(act(ready, "adopt"), "adopt:joint");
  expect(childInfo(joined)).toMatchObject({ age: 13, monthly: 350 });
  const split = act(act(joined, "peer:breakup"), "peer:end");
  expect(actions(split).care).toBeTruthy();
  const time = act(act(split, "child"), "child:build");
  expect(time.log.at(-1)?.text).toContain("dinghy");
});

it("a preparation year stops skips and a withdrawal leaves other family plans open", () => {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 33;
  const pending = act(act(s, "adopt"), "adopt:prepare");
  const ready = act(pending, "skipYears");
  expect(ready.age).toBe(34);
  const cancel = act(act(ready, "adopt"), "adopt:withdraw");
  expect(childInfo(cancel)).toBeNull();
  expect(actions(cancel).adopt).toBeUndefined();
  expect(actions(act(cancel, "age")).adopt).toBeTruthy();
});
