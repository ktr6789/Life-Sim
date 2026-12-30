import { expect, it } from "vitest";
import { act, actions, start, careerPath, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
const run = (s: Life, ...steps: string[]) =>
  steps.reduce((p, id) => {
    const next = act(JSON.parse(JSON.stringify(p)), id);
    expect(next, id).not.toEqual(p);
    return next;
  }, s);
const reload = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
function applicant(seed = 42) {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = 32;
  s.home = "Studio";
  s.cash = 12000;
  s.skill = 40;
  return s;
}
const enrol = (s: Life) => run(s, "university", "uni:law", "uni:pay");
function graduate(s: Life) {
  s = enrol(s);
  for (let i = 0; i < 2; i++) {
    s = run(s, "age");
    s.choice = null;
    s = run(s, "university", "uni:pay");
  }
  return s;
}
it("admits applicants on skills or a school average and halves fees for strong results", () => {
  const s = applicant();
  s.skill = 39;
  expect(act(s, "university").choice?.options["uni:law"]).toBeUndefined();
  s.report = { tech: 60, trade: 80, food: 70 };
  expect(act(s, "university").choice?.options["uni:law"]).toContain("$3,600");
  s.report = { tech: 80, trade: 80, food: 80 };
  expect(act(s, "university").choice?.options["uni:law"]).toContain("$1,800");
  expect(act(s, "retrain").choice?.options["learn:law"]).toBeUndefined();
});
it("links study, one clinic case a year and a single bursary for the next study year", async () => {
  const s = applicant();
  expect(actions(s).clinic).toBeUndefined();
  const student = enrol(s);
  expect(actions(student).clinic).toBeTruthy();
  const open = await reload(run(student, "clinic"));
  expect(run(open, "clinic:back")).toEqual(student);
  const helped = run(open, "clinic:settle");
  expect(helped.energy).toBe(student.energy - 20);
  expect(helped.skill).toBe(student.skill + 3);
  expect(helped.cash).toBe(student.cash);
  expect(actions(helped).clinic).toBeUndefined();
  expect(act(helped, "clinic:settle")).toBe(helped);
  const next = await reload(run(helped, "age"));
  const plan = run(next, "university");
  expect(plan.choice?.text).toContain("$3,000");
  const second = run(plan, "uni:pay");
  expect(second.cash).toBe(next.cash - 3000);
  const third = run(second, "age", "university");
  expect(third.choice?.text).toContain("$3,600");
});
it("graduates into a legal career with promotions, assignments and a story", async () => {
  const s = graduate(applicant());
  expect(actions(s).clinic).toBeTruthy();
  const hired = await reload(run(s, "university", "uni:take"));
  expect(careerPath(hired)).toEqual(["Barista", "Junior solicitor"]);
  hired.skill = 90;
  const promoted = run(hired, "raise");
  expect(promoted.job).toBe("Solicitor");
  expect(actions(promoted).assignment).toBeTruthy();
  expect(actions(promoted).team).toBeTruthy();
  const done = run(promoted, "clinic", "clinic:hearing");
  expect(storySnapshot(done).text).toContain("Law degree");
  expect(storySnapshot(done).text).toContain("Community legal clinic");
});
it("shows honest hearing odds, keeps the result on replay and gives each client one case", () => {
  let wins = 0;
  const trials = 300;
  let odds = 0;
  for (let seed = 0; seed < trials; seed++) {
    const s = enrol(applicant(seed));
    const plan = run(s, "clinic");
    odds = Number(plan.choice!.options["clinic:hearing"].match(/(\d+)%/)![1]);
    const done = run(plan, "clinic:hearing");
    expect(act(plan, "clinic:hearing")).toEqual(done);
    if (done.memories.some((m) => /^clinic:won:/.test(m))) {
      wins++;
      expect(done.skill).toBe(s.skill + 8);
    } else expect(done.skill).toBe(s.skill + 5);
  }
  expect(Math.abs((wins / trials) * 100 - odds)).toBeLessThan(8);
  let s = graduate(applicant());
  const titles = new Set<string>();
  while (actions(s).clinic) {
    s = run(s, "clinic");
    titles.add(s.choice!.title);
    s = run(s, "clinic:settle");
    s = { ...s, used: [], energy: 100 };
  }
  expect(titles.size).toBe(6);
});
