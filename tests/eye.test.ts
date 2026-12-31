import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { readBackup, exportBackup } from "../src/save";
import { eyeBirthday } from "../src/eye";
import { eyeNotice, eyeStories } from "../src/eye/story";
import { validEye } from "../src/eye/state";
import { cases, ids } from "../src/eye/cases";
import { mixStories } from "../src/storyMix";
const life = (seed = 7): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  energy: 95,
  end: 88,
  cash: 5000,
  choice: null,
  used: [],
});
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((state, id) => act(state, "eye:" + id), s);
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));
it("opens from 18 and keeps a lead overnight", async () => {
  const s = life();
  expect(actions({ ...s, age: 17 })["eye:home"]).toBeUndefined();
  expect(actions(s)["eye:home"]).toBe("Private eye");
  const next = pick(s, "home", "open", "home", "take:gnome", "home", "lead:0");
  expect(next.eye?.file?.leads).toEqual([0]);
  expect(await restore(next)).toEqual(next);
});
const suspect = (seed = 7) =>
  pick(
    life(seed),
    "home",
    "open",
    "home",
    "take:gnome",
    "home",
    "lead:0",
    "home",
    "name:0",
  );
it("handles damages, losing the licence and a correction after closure", async () => {
  let s = pick(suspect(), "report");
  expect(s.cash).toBe(3000);
  s = pick(
    { ...s, age: 19 },
    "home",
    "take:cake",
    "home",
    "lead:1",
    "home",
    "name:2",
    "report",
  );
  expect(s.eye?.end).toBe("struck");
  s.age = 21;
  s.choice = eyeBirthday(s);
  expect(s.choice?.title).toBe("A copy for the file");
  s = pick(await restore(s), "event:paid");
  expect(s.cash).toBe(-200);
  s.age = 39;
  s.choice = eyeBirthday(s);
  expect(s.choice?.title).toBe("The second key");
  expect(eyeBirthday({ ...s, seed: 42 })).toBeNull();
  expect(eyeBirthday({ ...s, missing: undefined })).toBeNull();
  s = pick(s, "event:public");
  expect(eyeNotice(s)).toContain("licence");
  expect(eyeStories(s).at(-1)).toContain("archive");
  expect(await restore(s)).toEqual(s);
});
it("saves the charge and the prison ending separately", async () => {
  const charged = pick(suspect(), "plant");
  expect(charged.eye?.end).toBe("struck");
  expect(charged.crime?.case?.kind).toBe("fraud");
  const s = act(await restore(charged), "crime:law:plead");
  expect(s.eye?.end).toBe("prison");
  expect(s.log.at(-1)?.text).toContain("went to prison for a false report");
  expect(await restore(s)).toEqual(s);
});
it("rejects damaged files without tying a report to a current job", async () => {
  const s = pick(suspect(), "back", "close");
  expect(validEye(s)).toBe(true);
  s.eye!.file!.leads = [0, 0];
  await expect(restore(s)).rejects.toThrow();
  s.eye!.file!.leads = [2];
  s.eye!.file!.pick = 3;
  expect(validEye(s)).toBe(false);
});
it("lets a rival take over after three birthdays", () => {
  let s = pick(suspect(42), "close");
  for (let i = 0; i < 3; i++) s = act({ ...s, choice: null }, "age");
  expect(s.eye?.file).toBeNull();
  expect(s.eye?.reports[0].method).toBe("late");
});
it("can sell, hand on, go public or leave the tram unsolved", async () => {
  let s = pick(life(), "home", "open", "home", "partner", "home", "archive");
  const unsolved = pick(s, "home", "retire");
  expect(unsolved.eye?.end).toBe("unsolved");
  expect(await restore(unsolved)).toEqual(unsolved);
  for (const id of ids.slice(0, 5)) {
    s = pick(
      s,
      "home",
      "take:" + id,
      "home",
      "lead:0",
      "home",
      "name:" + cases[id].answer,
      "report",
    );
    s.age++;
  }
  for (const end of ["handed", "bought"]) {
    const done = pick(s, "home", end);
    expect(done.eye?.end).toBe(end);
    expect(await restore(done)).toEqual(done);
  }
  s = pick({ ...s, age: 28 }, "home", "archive");
  s = pick(
    { ...s, age: 38 },
    "home",
    "archive",
    "home",
    "take:cold",
    "home",
    "name:1",
    "report",
  );
  for (const [action, end] of [
    ["famous", "famous"],
    ["retire", "retired"],
  ]) {
    const done = pick(s, "home", action);
    expect(done.eye?.end).toBe(end);
    expect(eyeNotice(done)).toContain("Cleared the conductor");
    expect(await restore(done)).toEqual(done);
  }
});
it("Dulcie can leave for the rival mid-case without losing the notebook", async () => {
  let s = pick(
    life(),
    "home",
    "open",
    "home",
    "partner",
    "home",
    "take:gnome",
    "home",
    "lead:0",
    "home",
    "lead:2",
    "home",
    "name:2",
    "report",
  );
  s = pick({ ...s, age: 19 }, "home", "take:glass", "home", "lead:1");
  for (let seed = 1; seed < 100; seed++) {
    s.seed = seed;
    s.choice = eyeBirthday(s);
    if (s.choice) break;
  }
  expect(s.choice?.options["eye:event:no"]).toBeDefined();
  s = pick(act(await restore(s), "pace:quiet"), "event:no");
  expect(s.eye?.partner).toBe("gone");
  expect(pick(s, "home").choice?.options["eye:lead:2"]).toBeUndefined();
  expect(await restore(s)).toEqual(s);
});
it("round trips every birthday across seeded careers", async () => {
  const totals = [0, 0];
  for (const active of [0, 1])
    for (let seed = 1; seed <= 20; seed++) {
      let s = active
        ? pick(life(seed), "home", "open", "home", "partner", "home", "contact")
        : life(seed);
      for (let i = 0; i < 25; i++) {
        const id = ids[Math.floor(i / 2)];
        if (active && !s.eye?.end) {
          if (i === 0 || i === 10 || i === 20) s = pick(s, "home", "archive");
          if (i % 2 === 0) s = pick(s, "home", "take:" + id, "home", "lead:0");
          else
            s = pick(
              s,
              "home",
              "lead:1",
              "home",
              "name:" + cases[id].answer,
              seed % 4 === 0 && i === 5
                ? "sell"
                : seed % 3 === 0 && i === 9
                  ? "hide"
                  : "report",
            );
        }
        const before = s.age;
        for (let n = 0; n < 12 && s.age === before; n++)
          s = act(s, Object.keys(s.choice?.options ?? {})[0] ?? "age");
        expect(s.age, "seed " + seed + " " + s.choice?.title).toBe(before + 1);
        const backup = await restore(s);
        expect(backup).toEqual(s);
        if (
          Object.keys(backup.choice?.options ?? {})[0]?.startsWith("eye:event")
        )
          totals[active]++;
        s = backup;
        // Other paths can present unrelated decisions. Use the same first answer after reload.
        for (let j = 0; s.choice && j < 20; j++)
          s = act(s, Object.keys(s.choice.options)[0]);
        expect(s.choice).toBeNull();
      }
      if (active) expect(s.eye!.reports.length).toBeGreaterThanOrEqual(10);
    }
  console.log(
    "Private eye scenes per 500 birthdays, inactive and active",
    totals,
  );
  expect(totals[0]).toBe(0);
  expect(totals[1]).toBeGreaterThan(0);
}, 90000);
