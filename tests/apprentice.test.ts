import { expect, it } from "vitest";
import { careers } from "../src/careers";
import { apprenticeSummary, type Apprentice } from "../src/apprentice";
import { act, actions, canSkipYears, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

function sparky(rank = 2): Life {
  const [job, pay] = careers.trade[rank];
  return {
    ...act(start(41, "Jo", 18), "trade"),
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
  return act(act(s, "apprentice"), "apprentice:" + id);
}
// Other birthday decisions aren't part of this story.
function birthday(s: Life) {
  return act({ ...s, choice: null }, "age");
}
function until(s: Life, age: number) {
  while (s.age < age) s = birthday(s);
  return { ...s, choice: null };
}
const lines = (s: Life, text: string) =>
  s.log.filter((entry) => entry.text.includes(text));

it("loads old trades saves unchanged and offers Marnie to working supervisors", async () => {
  for (const rank of [0, 1, 2, 3]) {
    const old = sparky(rank);
    const s = await resume(old);
    expect(s).toEqual(old);
    expect(s).not.toHaveProperty("apprentice");
    if (rank < 2) expect(act(s, "apprentice")).toBe(s);
    else {
      expect(actions(s).apprentice).toBe("Take on an apprentice");
      const open = await resume(act(s, "apprentice"));
      expect(act(open, "apprentice:later")).toEqual(s);
    }
    // Lives that never take an apprentice age exactly as before.
    expect(birthday(s)).not.toHaveProperty("apprentice");
  }
  for (const s of [
    { ...sparky(), pay: 0 },
    { ...sparky(), track: "boats" },
    { ...sparky(), age: 62 },
  ])
    expect(act(s, "apprentice")).toBe(s);
  expect(actions({ ...sparky(), age: 61 }).apprentice).toBeDefined();
});

it("remembers whether the player was an apprentice", () => {
  const text = (s: Life) => act(s, "apprentice").choice!.text;
  expect(text(sparky())).toContain("You were an apprentice once");
  const changed = {
    ...sparky(),
    pastJobs: [{ track: "food", from: 0, rank: 1 }],
  };
  expect(text(changed)).toContain("from another job");
  const returned = {
    ...sparky(),
    pastJobs: [
      { track: "trade", from: 0, rank: 1 },
      { track: "food", from: 0, rank: 1 },
    ],
  };
  expect(text(returned)).toContain("You were an apprentice once");
  expect(text(sparky())).toContain("power off and a test to prove it");
});

const methods = [
  ["show", 20, 10, 0, "examiner asked whether", "None of you knows the tune"],
  ["try", 10, 0, 8, "wobbly chair", "paid you in sandwiches"],
  ["explain", 10, 6, 0, "eleven-minute", "four-page explanation"],
] as const;
const replies = [
  ["speak", 10, 0, 0, 5, "own up to a scratch"],
  ["blame", 0, 200, 0, 3, "whose hole"],
  ["patch", 20, 0, 6, 0, "stopped waving"],
] as const;
it.each(methods.flatMap((m) => replies.map((r) => [m, r] as const)))(
  "follows route %#",
  async (
    [method, cost, skill, mood, exam, callback],
    [reply, energy, fee, skill2, mood2, trait],
  ) => {
    const s = { ...sparky(), energy: cost };
    const first = pick(s, method);
    expect(first).toMatchObject({
      energy: 0,
      skill: 50 + skill,
      mood: 50 + mood,
      cash: s.cash,
      pay: s.pay,
    });
    expect(act(first, "apprentice")).toBe(first);
    expect(canSkipYears(first)).toBe(true);
    expect(apprenticeSummary(first)).toContain("next birthday");

    const next = birthday(await resume(first));
    expect(next.choice).toBeNull();
    expect(canSkipYears(next)).toBe(true);
    const ready = { ...next, energy };
    const open = await resume(act(ready, "apprentice"));
    expect(open.choice?.title).toBe("Marnie and the seventh hole");
    expect(open.choice?.text).not.toContain("  ");
    expect(act(open, "apprentice:later")).toEqual(ready);
    const fixed = act(open, "apprentice:" + reply);
    expect(fixed).toMatchObject({
      energy: 0,
      cash: next.cash - fee,
      skill: next.skill + skill2,
      mood: next.mood + mood2,
      pay: next.pay,
    });
    expect(act(fixed, "apprentice")).toBe(fixed);
    expect(apprenticeSummary(fixed)).toContain("journal at 35");

    const waiting = until(fixed, 34);
    expect(waiting.apprentice?.passed).toBeUndefined();
    const reloaded = await resume(waiting);
    const passed = until(reloaded, 35);
    expect(passed).toEqual(until(waiting, 35));
    expect(passed.apprentice?.passed).toBe(35);
    expect(lines(passed, exam)).toHaveLength(1);
    expect(lines(passed, trait)).toHaveLength(1);
    expect(apprenticeSummary(passed)).toContain(exam);

    expect(lines(until(passed, 39), callback)).toHaveLength(0);
    const later = await resume(until(passed, 42));
    expect(later.apprentice?.called).toBe(40);
    expect(lines(later, callback)).toHaveLength(1);
    expect(actions(later).apprentice).toBeUndefined();
    const story = storySnapshot(later).text;
    for (const text of [
      first.log.at(-1)!.text,
      fixed.log.at(-1)!.text,
      exam,
      trait,
      callback,
    ])
      expect(story).toContain(text);
    expect(story).not.toContain("Beth finished");
  },
);

it("explains costs, caps gains and refuses stale or unaffordable choices", () => {
  const tired = act({ ...sparky(), energy: 9 }, "apprentice");
  expect(Object.keys(tired.choice!.options)).toEqual(["apprentice:later"]);
  expect(tired.choice!.text).toContain("takes 20 energy");
  expect(tired.choice!.text).not.toContain("  ");
  const open = act({ ...sparky(), energy: 20, skill: 99 }, "apprentice");
  expect(open.choice!.options["apprentice:show"]).toContain("+1 skill");
  const stale = { ...open, energy: 19 };
  expect(act(stale, "apprentice:show")).toBe(stale);
  const first = act(open, "apprentice:show");
  expect(first.skill).toBe(100);
  const broke = act({ ...first, age: 33, energy: 0, cash: 199 }, "apprentice");
  expect(Object.keys(broke.choice!.options)).toEqual(["apprentice:later"]);
  expect(broke.choice!.text).toContain("$200");
  expect(broke.choice!.text).not.toContain("  ");
  const exact = pick({ ...first, age: 33, energy: 0, cash: 200 }, "blame");
  expect(exact).toMatchObject({ cash: 0, energy: 0 });
});

it("lets quiet years pass and keeps an unanswered mistake for later", () => {
  const first = pick(sparky(), "try");
  const skipped = act(first, "skipYears");
  expect(skipped.age).toBeGreaterThan(35);
  expect(skipped.apprentice).toEqual(first.apprentice);
  const ready = { ...skipped, choice: null, energy: 85 };
  const fixed = pick(ready, "speak");
  expect(fixed.apprentice?.passed).toBeUndefined();
  expect(birthday(fixed).apprentice?.passed).toBe(fixed.age + 1);
});

it("pauses for redundancy and carries on after rehire and promotion", async () => {
  const taught = pick({ ...sparky(), age: 43, skill: 90 }, "explain");
  const lost = act(birthday(taught), "redundancy");
  expect(lost.pay).toBe(0);
  expect(actions(lost).apprentice).toBeUndefined();
  expect(apprenticeSummary(lost)).toContain("Beth is teaching");
  const hired = act(await resume(lost), "apply");
  const higher = act(hired, "raise");
  expect(higher.rank).toBe(3);
  const fixed = pick(higher, "patch");
  // Losing work again, including through custody, delays the exam.
  const out = until({ ...fixed, pay: 0, job: "Unemployed" }, 47);
  expect(out.apprentice?.passed).toBeUndefined();
  const back = birthday(act(await resume(out), "apply"));
  expect(back.apprentice?.passed).toBe(48);
});

it("hands Marnie over on a career change or retirement, for good", async () => {
  const first = pick(sparky(), "show");
  const enrolled = act(act(first, "retrain"), "learn:food");
  const placed = act(act(birthday(enrolled), "retrain"), "learn:placement");
  const switched = act(act(placed, "retrain"), "learn:accept");
  expect(switched.track).toBe("food");
  const back = {
    ...sparky(),
    age: 36,
    pastJobs: [...switched.pastJobs!, { track: "food", from: 0, rank: 1 }],
    apprentice: first.apprentice,
  };
  const old = { ...pick({ ...sparky(), age: 61 }, "show"), age: 64 };
  expect(actions(old).apprentice).toBeUndefined();
  const retired = birthday(old);
  for (const state of [switched, back, retired]) {
    const s = await resume(state);
    expect(actions(s).apprentice).toBeUndefined();
    expect(apprenticeSummary(s)).toBeUndefined();
    expect(storySnapshot(s).text).toContain("Beth finished Marnie’s training");
    expect(birthday(s).apprentice).toEqual(state.apprentice);
  }
});

it("qualifies her before retirement and calls after it, unless life ends first", async () => {
  const taught = pick({ ...sparky(), age: 61 }, "try");
  const s = until(pick(until(taught, 62), "blame"), 69);
  expect(s.job).toBe("Retired");
  expect(s.apprentice).toMatchObject({ passed: 64, called: 69 });
  expect((await resume(s)).apprentice).toEqual(s.apprentice);
  const short = until(
    {
      ...s,
      age: 68,
      end: 69,
      apprentice: { ...s.apprentice!, called: undefined },
    },
    69,
  );
  expect(short.apprentice?.called).toBeUndefined();
});

it("rejects impossible histories through backup import", async () => {
  const s = {
    ...sparky(),
    age: 45,
    apprentice: {
      job: 0,
      age: 32,
      method: "show",
      mistake: { age: 33, reply: "speak" },
      passed: 35,
      called: 40,
    } as Apprentice,
  };
  expect(await resume(s)).toEqual(s);
  const a = s.apprentice;
  const { mistake: _, ...unanswered } = a;
  for (const apprentice of [
    null,
    {},
    { ...a, job: 1 },
    { ...a, age: 32.5 },
    { ...a, age: 46 },
    { ...a, method: "constructor" },
    { ...a, mistake: null },
    { ...a, mistake: { age: 32, reply: "speak" } },
    { ...a, mistake: { age: 33, reply: "constructor" } },
    { ...a, mistake: { age: 35, reply: "speak" } },
    { ...a, passed: 34 },
    { ...a, called: 39 },
    { ...a, called: 46 },
    { ...a, passed: undefined },
    unanswered,
  ])
    await expect(resume({ ...s, apprentice } as Life)).rejects.toThrow(
      /damaged/,
    );
  for (const bad of [
    { ...s, rank: 1 },
    { ...s, track: "food" },
  ])
    await expect(resume(bad)).rejects.toThrow(/damaged/);
});
