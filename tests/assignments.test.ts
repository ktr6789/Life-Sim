import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";

it.each(["food", "tech", "trade"])(
  "%s assignments unlock once per earned promotion, not at qualification",
  (track) => {
    let s = act(start(42, "Jo", 18), track);
    expect(act(s, "assignment")).toBe(s);
    s = act(s, "practice");
    if (track !== "food") {
      for (const id of ["age", "practice", "age", "host", "age", "age"])
        s = act(s, id);
      expect(s.age).toBe(22);
      expect(s.rank).toBe(1);
      expect(act(s, "assignment")).toBe(s);
    }
    const promoted = act(s, "raise");
    expect(promoted.rank).toBe(s.rank + 1);
    expect(promoted.pay).toBeGreaterThan(s.pay);
    expect(actions(promoted).assignment).toBeTruthy();
    const plan = act(promoted, "assignment");
    expect(act(plan, "assignment:defer")).toEqual(promoted);
    const cover = act(JSON.parse(JSON.stringify(plan)), "assignment:cover");
    expect(cover.cash).toBe(promoted.cash + 600);
    expect(cover.skill).toBe(promoted.skill);
    const teach = act(plan, "assignment:teach");
    expect(teach.cash).toBe(promoted.cash);
    expect(teach.skill).toBe(promoted.skill + 10);
    for (const done of [cover, teach]) {
      expect(done.choice).toBeNull();
      expect(done.energy).toBe(promoted.energy - 20);
      expect(done.rank).toBe(promoted.rank);
      expect(done.pay).toBe(promoted.pay);
      expect(act(done, "assignment")).toBe(done);
      expect(act(done, "assignment:cover")).toBe(done);
      let next = act(JSON.parse(JSON.stringify(done)), "age");
      if (next.age === 23) next = act(next, "studio");
      expect(next.choice).toBeNull();
      expect(act(next, "assignment")).toBe(next);
      const higher = act(act(next, "practice"), "raise");
      expect(higher.rank).toBe(done.rank + 1);
      expect(actions(higher).assignment).toBeTruthy();
    }
  },
);

it("a failed review gives no assignment and a late promotion expires at retirement", () => {
  let s = act(act(start(42, "Jo", 18), "food"), "raise");
  expect(s.rank).toBe(0);
  expect(act(s, "assignment")).toBe(s);
  for (let i = 0; i < 70 && s.age < 64; i++)
    s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
  const promoted = act(act(s, "practice"), "raise");
  expect(promoted.age).toBe(64);
  expect(actions(promoted).assignment).toBeTruthy();
  const retired = act(promoted, "age");
  expect(retired.age).toBe(65);
  expect(act(retired, "assignment")).toBe(retired);
});

it("teaching on an assignment caps skills and rechecks energy after reload", () => {
  const promoted = act(
    act(act(start(42, "Jo", 18), "food"), "practice"),
    "raise",
  );
  const ready = { ...promoted, skill: 98, energy: 20 };
  const plan = act(ready, "assignment");
  const taught = act(plan, "assignment:teach");
  expect(taught.skill).toBe(100);
  expect(taught.energy).toBe(0);
  const tired = { ...ready, energy: 19 };
  expect(act(tired, "assignment")).toBe(tired);
  const stale = { ...JSON.parse(JSON.stringify(plan)), energy: 19 };
  expect(act(stale, "assignment:cover")).toBe(stale);
  expect(act(stale, "assignment:teach")).toBe(stale);
});
