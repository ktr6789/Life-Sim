import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { childInfo } from "../src/relationships/parenting";
import { storySnapshot } from "../src/story";

function traveller() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  s.cash = 3000;
  return s;
}
function plan(s: Life, ...ids: string[]) {
  let r = act(s, "holiday");
  for (const id of ids) {
    expect(r.choice?.options["away:" + id], id).toBeTruthy();
    r = act(JSON.parse(JSON.stringify(r)), "away:" + id);
  }
  return r;
}
it("scouts Wellington on holiday with a friend and checks the total again at booking", () => {
  const s = traveller();
  const q = plan(s, "Wellington", "friend", "budget");
  expect(q.choice?.text).toContain("$1,600");
  const short = { ...q, cash: 1599 };
  expect(act(short, "away:scout")).toBe(short);
  expect(act(q, "away:cancel")).toEqual(s);
  const p = act(q, "away:scout");
  expect(p.cash).toBe(1400);
  expect(p.people.friend.closeness).toBeGreaterThan(s.people.friend.closeness);
  expect(p.memories).toContain("city:visit");
  expect(actions(p).holiday).toBeUndefined();
  expect(storySnapshot(p).text).toContain("Wellington");
  expect(
    plan(s, "Wellington", "solo", "budget", "walk").memories,
  ).not.toContain("city:visit");
});
it("uses a serviced car and lets a child discover a career away from home", () => {
  const s = traveller();
  s.vehicle = { model: "Small", sinceService: 0, years: 1, debt: 0 };
  s.memories.push("car:licence", "child:arrival:24");
  const road = plan(s, "Newcastle", "child", "drive", "radio");
  expect(childInfo(road)?.field).toBe("radio");
  expect(road.cash).toBeLessThan(s.cash);
  expect(road.energy).toBe(65);
  s.vehicle.sinceService = 3;
  expect(
    plan(s, "Newcastle", "child").choice?.options["away:drive"],
  ).toBeUndefined();
  expect(plan(s, "Newcastle").choice?.options["away:partner"]).toBeUndefined();
});
it("allows a free outing at home and keeps the school postcard separate", () => {
  const s = traveller();
  s.age = 71;
  s.cash = 0;
  const p = plan(s, "local", "solo", "day", "walk");
  expect(p.cash).toBe(0);
  expect(actions(p).trip).toBeTruthy();
  expect(actions(p).holiday).toBeUndefined();
});
