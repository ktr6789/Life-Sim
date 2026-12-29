import { expect, it } from "vitest";
import {
  act,
  start,
  actions,
  jobSearch,
  canSkipYears,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";
function life(seed = 42) {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = 32;
  s.people.friend.trust = 20;
  s.skill = 10;
  return s;
}
function answer(s: Life, id: string) {
  expect(s.choice?.options["case:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(s)), "case:" + id);
}
function incident(s: Life) {
  const plan = answer(act(s, "incident"), "consider");
  expect(answer(plan, "back")).toEqual(s);
  return answer(plan, "take");
}
it("separates the incident from discovery, then supports contact, study and a return to work", () => {
  const s = life();
  const taken = incident(s);
  expect(taken.cash).toBe(s.cash + 4800);
  expect(actions(taken).incident).toBeTruthy();
  const report = act(taken, "skipYears");
  expect(report.age).toBe(33);
  const trial = answer(report, "hearing");
  const inside = answer(trial, "serve");
  expect(inside.pay).toBe(0);
  expect(inside.cash).toBe(report.cash - 4800);
  const visit = answer(inside, "visit");
  expect(visit.people.mum.trust).toBeGreaterThan(inside.people.mum.trust);
  const released = answer(visit, "study");
  expect(released.skill).toBe(30);
  expect(jobSearch(released)?.ready).toBe(false);
  expect(canSkipYears(released)).toBe(false);
  const next = act(released, "age");
  expect(jobSearch(next)?.ready).toBe(true);
  const hired = act(next, "apply");
  expect(hired.job).toBe(s.job);
  expect(hired.pay).toBe(s.pay);
  expect(storySnapshot(hired).text).toContain("custody");
});
it("can return the proceeds early, or accept community service at court without losing a job", () => {
  const s = life();
  const taken = incident(s);
  const paid = answer(act(taken, "incident"), "return");
  expect(paid.cash).toBe(s.cash);
  expect(actions(paid).incident).toBeUndefined();
  expect(act(paid, "age").choice).toBeNull();
  const notice = act(taken, "age");
  const service = answer(notice, "order");
  expect(service.cash).toBe(notice.cash - 4800);
  expect(service.energy).toBe(notice.energy - 40);
  expect(service.job).toBe(s.job);
  expect(act(service, "case:order")).toBe(service);
});
it("does not displace a birthday decision or charge a second year on discovery", () => {
  const s = life();
  s.age = 24;
  const fair = act(incident(s), "age");
  expect(fair.choice?.options.passFair).toBeTruthy();
  const free = act(fair, "passFair");
  const court = act(free, "age");
  expect(court.age).toBe(25);
  expect(court.cash).toBe(free.cash);
  expect(court.choice?.options["case:hearing"]).toBeTruthy();
});
it("can resolve a review without paying twice, and a dismissal leaves the job intact", () => {
  const trial = answer(act(incident(life(43)), "age"), "hearing");
  const appeal = answer(trial, "appeal");
  expect(appeal.cash).toBe(trial.cash);
  expect(appeal.incident?.stage).toBe("order");
  const dismissed = answer(act(incident(life(45)), "age"), "hearing");
  expect(dismissed.incident?.stage).toBe("dismissed");
  expect(dismissed.job).toBe("Barista");
});
it("can finish the fundraiser honestly once", () => {
  const s = life();
  const given = answer(act(s, "incident"), "honest");
  expect(given.cash).toBe(s.cash);
  expect(actions(given).incident).toBeUndefined();
});
function rebuild(s: Life, id: string) {
  const plan = act(s, "rebuild");
  expect(plan.choice?.options["repair:" + id]).toBeTruthy();
  return act(JSON.parse(JSON.stringify(plan)), "repair:" + id);
}
it("uses a paid placement as a release-year reference and later mentors new starters", () => {
  const r = answer(
    answer(
      answer(answer(act(incident(life()), "age"), "hearing"), "serve"),
      "letter",
    ),
    "grounds",
  );
  expect(jobSearch(r)?.ready).toBe(false);
  const job = rebuild(r, "placement");
  expect(job.cash).toBe(r.cash + 900);
  expect(jobSearch(job)?.referrer).toBe("The workshop supervisor");
  expect(
    act(job, "rebuild").choice?.options["repair:placement"],
  ).toBeUndefined();
  const hired = act(job, "apply");
  expect(hired.job).toBe("Barista");
  expect(
    act(hired, "rebuild").choice?.options["repair:review"],
  ).toBeUndefined();
  const cleared = rebuild(act(act(hired, "age"), "age"), "review");
  const mentor = rebuild(cleared, "mentor");
  expect(mentor.cash).toBe(cleared.cash + 1200);
  expect(storySnapshot(mentor).text).toContain("mentored");
  expect(
    act(mentor, "rebuild").choice?.options["repair:mentor"],
  ).toBeUndefined();
});
it.each([42, 43])(
  "respects a mediated response without overwriting the next birthday for seed %i",
  (seed) => {
    const s = life(seed);
    const order = answer(act(incident(s), "age"), "order");
    const asked = rebuild(order, "ask");
    expect(canSkipYears(asked)).toBe(false);
    const reply = act(JSON.parse(JSON.stringify(asked)), "age");
    const options = act(reply, "rebuild").choice?.options;
    expect(options?.["repair:ask"]).toBeUndefined();
    expect(!!options?.["repair:meet"]).toBe(seed === 42);
    const repaired = rebuild(reply, seed === 42 ? "meet" : "elsewhere");
    expect(
      act(repaired, "rebuild").choice?.options["repair:meet"],
    ).toBeUndefined();
    expect(storySnapshot(repaired).text).toContain(
      seed === 42 ? "met the hall committee" : "another venue",
    );
  },
);
