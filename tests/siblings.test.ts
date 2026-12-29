import { it, expect } from "vitest";
import { act, start, actions, jobSearch, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
function together(s: Life, id: string) {
  const invitation = act(s, "sibling");
  expect(invitation.choice?.options["sib:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(invitation)), "sib:" + id);
}
it.each(["older", "twin", "younger"] as const)(
  "preserves a %s sibling in the quick start and gives them an independent path",
  (kind) => {
    const baby = start(42, "Jo", 0, "dad", kind);
    const adult = act(act(baby, "skipSchool"), "food");
    expect(adult.sibling?.kind).toBe(kind);
    expect(adult.sibling?.name).toBe(baby.sibling?.name);
    expect(actions(adult)["mum:time"]).toBeUndefined();
    expect(actions(adult).sibling).toBeTruthy();
    const older = { ...adult, age: 30 };
    expect(act(older, "sibling").choice?.text).toContain("works");
    expect(storySnapshot(older).text).toContain(adult.sibling!.name);
  },
);
it("a childhood project shapes a reunion, a job referral and later support", () => {
  const s = act(act(start(42, "Jo", 0, "both", "twin"), "startSchool"), "map");
  const shared = together(s, "build");
  expect(actions(shared).sibling).toBeUndefined();
  const adult = {
    ...shared,
    age: 36,
    used: [],
    track: "food",
    job: "Unemployed",
    skill: 0,
  };
  adult.people.friend.trust = 0;
  const reunited = together(adult, "revisit");
  expect(reunited.log.at(-1)?.text).toContain("cardboard");
  expect(jobSearch(reunited)?.ready).toBe(true);
  expect(jobSearch(reunited)?.guidance).toContain(reunited.sibling!.name);
  const senior = { ...reunited, age: 76, job: "Retired", used: [] };
  expect(act(senior, "will").choice?.options["will:sibling"]).toBeTruthy();
  expect(act(senior, "support").choice?.options["support:circle"]).toContain(
    senior.sibling!.name,
  );
});
it("a younger sibling arrives at three, while a falling out has a repair route", () => {
  const only = start(42, "Jo", 0);
  expect(actions(only).sibling).toBeUndefined();
  const baby = start(42, "Jo", 0, "both", "younger");
  expect(actions(baby).sibling).toBeUndefined();
  const child = act(act(baby, "startSchool"), "map");
  expect(
    child.log.some((e) => e.age === 3 && e.text.includes(baby.sibling!.name)),
  ).toBe(true);
  const angry = together(child, "argue");
  const peace = together(act(angry, "age"), "repair");
  expect(peace.sibling!.bond).toBeGreaterThan(angry.sibling!.bond);
  expect(storySnapshot(peace).text).toContain("apology");
});
