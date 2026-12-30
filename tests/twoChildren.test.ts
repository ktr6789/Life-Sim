import { expect, it } from "vitest";
import { start, act, actions, monthlyBalance, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
import { siblingInfo } from "../src/relationships/siblings";
function plan() {
  let s = act(act(act(start(42, "Jo", 18), "food"), "age"), "date");
  s.age = 28;
  s = act(act(s, "family"), "child:welcome");
  s.age = 32;
  return s;
}
function play(s: Life, ...ids: string[]) {
  return ids.reduce((p, id) => act(JSON.parse(JSON.stringify(p)), id), s);
}
it("supports two individual childhood paths and carries the named heir's sibling forward", () => {
  const parent = plan();
  expect(actions(parent).grow).toBeTruthy();
  const waiting = play(parent, "grow", "second:welcome");
  expect(actions(waiting).grow).toBeUndefined();
  expect(monthlyBalance(waiting)).toBe(monthlyBalance(parent));
  const born = act(waiting, "age");
  expect(monthlyBalance(born)).toBe(monthlyBalance(parent) - 350);
  expect(actions(born).second).toContain("Noor");
  const raised = play(born, "child", "child:stories", "second", "second:build");
  expect(raised.energy).toBe(born.energy - 40);
  expect(actions(raised).second).toBeUndefined();
  expect(actions(raised).child).toBeUndefined();
  raised.age = 65;
  const will = play(raised, "will", "will:second");
  will.age = will.end;
  const story = storySnapshot(will).text;
  expect(story).toContain("Child · Kit");
  expect(story).toContain("Child · Noor");
  expect(story).toContain("boatbuilding apprenticeship");
  expect(story).toContain("community radio traineeship");
  const heir = act(will, "continueChild");
  expect(heir.name).toBe("Noor");
  expect(heir.track).toBe("boats");
  expect(heir.lineage?.inheritance).toBe(will.cash);
  expect(siblingInfo(heir)).toMatchObject({ name: "Kit", age: heir.age + 4 });
});
it("tracks separate care schedules and ends only the older child's expenses at 18", () => {
  const p = plan();
  const split = play(
    p,
    "grow",
    "second:welcome",
    "age",
    "peer:breakup",
    "peer:end",
  );
  expect(actions(split).secondCare).toBeTruthy();
  const adjusted = play(split, "secondCare", "second:schooldays");
  expect(monthlyBalance(adjusted)).toBe(monthlyBalance(p) - 550);
  expect(actions(adjusted).care).toBeTruthy();
  expect(actions(adjusted).secondCare).toBeUndefined();
  adjusted.age = 46;
  const older = act(adjusted, "age");
  expect(monthlyBalance(older)).toBe(monthlyBalance(adjusted) + 350);
  expect(
    older.log.some(
      (e) => e.text.includes("Noor") && e.text.includes("expenses continue"),
    ),
  ).toBe(true);
  expect(actions({ ...older, dating: true }).grow).toBeUndefined();
});
it("prevents a new contact replacing a co-parent when planning a second child", () => {
  const s = plan();
  const single = play(
    s,
    "peer:breakup",
    "peer:end",
    "introductions",
    "meet:kai",
    "meet:message:kai",
    "date",
  );
  single.age++;
  expect(single.dating).toBe(true);
  expect(actions(single).grow).toBeUndefined();
});
it("records a holiday project only for the guest and keeps the younger sibling on default succession", () => {
  const s = play(plan(), "grow", "second:welcome");
  s.age = 39;
  const trip = play(
    s,
    "holiday",
    "away:local",
    "away:second",
    "away:day",
    "away:boat",
  );
  expect(trip.memories).toContain("second:build:6:holiday");
  trip.age = trip.end;
  const next = act(trip, "continueChild");
  expect(next.name).toBe("Kit");
  expect(next.track).toBe("marine");
  expect(siblingInfo(next)).toMatchObject({
    name: "Noor",
    age: next.age - 4,
    path: "a boatbuilder",
  });
});
