import { it, expect } from "vitest";
import { act, start, type Life } from "../src/life";
function reader(city = "Sydney") {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 24;
  s.cash = 10000;
  if (city === "Newcastle") s.memories.push("city:newcastle");
  if (city === "Wellington") s.memories.push("city:arrival:24");
  return s;
}
function respond(s: Life, key: string) {
  const plan = act(s, "news");
  expect(plan.choice?.options["news:" + key]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(plan)), "news:" + key);
}
it("keeps news stable on reload, changes local conditions and pays once per year", () => {
  const s = reader();
  const news = act(s, "news");
  expect(act(JSON.parse(JSON.stringify(s)), "news")).toEqual(news);
  const work = respond(s, "shift");
  expect(work.cash).toBe(10600);
  expect(work.energy).toBe(65);
  expect(act(work, "news").choice?.options["news:shift"]).toBeUndefined();
  const next = act(work, "age");
  expect(act(next, "news").choice?.text).not.toBe(news.choice?.text);
  expect(respond(reader("Newcastle"), "shift").cash).toBe(10900);
  expect(respond(reader("Wellington"), "shift").cash).toBe(10300);
});
it("uses the local outlook in interviews and advertises the other cities", () => {
  const offer = (s: Life) => {
    s.skill = 15;
    s.people.friend.trust = 0;
    return ["jobs", "hire:radio", "hire:apply", "hire:guest"].reduce(act, s);
  };
  expect(offer(reader("Newcastle")).choice?.title).toBe("Job offer");
  expect(offer(reader("Wellington")).choice).toBeNull();
  expect(respond(reader(), "regions").choice?.text).toContain("Wellington");
  expect(act(reader("Wellington"), "jobs").choice?.text).toContain(
    "Fewer openings",
  );
});
it("credits a local cleaning contract to Tideway or volunteers for recognition", () => {
  const s = reader();
  const biz = act(act(act(s, "business"), "firm:open"), "firm:back");
  const work = respond(biz, "contract");
  expect(work.cash).toBe(biz.cash);
  expect(work.business!.cash).toBeGreaterThan(biz.business!.cash);
  const volunteer = respond(s, "volunteer");
  expect(act(volunteer, "publicLife").choice?.options["civic:ad"]).toBeTruthy();
  expect(act(volunteer, "news").choice?.text).toContain("volunteered");
});
