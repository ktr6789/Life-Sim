import { it, expect } from "vitest";
import { start, act, actions } from "../src/life";

it.each([
  ["book", "map"],
  ["ball", "race"],
])("brings a favourite %s game to the playground", (game, choice) => {
  const baby = start(42, "Jo", 0, "dad", "twin");
  const first = act(baby, "play:" + game);
  expect(first.energy).toBe(65);
  expect(first.people.dad.closeness).toBeGreaterThan(baby.people.dad.closeness);
  expect(first.people.mum).toEqual(baby.people.mum);
  expect(first.sibling!.bond).toBeGreaterThan(baby.sibling!.bond);
  expect(act(first, "play:ball")).toBe(first);
  const year = act(JSON.parse(JSON.stringify(first)), "age");
  const school = act(act(year, "play:" + game), "startSchool");
  expect(school.choice?.options[choice]).toContain("from home");
  const friends = act(school, choice);
  expect(friends.people.friend.trust).toBe(school.people.friend.trust + 5);
  expect(actions(friends)["play:book"]).toBeUndefined();
  const other = act(school, choice === "map" ? "race" : "map");
  expect(other.people.friend.trust).toBe(school.people.friend.trust);
});
it("waits for a younger sibling and carries a playgroup habit into school", () => {
  const baby = start(42, "Jo", 0, "mum", "younger");
  expect(act(baby, "play:group")).toBe(baby);
  const first = act(baby, "play:book");
  expect(first.sibling).toEqual(baby.sibling);
  const adult = act(first, "skipSchool");
  expect(adult.skill).toBe(first.skill);
  expect(adult.memories).toContain("fairGame");
  const three = act(act(act(first, "age"), "age"), "age");
  expect(act(three, "play:book").sibling!.bond).toBeGreaterThan(
    three.sibling!.bond,
  );
  const group = act(act(act(three, "play:group"), "age"), "play:group");
  const school = act(group, "age");
  expect(school.people.friend.closeness).toBe(
    three.people.friend.closeness + 10,
  );
  expect(school.log.at(-1)?.text).toContain("playgroup");
});
