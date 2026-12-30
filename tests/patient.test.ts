import { expect, it } from "vitest";
import { careers } from "../src/careers";
import { act, actions, canSkipYears, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { income } from "../src/workload";

function nurse(rank = 1): Life {
  const [job, pay] = careers.nursing[rank];
  return {
    ...act(start(41, "Jo", 18), "food"),
    track: "nursing",
    age: 32,
    rank,
    job,
    pay,
    skill: 50,
    mood: 50,
    cash: 20000,
  };
}
async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "life.json"));
}
function pick(s: Life, id: string) {
  return act(act(s, "patient"), "patient:" + id);
}

it("loads old nursing backups unchanged and offers Ivo only to working senior nurses and above", async () => {
  for (const rank of [0, 1, 2, 3]) {
    const old = nurse(rank);
    const s = await resume(old);
    expect(s).toEqual(old);
    if (rank === 0) expect(act(s, "patient")).toBe(s);
    else {
      expect(actions(s).patient).toContain("Ivo");
      expect(act(await resume(act(s, "patient")), "patient:later")).toEqual(s);
    }
  }
  for (const s of [
    { ...nurse(), pay: 0 },
    { ...nurse(), track: "food" },
    { ...nurse(), age: 64 },
  ])
    expect(act(s, "patient")).toBe(s);
});

it.each([
  ["rota", 20, 60, 50, "washing up", "card", "pencil", 0],
  ["rota", 20, 60, 50, "washing up", "meeting", "swapped seats", 10],
  ["pairs", 10, 50, 58, "empty chairs", "invite", "guest list", 0],
  ["pairs", 10, 50, 58, "empty chairs", "call", "speakerphone", 10],
] as const)(
  "follows %s through the ward review (route %#)",
  async (plan, cost, skill, mood, news, trial, result, fee) => {
    const s = { ...nurse(), energy: cost };
    const first = pick(s, plan);
    expect(first).toMatchObject({
      energy: 0,
      skill,
      mood,
      cash: s.cash,
      pay: s.pay,
    });
    expect(act(first, "patient")).toBe(first);
    expect(canSkipYears(first)).toBe(true);
    const next = act(await resume(first), "age");
    expect(next.choice).toBeNull();
    expect(canSkipYears(next)).toBe(true);
    const ready = { ...next, energy: fee };
    const open = await resume(act(ready, "patient"));
    expect(open.choice?.text).toContain(news);
    expect(open.choice?.text).not.toContain("  ");
    expect(open.choice?.options["patient:" + trial]).toContain(
      fee ? "10 energy" : "free",
    );
    expect(act(open, "patient:later")).toEqual(ready);
    const done = act(open, "patient:" + trial);
    expect(done).toMatchObject({ energy: 0, cash: next.cash, pay: next.pay });
    expect(done.log.at(-1)?.text).toContain(result);
    expect(done.skill - next.skill).toBe(
      trial === "meeting" ? 6 : trial === "invite" ? 4 : 0,
    );
    expect(done.mood - next.mood).toBe(
      trial === "call" ? 6 : trial === "card" ? 4 : 0,
    );
    const story = storySnapshot(await resume(done)).text;
    expect(story).toContain(first.log.at(-1)!.text);
    expect(story).toContain(done.log.at(-1)!.text);
    expect(act(done, "patient")).toBe(done);
  },
);

it("explains costs, caps gains and refuses stale choices", () => {
  const s = { ...nurse(), energy: 9 };
  const tired = act(s, "patient");
  expect(Object.keys(tired.choice!.options)).toEqual(["patient:later"]);
  expect(tired.choice!.text).toContain("20 energy");
  expect(tired.choice!.text).not.toContain("  ");
  const open = act({ ...s, energy: 20, skill: 99 }, "patient");
  expect(open.choice!.options["patient:rota"]).toContain("+1 skill");
  const stale = { ...open, energy: 9 };
  expect(act(stale, "patient:rota")).toBe(stale);
  const first = act(open, "patient:rota");
  expect(first.skill).toBe(100);
  const review = act({ ...first, age: 34, energy: 0 }, "patient");
  expect(review.choice!.options["patient:meeting"]).toBeUndefined();
  expect(review.choice!.options["patient:invite"]).toBeUndefined();
});

it("pauses through redundancy and survives rehire, promotion, shorter hours and a move", async () => {
  const first = pick({ ...nurse(), age: 43, skill: 80 }, "pairs");
  const lost = act(act(first, "age"), "redundancy");
  expect(lost.pay).toBe(0);
  expect(actions(lost).patient).toBeUndefined();
  const hired = act(await resume(lost), "apply");
  const higher = act(hired, "raise");
  expect(higher.rank).toBe(2);
  const moved = act(
    act(act(act(higher, "hours"), "hours:30"), "relocate"),
    "city:go",
  );
  expect(income(moved)).toBe((7400 - 200) * 0.75);
  const done = pick(moved, "invite");
  expect(income(done)).toBe(income(moved));
  expect(done.log.at(-1)?.text).toContain("guest list");
});

it("keeps only history on retirement or changing careers, even back in nursing", async () => {
  const first = pick(nurse(), "rota");
  const retired = act({ ...first, age: 64 }, "age");
  const enrolled = act(act(first, "retrain"), "learn:trade");
  const ready = act(act(act(enrolled, "age"), "retrain"), "learn:placement");
  const switched = act(act(ready, "retrain"), "learn:accept");
  expect(switched.track).toBe("trade");
  const back = {
    ...nurse(),
    age: 36,
    pastJobs: [...switched.pastJobs!, { track: "trade", from: 1, rank: 1 }],
    patient: first.patient,
  };
  for (const state of [retired, switched, back]) {
    const s = await resume(state);
    expect(actions(s).patient).toBeUndefined();
    expect(storySnapshot(s).text).toContain(first.log.at(-1)!.text);
  }
});

it("rejects impossible histories and mismatched follow-ups through backup import", async () => {
  const s = pick(nurse(), "rota");
  const p = s.patient!;
  for (const patient of [
    null,
    {},
    { ...p, job: 1 },
    { ...p, age: 33 },
    { ...p, age: 20.5 },
    { ...p, plan: "constructor" },
    { ...p, trial: "card" },
  ])
    await expect(resume({ ...s, patient } as Life)).rejects.toThrow(/damaged/);
  for (const bad of [
    { ...s, rank: 0 },
    { ...s, track: "food" },
    { ...s, age: 33, patient: { ...p, trial: "invite" } },
    { ...s, age: 33, patient: { ...p, trial: "constructor" } },
  ])
    await expect(resume(bad as Life)).rejects.toThrow(/damaged/);
});
