import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";
import { storySnapshot } from "../src/story";

function begin() {
  return act(start(42, "Jo", 18), "food");
}

it("ambitions can change or be dropped without losing actual achievements", () => {
  const s = act(begin(), "game");
  const choose = act(s, "ambition");
  expect(choose.choice?.options["aim:games"]).toBeTruthy();
  expect(act(choose, "aim:later")).toEqual(s);
  const games = act(choose, "aim:games");
  expect(games.energy).toBe(s.energy);
  expect(actions(games).launch).toBeUndefined();
  expect(storySnapshot(games).text).toContain("games festival");
  const running = act(act(games, "ambition"), "aim:club");
  expect(running.project).toBe(1);
  expect(storySnapshot(running).text).not.toContain("games festival");
  const free = act(act(running, "ambition"), "aim:drop");
  expect(storySnapshot(free).text).not.toContain("running club");
});

it("the game and a group dinner lead to a festival with two outcomes", () => {
  let s = act(act(begin(), "ambition"), "aim:games");
  for (const id of ["game", "age", "game", "age", "host", "game"])
    s = act(s, id);
  expect(actions(s).launch).toBeUndefined();
  s = act(act(s, "groupDinner"), "dinner:potluck");
  s = act(act(s, "age"), "friend:visualCue");
  const launch = act(s, "launch");
  expect(launch.choice?.options["aim:public"]).toBeTruthy();
  expect(act(launch, "aim:later")).toEqual(s);
  const publicEvent = act(JSON.parse(JSON.stringify(launch)), "aim:public");
  expect(publicEvent.energy).toBe(s.energy - 40);
  expect(actions(publicEvent).launch).toBeUndefined();
  expect(
    act(publicEvent, "ambition").choice?.options["aim:games"],
  ).toBeUndefined();
  expect(storySnapshot(publicEvent).text).toContain("arcade");
  const reply = act(publicEvent, "age");
  expect(reply.log.at(-1)?.text).toContain("Local Makers");
  expect(
    act(reply, "age").log.filter((e) => e.text.includes("Local Makers")),
  ).toHaveLength(1);
  const friends = act(launch, "aim:friends");
  expect(friends.energy).toBe(s.energy - 20);
  expect(friends.people.friend.trust).toBeGreaterThan(s.people.friend.trust);
  expect(storySnapshot(friends).text).toContain("sofa");
});

it("earlier service at the 5K counts and low energy still allows changing plans", () => {
  let s = begin();
  for (const id of [
    "run",
    "age",
    "run",
    "age",
    "host",
    "fiveK",
    "race:help",
    "ambition",
    "aim:club",
  ])
    s = act(s, id);
  expect(actions(s).launch).toBeTruthy();
  const tired = { ...s, energy: 20 };
  expect(act(tired, "launch").choice?.options["aim:public"]).toBeUndefined();
  expect(actions({ ...s, energy: 0 }).ambition).toBeTruthy();
});

it("a promotion alone does not qualify someone to run a workshop", () => {
  let s = act(act(begin(), "practice"), "raise");
  s = act(act(s, "ambition"), "aim:workshop");
  expect(actions(s).launch).toBeUndefined();
  s = act(act(s, "assignment"), "assignment:teach");
  expect(actions(s).launch).toBeTruthy();
});
