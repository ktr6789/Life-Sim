import { begin as crime } from "../src/crime/state";
import { begin as late, movePlace } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";

import {
  begin,
  aims,
  ways,
  validRoof,
  reconcileRoof,
  squat,
  type Way,
  type Aim,
} from "../src/roof/state";
import { roofStories } from "../src/roof/story";
import { scenes } from "../src/roof/scenes";
import { fitsScene, present, roofBirthday } from "../src/roof/events";
import { odds, projects } from "../src/roof/projects";
import { roofYear } from "../src/roof/year";

import { expect, it } from "vitest";
import {
  act,
  actions,
  cost,
  housingReview,
  start,
  type Life,
} from "../src/life";
import { mixStories, yearRoll } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";

function life(seed = 7, age = 32) {
  const s = act(mixStories(start(seed, "Jo", 18)), "food");
  return Object.assign(s, {
    age,
    home: "Studio",
    cash: 90000,
    end: 88,
    choice: null,
    energy: 85,
    used: [],
  }) as Life;
}
const pick = (s: Life, ...ids: string[]) => ids.reduce(act, s);
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("starts at 18, remembers a household and lets you change your mind", async () => {
  const s = life(7, 18);
  expect(actions(s)["roof:home"]).toBe("Under one roof");
  const plan = pick(s, "roof:home", "roof:ways");
  expect(await restore(plan)).toEqual(plan);
  expect(act(plan, "roof:back").choice?.title).toBe("Under one roof");
  expect(act(plan, "roof:way:party").roof?.way).toBe("party");
});
const enter = (s: Life) => pick(s, "roof:home", "roof:close");
function owned(s: Life) {
  s.mortgage = 12000;
  s.home = "Wattle Street flat";
  return s;
}
function landlord(s: Life) {
  s.rentals = {
    next: 2,
    earned: 0,
    units: [
      {
        id: 1,
        place: "Sydney",
        managed: false,
        improved: false,
        wear: 0,
        term: 3,
        short: false,
        tenant: "Adel",
      },
    ],
  };
  return s;
}
it("can answer every scene either way exactly once, including after a reload", async () => {
  expect(Object.keys(scenes)).toHaveLength(70);
  for (const [key, { when }] of Object.entries(scenes)) {
    const s = life(7, 60);
    if (when === "paid") owned(s).mortgage = 0;
    if (when === "museum") owned(s);
    if (when === "squat") s.home = squat;
    if (when === "slum") landlord(s);
    const r = begin(s);
    r.active = true;
    r.since = 25;
    if (when in ways) r.way = when as Way;
    if (["mate", "secret", "owed"].includes(when)) {
      r.turn = 1;
      r.mate = { id: 1, bond: 50, debt: 300, known: true };
    }
    if (["chair", "museum", "slum", "fence"].includes(when))
      r.won.push(when as Aim);
    if (when.startsWith("after:"))
      r.seen.push({ key: when.slice(6), age: 30, answer: 0 });
    r.history.push(
      { key: "left", age: 30, who: 1 },
      { key: "lost", age: 31 },
      { key: "fence", age: 32 },
      { key: "strike", age: 33 },
      { key: "squat", age: 34 },
    );
    expect(fitsScene(s, key), key).toBe(true);
    s.choice = present(s, key);
    expect(s.choice.text).not.toMatch(/@|undefined/);
    const saved = await restore(s);
    for (const id of Object.keys(s.choice.options)) {
      const n = act(saved, id);
      expect(n.choice, id).toBeNull();
      expect(n.log.length, id).toBeGreaterThan(s.log.length);
      expect(fitsScene(n, key)).toBe(false);
      if (key === "oldSquat")
        expect(roofStories(n).join(" ")).toContain(
          id.endsWith(":0") ? "printworks plaque" : "used to sleep",
        );
      expect(await restore(n)).toEqual(n);
    }
  }
});
it("charges every way through the normal housing budget and applies it every year", async () => {
  for (const [way, [, price]] of Object.entries(ways)) {
    const s = life(42);
    const n = pick(s, "roof:home", "roof:ways", "roof:way:" + way);
    expect(cost(n) - cost(s)).toBe(price);
    const y = act(n, "age");
    expect(y.roof?.years[way as Way]).toBe(1);
    expect(await restore(y)).toEqual(y);
  }
});
it("shares bills, learns a secret and can lose money when a housemate leaves", async () => {
  const s = life();
  const n = pick(s, "roof:home", "roof:people", "roof:invite");
  expect(cost(n)).toBe(cost(s) - 150);
  n.used = [];
  const told = pick(n, "roof:home", "roof:people", "roof:talk");
  expect(told.roof!.mate!.known).toBe(true);
  told.choice = present(told, "cover");
  const loan = act(told, "roof:ev:cover:0");
  expect(loan.cash).toBe(s.cash - 300);
  const left = pick(
    await restore(loan),
    "roof:home",
    "roof:people",
    "roof:leave",
  );
  expect(left.roof!.mate).toBeUndefined();
  expect(cost(left)).toBe(cost(s));
  expect(roofStories(left).join()).toContain("key in a mug");
});
it("uses the displayed odds, price and one annual attempt for every stage", async () => {
  for (const a of aims) {
    for (const win of [true, false]) {
      for (let step = 0; step < 3; step++) {
        let s = life();
        if (a === "works" || a === "museum") owned(s);
        if (a === "slum") landlord(s);
        if (a === "works" && step === 2 && !win) s.cash = 3000;
        const r = begin(s);
        r.active = true;
        r.step = step;
        if (step) r.aim = a;
        while (yearRoll(s, "roof:try:" + a) * 100 < odds(s, a) !== win)
          s.seed++;
        const plan = pick(s, "roof:home", "roof:goals");
        const id = "roof:try:" + a;
        expect(plan.choice?.options[id], a).toContain(odds(s, a) + "%");
        const n = act(plan, id);
        expect(n.used).toContain("roof:try");
        expect(n.choice).toBeNull();
        if (step < 2) {
          expect(n.cash).toBe(s.cash - projects[a].cost);
          expect(n.roof!.step).toBe(step + Number(win));
          expect(
            pick(n, "roof:home", "roof:goals").choice?.options[id],
          ).toBeUndefined();
        } else {
          expect(n.roof!.step).toBe(0);
          if (win) expect(n.roof!.history.some((d) => d.key === a)).toBe(true);
          if (a === "works" && !win) {
            expect(n.mortgage).toBeUndefined();
            expect(n.home).toBe("Studio");
            expect(n.cash).toBe(265200);
          }
          if (a === "squat" && win) {
            expect(n.home).toBe(squat);
            expect(housingReview(n)).toBeNull();
          }
          if (a === "evict" && win)
            expect(housingReview(n)?.title).toMatch(/room/);
          if (a === "slum" && win) {
            roofYear(n);
            expect(n.rentals!.units[0].wear).toBe(1);
          }
        }
        expect(await restore(n)).toEqual(n);
      }
    }
  }
});
it("compares real homes, resets on moving, selling and splitting and remembers payoff", async () => {
  const s = pick(life(), "roof:home", "roof:people", "roof:invite");
  const compare = pick(s, "roof:home", "roof:move");
  expect(compare.choice?.title).toBe("Compare homes");
  expect(act(compare, "cancelMove").home).toBe(s.home);
  const moved = act(compare, "stay");
  expect(moved.roof?.mate).toBeUndefined();
  expect(await restore(moved)).toEqual(moved);
  const flat = pick(owned(life()), "roof:home", "roof:property", "unit:repay");
  expect(flat.mortgage).toBe(0);
  expect(roofStories(flat).join()).toContain("mortgage");
  const sold = pick(flat, "roof:home", "roof:property", "unit:sell");
  expect(sold.home).toBe("Studio");
  expect(await restore(sold)).toEqual(sold);
  const together = life();
  together.dating = true;
  together.home = "Studio with " + together.people.peer.name;
  const split = pick(
    together,
    "roof:home",
    "roof:ways",
    "roof:way:party",
    "peer:breakup",
    "peer:end",
  );
  expect(split.home).toBe("Studio");
  expect(split.roof?.way).toBeUndefined();
  expect(await restore(split)).toEqual(split);
});
it("stops at prison, movements, emigration, care and sleeping rough", async () => {
  const s = pick(life(), "roof:home", "roof:ways", "roof:way:party");
  const jail = structuredClone(s);
  crime(jail).inside = { from: 32, until: 35, kind: "fraud", conduct: 40 };
  const care = structuredClone(s);
  care.age = 72;
  movePlace(care, "council");
  for (const n of [
    jail,
    care,
    pick(s, "abroad", "abroad:port", "abroad:port:adventure"),
    pick(s, "faith", "faith:do:join:cloister", "faith:poor:friend"),
    pick(s, "drift", "drift:street"),
  ]) {
    reconcileRoof(n);
    expect(actions(n)["roof:home"], n.home).toBeUndefined();
    expect(roofBirthday(n)).toBeNull();
    expect(n.roof?.way).toBeUndefined();
    const before = structuredClone(n);
    roofYear(n);
    expect(n).toEqual(before);
    expect(await restore(n)).toEqual(n);
  }
});
it("rejects corrupt records and keeps legacy saves and seed 42 quiet", async () => {
  for (const s of [life(42), act(start(9, "Jo", 18), "food")]) {
    expect(await restore(s)).toEqual(s);
    begin(s).active = true;
    for (; s.age < s.end; s.age++) expect(roofBirthday(s)).toBeNull();
  }
  const s = enter(life());
  for (const bad of [
    { step: 1 },
    { heat: 101 },
    { won: ["fake"] },
    { seen: [null] },
    { years: { party: -1 } },
    { unknown: 1 },
    { mate: { id: 12 } },
    { history: [{ key: "left", age: 85 }] },
  ]) {
    const n = structuredClone(s);
    Object.assign(n.roof!, bad);
    expect(validRoof(n)).toBe(false);
    await expect(restore(n)).rejects.toThrow();
  }
});
it("measures scenes in ordinary active and unattended lives", async () => {
  for (const active of [true, false]) {
    let years = 0,
      count = 0;
    const sets = new Set<string>();
    for (let seed = 100; seed < 124; seed++) {
      let s = life(seed, 24);
      s.cash = 900000;
      if (active) s = pick(s, "roof:home", "roof:ways", "roof:way:open");
      for (let i = 0; i < 160 && s.age < Math.min(s.end, 80); i++) {
        const id = s.choice
          ? Object.keys(s.choice.options)[
              (s.seed + i) % Object.keys(s.choice.options).length
            ]
          : "age";
        const n = act(s, id);
        expect(n, id).not.toBe(s);
        years += n.age - s.age;
        if (id.startsWith("roof:ev:")) count++;
        s = n;
      }
      sets.add(s.roof?.seen.map((x) => x.key).join() ?? "");
      expect(await restore(s)).toEqual(s);
    }
    console.log({ active, count, years, rate: count / years });
    // About three scenes a life when nobody asks, so a few lives share a short history.
    expect(sets.size).toBeGreaterThan(active ? 18 : 14);
    expect(count / years).toBeGreaterThan(active ? 0.38 : 0.05);
    expect(count / years).toBeLessThan(active ? 0.6 : 0.18);
  }
}, 60000);
it("remembers the street in an obituary", () => {
  const s = life(7, 74);
  late(s);
  begin(s).history.push({ key: "chair", age: 74 });
  expect(obituary(s)).toContain("residents’ committee");
  expect(obituary(s)).not.toContain("  ");
});

