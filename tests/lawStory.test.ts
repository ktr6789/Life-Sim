import { expect, it } from "vitest";
import { careers } from "../src/careers";
import { act, actions, canSkipYears, start, type Life } from "../src/life";
import { houseboatSummary } from "../src/lawStory";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

function lawyer(rank = 1): Life {
  const [job, pay] = careers.law[rank];
  return {
    ...act(start(41, "Jo", 18), "food"),
    track: "law",
    age: 32,
    end: 90,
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
  return act(act(s, "houseboat"), "houseboat:" + id);
}
const age = (s: Life) => act({ ...s, choice: null }, "age");
function until(s: Life, to: number) {
  while (s.age < to) {
    const next = age(s);
    expect(next.age).toBe(s.age + 1);
    s = next;
  }
  return { ...s, choice: null };
}
const texts = (s: Life) => s.log.map(({ text }) => text);
const told = (s: Life, part: string) =>
  texts(s).filter((text) => text.includes(part));
const switched = (s: Life): Life => ({
  ...s,
  track: "food",
  job: "Barista",
  rank: 0,
  pay: 3400,
  pastJobs: [{ track: "law", from: 0, rank: 1 }],
});

it("loads old lawyer saves unchanged and offers the houseboat only to working solicitors and above", async () => {
  for (const rank of [0, 1, 2, 3]) {
    const old = lawyer(rank);
    const s = await resume(old);
    expect(s).toEqual(old);
    expect(s.houseboat).toBeUndefined();
    expect(age(s)).toEqual(age(old));
    if (rank === 0) expect(act(s, "houseboat")).toBe(s);
    else {
      expect(actions(s).houseboat).toBe("Seven days aboard Patience");
      expect(act(await resume(act(s, "houseboat")), "houseboat:later")).toEqual(
        s,
      );
    }
  }
  for (const s of [
    { ...lawyer(), pay: 0 },
    { ...lawyer(), track: "food" },
    { ...lawyer(), age: 63 },
  ])
    expect(act(s, "houseboat")).toBe(s);
});

it.each([
  ["list", 20, 10, 0, "above the sink", "tea", 10, 6, 0, "on the kettle"],
  ["list", 20, 10, 0, "above the sink", "home", 0, 0, 4, "the short leg"],
  ["listen", 10, 0, 8, "her logbook", "write", 10, 0, 6, "read aloud"],
  ["listen", 10, 0, 8, "her logbook", "blank", 0, 4, 0, "forgiven him"],
  ["keys", 0, 0, 4, "a joint letter", "again", 0, 0, 4, "third Monday”"],
  ["keys", 0, 0, 4, "a joint letter", "supper", 10, 6, 0, "a third chair"],
] as const)(
  "%s has its own news, question and callback in case %#",
  async (plan, cost, skill, mood, news, reply, fee, skill2, mood2, end) => {
    const s = { ...lawyer(), energy: cost };
    const first = pick(s, plan);
    expect(first).toMatchObject({
      energy: 0,
      skill: s.skill,
      mood: s.mood,
      cash: s.cash,
      pay: s.pay,
    });
    expect(act(first, "houseboat")).toBe(first);
    expect(canSkipYears(first)).toBe(canSkipYears(s));
    const early = age(await resume(first));
    expect(early.houseboat!.settled).toBeUndefined();
    const next = age(await resume(early));
    expect(next).toEqual(age(early));
    // The same birthday without the houseboat isolates its reward.
    const plain = { ...early };
    delete plain.houseboat;
    const control = age(plain);
    expect(next.skill - control.skill).toBe(skill);
    expect(next.mood - control.mood).toBe(mood);
    expect(next.energy).toBe(control.energy);
    expect(next.cash).toBe(control.cash);
    expect(next.choice).toEqual(control.choice);
    expect(canSkipYears(next)).toBe(canSkipYears(control));
    expect(told(next, news)).toHaveLength(1);

    const ready = { ...next, choice: null, energy: fee, skill: 50, mood: 50 };
    const open = await resume(act(ready, "houseboat"));
    expect(open.choice?.title).toBe("Gil and Odette report back");
    expect(open.choice?.text).toContain(news);
    expect(act(open, "houseboat:later")).toEqual(ready);
    const done = act(open, "houseboat:" + reply);
    expect(done).toMatchObject({
      energy: 0,
      skill: 50 + skill2,
      mood: 50 + mood2,
      cash: ready.cash,
    });
    expect(act(done, "houseboat")).toBe(done);

    const quiet = until(done, 38);
    expect(told(quiet, end)).toHaveLength(0);
    const called = age(await resume(quiet));
    expect(called.houseboat!.called).toBe(39);
    expect(told(called, end)).toHaveLength(1);
    expect(houseboatSummary(called)).toBe(told(called, end)[0]);
    const later = await resume(until(called, 46));
    expect(told(later, end)).toHaveLength(1);
    const story = storySnapshot(later).text;
    for (const text of [
      texts(first).at(-1)!,
      told(next, news)[0],
      texts(done).at(-1)!,
      told(called, end)[0],
    ]) {
      expect(story).toContain(text);
      expect(text).not.toContain("  ");
    }
  },
);

it("explains costs, caps gains and refuses stale choices", () => {
  const tired = act({ ...lawyer(), energy: 9 }, "houseboat");
  expect(Object.keys(tired.choice!.options)).toEqual([
    "houseboat:keys",
    "houseboat:later",
  ]);
  expect(tired.choice!.text).toContain("20 energy");
  expect(tired.choice!.text).not.toContain("  ");
  const open = act({ ...lawyer(), energy: 20 }, "houseboat");
  const stale = { ...open, energy: 19 };
  expect(act(stale, "houseboat:list")).toBe(stale);
  expect(act(open, "houseboat:tea")).toBe(open);
  const first = act(open, "houseboat:list");
  const next = until({ ...first, skill: 99 }, 34);
  expect(next.skill).toBe(100);
  const full = act({ ...next, energy: 10, skill: 99 }, "houseboat");
  expect(full.choice!.options["houseboat:tea"]).toContain("+1 skill");
  expect(act(full, "houseboat:tea").skill).toBe(100);
  const weary = act({ ...next, energy: 0 }, "houseboat");
  expect(weary.choice!.options["houseboat:tea"]).toBeUndefined();
  expect(weary.choice!.options["houseboat:home"]).toBeDefined();
});

it("mentions the clinic only when the save holds the fence case", () => {
  const intro = (memory: string) => {
    const s = lawyer();
    return act({ ...s, memories: [...s.memories, memory] }, "houseboat").choice!
      .text;
  };
  for (const result of ["settled", "won", "lost"])
    expect(intro("clinic:" + result + ":fence")).toContain("sharing lemons");
  expect(intro("clinic:won:bond")).not.toContain("clinic");
  expect(intro("degree:law")).not.toContain("clinic");
});

it("reports and calls back during Skip quiet years, including after retirement", async () => {
  let s = pick({ ...lawyer(), age: 60 }, "listen");
  expect(canSkipYears(s)).toBe(true);
  s = pick(until(s, 62), "blank");
  s = { ...until(s, 65), cash: 500000 };
  expect(s.job).toBe("Retired");
  expect(actions(s).houseboat).toBeUndefined();
  while (s.age < 70 && canSkipYears(s)) s = act(s, "skipYears");
  s = until(await resume(s), 70);
  expect(s.houseboat!.called).toBe(67);
  expect(told(s, "second logbook")).toHaveLength(1);
});

it("waits for an answer, then calls back once the question can no longer be answered", async () => {
  const news = until(pick(lawyer(), "keys"), 34);
  const waiting = until(news, 45);
  expect(actions(waiting).houseboat).toBe("Gil and Odette report back");
  expect(waiting.houseboat!.called).toBeUndefined();
  // A late answer still leaves five years before they write again.
  const answered = pick({ ...waiting, energy: 85 }, "again");
  expect(until(answered, 49).houseboat!.called).toBeUndefined();
  expect(until(answered, 50).houseboat!.called).toBe(50);
  for (const [s, due] of [
    [switched(news), 39],
    [{ ...news, age: 64 }, 65],
  ] as const) {
    const called = await resume(until(s, due));
    expect(called.houseboat!.called).toBe(due);
    expect(actions(called).houseboat).toBeUndefined();
    expect(texts(called).filter((t) => t.includes("fresh paint"))).toEqual([
      expect.stringMatching(/not the same blue\.$/),
    ]);
  }
});

it("holds overdue news through redundancy until the first birthday after rehire", async () => {
  const first = pick({ ...lawyer(), age: 43, skill: 80 }, "listen");
  let s = act(age(first), "redundancy");
  expect(s.pay).toBe(0);
  expect(houseboatSummary(s)).toContain("until you return to law");
  s = await resume(age(s));
  expect(s.age).toBe(45);
  expect(s.houseboat!.settled).toBeUndefined();
  expect(actions({ ...s, choice: null }).houseboat).toBeUndefined();
  s = act({ ...s, choice: null }, "apply");
  expect(s.pay).toBeGreaterThan(0);
  s = age(s);
  expect(s.houseboat!.settled).toBe(46);
  expect(pick({ ...s, choice: null }, "blank").houseboat!.reply).toEqual({
    age: 46,
    id: "blank",
  });
});

it("closes quietly at retirement, on a career change and at the end of life", async () => {
  const first = pick(lawyer(), "list");
  const left = switched(first);
  const back = {
    ...first,
    pastJobs: [...left.pastJobs!, { track: "food", from: 0, rank: 0 }],
  };
  // Redundancy held the news until it was too late to arrive.
  const retired = age({ ...first, age: 64, pay: 0 });
  expect(retired.job).toBe("Retired");
  for (const state of [until(left, 42), until(back, 42), until(retired, 72)]) {
    const s = await resume(state);
    expect(actions(s).houseboat).toBeUndefined();
    expect(s.houseboat).toEqual(first.houseboat);
    expect(told(s, "above the sink")).toHaveLength(0);
    expect(storySnapshot(s).text).toContain("Marta took over");
  }
  const dying = await resume(age({ ...first, age: 33, end: 34 }));
  expect(dying.houseboat!.settled).toBeUndefined();
  expect(storySnapshot(dying).text).toContain(first.log.at(-1)!.text);
  expect(storySnapshot(dying).text).not.toContain("Marta took over");
  // The latest possible start still hears back before retirement.
  const late = until(pick({ ...lawyer(), age: 62 }, "list"), 64);
  expect(late.houseboat!.settled).toBe(64);
  expect(actions(late).houseboat).toBe("Gil and Odette report back");
});

it("rejects impossible records through backup import", async () => {
  const s = pick(lawyer(), "list");
  const h = s.houseboat!;
  const later = { ...s, age: 42 };
  const settled = { ...h, settled: 34 };
  const reply = { age: 35, id: "tea" };
  for (const houseboat of [
    h,
    settled,
    { ...settled, reply },
    { ...settled, reply, called: 40 },
  ])
    await expect(resume({ ...later, houseboat } as Life)).resolves.toBeTruthy();
  for (const houseboat of [
    null,
    {},
    { ...h, job: 1 },
    { ...h, age: 43 },
    { ...h, age: 20.5 },
    { ...h, plan: "constructor" },
    { ...h, settled: 33 },
    { ...h, settled: 43 },
    { ...h, reply },
    { ...h, called: 40 },
    { ...settled, called: 40 },
    { ...settled, reply: null },
    { ...settled, reply: "tea" },
    { ...settled, reply: { age: 33, id: "tea" } },
    { ...settled, reply: { age: 43, id: "tea" } },
    { ...settled, reply: { age: 35, id: "write" } },
    { ...settled, reply: { age: 35, id: "constructor" } },
    { ...settled, reply, called: 39 },
    { ...settled, reply, called: 43 },
  ])
    await expect(resume({ ...later, houseboat } as Life)).rejects.toThrow(
      /damaged/,
    );
  for (const bad of [
    { ...s, rank: 0 },
    { ...s, track: "food" },
  ])
    await expect(resume(bad)).rejects.toThrow(/damaged/);
});
