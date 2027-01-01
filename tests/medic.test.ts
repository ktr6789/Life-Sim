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
    const next = act(s, "medic:" + key);
    expect(next !== s, key + " " + s.choice?.title).toBe(true);
    s = next;
  }
  return s;
}
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("opens at 18 and remembers a late applicant", async () => {
  const s = life();
  expect(actions({ ...s, age: 17 })["medic:home"]).toBeUndefined();
  expect(actions(s)["medic:home"]).toBe("Medicine");
  const a = pick(s, "home", "join:exam");
  expect(a.medic?.from).toBe(35);
  expect(await restore(a)).toEqual(a);
});
import { validMedic } from "../src/medic/validate";
import { medicBirthday, round, scene } from "../src/medic/events";
import {
  canMedic,
  medicYear,
  medicStories,
  medicNotice,
  queue,
  reconcileMedic,
  setPost,
  posts,
} from "../src/medic/state";
import { scenes } from "../src/medic/scenes";
import { charts, chartPlan } from "../src/medic/cases";

const hired = (seed = 7) =>
  pick(life(seed), "home", "join:fake", "home", "post:gp");
it("charges before rebuilding the case, resumes it and exhausts two checks", async () => {
  const s = pick(
    { ...hired(), energy: 20, cash: 450 },
    "home",
    "take:0",
    "look:2",
  );
  expect(s.energy).toBe(5);
  expect(s.cash).toBe(0);
  expect(await restore(s)).toEqual(s);
  const b = pick(s, "look:0");
  expect(Object.keys(b.choice!.options).some((id) => id.includes("look"))).toBe(
    false,
  );
  const done = pick(b, "call:0");
  expect(done.medic!.cases[0].result).toBe("right");
  expect(await restore(done)).toEqual(done);
  expect(actions(done).jobs).toBeUndefined();
  expect(actions(done).patient).toBeUndefined();
  done.job = "Registered nurse";
  reconcileMedic(done);
  expect(done.job).toBe("Registered nurse");
  expect(done.medic!.post).toBeUndefined();
});
it("accepts every chart decision including a free referral", () => {
  for (const [id] of charts.entries()) {
    const s = hired();
    s.medic!.file = { id, clues: [] };
    s.choice = chartPlan(s);
    for (const key of Object.keys(s.choice.options)) {
      const a = act(s, key);
      expect(a).not.toBe(s);
      expect(validMedic(a)).toBe(true);
    }
  }
});
it("reaches every scene through the chooser and can answer both ways, including after a save", async () => {
  for (const [key, [when]] of Object.entries(scenes)) {
    const s = hired();
    s.cash = 200000;
    const m = s.medic!;
    m.due = [];
    m.route = "exam";
    m.years = 1;
    s.age++;
    if (when === "due") queue(s, key, 0);
    else {
      if (when === "school" || key === "clock") {
        delete m.post;
        delete m.lastPost;
        m.blocks = 2;
        m.years = 0;
      }
      if (when === "old") {
        s.age = 70;
        medicYear(s);
      }
      if (Object.hasOwn(posts, String(when))) {
        m.barred = when === "back";
        setPost(s, when as keyof typeof posts);
      }
      if (["clock", "door", "family"].includes(key)) {
        s.dating = true;
        s.people.peer.trust = 20;
      }
      if (key === "orbit") s.orbit = { trips: [{ age: 25 }] } as Life["orbit"];
      if (key === "crime") s.crime = { record: [{}] } as Life["crime"];
      if (["press", "nights", "land", "politics", "faith"].includes(key))
        Object.assign(s, {
          [key === "faith" ? "belief" : key]: {},
          nsfw: true,
        });
      // Exhaust all alternatives so even rare combinations must be offered.
      m.seen = Object.keys(scenes)
        .filter((k) => k !== key)
        .map((k) => ({ key: k, age: s.age, answer: 0 }));
    }
    expect(round(s), key).toBe(key);
    expect(
      Object.keys(scene({ ...s, cash: 0, energy: 0 }, key).options).length,
      key,
    ).toBeGreaterThan(0);
    s.choice = scene(s, key);
    if (when === "due") expect(await restore(s)).toEqual(s);
    for (const i of [0, 1]) {
      const a = pick(s, "event:" + key + ":" + i);
      expect(a.medic!.seen.at(-1)?.key).toBe(key);
      expect(validMedic(a), key).toBe(true);
    }
  }
});
it("holds calls while away, respects quiet fixtures and delivers promises after retirement", async () => {
  const s = hired();
  queue(s, "nell", 0);
  for (const patch of [
    { sea: { away: 35 } },
    { orbit: { aboard: {} } },
    { crime: { inside: {} } },
  ]) {
    const a = { ...s, ...patch } as Life;
    const before = structuredClone(a);
    expect(canMedic(a)).toBe(false);
    expect(medicBirthday(a)).toBeNull();
    medicYear(a);
    expect(a).toEqual(before);
  }
  expect(medicBirthday({ ...s, seed: 42 })).toBeNull();
  expect(medicBirthday({ ...s, missing: undefined })).toBeNull();
  const a = pick(s, "home", "retire");
  expect(a.medic?.end).toBe("fraud");
  a.choice = medicBirthday({ ...a, pace: "quiet" });
  const b = pick(await restore(a), "event:nell:0");
  expect(b.medic!.due.some((d) => d.key === "decade")).toBe(true);
  expect(medicStories(b).join(" ")).toContain("diploma");
  expect(medicNotice(b)).toContain("printer");
});
it("rejects corrupt nested data and still accepts old lives", async () => {
  expect(validMedic(await restore(life()))).toBe(true);
  const s = hired();
  for (const patch of [
    null,
    { tries: -1 },
    { board: 101 },
    { extra: true },
    { route: "constructor" },
    { file: { id: 0, clues: [1, 1] } },
    { file: { id: 400, clues: [] } },
    { cases: [null] },
    { seen: [{ key: "oops", age: 25, answer: 1 }] },
    { due: [{ key: "drink", age: 38 }] },
    { post: "surgeon" },
    { end: "school" },
  ]) {
    const a = { ...s, medic: patch && { ...s.medic, ...patch } } as Life;
    expect(validMedic(a)).toBe(false);
  }
  await expect(
    restore({ ...s, medic: { ...s.medic!, trust: 130 } }),
  ).rejects.toThrow();
});
it("pays a scholarship back with four winters and can retire to teaching", async () => {
  let s = pick({ ...life(1009), age: 18 }, "home", "join:bond");
  for (let age = 19; age <= 24; age++)
    s = pick({ ...s, age, energy: 80 }, "home", "study");
  s = pick(s, "home", "post:gp");
  for (let i = 0; i < 12; i++) {
    s.age++;
    medicYear(s);
  }
  expect(s.medic!.bond).toBe(0);
  s.medic!.trust = 85;
  s = pick(s, "home", "teacher");
  expect(s.job).toBe("Unemployed");
  expect(s.medic!.end).toBe("teacher");
  expect(await restore(s)).toEqual(s);
});
it("plays whole lives through real birthdays, saving and resuming calls", async () => {
  for (let seed = 1; seed <= 8; seed++) {
    let s = act(mixStories(start(seed * 1009, "Jo", 18)), "food");
    s.end = 86;
    let steps = 0;
    while (s.age < s.end && steps++ < 900) {
      if (s.choice) {
        const ids = Object.keys(s.choice.options);
        if (ids[0].startsWith("medic:event:")) s = await restore(s);
        s = act(s, ids[0]);
      } else {
        if (!s.medic?.end && actions(s)["medic:home"]) {
          s = pick(s, "home");
          const options = Object.keys(s.choice!.options);
          const id = [
            seed % 3 ? "join:exam" : "join:fake",
            "study",
            "cram",
            ...(!s.medic?.post ? ["post:gp", "post:back"] : []),
            options.find((k) => k.startsWith("medic:take:"))?.slice(6),
            "close",
          ].find((k) => options.includes("medic:" + k))!;
          s = pick(s, id);
          if (s.medic?.file) s = pick(s, "call:0");
        }
        s = act(s, "age");
      }
      expect(validMedic(s), seed + " at " + s.age).toBe(true);
    }
    expect(s.age).toBe(s.end);
    expect(s.medic!.end).toBeTruthy();
  }
}, 60000);
it("can be struck off while still owing Salt End years, then work illegally", async () => {
  let s = hired();
  Object.assign(s.medic!, { route: "bond", bond: 3, due: [], risk: 70 });
  s.age++;
  queue(s, "inquiry", 0);
  s.choice = medicBirthday(s);
  s = pick(s, "event:inquiry:0", "home", "post:back");
  expect(s.medic!.barred).toBe(true);
  expect(await restore(s)).toEqual(s);
  const old = s.cash;
  s = pick(s, "home", "retire");
  expect(s.cash).toBe(old - 27000);
  expect(s.medic!.end).toBe("barred");
});

