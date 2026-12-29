import { it, expect } from "vitest";
import { start, act, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
function choose(s: Life, ...ids: string[]) {
  return ids.reduce((r, id) => {
    expect(
      r.choice?.options[id] ?? (id.startsWith("self:") ? null : true),
      id,
    ).toBeTruthy();
    return act(JSON.parse(JSON.stringify(r)), id);
  }, s);
}
it("carries playgroup and school experiences into a changing personality", () => {
  const s = start(42, "Jo");
  s.age = 3;
  const classmate = choose(s, "play:group", "age", "play:group", "age", "map");
  const quiet = choose(s, "age", "age", "map");
  const group = choose(classmate, "interests");
  expect(group.choice?.text).toContain("Enjoys company");
  expect(group.choice?.text).toContain("Creative");
  expect(choose(quiet, "interests").choice?.text).not.toContain(
    "Enjoys company",
  );
  const together = choose(group, "self:arts", "self:friend");
  const alone = choose(group, "self:arts", "self:solo");
  expect(together.mood).toBeGreaterThan(alone.mood);
  expect(together.energy).toBe(alone.energy);
  expect(together.people.friend.closeness).toBeGreaterThan(
    alone.people.friend.closeness,
  );
  expect(
    choose(alone, "interests").choice?.options["self:arts"],
  ).toBeUndefined();
});
it("lets a player change values and counts a fulfilling year just once", () => {
  const adult = act(start(1, "Jo", 18), "food");
  adult.age = 30;
  const focus = choose(adult, "interests", "self:growth");
  const trained = choose(focus, "practice", "age");
  expect(choose(trained, "interests").choice?.text).toContain(
    "1 fulfilling year",
  );
  const revised = choose(trained, "interests", "self:connection");
  const missed = choose(revised, "practice", "age");
  expect(choose(missed, "interests").choice?.text).toContain(
    "1 fulfilling year",
  );
  const social = choose(
    missed,
    "interests",
    "self:outdoors",
    "self:friend",
    "age",
  );
  expect(storySnapshot(social).text).toContain("2 fulfilling years");
});
it("a hobby opens common ground without deciding romance", () => {
  const s = act(start(1, "Jo", 18), "food");
  s.age = 29;
  const artist = choose(s, "interests", "self:arts", "self:solo");
  const meet = choose(artist, "introductions", "meet:ren");
  expect(meet.choice?.text).toContain("shared interest");
  const r = act(meet, "meet:message:ren");
  expect(r.people.peer.closeness).toBeGreaterThan(30);
  expect(r.dating).toBe(false);
  const kai = choose(artist, "introductions", "meet:kai", "meet:message:kai");
  expect(kai.people.peer.closeness).toBe(30);
});
