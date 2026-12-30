import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { income } from "../src/workload";

function worker(track = "tech") {
  const s = act(start(41, "Jo", 18), track);
  return {
    ...s,
    age: 32,
    rank: 2,
    job: track === "tech" ? "Software engineer" : "Site supervisor",
    pay: track === "tech" ? 6900 : 6600,
    skill: 50,
    mood: 50,
    cash: 20000,
  };
}
async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "life.json"));
}
function choose(s: Life, id: string) {
  return act(act(s, "speciality"), "special:" + id);
}

it("loads old promoted backups and lets generalists defer for free", async () => {
  const old = worker();
  for (const rank of [2, 3]) {
    const s = await resume({ ...old, rank });
    expect(s).toEqual({ ...old, rank });
    const plan = act(s, "speciality");
    expect(plan.choice?.options["special:access"]).toContain("+8 mood");
    expect(plan.choice?.options["special:security"]).toContain("+10 skills");
    expect(act(await resume(plan), "special:later")).toEqual(s);
  }
  for (const s of [
    { ...old, rank: 1 },
    { ...old, track: "food" },
    { ...old, pay: 0 },
    { ...old, age: 65 },
  ])
    expect(act(s, "speciality")).toBe(s);
});

it.each([
  ["tech", "access", "Accessibility", 4, 8, "seat number"],
  ["tech", "security", "Security", 10, 2, "lost phone"],
  ["trade", "solar", "Solar", 8, 4, "kiln"],
  ["trade", "heritage", "Heritage wiring", 2, 10, "chandelier"],
] as const)(
  "%s %s has one job with a saved outcome",
  async (track, key, name, skill, mood, line) => {
    const s = worker(track);
    const chosen = choose(s, key);
    expect(chosen).toMatchObject({
      energy: s.energy,
      cash: s.cash,
      pay: s.pay,
    });
    expect(storySnapshot(chosen).text).toContain(name);
    const plan = await resume(act(chosen, "speciality"));
    expect(act(plan, "special:later")).toEqual(chosen);
    const tired = { ...plan, energy: 19 };
    expect(act(tired, "special:finish")).toBe(tired);
    const done = act(plan, "special:finish");
    expect(done).toMatchObject({
      energy: s.energy - 20,
      skill: 50 + skill,
      mood: 50 + mood,
      cash: s.cash,
      pay: s.pay,
    });
    expect(done.log.at(-1)?.text).toContain(line);
    const loaded = await resume(done);
    expect(storySnapshot(loaded).text).toContain(done.log.at(-1)!.text);
    expect(act(loaded, "speciality")).toBe(loaded);
    expect(act(loaded, "special:finish")).toBe(loaded);
    expect(choose({ ...s, mood: 99, skill: 99 }, key)).toMatchObject({
      skill: 99,
      mood: 99,
    });
    expect(
      choose(choose({ ...s, mood: 99, skill: 99 }, key), "finish"),
    ).toMatchObject({ skill: 100, mood: 100 });
  },
);

it("pauses for redundancy, survives rehire and promotion and ends at retirement", async () => {
  const s = choose({ ...worker(), age: 43, skill: 80 }, "security");
  const lost = act(act(s, "age"), "redundancy");
  expect(lost.pay).toBe(0);
  expect(actions(lost).speciality).toBeUndefined();
  const hired = act(await resume(lost), "apply");
  expect(actions(hired).speciality).toContain("Locked out");
  const higher = act(hired, "raise");
  expect(higher.rank).toBe(3);
  const moved = act(
    act(act(act(higher, "hours"), "hours:30"), "relocate"),
    "city:go",
  );
  expect(income(moved)).toBe((9200 - 300) * 0.75);
  const finished = choose(moved, "finish");
  expect(finished.energy).toBe(moved.energy - 20);
  expect(income(finished)).toBe(income(moved));
  const retired = act({ ...moved, age: 64 }, "age");
  expect(actions(retired).speciality).toBeUndefined();
  expect(storySnapshot(await resume(retired)).text).toContain("Security");
});

it("archives unfinished work on retraining", async () => {
  const s = choose(worker(), "access");
  const enrolled = act(act(s, "retrain"), "learn:trade");
  const ready = act(act(act(enrolled, "age"), "retrain"), "learn:placement");
  const switched = await resume(act(act(ready, "retrain"), "learn:accept"));
  expect(switched.track).toBe("trade");
  expect(actions(switched).speciality).toBeUndefined();
  expect(storySnapshot(switched).text).toContain("Accessibility");
  const promoted = act(switched, "raise");
  expect(
    act(promoted, "speciality").choice?.options["special:solar"],
  ).toBeTruthy();
  const next = await resume(choose(promoted, "solar"));
  expect(storySnapshot(next).text).toContain("Accessibility");
  expect(storySnapshot(next).text).toContain("Solar");
});

it("rejects malformed, duplicated and mismatched speciality records", async () => {
  const entry = { job: 0, id: "access", done: false };
  for (const specialities of [
    null,
    {},
    [null],
    [entry, entry],
    [{ ...entry, job: 1 }],
    [{ ...entry, id: "solar" }],
    [{ ...entry, id: "unknown" }],
    [{ ...entry, done: 1 }],
  ])
    await expect(
      resume({ ...worker(), specialities } as unknown as Life),
    ).rejects.toThrow(/damaged/);
});
