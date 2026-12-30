import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { children } from "../src/relationships/parenting";
import { storySnapshot } from "../src/story";
import { expect, it } from "vitest";
function step(s: Life, ...ids: string[]) {
  return ids.reduce((p, id) => act(JSON.parse(JSON.stringify(p)), id), s);
}
function adult() {
  return act(start(42, "Jo", 18), "food");
}
it("keeps the decisive play across a reload, credits assists separately and earns a tour invitation", () => {
  const s = adult();
  expect(actions(s).basketball).toBeTruthy();
  const court = step(s, "basketball", "hoop:practice", "hoop:open");
  expect(court.energy).toBe(s.energy - 60);
  expect(court.choice?.text).toContain("arc");
  const next = step(court, "hoop:shoot");
  expect(next.choice?.text).toContain("double");
  const result = step(next, "hoop:pass", "hoop:drive");
  expect(result.basketball).toMatchObject({
    cups: 1,
    titles: 1,
    wins: 3,
    points: 3,
    assists: 1,
  });
  const done = act(result, "hoop:back");
  expect(done.cash).toBe(s.cash + 300);
  expect(actions(done).basketball).toBeUndefined();
  expect(act(done, "news").choice?.text).toContain("3x3");
  expect(act(done, "publicLife").choice?.options["civic:ad"]).toBeTruthy();
  const nextYear = step(done, "age", "basketball");
  expect(nextYear.choice?.options["hoop:tour"]).toBeTruthy();
  expect(storySnapshot(done).text).toContain("3x3 basketball");
});
it("simulates the same bracket, permits an early exit on a bad read and disallows replay", () => {
  const s = adult();
  const begin = step(s, "basketball", "hoop:practice", "hoop:open");
  const sim = act(begin, "hoop:simulate");
  expect(sim.basketball).toEqual(
    step(begin, "hoop:shoot", "hoop:pass", "hoop:drive").basketball,
  );
  const loss = step(begin, "hoop:pass", "hoop:back");
  expect(loss.basketball?.wins).toBe(0);
  expect(loss.cash).toBe(s.cash);
  expect(actions(loss).basketball).toBeUndefined();
  expect(act(loss, "hoop:open")).toEqual(loss);
});
it("awards a junior winner a single study grant at graduation and permits a later adult start", () => {
  const s = start(42, "Jo");
  s.age = 17;
  const junior = step(
    s,
    "basketball",
    "hoop:practice",
    "hoop:open",
    "hoop:simulate",
    "hoop:back",
  );
  expect(junior.cash).toBe(s.cash);
  expect(junior.basketball?.titles).toBe(1);
  expect(act(junior, "age").cash).toBe(act(s, "age").cash + 1200);
  s.age = 11;
  expect(actions(s).basketball).toBeUndefined();
  const late = adult();
  late.age = 53;
  const practice = step(late, "basketball", "hoop:practice", "hoop:back");
  expect(
    act(practice, "basketball").choice?.options["hoop:practice"],
  ).toBeUndefined();
  expect(act(practice, "basketball").choice?.options["hoop:open"]).toBeTruthy();
});

async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "basketball.json"));
}
function veteran() {
  const s = step(
    adult(),
    "basketball",
    "hoop:open",
    "hoop:simulate",
    "hoop:back",
  );
  s.age = 30;
  s.energy = 100;
  return s;
}
it("requires a cup, age 30 and 15 energy, even after retirement", async () => {
  const rookie = adult();
  rookie.age = 30;
  expect(
    step(rookie, "basketball").choice?.options["hoop:coach"],
  ).toBeUndefined();
  const s = await resume(veteran());
  s.age = 29;
  expect(step(s, "basketball").choice?.options["hoop:coach"]).toBeUndefined();
  s.age = 66;
  s.job = "Retired";
  s.energy = 14;
  expect(actions(s).basketball).toBeUndefined();
  s.energy++;
  expect(actions(s).basketball).toBeTruthy();
  const plan = await resume(step(s, "basketball", "hoop:coach"));
  const done = await resume(step(plan, "hoop:share", "hoop:back"));
  expect(done.energy).toBe(0);
  expect(done.cash).toBe(s.cash);
  expect(done.log.at(-1)?.text).toContain("junior 3x3");
  expect(storySnapshot(done).text).toContain("Junior seasons coached 1");
});
it("keeps coaching independent of cup results and limits both strategies together", async () => {
  const s = veteran();
  const played = step(
    s,
    "basketball",
    "hoop:open",
    "hoop:simulate",
    "hoop:back",
  );
  expect(actions(played).basketball).toBeTruthy();
  const plan = await resume(step(played, "basketball", "hoop:coach"));
  const fair = step(plan, "hoop:share", "hoop:back");
  const win = step(plan, "hoop:win", "hoop:back");
  expect(fair.basketball?.coaching?.titles).toBe(0);
  expect(win.basketball?.coaching?.titles).toBe(1);
  expect(fair.mood).toBeGreaterThan(win.mood);
  expect(win).toEqual(step(await resume(plan), "hoop:win", "hoop:back"));
  expect(win.cash).toBe(played.cash);
  expect(win.basketball).toMatchObject(played.basketball!);
  expect(actions(await resume(win)).basketball).toBeUndefined();
  const coached = step(
    s,
    "basketball",
    "hoop:coach",
    "hoop:share",
    "hoop:back",
  );
  const menu = step(await resume(coached), "basketball");
  expect(menu.choice?.options["hoop:coach"]).toBeUndefined();
  expect(menu.choice?.options["hoop:open"]).toBeTruthy();
  expect(step(menu, "hoop:win")).toEqual(menu);
  const later = step(coached, "age", "basketball", "hoop:coach", "hoop:win");
  expect(later.basketball?.coaching?.seasons).toBe(2);
});
it("invites either teen or both to record a match report", async () => {
  const s = veteran();
  s.age = 42;
  s.memories.push("child:arrival:25", "second:arrival:30");
  const plan = await resume(step(s, "basketball", "hoop:coach"));
  for (const [who, counts] of [
    ["child", [1, 0]],
    ["second", [0, 1]],
    ["both", [1, 1]],
  ] as const) {
    const result = await resume(step(plan, "hoop:share:" + who));
    expect(children(result).map((c) => c.stories)).toEqual(counts);
  }
  s.age++;
  expect(
    step(s, "basketball", "hoop:coach").choice?.options["hoop:win:child"],
  ).toBeUndefined();
  s.age -= 2;
  expect(
    step(s, "basketball", "hoop:coach").choice?.options["hoop:win:second"],
  ).toBeUndefined();
});
it("rejects impossible coaching records in backups", async () => {
  const s = veteran();
  for (const coaching of [
    null,
    {},
    { age: 31, seasons: 1, titles: 0 },
    { age: 30, seasons: 2, titles: 0 },
    { age: 30, seasons: 1, titles: 2 },
    { age: 30, seasons: 1, titles: 0.5 },
  ]) {
    Object.assign(s.basketball!, { coaching });
    await expect(resume(s)).rejects.toThrow(/damaged/);
  }
});
