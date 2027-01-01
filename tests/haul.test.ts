import { nextThreads } from "../src/haul/threads";
import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
const life = (seed = 7): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  cash: 100000,
  energy: 95,
  end: 99,
  choice: null,
  used: [],
});
function pick(s: Life, ...keys: string[]) {
  for (const key of keys) {
    const next = act(s, "haul:" + key);
    expect(next !== s, key + " " + s.choice?.title).toBe(true);
    s = next;
  }
  return s;
}
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("keeps a lasting injury after a rare crash and a reload", async () => {
  const s = life();
  while (yearRoll(s, "haul:run") >= 0.13 || yearRoll(s, "haul:injury") >= 0.08)
    s.seed++;
  const crash = run(s, "van", "cakes", "fake");
  expect(crash.fitness).toBe(Math.max(0, s.fitness - 25));
  expect(crash.haul?.injured).toBe(18);
  const back = later(later(later(pick(await restore(crash), "evidence"))));
  expect(
    pick(back, "home", "route:van", "load:van:cakes").choice?.options[
      "haul:run:van:cakes:rest"
    ],
  ).toContain("25 energy");
});
it("restores a load and pays for one run a year", async () => {
  const s = pick(life(), "home", "route:van", "load:van:lift");
  expect(await restore(s)).toEqual(s);
  const done = pick(s, "run:van:lift:rest");
  expect(done.cash).toBe(101200);
  expect(pick(done, "home").choice?.options["haul:route:van"]).toBeUndefined();
});

