import { expect, it } from "vitest";
import { start } from "../src/life";
import { momentAt, turningPoints } from "../src/look/moments";

it("marks only events that happened, with bereavement first", () => {
  const s = start(42, "Jo");
  expect(momentAt(s, 0)).toBe("Birth");
  expect(momentAt(s, s.people.mum.lostAt)).toBeUndefined();
  s.age = s.people.mum.lostAt;
  s.memories.push("child:arrival:" + s.age);
  expect(momentAt(s, s.age)).toBe("Death");
  expect(momentAt(s, 2)).toBeUndefined();
});
it("marks a first purchase once and never mistakes an adoption for a birth years earlier", () => {
  const s = start(42, "Jo", 18);
  s.age = 32;
  s.memories.push("adopt:solo", "child:arrival:25", "second:arrival:30");
  for (const age of [24, 28])
    s.log.push({
      age,
      text: "You picked up the keys to your Wattle Street flat and paid the deposit.",
    });
  expect(momentAt(s, 24)).toBe("First home");
  expect(momentAt(s, 28)).toBeUndefined();
  expect(momentAt(s, 25)).toBeUndefined();
  expect(momentAt(s, 30)).toBe("Birth");
});
it("lists the turning points so far, oldest first, and keeps the future quiet", () => {
  const s = start(42, "Jo");
  const lost = s.people.mum.lostAt;
  expect(turningPoints(s)).toEqual([{ age: 0, kind: "Birth" }]);
  s.age = lost;
  const points = turningPoints(s);
  expect(points).toContainEqual({ age: lost, kind: "Death" });
  expect(points.map((p) => p.age)).toEqual(
    points.map((p) => p.age).sort((a, b) => a - b),
  );
});
