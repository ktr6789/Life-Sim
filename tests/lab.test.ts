import { it, expect } from "vitest";
import { start, act, actions, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
const life = (seed = 7): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  age: 35,
  end: 90,
  energy: 85,
  cash: 12000,
  choice: null,
});
function pick(s: Life, ...keys: string[]) {
  for (const key of keys) {
    const next = act(s, "lab:" + key);
    expect(next !== s, key + " " + s.choice?.title).toBe(true);
    s = next;
  }
  return s;
}
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("enters at 18 and keeps the question", async () => {
  const s = { ...life(), age: 18 };
  expect(actions(s)["lab:home"]).toBe("Science");
  const a = pick(s, "home", "field:sea", "back", "field:sea", "join:shed:sea");
  expect(a.lab?.field).toBe("sea");
  expect(await restore(a)).toEqual(a);
});

import { available, labBirthday } from "../src/lab/events";
import {
  canLab,
  fields,
  labYear,
  endings,
  roll,
  routes,
  type Lab,
} from "../src/lab/state";
import { validLab } from "../src/lab/validate";
import { begin } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";
import { storySnapshot } from "../src/story";
const enter = (field = "sea", route = "wash") =>
  pick(life(), "home", "field:" + field, "join:" + route + ":" + field);
it("charges each route, lets you back out and locks the field", async () => {
  expect(actions({ ...life(), age: 17 })["lab:home"]).toBeUndefined();
  expect(pick(life(), "home", "close").choice).toBeNull();
  for (const [key, [, funds, , , fee]] of Object.entries(routes)) {
    const a = enter("bones", key);
    expect(a.lab?.funds).toBe(funds);
    expect(a.energy).toBe(70);
    expect(a.cash).toBe(12000 - fee);
    expect(await restore(a)).toEqual(a);
    const home = pick(a, "home");
    expect(
      Object.keys(home.choice!.options).some((k) => k.includes("field")),
    ).toBe(false);
    for (const id of Object.keys(home.choice!.options)) {
      const next = act(home, id);
      expect(next).not.toBe(home);
      expect(validLab(next)).toBe(true);
    }
  }
});
it("offers every scene on a birthday, plays both answers and reloads", async () => {
  const found = new Set<string>();
  for (const field of Object.keys(fields)) {
    const s = enter(field);
    s.age = 45;
    const m = s.lab!;
    const states: Partial<Lab>[] = [
      {},
      { seen: { credit: 0, keys: 1 }, told: 44 },
      { seen: { student: 0 }, told: 36, vienna: 36 },
      { seen: { trial: 1 }, told: 44 },
      { dirty: true },
      { paper: 42, last: 42, due: 58, evidence: 45 },
      { end: "quiet" },
    ];
    for (const patch of states) {
      s.lab = { ...m, ...patch };
      const missing = new Set(
        Object.keys(available(s.lab)).filter((k) => !found.has(k)),
      );
      for (let seed = 1; missing.size && seed < 6000; seed++) {
        s.seed = seed;
        const choice = labBirthday(s);
        if (!choice) continue;
        const key = Object.keys(choice.options)[0].split(":")[2];
        if (!missing.delete(key)) continue;
        found.add(key);
        expect(choice.text.split(" ").length).toBeLessThan(60);
        expect(JSON.stringify(choice)).not.toContain("  ");
        const open = { ...s, choice };
        expect(await restore(open)).toEqual(open);
        for (const i of [0, 1]) {
          const next = pick(open, "event:" + key + ":" + i);
          expect(next.lab!.seen[key]).toBe(i);
          expect(next.choice).toBeNull();
          expect(await restore(next)).toEqual(next);
        }
      }
      expect([...missing]).toEqual([]);
    }
  }
  expect(found.size).toBeGreaterThanOrEqual(70);
  console.log("Science scenes", found.size);
});
it("checks a paper after retirement and remembers it past death", async () => {
  let s = enter("sleep", "phd");
  for (const action of ["care", "care", "publish"]) {
    s = pick(s, "home", action);
    expect(pick(s, "home").choice!.options["lab:care"]).toBeUndefined();
    s.age++;
    s.energy = 100;
    labYear(s);
  }
  const due = s.lab!.due!;
  expect(due - 37).toBeGreaterThanOrEqual(5);
  expect(due - 37).toBeLessThanOrEqual(35);
  s = pick(s, "home", "teach", "home", "stop");
  expect(await restore(s)).toEqual(s);
  s.age = due;
  s.lab!.evidence = 100;
  while (roll(s, "check") >= 95) s.seed++;
  labYear(s);
  expect(s.lab!.end).toBe("right");
  delete s.lab!.end;
  s.end = s.age = due - 1;
  begin(s);
  expect(obituary(s)).toContain(endings.last);
  expect(storySnapshot(s).text).toContain(endings.last);
});
it("resolves every ending and prints it in both records", () => {
  const check = (s: Life, end: keyof typeof endings) => {
    expect(s.lab!.end).toBe(end);
    expect(validLab(s)).toBe(true);
    s.age = s.end;
    begin(s);
    expect(obituary(s)).toContain(endings[end]);
    expect(storySnapshot(s).text).toContain(endings[end]);
  };
  for (const [key, patch] of Object.entries({
    prize: { team: 80 },
    right: {},
    wrong: { evidence: 0 },
    fraud: { dirty: true },
    buried: { sealed: true },
    harm: { seen: { insurer: 0 }, told: 49 },
    laughed: { bold: true },
  })) {
    const s = enter();
    s.age = 50;
    Object.assign(
      s.lab!,
      { paper: 40, last: 40, due: 50, evidence: 90 },
      patch,
    );
    while (roll(s, "check") < 15 || roll(s, "check") > 80) s.seed++;
    labYear(s);
    check(s, key as keyof typeof endings);
  }
  check(pick(enter(), "home", "stop"), "quiet");
  check(pick(enter("sea", "firm"), "home", "tell"), "whistle");
  const mentor = enter();
  Object.assign(mentor.lab!, { lessons: 4, team: 90, last: 39 });
  mentor.age = 40;
  check(pick(mentor, "home", "stop"), "teacher");
  const empty = enter();
  empty.lab!.funds = 1;
  labYear(empty);
  check(empty, "closed");
  for (const fake of [true, false]) {
    const s = enter("sea", fake ? "fake" : "wash");
    s.age = 50;
    while (roll(s, fake ? "audit" : "scoop") >= 5) s.seed++;
    labYear(s);
    check(s, fake ? "fake" : "rival");
  }
});
it("guards absent players, old saves and invalid records", () => {
  const s = enter();
  for (const patch of [{ seed: 42 }, { missing: undefined }])
    expect(labBirthday({ ...s, ...patch })).toBeNull();
  for (const patch of [
    { abroad: [{}] },
    { sea: { away: s.age } },
    { orbit: { aboard: {} } },
    { crime: { inside: true } },
  ])
    expect(canLab({ ...s, ...patch } as Life)).toBe(false);
  for (const patch of [
    { extra: 0 },
    { funds: 101 },
    { due: 42 },
    { seen: { bad: 1 }, told: 35 },
    { field: "constructor" },
    { from: 17 },
    { last: 59 },
    { team: -1 },
    { end: "unknown" },
  ])
    expect(validLab({ ...s, lab: { ...s.lab!, ...patch } } as Life)).toBe(
      false,
    );
});
it("measures normal and quiet lab decisions per eligible birthday", () => {
  const base = enter();
  for (const pace of ["normal", "quiet"] as const) {
    const counts = [0, 0];
    for (let seed = 1; seed <= 200; seed++) {
      const s = {
        ...base,
        seed,
        pace: pace === "normal" ? undefined : pace,
        lab: { ...base.lab!, from: 18, seen: {} as Lab["seen"] },
      };
      for (s.age = 19; s.age < 90; s.age++) {
        if (s.age === 65) s.lab.end = "quiet";
        const c = labBirthday(s);
        if (!c) continue;
        counts[Number(s.age >= 65)]++;
        const key = Object.keys(c.options)[0].split(":")[2];
        if (key === "student") s.lab.vienna = s.age;
        s.lab.seen[key] = 0;
      }
    }
    const active = counts[0] / 92,
      old = counts[1] / 50;
    console.log(pace, active, old);
    if (pace === "normal") {
      expect(active).toBeGreaterThan(20);
      expect(active).toBeLessThan(27);
    } else expect(active).toBeLessThan(15);
    expect(old).toBeLessThan(8);
  }
});
it("keeps the project solvent, charges once and protects the published record", async () => {
  let s = enter("weather", "shed");
  s = pick(s, "home", "pay");
  expect(s.cash).toBe(11500);
  expect(s.lab!.funds).toBe(24);
  s.age++;
  labYear(s);
  expect(s.lab!.funds).toBe(21);
  s = pick(s, "home", "tidy");
  s.age++;
  labYear(s);
  s = pick(s, "home", "care");
  s.age++;
  labYear(s);
  s = pick(s, "home", "publish");
  const due = s.lab!.due!;
  s.age++;
  labYear(s);
  const next = pick(s, "home");
  expect(next.choice!.options["lab:publish"]).toBeUndefined();
  expect(next.choice!.options["lab:tidy"]).toBeUndefined();
  expect(await restore(next)).toEqual(next);
  const stopped = pick(next, "stop");
  stopped.age = due;
  labYear(stopped);
  expect(stopped.lab!.end).toBe("fraud");
});
it("keeps entry and yearly actions affordable and short", () => {
  const s = pick({ ...life(), cash: -1 }, "home", "field:sea");
  expect(s.choice!.options["lab:join:phd:sea"]).toBeUndefined();
  expect(s.choice!.options["lab:join:wash:sea"]).toBeDefined();
  const low = pick({ ...life(), energy: 14 }, "home", "field:sea");
  expect(Object.keys(low.choice!.options)).toEqual(["lab:back"]);
  for (const choice of [
    pick(life(), "home", "field:sea").choice,
    pick(enter(), "home").choice,
  ]) {
    for (const label of Object.values(choice!.options))
      expect(
        label.split(" ").filter((w) => w !== "·").length,
        label,
      ).toBeLessThan(14);
  }
});
it("waits eight years for the student to speak back", async () => {
  const s = enter();
  Object.assign(s.lab!, { seen: { student: 1 }, vienna: 35, told: 35 });
  for (const age of [42, 43]) {
    s.age = age;
    let found = false;
    for (let seed = 1; seed < 200; seed++) {
      s.seed = seed;
      const choice = labBirthday(s);
      if (choice?.title !== "The last slide") continue;
      found = true;
      for (const i of [0, 1]) {
        const a = pick({ ...s, choice }, "event:chair:" + i);
        expect(await restore(a)).toEqual(a);
      }
      break;
    }
    expect(found).toBe(age === 43);
  }
});
