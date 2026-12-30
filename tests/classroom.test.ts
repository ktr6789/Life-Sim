import { expect, it } from "vitest";
import { act, actions, start, canSkipYears, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { income } from "../src/workload";

function teacher(): Life {
  return {
    ...act(start(41, "Jo", 18), "food"),
    track: "education",
    age: 32,
    rank: 1,
    job: "Programme teacher",
    pay: 5300,
    skill: 50,
    mood: 50,
    cash: 20000,
  };
}
async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "life.json"));
}
function pick(s: Life, id: string) {
  return act(act(s, "classroom"), "lesson:" + id);
}

it("opens old education backups at every rank and allows a free deferral", async () => {
  for (const rank of [0, 1, 2, 3]) {
    const old = { ...teacher(), rank };
    const s = await resume(old);
    expect(s).toEqual(old);
    if (rank === 0) expect(act(s, "classroom")).toBe(s);
    else {
      expect(actions(s).classroom).toContain("Nell");
      expect(act(await resume(act(s, "classroom")), "lesson:later")).toEqual(s);
    }
  }
  for (const s of [
    { ...teacher(), pay: 0 },
    { ...teacher(), track: "food" },
    { ...teacher(), age: 65 },
  ])
    expect(act(s, "classroom")).toBe(s);
});
it.each([
  ["audio", 10, 50, 58, "headphones"],
  ["map", 20, 60, 50, "bus depot"],
] as const)(
  "keeps the %s lesson and one later reply through backups",
  async (id, cost, skill, mood, line) => {
    const s = teacher();
    const plan = await resume(act(s, "classroom"));
    expect(plan.choice?.options["lesson:" + id]).toContain(cost + " energy");
    const tired = { ...plan, energy: cost - 1 };
    expect(act(tired, "lesson:" + id)).toBe(tired);
    const taught = pick({ ...s, energy: cost }, id);
    expect(taught).toMatchObject({
      energy: 0,
      skill,
      mood,
      cash: s.cash,
      pay: s.pay,
    });
    expect(storySnapshot(taught).text).toContain(taught.log.at(-1)!.text);
    expect(act(taught, "classroom")).toBe(taught);
    expect(canSkipYears(taught)).toBe(true);
    const next = act(await resume(taught), "age");
    expect(next.choice).toBeNull();
    const letter = await resume(act({ ...next, energy: 0 }, "classroom"));
    expect(letter.choice?.text).toContain(line);
    expect(act(letter, "lesson:later")).toEqual({ ...next, energy: 0 });
    const done = act(letter, "lesson:reply");
    expect(done).toMatchObject({ energy: 0, cash: next.cash });
    expect(done.log.at(-1)?.text).toContain(line);
    expect(storySnapshot(await resume(done)).text).toContain(line);
    expect(act(done, "classroom")).toBe(done);
    expect(pick({ ...s, skill: 99, mood: 99 }, id)).toMatchObject({
      skill: skill > 50 ? 100 : 99,
      mood: mood > 50 ? 100 : 99,
    });
  },
);
it("explains unavailable choices without charging energy", () => {
  const plan = act({ ...teacher(), energy: 10 }, "classroom");
  expect(plan.choice?.options["lesson:map"]).toBeUndefined();
  expect(plan.choice?.text).toContain("20 energy");
  expect(plan.choice?.options["lesson:audio"]).toBeTruthy();
});
it("pauses through redundancy and follows the teacher through promotion, hours and relocation", async () => {
  const taught = pick({ ...teacher(), age: 43, skill: 80 }, "audio");
  const lost = act(act(taught, "age"), "redundancy");
  expect(lost.pay).toBe(0);
  expect(actions(lost).classroom).toBeUndefined();
  const hired = act(await resume(lost), "apply");
  expect(actions(hired).classroom).toContain("Nell");
  const higher = act(hired, "raise");
  expect(higher.rank).toBe(2);
  const moved = act(
    act(act(act(higher, "hours"), "hours:30"), "relocate"),
    "city:go",
  );
  expect(income(moved)).toBe((6800 - 200) * 0.75);
  const done = pick(moved, "reply");
  expect(income(done)).toBe(income(moved));
  expect(done.log.at(-1)?.text).toContain("headphones");
});
it("archives the lesson at retirement or a career switch, even after returning to education", async () => {
  const taught = pick(teacher(), "map");
  const retired = act({ ...taught, age: 64 }, "age");
  const enrolled = act(act(taught, "retrain"), "learn:trade");
  const ready = act(act(act(enrolled, "age"), "retrain"), "learn:placement");
  const switched = act(act(ready, "retrain"), "learn:accept");
  expect(switched.track).toBe("trade");
  const back = {
    ...teacher(),
    age: 36,
    pastJobs: [...switched.pastJobs!, { track: "trade", from: 1, rank: 1 }],
    classroom: switched.classroom,
  };
  for (const state of [retired, switched, back]) {
    const s = await resume(state);
    expect(actions(s).classroom).toBeUndefined();
    expect(storySnapshot(s).text).toContain(taught.log.at(-1)!.text);
    expect(storySnapshot(s).text).not.toContain("bus depot");
  }
});
it("rejects invalid lesson histories in real backups", async () => {
  const s = pick(teacher(), "audio");
  const entry = s.classroom!;
  for (const classroom of [
    null,
    {},
    { ...entry, job: 1 },
    { ...entry, age: 33 },
    { ...entry, age: 18.5 },
    { ...entry, method: "constructor" },
    { ...entry, replied: true },
    { ...entry, replied: 1 },
  ]) {
    await expect(resume({ ...s, classroom } as Life)).rejects.toThrow(
      /damaged/,
    );
  }
  for (const bad of [
    { ...s, track: "food" },
    { ...s, rank: 0 },
  ])
    await expect(resume(bad)).rejects.toThrow(/damaged/);
});
