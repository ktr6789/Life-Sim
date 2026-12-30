import { it, expect } from "vitest";
import {
  act,
  actions,
  start,
  nextRole,
  jobSearch,
  type Life,
} from "../src/life";
function worker() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 24;
  s.people.friend.trust = 10;
  return s;
}
function pick(s: Life, ...ids: string[]) {
  return ids.reduce((p, id) => act(JSON.parse(JSON.stringify(p)), id), s);
}
it("earns a mentor who helps with promotion, interviews and job loss", () => {
  const s = worker();
  expect(actions(s).team).toBe("Workplace team");
  const shared = pick(s, "team", "team:share");
  expect(shared.energy).toBe(s.energy - 20);
  expect(actions(shared).team).toBeUndefined();
  const trained = pick(shared, "age", "passFair", "team", "team:mentor");
  expect(nextRole(trained)?.target).toBe(15);
  trained.skill = 14;
  expect(act(trained, "raise").job).toBe("Shift leader");
  const ref = pick(trained, "jobs", "hire:radio");
  expect(ref.choice?.text).toContain("Reference from Inez");
  trained.job = "Unemployed";
  trained.age = 44;
  trained.pay = 0;
  expect(actions(trained).team).toBeUndefined();
  expect(jobSearch(trained)).toMatchObject({ referrer: "Inez", ready: true });
});
it("sole credit needs a correction before mentoring and can be declined freely", () => {
  const s = worker();
  expect(pick(s, "team", "team:later")).toEqual(s);
  const rift = pick(s, "team", "team:claim", "age", "passFair", "team");
  expect(rift.choice?.options["team:mentor"]).toBeUndefined();
  expect(rift.choice?.options["team:repair"]).toBeTruthy();
  const repaired = pick(rift, "team:repair", "age", "passFair", "team");
  expect(repaired.choice?.options["team:mentor"]).toBeTruthy();
  expect(nextRole(repaired)?.target).toBe(20);
});
it("keeps the old reference but starts a new team in the next career", () => {
  const trained = pick(
    worker(),
    "team",
    "team:share",
    "age",
    "passFair",
    "team",
    "team:mentor",
  );
  trained.skill = 60;
  const next = pick(
    trained,
    "jobs",
    "hire:radio",
    "hire:auto",
    "hire:accept",
    "age",
  );
  expect(next.track).toBe("radio");
  expect(nextRole(next)?.target).toBe(20);
  expect(pick(next, "team").choice?.options["team:share"]).toBeTruthy();
  expect(pick(next, "jobs", "hire:boats").choice?.text).toContain(
    "Reference from Inez",
  );
});
