import { test, expect } from "vitest";
import { act, start, actions, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
import { episode, youthBirthday } from "../src/youth";
import { scenes } from "../src/youth/scenes";
import { isPlan } from "../src/youth/state";
import { echoes } from "../src/youth/echoes";
import { begin as crime } from "../src/crime/state";
import { begin as politics } from "../src/politics/state";
import { begin as raising } from "../src/raising/state";
import { begin as late } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";
import { enlist } from "../src/service/state";
import { exportBackup, readBackup } from "../src/save";
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
test("a school plan survives the holidays", async () => {
  let s = act(act(start(42, "Jo"), "startSchool"), "map");
  expect(actions(s)["youth:menu"]).toBeTruthy();
  s = act(act(s, "youth:menu"), "youth:plan");
  expect(s.youth).toBeDefined();
  expect((await restore(s)).youth).toEqual(s.youth);
});

test("damaged school records fail import", async () => {
  const s = act(act(start(7, "Jo"), "startSchool"), "map");
  const good = { age: 5, key: "plan", pick: 0 };
  for (const youth of [
    null,
    {},
    [],
    [null],
    [good, good],
    [{ ...good, key: "unknown" }],
    [{ ...good, age: 7 }],
    [{ ...good, key: "crush" }],
    [{ ...good, pick: -1 }],
    [{ ...good, pick: 2 }],
    [{ ...good, junk: 1 }],
  ]) {
    await expect(restore({ ...s, youth } as Life)).rejects.toThrow();
  }
});
test("answer both sides of every school story, including sequels", async () => {
  for (const event of scenes) {
    const s = mixStories(start(101, "Jo"));
    s.age = event.min;
    if (event.need) {
      const [key, pick] = event.need.split(":");
      if (pick !== undefined) {
        const age = isPlan(key) ? 13 : scenes.find((e) => e.key === key)!.min;
        s.youth = [{ age, key, pick: Number(pick) }];
        s.age = Math.max(age + 1, s.age);
      } else {
        const earlier = scenes.find(
          (e) => e.min === 6 && e.answers.some((a) => a[2] === key),
        )!;
        const other = scenes.find(
          (e) =>
            e !== earlier && e.min === 6 && e.answers.some((a) => a[2] === key),
        )!;
        s.youth = [earlier, other].map((e, i) => ({
          age: 6 + i,
          key: e.key,
          pick: e.answers.findIndex((a) => a[2] === key),
        }));
      }
    }
    s.choice = episode(s, event);
    for (const id of Object.keys(s.choice.options)) {
      const next = act(s, id);
      expect(next.choice, id).toBeNull();
      expect(next.youth?.at(-1)?.key).toBe(event.key);
      expect((await restore(next)).youth).toEqual(next.youth);
    }
  }
});
test("every adult answer and the obituary remember school", () => {
  const s = act(start(51, "Jo", 18), "food");
  s.age = 37;
  s.youth = [
    "plan",
    "plan",
    "plan",
    "fence",
    "coat",
    "secret",
    "home",
    "hustle",
    "hustle",
    "rival",
    "crush",
    "coverStory",
    "rebel",
  ].map((key, i) => ({ age: i + 5, key, pick: key === "home" ? 1 : 0 }));
  s.dating = true;
  s.memories.push("vows:quiet", "child:arrival:29");
  raising(s);
  crime(s).heat = 20;
  politics(s).party = "common";
  enlist(s, "police");
  s.business = {
    cash: 1400,
    due: 0,
    staffed: false,
    years: 0,
    price: 1200,
    lost: false,
  };
  for (const event of echoes) {
    s.choice = episode(s, event);
    for (const id of Object.keys(s.choice.options)) {
      const next = act(s, id);
      expect(next.choice, id).toBeNull();
      expect(next.youth?.at(-1)?.key).toBe(event.key);
    }
  }
  late(s);
  expect(obituary(s)).toContain("At school they were");
});
test("only mixed lives outside the fixture get invitations", () => {
  for (const s of [start(1, "Jo"), mixStories(start(42, "Jo"))]) {
    for (s.age = 5; s.age < 18; s.age++) expect(youthBirthday(s)).toBeNull();
  }
});
test("sample childhood decisions and adult echoes, restoring every turn in four lives", async () => {
  let total = 0,
    newScenes = 0,
    adult = 0;
  const count = 60;
  for (let seed = 100; seed < 100 + count; seed++) {
    let s = mixStories(start(seed, "Jo"));
    let turn = 0;
    const step = async (id: string) => {
      const next = act(s, id);
      if (next === s || ++turn > 500) throw Error(seed + " stuck on " + id);
      s = seed < 104 ? await restore(next) : next;
    };
    await step("startSchool");
    while (s.age < s.end) {
      if (s.choice) {
        const ids = Object.keys(s.choice.options);
        if (s.age < 18) total++;
        if (ids[0].startsWith("youth:")) s.age < 18 ? newScenes++ : adult++;
        await step(
          s.age === 18 && ids.includes("food")
            ? "food"
            : ids[(seed * 31 + turn * 17) % ids.length],
        );
      } else if (s.age < 18 && actions(s)["youth:menu"] && seed < 104) {
        await step("youth:menu");
        const ids = Object.keys(s.choice!.options).slice(0, -1);
        await step(ids[(seed + turn) % ids.length]);
      } else await step("age");
    }
  }
  console.log({
    count,
    childhood: total / count,
    newScenes: newScenes / count,
    adult: adult / count,
  });
  expect(total / count).toBeGreaterThan(10);
  expect(total / count).toBeLessThanOrEqual(13);
  expect(adult).toBeGreaterThan(0);
}, 60000);
