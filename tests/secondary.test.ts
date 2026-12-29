import { expect, it } from "vitest";
import { act, start, actions, jobSearch, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
function primary() {
  let s = act(act(start(42, "Jo"), "startSchool"), "map");
  while (s.age < 9) s = act(s, "age");
  return act(act(s, "team"), "age");
}
function choose(s: Life, id: string) {
  const plan = act(s, "schools");
  expect(plan.choice?.options["campus:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(plan)), "campus:" + id);
}
function project(s: Life, id: string) {
  const plan = act(s, "classmates");
  expect(plan.choice?.options["class:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(plan)), "class:" + id);
}
it("admits a prepared student and remembers their competition partner into adulthood", () => {
  const s = primary();
  expect(act(s, "schools").choice?.options["campus:selective"]).toBeUndefined();
  const high = choose(act(s, "study"), "selective");
  expect(actions(high).schools).toBeUndefined();
  let teen = act(act(act(high, "age"), "age"), "coding");
  const team = project(teen, "share");
  expect(team.energy).toBe(teen.energy - 20);
  expect(actions(team).classmates).toBeUndefined();
  teen = act(team, "age");
  expect(teen.report!.tech).toBeGreaterThan(52);
  teen = project(teen, "practise");
  teen = act(teen, "age");
  const final = project(teen, "enter");
  expect(final.log.at(-1)?.text).toContain("first place");
  let adult = final;
  for (let i = 0; i < 10 && adult.age < 18; i++)
    adult = act(
      adult,
      adult.choice ? (adult.age === 15 ? "tutor" : "fairGame") : "age",
    );
  adult = act(adult, "tech");
  expect(storySnapshot(adult).text).toContain("Tern Point");
  expect(storySnapshot(adult).text).toContain("first place");
  adult.age = 44;
  adult.job = "Unemployed";
  adult.pay = 0;
  adult.skill = 0;
  adult.people.friend.trust = 0;
  expect(jobSearch(adult)?.referrer).toBe("Inez");
  expect(project(adult, "reunion").log.at(-1)?.text).toContain("Inez");
});
it("offers open entry and a rivalry with a route back to friendship", () => {
  const s = choose(primary(), "design");
  const start = act(act(act(s, "age"), "age"), "athletics");
  const rival = project(start, "compete");
  const year = act(rival, "age");
  expect(year.report!.trade).toBeGreaterThan(year.report!.food);
  const reconciled = project(year, "repair");
  expect(reconciled.log.at(-1)?.text).toContain("apologised");
  expect(actions(act(reconciled, "age")).classmates).toBeTruthy();
  expect(actions(initiated())).not.toHaveProperty("classmates");
});
function initiated() {
  return act(start(42, "Jo", 18), "food");
}
