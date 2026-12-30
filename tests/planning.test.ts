import { expect, it } from "vitest";
import { careers } from "../src/careers";
import { act, actions, canSkipYears, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

function planner(rank = 1): Life {
  const [job, pay] = careers.planning[rank];
  return {
    ...act(start(41, "Jo", 18), "food"),
    track: "planning",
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
  return act(act(s, "corner"), "corner:" + id);
}
const age = (s: Life) => act(s, "age");
const texts = (s: Life) => s.log.map(({ text }) => text);

it("loads old planner saves unchanged and offers the sofa only to working senior planners and above", async () => {
  for (const rank of [0, 1, 2, 3]) {
    const old = planner(rank);
    const s = await resume(old);
    expect(s).toEqual(old);
    expect(age(s)).toEqual(age(old));
    if (rank === 0) expect(act(s, "corner")).toBe(s);
    else {
      expect(actions(s).corner).toBe("The sofa on Quill Street");
      expect(act(await resume(act(s, "corner")), "corner:later")).toEqual(s);
    }
  }
  for (const s of [
    { ...planner(), pay: 0 },
    { ...planner(), track: "food" },
    { ...planner(), age: 63 },
  ])
    expect(act(s, "corner")).toBe(s);
});

it.each([
  ["roof", 20, 10, 0, "number 14", "stop", 10, 6, 0, "three buses"],
  ["roof", 20, 10, 0, "number 14", "sign", 0, 0, 4, "Not a bus stop"],
  ["bench", 10, 0, 8, "Orange cushions", "box", 0, 0, 4, "on his fridge"],
  ["bench", 10, 0, 8, "Orange cushions", "class", 10, 6, 0, "stitching"],
  ["tree", 0, 0, 4, "nine pears", "rota", 0, 4, 0, "the blackbird"],
  ["tree", 0, 0, 4, "nine pears", "crumble", 10, 0, 6, "one crumble"],
] as const)(
  "%s leads to its own news and %#",
  async (plan, cost, skill, mood, news, reply, fee, skill2, mood2, end) => {
    const s = { ...planner(), energy: cost };
    const first = pick(s, plan);
    expect(first).toMatchObject({
      energy: 0,
      skill: s.skill,
      mood: s.mood,
      cash: s.cash,
      pay: s.pay,
    });
    expect(act(first, "corner")).toBe(first);
    expect(canSkipYears(first)).toBe(canSkipYears(s));
    const early = age(await resume(first));
    expect(early.corner!.settled).toBeUndefined();
    const next = age(await resume(early));
    expect(next).toEqual(age(early));
    // The same birthday without the project isolates its reward.
    const plain = { ...early };
    delete plain.corner;
    const control = age(plain);
    expect(next.skill - control.skill).toBe(skill);
    expect(next.mood - control.mood).toBe(mood);
    expect(next.energy).toBe(control.energy);
    expect(next.cash).toBe(control.cash);
    expect(next.choice).toEqual(control.choice);
    expect(canSkipYears(next)).toBe(canSkipYears(control));
    const told = texts(next).filter((text) => text.includes(news));
    expect(told).toHaveLength(1);

    const ready = { ...next, choice: null, energy: fee, skill: 50, mood: 50 };
    const open = await resume(act(ready, "corner"));
    expect(open.choice?.title).toBe("Word from Quill Street");
    expect(open.choice?.text).toContain(news);
    expect(open.choice?.text).not.toContain("  ");
    expect(act(open, "corner:later")).toEqual(ready);
    const done = act(open, "corner:" + reply);
    expect(done).toMatchObject({
      energy: 0,
      skill: 50 + skill2,
      mood: 50 + mood2,
      cash: ready.cash,
    });
    expect(done.log.at(-1)?.text).toContain(end);
    expect(act(done, "corner")).toBe(done);
    const story = storySnapshot(await resume(done)).text;
    for (const text of [texts(first).at(-1)!, told[0], texts(done).at(-1)!])
      expect(story).toContain(text);
  },
);

it("explains costs, caps gains and refuses stale choices", () => {
  const tired = act({ ...planner(), energy: 9 }, "corner");
  expect(Object.keys(tired.choice!.options)).toEqual([
    "corner:tree",
    "corner:later",
  ]);
  expect(tired.choice!.text).toContain("20 energy");
  expect(tired.choice!.text).not.toContain("  ");
  const open = act({ ...planner(), energy: 20 }, "corner");
  const stale = { ...open, energy: 19 };
  expect(act(stale, "corner:roof")).toBe(stale);
  expect(act(open, "corner:stop")).toBe(open);
  const first = act(open, "corner:roof");
  const next = age(age({ ...first, skill: 99 }));
  expect(next.skill).toBe(100);
  const full = act({ ...next, choice: null, energy: 10, skill: 99 }, "corner");
  expect(full.choice!.options["corner:stop"]).toContain("+1 skill");
  expect(act(full, "corner:stop").skill).toBe(100);
  const weary = act({ ...next, choice: null, energy: 0 }, "corner");
  expect(weary.choice!.options["corner:stop"]).toBeUndefined();
  expect(weary.choice!.options["corner:sign"]).toBeDefined();
});

it("reports during Skip quiet years without stopping them", () => {
  const first = pick({ ...planner(), age: 50, end: 90 }, "tree");
  expect(canSkipYears(first)).toBe(true);
  let s = first;
  while (s.age < 65 && canSkipYears(s)) s = act(s, "skipYears");
  expect(s.age).toBeGreaterThan(52);
  expect(s.corner!.settled).toBe(52);
  expect(texts(s).filter((t) => t.includes("nine pears"))).toHaveLength(1);
});

it("holds overdue news through redundancy until the first birthday after rehire", async () => {
  const first = pick({ ...planner(), age: 43, skill: 80 }, "bench");
  let s = act(age(first), "redundancy");
  expect(s.pay).toBe(0);
  s = await resume(age({ ...s, choice: null }));
  expect(s.age).toBe(45);
  expect(s.corner!.settled).toBeUndefined();
  expect(actions(s).corner).toBeUndefined();
  s = act({ ...s, choice: null }, "apply");
  expect(s.pay).toBeGreaterThan(0);
  s = age({ ...s, choice: null });
  expect(s.corner!.settled).toBe(46);
  expect(pick({ ...s, choice: null }, "box").log.at(-1)?.text).toContain(
    "fridge",
  );
});

it("closes quietly at retirement, on a career change and at the end of life", async () => {
  const first = pick(planner(), "roof");
  const switched = {
    ...first,
    track: "food",
    job: "Barista",
    rank: 0,
    pastJobs: [{ track: "planning", from: 0, rank: 1 }],
  };
  const back = {
    ...first,
    pastJobs: [...switched.pastJobs, { track: "food", from: 0, rank: 0 }],
  };
  const unanswered = { ...first, age: 64, corner: { ...first.corner! } };
  unanswered.corner.settled = 34;
  const retired = age(unanswered);
  expect(retired.job).toBe("Retired");
  const dying = age({ ...first, age: 33, end: 34 });
  expect(dying.corner!.settled).toBeUndefined();
  for (const state of [age(age(switched)), age(age(back)), retired, dying]) {
    const s = await resume(state);
    expect(actions(s).corner).toBeUndefined();
    expect(texts(s).some((t) => t.includes("number 14"))).toBe(false);
    expect(storySnapshot(s).text).toContain(first.log.at(-1)!.text);
  }
  // The latest possible start still hears back before retirement.
  const late = age(age(pick({ ...planner(), age: 62, end: 90 }, "roof")));
  expect(late.corner!.settled).toBe(64);
});

it("rejects impossible records through backup import", async () => {
  const s = pick(planner(), "roof");
  const c = s.corner!;
  const later = { ...s, age: 36 };
  const settled = { ...c, settled: 34 };
  await expect(
    resume({ ...later, corner: { ...settled, reply: "stop" } }),
  ).resolves.toBeTruthy();
  for (const corner of [
    null,
    {},
    { ...c, job: 1 },
    { ...c, age: 37 },
    { ...c, age: 20.5 },
    { ...c, plan: "constructor" },
    { ...c, settled: 33 },
    { ...c, settled: 37 },
    { ...c, reply: "stop" },
    { ...settled, reply: "box" },
    { ...settled, reply: "constructor" },
  ])
    await expect(resume({ ...later, corner } as Life)).rejects.toThrow(
      /damaged/,
    );
  for (const bad of [
    { ...s, rank: 0 },
    { ...s, track: "food" },
  ])
    await expect(resume(bad)).rejects.toThrow(/damaged/);
});