it("lets the back room be found by its complaints, and the register be won back", async () => {
  let s = hired();
  Object.assign(s.medic!, { route: "exam", risk: 60, due: [], trust: 100 });
  s.age++;
  queue(s, "inquiry", 0);
  s.choice = medicBirthday(s);
  s = pick(s, "event:inquiry:0", "home");
  expect(s.medic!.struck).toBe(36);
  expect(s.choice!.text).toContain("your name back at 41");
  expect(s.choice!.options["medic:restore"]).toBeUndefined();
  s = pick(s, "post:back", "home");
  expect(s.choice!.text).toContain("23%");
  s = pick({ ...s, cash: 5000 }, "rooms", "home");
  expect(s.medic!.risk).toBe(35);
  expect(s.choice!.text).toContain("16%");
  s = pick(s, "close");
  let won = 0;
  for (s.age = 41; s.age < 60 && !won; s.age++) {
    s = pick({ ...s, energy: 80 }, "home", "restore");
    expect(validMedic(s)).toBe(true);
    expect(s.medic!.post).toBeUndefined();
    won = s.medic!.restored ?? 0;
  }
  expect(won).toBeGreaterThan(40);
  expect(s.medic!.barred).toBe(false);
  expect(medicStories(s).join(" ")).toContain("got your name back");
  expect(medicNotice(s)).toContain("talked their way back");
  s = pick({ ...s, energy: 80 }, "home", "post:gp");
  expect(await restore(s)).toEqual(s);
  // Losing it again still makes a save that opens.
  s.medic!.risk = 90;
  s = pick({ ...s, energy: 80, age: s.age + 1 }, "home", "private");
  expect(s.medic!.barred).toBe(true);
  expect(s.medic!.restored).toBeUndefined();
  expect(await restore(s)).toEqual(s);
});
it("never gives a forger a name back", () => {
  const s = hired();
  Object.assign(s.medic!, { barred: true, struck: 20, post: undefined });
  delete s.medic!.post;
  expect(pick(s, "home").choice!.options["medic:restore"]).toBeUndefined();
});
it("runs a hospital, and can be voted out by either side", async () => {
  const run = (meters: object) => {
    const s = hired();
    Object.assign(s.medic!, { route: "exam", due: [], ...meters });
    setPost(s, "chief");
    return s;
  };
  for (const [key, meter, by] of [
    ["beds", "trust", 12],
    ["weekend", "board", 9],
    ["contract", "trust", -14],
    ["fiddle", "board", 16],
  ] as const) {
    const s = run({ board: 60, trust: 60 });
    const a = pick(s, "home", key);
    expect(a.medic![meter]).toBe(60 + by);
    expect(act(pick(a, "home"), "medic:beds").medic).toEqual(a.medic);
    expect(await restore(a)).toEqual(a);
  }
  for (const [meters, words] of [
    [{ board: 19, trust: 60 }, "board met without you"],
    [{ board: 60, trust: 19 }, "no confidence"],
  ] as const) {
    const s = run(meters);
    const cash = s.cash;
    s.age++;
    medicYear(s);
    expect(s.medic!.post).toBeUndefined();
    expect(s.cash).toBe(cash + 15000);
    expect(s.log.at(-1)!.text).toContain(words);
    expect(validMedic(s)).toBe(true);
  }
  const safe = run({ board: 20, trust: 20 });
  safe.age++;
  medicYear(safe);
  expect(safe.medic!.post).toBe("chief");
});
