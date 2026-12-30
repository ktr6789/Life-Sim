import { act, actions, start, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
import { expect, it } from "vitest";
function step(s: Life, ...ids: string[]) {
  return ids.reduce((p, id) => act(JSON.parse(JSON.stringify(p)), id), s);
}
function adult() {
  return act(start(42, "Jo", 18), "food");
}
it("keeps the decisive play across a reload, credits assists separately and earns a tour invitation", () => {
  const s = adult();
  expect(actions(s).basketball).toBeTruthy();
  const court = step(s, "basketball", "hoop:practice", "hoop:open");
  expect(court.energy).toBe(s.energy - 60);
  expect(court.choice?.text).toContain("arc");
  const next = step(court, "hoop:shoot");
  expect(next.choice?.text).toContain("double");
  const result = step(next, "hoop:pass", "hoop:drive");
  expect(result.basketball).toMatchObject({
    cups: 1,
    titles: 1,
    wins: 3,
    points: 3,
    assists: 1,
  });
  const done = act(result, "hoop:back");
  expect(done.cash).toBe(s.cash + 300);
  expect(actions(done).basketball).toBeUndefined();
  expect(act(done, "news").choice?.text).toContain("3x3");
  expect(act(done, "publicLife").choice?.options["civic:ad"]).toBeTruthy();
  const nextYear = step(done, "age", "basketball");
  expect(nextYear.choice?.options["hoop:tour"]).toBeTruthy();
  expect(storySnapshot(done).text).toContain("3x3 basketball");
});
it("simulates the same bracket, permits an early exit on a bad read and disallows replay", () => {
  const s = adult();
  const begin = step(s, "basketball", "hoop:practice", "hoop:open");
  const sim = act(begin, "hoop:simulate");
  expect(sim.basketball).toEqual(
    step(begin, "hoop:shoot", "hoop:pass", "hoop:drive").basketball,
  );
  const loss = step(begin, "hoop:pass", "hoop:back");
  expect(loss.basketball?.wins).toBe(0);
  expect(loss.cash).toBe(s.cash);
  expect(actions(loss).basketball).toBeUndefined();
  expect(act(loss, "hoop:open")).toEqual(loss);
});
it("awards a junior winner a single study grant at graduation and permits a later adult start", () => {
  const s = start(42, "Jo");
  s.age = 17;
  const junior = step(
    s,
    "basketball",
    "hoop:practice",
    "hoop:open",
    "hoop:simulate",
    "hoop:back",
  );
  expect(junior.cash).toBe(s.cash);
  expect(junior.basketball?.titles).toBe(1);
  expect(act(junior, "age").cash).toBe(act(s, "age").cash + 1200);
  s.age = 11;
  expect(actions(s).basketball).toBeUndefined();
  const late = adult();
  late.age = 53;
  const practice = step(late, "basketball", "hoop:practice", "hoop:back");
  expect(
    act(practice, "basketball").choice?.options["hoop:practice"],
  ).toBeUndefined();
  expect(act(practice, "basketball").choice?.options["hoop:open"]).toBeTruthy();
});
