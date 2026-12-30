import { expect, it } from "vitest";
import { act, start, actions, canSkipYears, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { holdings } from "../src/invest";
import { income } from "../src/workload";

function worker(): Life {
  return {
    ...act(start(41, "Jo", 18), "food"),
    age: 32,
    track: "finance",
    job: "Budget analyst",
    rank: 1,
    pay: 5500,
    cash: 20000,
    skill: 50,
    mood: 50,
  };
}
function run(s: Life, ...ids: string[]) {
  return ids.reduce((life, id) => act(life, id), s);
}
async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "life.json"));
}

it("keeps old jobs and shares through part-time college and all four finance ranks", async () => {
  const old = {
    ...worker(),
    track: "food",
    job: "Shift leader",
    pay: 4100,
    skill: 90,
  };
  expect(await resume(old)).toEqual(old);
  expect(actions(old).festival).toBeUndefined();
  const invested = run(old, "invest", "trade:firm", "trade:back");
  const enrolled = run(invested, "retrain", "learn:finance");
  expect(enrolled.course?.track).toBe("finance");
  const entry = run(
    await resume(enrolled),
    "age",
    "retrain",
    "learn:placement",
    "retrain",
    "learn:accept",
  );
  expect(entry).toMatchObject({
    job: "Finance assistant",
    rank: 0,
    pay: 4300,
    portfolio: { issuer: "food" },
  });
  expect(holdings(entry)).toBe(holdings(act(invested, "age")));
  expect(actions(entry).festival).toBeUndefined();
  expect(act(entry, "team").choice?.text).toContain("Kite Ledger");
  let s = entry;
  for (const title of [
    "The missing matinee",
    "Two opening nights",
    "The last ferry",
  ]) {
    s = act(s, "raise");
    const plan = act(s, "assignment");
    expect(plan.choice?.title).toBe(title);
    const done = act(plan, "assignment:teach");
    expect(storySnapshot(await resume(done)).text).toContain(
      done.log.at(-1)!.text,
    );
    s = act(done, "age");
  }
  expect(s.rank).toBe(3);
  const retired = run(
    { ...s, age: 64 },
    "age",
    "returnWork",
    "retire:mentor",
    "age",
  );
  expect(storySnapshot(await resume(retired)).text).toContain(
    "trainee analyst",
  );
});
it.each([
  ["bus", 10, "mood", "last bus"],
  ["stage", 20, "skill", "second stage"],
] as const)(
  "settles the %s budget automatically once, even across a skip",
  async (id, cost, stat, line) => {
    const s = {
      ...worker(),
      energy: cost,
      portfolio: { fund: 10, firm: 20, auto: false, paid: 2000, received: 0 },
    };
    const plan = await resume(act(s, "festival"));
    expect(plan.choice?.options["festival:" + id]).toContain(cost + " energy");
    expect(act(plan, "festival:later")).toEqual(s);
    const chosen = act(plan, "festival:" + id);
    expect(chosen).toMatchObject({ cash: s.cash, pay: s.pay, energy: 0 });
    expect(canSkipYears(chosen)).toBe(true);
    expect(actions(chosen).festival).toBeUndefined();
    const year = act(await resume(chosen), "age");
    expect(year.festival?.settled).toBeUndefined();
    const result = act(await resume(year), "age");
    expect(result.choice).toBeNull();
    expect(act({ ...year, [stat]: 99 }, "age")[stat]).toBe(100);
    expect(holdings(result)).toBe(holdings(run(s, "age", "age")));
    expect(result.cash).toBe(run(s, "age", "age").cash);
    expect(result[stat]).toBe(run(s, "age", "age")[stat] + 8);
    expect(result.festival?.settled).toBe(34);
    expect(storySnapshot(await resume(result)).text).toContain(line);
    expect(act(chosen, "skipYears").festival?.settled).toBe(34);
    expect(
      act(result, "age").log.filter((e) => e.text.includes(line)),
    ).toHaveLength(1);
  },
);
it("explains tired options and rechecks energy on submission", () => {
  const s = act({ ...worker(), energy: 0 }, "festival");
  expect(s.choice?.text).toContain("20 energy");
  expect(s.choice?.text).not.toContain("  ");
  expect(Object.keys(s.choice!.options)).toEqual(["festival:later"]);
  const tired = { ...act(worker(), "festival"), energy: 9 };
  expect(act(tired, "festival:bus")).toBe(tired);
});
it("waits through redundancy and follows promotion, hours and a move", async () => {
  const lost = run(
    { ...worker(), age: 43, skill: 80 },
    "festival",
    "festival:bus",
    "age",
    "redundancy",
  );
  expect(lost.pay).toBe(0);
  const due = act(lost, "age");
  expect(due.festival?.settled).toBeUndefined();
  const moved = run(
    await resume(due),
    "apply",
    "raise",
    "hours",
    "hours:30",
    "relocate",
    "city:go",
  );
  expect(income(moved)).toBe((7100 - 200) * 0.75);
  expect(act(moved, "age").festival?.settled).toBe(46);
});
it("keeps only the original decision after a switch or retirement", async () => {
  const chosen = run(worker(), "festival", "festival:stage");
  const switched = run(
    chosen,
    "retrain",
    "learn:trade",
    "age",
    "retrain",
    "learn:placement",
    "retrain",
    "learn:accept",
    "age",
  );
  expect(switched.track).toBe("trade");
  const retired = run(
    { ...worker(), age: 63 },
    "festival",
    "festival:stage",
    "age",
    "age",
  );
  for (const state of [switched, retired]) {
    expect(state.festival?.settled).toBeUndefined();
    expect(storySnapshot(await resume(state)).text).toContain(
      chosen.log.at(-1)!.text,
    );
  }
});
it("rejects damaged budget histories through backup import", async () => {
  const s = run(worker(), "festival", "festival:bus");
  const f = s.festival!;
  for (const festival of [
    null,
    {},
    { ...f, job: 1 },
    { ...f, age: 33 },
    { ...f, age: 26.5 },
    { ...f, plan: "constructor" },
    { ...f, settled: 32 },
    { ...f, settled: 35 },
  ]) {
    await expect(resume({ ...s, festival } as Life)).rejects.toThrow(/damaged/);
  }
  for (const bad of [
    { ...s, rank: 0 },
    { ...s, track: "food" },
  ])
    await expect(resume(bad)).rejects.toThrow(/damaged/);
});