it("plays random household decisions and restores each turn", async () => {
  let state = 179;
  const draw = (n: number) => (state = (state * 48271) % 2147483647) % n;
  for (let seed = 130; seed < 142; seed++) {
    let s = life(seed);
    if (seed % 3 === 0) owned(s);
    if (seed % 4 === 0) landlord(s);
    s.cash = 280000;
    for (let i = 0; i < 75 && s.age < s.end; i++) {
      const options = s.choice?.options ?? actions(s);
      const roof = Object.keys(options).filter((k) => k.startsWith("roof:"));
      const ids = roof.length ? roof : Object.keys(options);
      const id = s.choice
        ? ids[draw(ids.length)]
        : roof.length && draw(3)
          ? "roof:home"
          : "age";
      const next = act(s, id);
      expect(next, seed + " " + id).not.toBe(s);
      expect(await restore(next)).toEqual(next);
      s = next;
    }
  }
}, 60000);
it("evicts a terrible tenant, clears a squat and brings back the old housemate only after twenty years", async () => {
  const s = pick(life(42), "roof:home", "roof:people", "roof:invite");
  s.roof!.heat = 100;
  s.roof!.way = "bad";
  const out = act(s, "age");
  expect(out.home).toBe("Temporary room");
  expect(out.roof!.mate).toBeUndefined();
  expect(await restore(out)).toEqual(out);
  out.age += 19;
  expect(fitsScene(out, "oldDoor")).toBe(false);
  out.age++;
  expect(fitsScene(out, "oldDoor")).toBe(true);
  const flat = life();
  flat.home = squat;
  begin(flat).active = true;
  while (yearRoll(flat, "roof:clear") >= 0.24) flat.seed++;
  roofYear(flat);
  expect(flat.home).toBe("Temporary room");
  expect(await restore(flat)).toEqual(flat);
});
