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
  expect(actions({ ...s, rank: 0 })["teach:home"]).toBeTruthy();
  expect(actions(s)["teach:home"]).toBe("A teacher’s life");
  expect(pick(s, "home", "school:island").energy).toBe(80);
});
import { canTeach, teachBirthday, teachYear } from "../src/teach";
import { extras, places } from "../src/teach/school";
import { echoes } from "../src/teach/pupils";
import { teachNotice } from "../src/teach/story";
import { cohort, record } from "../src/teach/state";
import { begin as raise } from "../src/raising/state";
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
  s = pick(s, "event:Vic:a");
  s = pick({ ...year(s), energy: 10 }, "home", "pupil");
  expect(s.choice?.options["teach:event:May:a"]).toBeUndefined();
  s = pick(s, "event:May:b");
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
it("measures 300 careers and follows exam fraud to dismissal", async () => {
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
      const entry = record(s.teach!, id);
      const key = (entry?.again ? "echo:" : entry ? "return:" : "") + id;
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
  expect(seen.size).toBeGreaterThan(30);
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
const cook = (seed = 99): Life => ({
  ...teacher(seed),
  track: "food",
  rank: 0,
  job: "Kitchen hand",
  pay: 2400,
});
it("changes career with training, a past job or a short cut", async () => {
  let s = pick(cook(), "home", "college");
  expect(s.track).toBe("food");
  expect(s.cash).toBe(17600);
  expect(await restore(s)).toEqual(s);
  expect(
    pick(year(s), "home").choice!.options["teach:school:yard"],
  ).toBeUndefined();
  expect(pick(s, "home", "withdraw").teach).toBeUndefined();
  s = pick(year(s, 27), "home", "school:hall");
  expect(s.job).toBe("Programme teacher");
  expect(s.pastJobs?.at(-1)?.track).toBe("food");
  expect(pick(s, "home", "tutor").cash).toBe(21200);
  expect(await restore(s)).toEqual(s);
  for (const route of ["past", "permit", "fake"]) {
    const n = pick(cook(), "home", route);
    expect(n.teach!.route).toBe(route);
    expect(n.pay).toBeGreaterThan(0);
    expect(await restore(n)).toEqual(n);
  }
  expect(cohort(teacher(100))).not.toEqual(cohort(teacher(101)));
});
it("plays every extra scene and both lives of all fourteen pupils through restored decisions", async () => {
  const seen = new Set<string>(),
    ends = new Set<string>();
  async function check(s: Life) {
    const id = nextEvent(s);
    if (!id) return;
    const e = record(s.teach!, id);
    const key = e?.again ? "echo:" + id : e ? id + ":" + e.first : id;
    s.choice = teachBirthday(s);
    if (!seen.has(key)) {
      seen.add(key);
      expect(Object.keys(s.choice!.options), key).toHaveLength(2);
      expect(await restore(s), key).toEqual(s);
      for (const a of ["a", "b"]) {
        const n = pick(act(s, "pace:quiet"), "event:" + id + ":" + a);
        expect(await restore(n), key).toEqual(n);
        if (id === "rescue" && a === "a") {
          const old = year(n, 65);
          expect(old.teach!.end).toBe("saved");
          expect(await restore(old)).toEqual(old);
          ends.add("saved");
        }
        if (n.teach!.end) ends.add(n.teach!.end);
      }
    }
    return pick(s, "event:" + id + ":" + (id === "exam" ? "b" : "a"));
  }
  for (let seed = 101; seed <= 500; seed++) {
    const school = ["yard", "hall", "island"][seed % 3];
    let s = pick(teacher(seed), "home", "school:" + school);
    s.age = 36;
    s.dating = true;
    s.home = "Studio";
    s.memories.push("child:arrival:28");
    raise(s);
    s.rank = 2;
    s.job = "Head of learning";
    s.teach!.head = 35;
    s.teach!.vale = 25;
    s.teach!.tutored = 25;
    for (let age = 36; age <= 90; age++) {
      s.energy = 90;
      s.age = age;
      teachYear(s);
      s = (await check(s)) ?? s;
    }
    if (seed < 130) {
      for (const route of ["permit", "fake"]) {
        let x = pick(cook(seed), "home", route);
        for (let age = 26; age < 45 && !x.teach!.end; age++) {
          x = year(x, age);
          x = (await check(x)) ?? x;
        }
      }
    }
  }
  for (let seed = 101; seed <= 220; seed++) {
    for (const a of ["a", "b"]) {
      let s = join(seed);
      const name = cohort(s)[0];
      s = pick(s, "home", "pupil", "event:" + name + ":" + a);
      for (let age = 30; age <= 60; age++) {
        s.age = age;
        s.energy = 90;
        if (nextEvent(s) === name) s = (await check(s)) ?? s;
      }
    }
  }
  const expected = [
    ...staff,
    ...extras,
    ...pupils,
    ...pupils.flatMap((p) => [p + ":true", p + ":false"]),
    ...Object.keys(echoes).map((p) => "echo:" + p),
  ];
  expect(expected.filter((k) => !seen.has(k))).toEqual([]);

  for (const k of ["exposed", "confessed", "expired", "saved"])
    expect(ends.has(k), k).toBe(true);
  console.log("Scenes played", seen.size);
}, 45000);
it("counts decisions that actually reach the player across whole lives", async () => {
  const years = [0, 0],
    calls = [0, 0];
  for (let seed = 1; seed <= 30; seed++) {
    let s = pick(cook(seed), "home", "past");
    while (s.age < s.end) {
      const age = s.age;
      for (let i = 0; i < 30 && s.age === age; i++)
        s = act(s, Object.keys(s.choice?.options ?? {})[0] ?? "age");
      expect(s.age, "seed " + seed).toBeGreaterThan(age);
      if (s.age >= s.end) break;
      const after = s.teach?.end ? 1 : 0;
      years[after]++;
      if (Object.keys(s.choice?.options ?? {})[0]?.startsWith("teach:")) {
        calls[after]++;
        s = await restore(s);
      }
      for (let i = 0; i < 30 && s.choice && s.age < s.end; i++) {
        const ids = Object.keys(s.choice.options);
        s = act(s, ids.find((k) => k === "teach:event:exam:b") ?? ids[0]);
      }
      expect(validTeach(s)).toBe(true);
    }
  }
  console.log("Teacher birthdays", calls, years);
  // Chosen paths rest on Normal too, after a few full years (D143).
  expect(calls[0] / years[0]).toBeGreaterThan(0.14);
  expect(calls[0] / years[0]).toBeLessThan(0.27);
  expect(calls[1] / years[1]).toBeLessThan(0.08);
}, 60000);
it("ends the obituary line cleanly when no pupil came back", () => {
  const s = pick(teacher(), "home", "school:hall", "home", "leave");
  expect(teachNotice(s)).toMatch(/^Teacher at Sable Hall\. You left .*\.$/);
});
