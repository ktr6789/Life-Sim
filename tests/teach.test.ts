import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
const teacher = (seed = 77): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  choice: null,
  age: 25,
  end: 94,
  track: "education",
  rank: 1,
  job: "Programme teacher",
  pay: 5300,
  cash: 20000,
  energy: 90,
});
const pick = (s: Life, ...keys: string[]) =>
  keys.reduce((p, key) => {
    const n = act(p, "teach:" + key);
    expect(n, key).not.toBe(p);
    return n;
  }, s);
it("opens alongside Nell from Programme teacher onwards", () => {
  const s = teacher(42);
  expect(actions({ ...s, rank: 0 })["teach:home"]).toBeUndefined();
  expect(actions(s)["teach:home"]).toBe("A teacher’s life");
  expect(pick(s, "home", "school:island").energy).toBe(80);
});
import { canTeach, teachBirthday, teachYear } from "../src/teach";
import { nextEvent } from "../src/teach/scenes";
import { validTeach, staff, pupils, endings } from "../src/teach/state";
import { exportBackup, readBackup } from "../src/save";
import { begin } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";
import { storySnapshot } from "../src/story";
const join = (seed = 77) => pick(teacher(seed), "home", "school:island");
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const year = (s: Life, age = s.age + 1) => {
  const n = structuredClone(s);
  n.age = age;
  n.energy = 90;
  n.choice = null;
  teachYear(n);
  return n;
};
it("pays before opening the next choice, remembers Nell and makes exhaustion cost energy", async () => {
  let s = teacher(42);
  s.missing = [];
  s = act(act(s, "classroom"), "lesson:map");
  s = pick(s, "home", "school:yard", "home");
  expect(s.choice?.text).toContain("paper bus");
  s = pick({ ...s, energy: 10 }, "pupil");
  expect(s.energy).toBe(0);
  expect(await restore(s)).toEqual(s);
  s = pick(s, "event:Kit:a");
  s = pick({ ...year(s), energy: 10 }, "home", "pupil");
  expect(s.choice?.options["teach:event:Bo:b"]).toBeUndefined();
  s = pick(s, "event:Bo:a");
  s = pick(year(s), "home", "tutor");
  expect(s.cash).toBe(21800);
  s = year(s);
  expect(s.energy).toBe(75);
  expect(pick(s, "home", "mark").teach!.load).toBe(2);
});
it("records exits in the life and obituary, then reunites the class", async () => {
  let head = join();
  head.rank = 2;
  head.job = "Head of learning";
  for (let i = 0; i < 4; i++)
    head = year(pick(head, "home", "mark", "home", "style"));
  head = pick(head, "home", "head");
  const gone = [
    pick(head, "home", "close"),
    pick(join(), "home", "leave"),
    pick(join(), "home", "private"),
    year(head, 65),
  ];
  for (const s of gone) {
    const end = s.teach!.end!;
    expect(storySnapshot(s).text).toContain(endings[end]);
    expect(await restore(s)).toEqual(s);
    const n = year(s, 70);
    begin(n);
    expect(obituary(n)).toContain(endings[end]);
    expect(pick(n, "home", "reunion", "party:a").teach!.reunion).toBe("went");
    expect(pick(n, "home", "reunion", "party:b").teach!.reunion).toBe("missed");
  }
  expect(year(gone[2]).cash).toBe(68000);
  expect(gone[0].pay).toBe(0);
});
it("rejects broken registers and protects old and fixed lives", () => {
  const s = join();
  for (const broken of [
    { trust: 11 },
    { extra: 1 },
    { school: "toString" },
    { from: 26 },
    { history: [null] },
    { end: "closed", to: 25 },
    {
      history: [{ id: "Kit", first: true, age: 25, again: 26, answered: true }],
    },
  ])
    expect(
      validTeach({ ...s, teach: { ...s.teach!, ...broken } } as Life),
    ).toBe(false);
  for (let age = 26; age < 65; age++) {
    expect(teachBirthday({ ...s, age, seed: 42 })).toBeNull();
    expect(teachBirthday({ ...s, age, missing: undefined })).toBeNull();
  }
});
it("pauses while away and resumes after returning", () => {
  const s = join();
  for (const patch of [
    { sea: { away: 25 } },
    { orbit: { aboard: {} } },
    { crime: { inside: {} } },
    { abroad: [{}] },
  ]) {
    const away = { ...s, ...patch } as Life;
    expect(canTeach(away)).toBe(false);
    const before = structuredClone(away);
    teachYear(away);
    expect(teachBirthday(away)).toBeNull();
    expect(away).toEqual(before);
  }
  expect(canTeach(s)).toBe(true);
});
it("plays both answers to every scene and measures 300 careers", async () => {
  const seen = new Set<string>();
  let work = 0,
    after = 0,
    quiet = 0;
  for (let seed = 100; seed < 400; seed++) {
    let s = join(seed);
    for (let age = 26; age <= 90; age++) {
      s.age = age;
      s.energy = 90;
      teachYear(s);
      const id = nextEvent(s);
      if (nextEvent({ ...s, pace: "quiet" })) quiet++;
      if (!id) continue;
      if (age < 65) work++;
      else after++;
      const key = s.teach!.history.some((e) => e.id === id)
        ? "return:" + id
        : id;
      s.choice = teachBirthday(s);
      if (!seen.has(key)) {
        seen.add(key);
        expect(await restore(s)).toEqual(s);
        for (const a of ["a", "b"]) {
          const n = pick(act(s, "pace:quiet"), "event:" + id + ":" + a);
          expect(validTeach(n)).toBe(true);
          expect(await restore(n)).toEqual(n);
          if (id === "exam" && a === "a") {
            const failed = pick(n, "home", "hearing", "event:inquiry:a");
            expect(failed.job).toBe("Unemployed");
            expect(storySnapshot(failed).text).toContain(endings.dismissed);
            expect(await restore(failed)).toEqual(failed);
          }
        }
      }
      s = pick(s, "event:" + id + ":b");
    }
  }
  expect(seen).toEqual(
    new Set([...staff, ...pupils, ...pupils.map((p) => "return:" + p)]),
  );
  console.log({
    work,
    after,
    quiet,
    workingRate: work / (300 * 39),
    laterRate: after / (300 * 26),
  });
  expect(work / (300 * 39)).toBeGreaterThan(0.2);
  expect(work / (300 * 39)).toBeLessThan(0.27);
  expect(after / (300 * 26)).toBeLessThan(0.08);
  expect(quiet).toBeLessThan(work * 0.6);
}, 30000);