import { canHaul, haulBirthday, haulYear } from "../src/haul";
import { validHaul, calls, fresh, endings } from "../src/haul/state";
import { haulStories, haulNotice } from "../src/haul/story";
import { yearRoll } from "../src/storyMix";
import { routes, loads } from "../src/haul/routes";
import type { Route, Load, Run } from "../src/haul/routes";
const later = (s: Life): Life => {
  const next = {
    ...structuredClone(s),
    age: s.age + 1,
    energy: 95,
    choice: null,
  };
  haulYear(next);
  return next;
};
function run(s: Life, r: Route, l: Load, h: Run["hours"] = "rest") {
  return pick(
    s,
    "home",
    "route:" + r,
    "load:" + r + ":" + l,
    "run:" + r + ":" + l + ":" + h,
  );
}
function seedFor(min: number, max: number, fatal = false) {
  const s = life();
  for (let seed = 1; seed < 10000; seed++) {
    s.seed = seed;
    const n = yearRoll(s, "haul:run") * 100;
    if (n >= min && n < max && yearRoll(s, "haul:fatal") < 0.2 === fatal)
      return seed;
  }
  throw Error("no seed");
}
it("takes the cost before rebuilding and waits while away", () => {
  const s = pick({ ...life(), energy: 29, cash: 1200 }, "home", "licence");
  expect(s.cash).toBe(0);
  expect(s.energy).toBe(19);
  expect(Object.keys(s.choice!.options)).toEqual([
    "haul:retired",
    "haul:close",
  ]);
  for (const patch of [
    { sea: { away: 18 } },
    { orbit: { trips: [{ age: 18, kind: "orbit" }] } },
    { crime: { inside: {} } },
    { abroad: [{}] },
    { age: 17 },
  ]) {
    expect(canHaul({ ...s, ...patch } as Life)).toBe(false);
  }
});
it("finances the rig, collects six payments or repossesses, and sells a fleet", async () => {
  let s = run(
    pick(life(seedFor(5, 99)), "home", "licence", "close"),
    "long",
    "beds",
  );
  s = pick(s, "home", "rig", "close");
  expect(s.haul?.debt).toBe(24000);
  const broke = later({ ...s, cash: 0 });
  expect(broke.haul?.end).toBe("broke");
  expect(await restore(broke)).toEqual(broke);
  const cash = s.cash;
  for (let i = 0; i < 6; i++) s = later(s);
  expect(s.cash).toBe(cash - 24000);
  s = pick(s, "home", "fleet", "sold");
  expect(s.haul?.end).toBe("sold");
  expect(await restore(s)).toEqual(s);
});
it("holds a hearing, allows a return, and sends forged papers to court", async () => {
  const crash = run(life(seedFor(0, 13, true)), "van", "cakes", "fake");
  expect(crash.haul?.runs[0].result).toBe("death");
  expect(pick(await restore(crash), "surrender").haul?.end).toBe("grounded");
  const ban = pick(crash, "evidence");
  expect(
    pick(later(ban), "home").choice?.options["haul:route:van"],
  ).toBeUndefined();
  expect(run(later(later(later(ban))), "van", "cakes").haul?.runs).toHaveLength(
    2,
  );
  const caught = run(
    pick(life(seedFor(8, 26)), "home", "forge", "close"),
    "bush",
    "mail",
  );
  expect(caught.crime?.case?.kind).toBe("fraud");
  expect(await restore(caught)).toEqual(caught);
});
it("works up to jets and captain, then teaches or runs dispatch", async () => {
  let s = pick(life(10), "home", "lessons", "close");
  for (const [route, load] of [
    ["bush", "mail"],
    ["crop", "seed"],
    ["night", "hearts"],
    ["jet", "maid"],
    ["captain", "choir"],
  ] as const) {
    s = later(run(s, route, load));
    expect(s.haul?.runs.at(-1)?.result).toBe("paid");
  }
  for (const id of ["school", "desk", "retired"]) {
    const done = pick(s, "home", id);
    expect(done.haul?.end).toBe(id);
    expect(await restore(done)).toEqual(done);
  }
});
it("keeps each ending in both accounts and rejects broken histories", () => {
  const s = run(life(), "van", "lift");
  for (const [key, line] of Object.entries(endings)) {
    const done = {
      ...s,
      haul: { ...s.haul!, end: key as keyof typeof endings, to: 18 },
    };
    expect(haulNotice(done)).toContain(line);
    expect(haulStories(done).join(" ")).toContain(line);
  }
  for (const patch of [
    { fleet: 2 },
    { to: 19 },
    { tired: 5 },
    { debt: 1 },
    { end: "missing" },
    { extra: 1 },
    { answers: { fake: {} } },
    { runs: [null] },
    { runs: [...s.haul!.runs, ...s.haul!.runs] },
    { runs: [{ ...s.haul!.runs[0], load: "dogs" }] },
  ]) {
    expect(validHaul({ ...s, haul: { ...s.haul, ...patch } } as Life)).toBe(
      false,
    );
  }
});
function veteran() {
  const s = life();
  s.age = 60;
  s.haul = { ...fresh(18), lorry: true, licence: "real" };
  const jobs: [Route, Load][] = [
    ["van", "lift"],
    ["long", "dogs"],
    ["long", "convoy"],
    ["long", "people"],
    ["bush", "mail"],
    ["night", "hearts"],
    ["ice", "clinic"],
  ];
  jobs.forEach(([route, load], i) =>
    s.haul!.runs.push({
      age: 18 + i,
      route,
      load,
      hours: "rest",
      result: i === 6 ? "death" : "paid",
    }),
  );
  return s;
}
it("offers and restores every call and accepts either answer", async () => {
  const seen = new Set<string>();
  for (let trial = 0; trial < 30 && seen.size < calls.length; trial++) {
    const s = veteran();
    s.age = 32;
    s.dating = true;

    s.haul!.fleet = 3;
    for (const route of ["crop", "captain", "jet", "ice"] as const)
      s.haul!.runs.push({
        age: 25 + s.haul!.runs.length - 7,
        route,
        load: routes[route][4][0],
        hours: "rest",
        result: "paid",
      });
    for (; s.age < 98; s.age++) {
      if (s.age === 48) s.memories.push("child:arrival:48");
      if (s.age === 88) {
        s.haul!.end = "retired";
        s.haul!.to = s.age;
      }
      s.seed = trial * 10000 + s.age * 100;
      while (yearRoll(s, "haul:call") >= 0.05) s.seed++;
      const choice = haulBirthday(s);
      if (!choice) continue;
      const key = Object.keys(choice.options)[0].split(":")[2];
      const pending = { ...s, choice };
      if (!seen.has(key)) {
        seen.add(key);
        const saved = await restore(pending);
        expect(saved.choice).toEqual(choice);
        expect(Object.keys(choice.options)).toHaveLength(2);
        for (const id of Object.keys(choice.options)) {
          const next = act(saved, id);
          expect(next, id).not.toBe(saved);
          const ending = {
            key: "tutor",
            dial: "hotline",
            carry: "access",
            tour: "circuit",
            vote: "union",
          }[key];
          if (ending && id.endsWith(":a") && !next.haul?.end) {
            const done = pick(next, "home", ending);
            expect((await restore(done)).haul?.end).toBe(ending);
          }
          expect(validHaul(next), id).toBe(true);
          expect(haulBirthday(next)).toBeNull();
        }
      }
      s.haul = act(
        pending,
        Object.keys(choice.options)[
          key === "front" || key === "tin"
            ? 0
            : trial % 3 === 2
              ? s.age % 2
              : trial % 3
        ],
      ).haul;
    }
  }
  expect([...seen].sort()).toEqual([...calls].sort());
});
it("plays every route and load, including the sea and firm connections", () => {
  const s = veteran();
  s.haul!.runs = s.haul!.runs.filter(
    (t) => t.route === "bush" || (t.route === "long" && t.load === "dogs"),
  );
  for (const age of [28, 29, 30])
    s.haul!.runs.push({
      route: "crop",
      load: "seed",
      result: "paid",
      age,
      hours: "rest",
    });
  s.sea = ["sea:home", "sea:join:fish", "sea:home", "sea:short"].reduce(
    (p, id) => act(p, id),
    life(),
  ).sea;
  s.empire = act(act(s, "empire"), "corp:cafe").empire;
  const seen = new Set<string>();
  for (const route of Object.keys(routes) as Route[]) {
    for (const load of routes[route][4]) {
      const done = run(s, route, load);
      expect(validHaul(done)).toBe(true);
      expect(done.haul!.runs.at(-1)?.load).toBe(load);
      seen.add(load);
    }
  }
  expect([...seen].sort()).toEqual(Object.keys(loads).sort());
});
it("measures birthday decisions across 300 lives, including quiet years and retirement", () => {
  let work = 0,
    after = 0,
    quiet = 0;
  const base = life();
  for (let seed = 1; seed <= 300; seed++) {
    const s = { ...base, seed, haul: fresh(18) };
    for (let age = 19; age <= 85; age++) {
      s.age = age;
      if (age <= 60)
        s.haul.runs.push({
          age: age - 1,
          route: "van",
          load: age === 19 ? "lift" : "cakes",
          hours: "rest",
          result: "paid",
        });
      if (age === 60) {
        s.haul.end = "retired";
        s.haul.to = age;
      }
      const c = haulBirthday(s);
      if (!c) continue;
      expect(seed).not.toBe(42);
      if (age < 60) {
        work++;
        if (haulBirthday({ ...s, pace: "quiet" })) quiet++;
      } else after++;
      expect(haulBirthday({ ...s, missing: undefined })).toBeNull();
      haulBirthday(s, Object.keys(c.options)[0]);
    }
  }
  const active = work / 12300,
    retired = after / 7800;
  console.log({ active, retired, quiet: quiet / 12300 });
  expect(active).toBeGreaterThan(0.25);
  expect(active).toBeLessThan(0.27);
  expect(retired).toBeLessThan(0.08);
  expect(quiet).toBeLessThan(work / 2);
});

it("drops follow-ups that stopped being true", () => {
  const s = { ...life(), age: 50, dating: false, haul: fresh(18) };
  s.haul.answers = {
    spare: { age: 40, yes: true },
    coat: { age: 30, yes: true },
    vic: { age: 41, yes: true },
    nell: { age: 42, yes: true },
  };
  const keys = () => nextThreads(s, s.haul).follow;
  expect(keys()).toContain("share");
  expect(keys()).not.toContain("table");
  expect(keys()).not.toContain("pocket");
  expect(nextThreads({ ...s, dating: true }, s.haul).follow).toContain("table");
  s.haul.end = "retired";
  s.haul.to = 50;
  expect(keys()).toContain("bow");
  expect(keys()).not.toContain("share");
});

it("goes back from a route or a load to the routes", () => {
  const s = act(life(), "haul:home");
  const route = act(s, "haul:route:van");
  const load = act(route, "haul:load:van:cakes");
  for (const a of [route, load])
    expect(act(a, "haul:back").choice).toEqual(s.choice);
});
