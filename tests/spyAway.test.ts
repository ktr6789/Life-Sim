import { expect, it } from "vitest";
import { act, start } from "../src/life";
import { begin } from "../src/orbit/state";
import { spyBirthday, spyPlan } from "../src/spy";
import { join } from "../src/spy/state";

it("leaves the embassy desk alone in a year spent off the planet", () => {
  const s = { ...act(start(77, "Jo", 18), "food"), choice: null, energy: 85 };
  join(s, "desk");
  expect(Object.keys(spyPlan(s).options)).toContain("spy:home:official");
  begin(s).trips.push({ kind: "orbit", age: s.age, how: "well" });
  expect(Object.keys(spyPlan(s).options)).not.toContain("spy:home:official");
  s.spy!.demand = s.age;
  expect(spyBirthday(s)).toBeNull();
});
