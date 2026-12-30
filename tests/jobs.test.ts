import { it, expect } from "vitest";
import {
  start,
  act,
  actions,
  careerPath,
  monthlyBalance,
  type Life,
} from "../src/life";

function worker() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 24;
  return s;
}
function hire(s: Life, ...ids: string[]) {
  let r = act(s, "jobs");
  for (const key of ids) {
    const id = "hire:" + key;
    expect(r.choice?.options[id], id).toBeTruthy();
    r = act(JSON.parse(JSON.stringify(r)), id);
  }
  return r;
}
it("interviews while employed and records a negotiated move without erasing the old career", () => {
  const s = worker();
  s.skill = 60;
  const ready = hire(s, "radio", "prepare", "guest");
  expect(ready.choice?.title).toBe("Job offer");
  expect(ready.job).toBe("Barista");
  expect(ready.energy).toBe(45);
  const next = act(ready, "hire:negotiate");
  expect(next.cash).toBe(s.cash + 1200);
  expect(next.job).toBe("Radio assistant");
  expect(careerPath(next)).toEqual(["Barista", "Radio assistant"]);
  expect(monthlyBalance(next)).toBe(2650);
  expect(actions(next).jobs).toBeUndefined();
  expect(actions(next).raise).toBeUndefined();
  expect(actions(next).retrain).toBeUndefined();
});
it("can lose a marginal offer, accept it safely or take a shorter week", () => {
  const s = worker();
  const offer = hire(s, "radio", "prepare", "guest");
  expect(offer.choice?.options["hire:accept"]).toBeTruthy();
  const risk = act(offer, "hire:negotiate");
  expect(risk.job).toBe("Barista");
  expect(risk.cash).toBe(s.cash);
  const normal = act(offer, "hire:accept");
  expect(normal.pay).toBe(3600);
  const short = act(offer, "hire:short");
  expect(short.workload?.hours).toBe(30);
  expect(monthlyBalance(short)).toBe(1750);
});
it("handles rejection, a strong work sample, and a no-cost look at listings", () => {
  const s = worker();
  s.people.friend.trust = 0;
  const rejected = hire(s, "radio", "apply", "music");
  expect(rejected.job).toBe(s.job);
  expect(rejected.energy).toBe(65);
  expect(actions(rejected).jobs).toBeUndefined();
  expect(hire(s, "radio", "back")).toEqual(s);
  s.job = "Unemployed";
  s.pay = 0;
  s.skill = 50;
  const hired = hire(s, "radio", "auto", "accept");
  expect(hired.memories).toContain("work:rehired");
  expect(hired.pay).toBe(3600);
  expect(actions(hired).apply).toBeUndefined();
});
it("recognises a public work sample and changes vacancies with the seed and year", () => {
  const s = worker();
  s.people.friend.trust = 0;
  const sample = act(
    act(act(act(s, "social"), "feed:food"), "feed:clip"),
    "feed:back",
  );
  expect(hire(sample, "radio").choice?.text).toContain("strengthens");
  expect(hire(sample, "radio", "apply", "guest").choice?.title).toBe(
    "Job offer",
  );
  expect(hire(s, "radio", "apply", "guest").choice).toBeNull();
  const year = worker();
  year.age = 26;
  expect(act(year, "jobs").choice?.options["hire:radio"]).toBeUndefined();
});
