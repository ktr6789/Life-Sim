import { describe, expect, it } from "vitest";
import { act, actions, netWorth, start, type Life } from "../src/life";
import { ready, present, richBirthday } from "../src/rich/events";
import { inheritRich, reconcileRich, richEstate } from "../src/rich/estate";
import { section } from "../src/rich/plan";
import { context, say, scenes } from "../src/rich/scenes";
import {
  begin,
  bent,
  deed,
  did,
  forged,
  raise,
  runningCost,
  staff,
  thingIds,
  things,
  ways,
} from "../src/rich/state";
import { richNotice, richStories } from "../src/rich/story";
import { validRich } from "../src/rich/validate";
import { richYear } from "../src/rich/year";
import { debtPlan } from "../src/lifestyle";
import { begin as startKids } from "../src/raising/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

function rich(cash = 2e7, seed = 5): Life {
  const s = act(mixStories(start((seed * 2654435761) >>> 0, "Jo", 18)), "food");
  s.age = 40;
  s.end = 90;
  s.choice = null;
  s.cash = cash;
  begin(s, netWorth(s));
  return s;
}
const press = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    const next = act(now, id);
    expect(next, id).not.toBe(now);
    return next;
  }, s);
const fill = (s: Life) => {
  for (const id of thingIds)
    s.rich!.own[id] = { since: s.age, value: things[id].price, wear: 20 };
};

describe("Filthy rich", () => {
  it("is out of sight until the money’s real", () => {
    const s = act(mixStories(start(5, "Jo", 18)), "food");
    s.age = 40;
    s.end = 90;
    s.choice = null;
    s.cash = 2000000;
    expect(actions(s)["rich:home"]).toBeUndefined();
    expect(act(s, "rich:home")).toBe(s);
    richYear(s, netWorth(s));
    expect(s.rich).toBeUndefined();
    s.cash = 4000000;
    expect(actions(s)["rich:home"]).toBe("Filthy rich");
  });
  it("counts half of a company, which is priced on one year", () => {
    const s = act(mixStories(start(5, "Jo", 18)), "food");
    Object.assign(s, { age: 40, end: 90, choice: null, cash: 0 });
    const firm: Record<string, unknown> = {
      cash: 4000000,
      debt: 0,
      profit: 0,
      stage: "private",
    };
    s.empire = { firm, assets: [], history: [], moved: 0 } as never;
    expect(netWorth(s)).toBeGreaterThanOrEqual(4000000);
    expect(actions(s)["rich:home"]).toBeUndefined();
    firm.cash = 6100000;
    expect(actions(s)["rich:home"]).toBe("Filthy rich");
  });
  it("never invites itself into an old save or the pinned life", () => {
    for (const change of [
      (s: Life) => delete s.missing,
      (s: Life) => (s.seed = 42),
    ]) {
      const s = rich();
      change(s);
      s.rich!.due = [{ key: "lunch", age: s.age }];
      expect(richBirthday(s)).toBeNull();
      delete s.rich;
      richYear(s, netWorth(s));
      expect(s.rich).toBeUndefined();
      begin(s, netWorth(s));
      expect(s.rich!.due).toEqual([]);
    }
  });
  it("counts what you own once, and charges you for it", () => {
    let s = rich();
    const before = netWorth(s);
    s = press(s, "rich:home", "rich:open:own", "rich:do:buy:island");
    expect(netWorth(s)).toBe(before);
    const cash = s.cash;
    richYear(s, netWorth(s));
    expect(s.cash).toBe(cash - runningCost(s.rich!));
    expect(runningCost(s.rich!)).toBeGreaterThan(100000);
    s = press(
      s,
      "rich:home",
      "rich:open:own",
      "rich:open:island",
      "rich:do:sell:island",
    );
    expect(netWorth(s)).toBeLessThan(before - 300000);
  });
  it("moves an idle yacht out of the empire without counting it twice", () => {
    let s = rich();
    s.empire = { assets: ["yacht"], history: [], moved: 0 } as never;
    const before = netWorth(s);
    s = press(s, "rich:home", "rich:open:own", "rich:do:wake:yacht");
    expect(netWorth(s)).toBe(before);
    expect(s.empire!.assets).toEqual([]);
    expect(section(s, "yacht")!.title).toBe("The Tax Return");
  });
  it("sells the furniture before it leaves you in debt", () => {
    const s = rich(1000);
    s.bank = undefined;
    fill(s);
    richYear(s, netWorth(s));
    expect(s.cash).toBeGreaterThanOrEqual(0);
    expect(Object.keys(s.rich!.own).length).toBeLessThan(6);
    expect(validRich(s)).toBe(true);
    s.rich!.own = {};
    s.cash = 0;
    raise(s, 5000000);
    expect(s.cash).toBe(0);
  });
  it("doesn’t let you go bankrupt with a yacht", () => {
    const s = rich(-300000);
    s.living = { ...s.living! };
    fill(s);
    expect(debtPlan(s).options["life:owe:broke"]).toBeUndefined();
    s.rich!.own = {};
    expect(debtPlan(s).options["life:owe:broke"]).toBeDefined();
  });
  it("lets you fall, and get back up", () => {
    const s = rich(4000000);
    s.rich!.posts.rooke = { since: 40, trust: 80, taken: 0 };
    s.cash = 10000;
    richYear(s, netWorth(s));
    expect(s.rich!.fell).toBe(40);
    expect(did(s.rich!, "kept:rooke")).toBeTruthy();
    expect(s.rich!.due.map((d) => d.key)).toContain("rescue");
    expect(actions(s)["rich:home"]).toBeDefined();
    s.cash = 9000000;
    richYear(s, netWorth(s));
    expect(s.rich!.fell).toBeUndefined();
    expect(did(s.rich!, "back")).toBeTruthy();
  });
  it("has an answer to everything that costs nothing", () => {
    for (const cash of [-5000, 0, 2e7]) {
      const s = rich(cash);
      fill(s);
      s.energy = 0;
      s.rich!.fund = { mission: "bees", since: 40, pot: 1, good: 10 };
      s.rich!.town = { since: 40, faith: 40 };
      s.memories.push("child:arrival:20", "child:name:Kit");
      s.memories.push("second:arrival:32", "second:name:Ola");
      startKids(s);
      expect(context(s).kid?.name).toBe("Kit");
      expect(context(s).young?.name).toBe("Ola");
      for (const key of Object.keys(scenes)) {
        const c = present(s, key);
        expect(Object.keys(c.options).length, key).toBeGreaterThan(0);
        const text = [
          c.title,
          c.text,
          ...Object.values(c.options),
          ...scenes[key].answers.flatMap((a) =>
            [a[2], a[3]?.[2]].map((l) => (l ? say(l, context(s)) : "")),
          ),
        ].join(" ");
        expect(text, key).not.toMatch(/undefined|NaN|\[object|["']/);
      }
    }
  });
  it("only promises scenes that exist", () => {
    for (const scene of Object.values(scenes))
      for (const [, fx, , bad] of scene.answers)
        for (const [key] of [...(fx.then ?? []), ...(bad?.[1].then ?? [])])
          expect(scenes[key], key).toBeDefined();
    for (const key of ["fell1", "rescue", "cutoff", "openday", "back"])
      expect(scenes[key], key).toBeDefined();
    for (const how of ["gave", "museum", "heir", "sealed", "sold"])
      for (const n of [3, 20]) expect(scenes[how + n], how + n).toBeDefined();
  });
  it("finds out about Severin and Lucian Tollemache", () => {
    const fakes = new Set<boolean>();
    const thieves = new Set<boolean>();
    for (let seed = 1; seed < 20; seed++) {
      let s = rich(2e7, seed);
      s.rich!.own.art = { since: 40, value: 1200000, wear: 0 };
      s.rich!.posts.tollemache = { since: 40, trust: 40, taken: 0 };
      fakes.add(forged(s));
      thieves.add(bent(s));
      richYear(s, netWorth(s));
      expect(s.rich!.posts.tollemache.taken > 0).toBe(bent(s));
      const fake = forged(s);
      const thief = bent(s);
      s = press(
        s,
        "rich:home",
        "rich:open:own",
        "rich:open:art",
        "rich:do:look",
      );
      expect(s.rich!.own.art!.value === 40000).toBe(fake);
      s = press(s, "rich:home", "rich:open:staff", "rich:do:audit");
      expect(!!did(s.rich!, "caught")).toBe(thief);
      if (!thief) continue;
      s = press(s, "rich:home", "rich:open:staff");
      if (s.choice!.options["rich:do:keep"]) {
        s = press(s, "rich:do:keep");
        expect(bent(s)).toBe(false);
      }
      expect(validRich(s)).toBe(true);
    }
    expect(fakes.size).toBe(2);
    expect(thieves.size).toBe(2);
  });
  it("divides what you own in a divorce, unless somebody signed", () => {
    const left = [false, true].map((signed) => {
      const prev = rich(1000000);
      fill(prev);
      if (signed) deed(prev, "prenup", prev.people.peer.name);
      const next = structuredClone(prev);
      const before = netWorth(next);
      reconcileRich(prev, next, "peer:divide");
      expect(next.cash).toBeGreaterThanOrEqual(0);
      expect(validRich(next)).toBe(true);
      return netWorth(next) / before;
    });
    expect(left[0]).toBeLessThan(0.6);
    expect(left[1]).toBeGreaterThan(0.95);
  });
  it("gives every ending its own years afterwards", () => {
    for (const [how, open] of [
      ["gave", "end"],
      ["museum", "end"],
      ["sealed", "end"],
      ["sold", "end"],
    ]) {
      let s = rich();
      fill(s);
      s.rich!.ways.recluse = 1;
      s.rich!.since = 30;
      s.rich!.ways.recluse = 6;
      s = press(s, "rich:home", "rich:open:" + open, "rich:do:" + how);
      expect(s.rich!.end!.how).toBe(how);
      expect(validRich(s)).toBe(true);
      expect(richNotice(s)).toBeTruthy();
      expect(richStories(s).length).toBeGreaterThan(1);
      if (how === "gave") {
        expect(s.cash).toBe(60000);
        expect(actions(s)["rich:home"]).toBeUndefined();
      }
      s.age += 3;
      expect(ready(s, how + "3")).toBe(true);
      expect(richBirthday(s)?.title).toBe(scenes[how + "3"].title);
    }
  });
  it("settles the will, whichever one it was", () => {
    for (const will of ["plain", "people", "town", "strake"] as const) {
      const s = rich(100);
      fill(s);
      s.rich!.posts.casimir = { since: 40, trust: 60, taken: 0 };
      s.rich!.will = will;
      s.age = s.end;
      richEstate(s);
      expect(s.rich!.own).toEqual({});
      expect(s.cash > 5000000).toBe(will === "plain" || will === "strake");
      const cash = s.cash;
      richEstate(s);
      expect(s.cash).toBe(cash);
      expect(validRich(s)).toBe(true);
    }
  });
  it("hands on a house, a grudge and the roof", () => {
    const parent = rich();
    parent.rich!.left = 4000000;
    const next = act(mixStories(start(9, "Sam", 18)), "food");
    inheritRich(parent, next);
    expect(next.rich!.source).toBe("family");
    expect(next.rich!.own.house!.value).toBe(4000000);
    expect(validRich(next)).toBe(true);
    const handed = rich();
    handed.rich!.left = 4000000;
    handed.rich!.end = { how: "heir", age: 40 };
    deed(handed, "heir", "Kit");
    const other = act(mixStories(start(9, "Sam", 18)), "food");
    const cash = other.cash;
    expect(inheritRich(handed, other).cash).toBe(cash);
  });
  it("carries on as the child, with the house or with what’s left of the money", async () => {
    for (const how of ["keep", "heir"]) {
      let s = rich();
      s.age = 60;
      s.end = 62;
      s.memories.push("child:arrival:24", "child:name:Kit");
      startKids(s);
      fill(s);
      s.rich!.due = [];
      s = press(
        s,
        "rich:home",
        "rich:open:end",
        how === "keep" ? "rich:do:will:keep" : "rich:do:heir:child",
      );
      if (how === "heir") expect(did(s.rich!, "heir")?.name).toBe("Kit");
      for (let n = 0; n < 60 && s.age < s.end; n++)
        s = press(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
      expect(s.rich!.own).toEqual({});
      expect(s.rich!.left).toBeGreaterThan(1000000);
      const next = press(s, "continueChild");
      expect(next.name).toBe("Kit");
      expect(!!next.rich?.own.house).toBe(how === "keep");
      if (how === "heir") expect(next.cash).toBeGreaterThan(1000000);
      const file = new File([await exportBackup(next)], "kit.json");
      expect(await readBackup(file)).toEqual(next);
    }
  });
  it("refuses records that don’t add up", () => {
    const wrong: ((r: NonNullable<Life["rich"]>) => void)[] = [
      (r) => (r.since = 41),
      (r) => (r.source = "toString" as never),
      (r) => (r.shine = 101),
      (r) => (r.shore = -1),
      (r) => (r.peak = NaN),
      (r) => (r.way = "saint" as never),
      (r) => (r.own.house = { since: 40, value: -1, wear: 0 }),
      (r) => ((r.own as Record<string, unknown>).zoo = {}),
      (r) => r.seen.push({ key: "nope", age: 40, answer: 0 }),
      (r) => r.seen.push({ key: "tax", age: 40, answer: 9 }),
      (r) => r.due.push(r.due[0]),
      (r) => ((r as Record<string, unknown>).more = 1),
      (r) => {
        r.end = { how: "gave", age: 40 };
        r.own.house = { since: 40, value: 1, wear: 0 };
      },
    ];
    const s = rich();
    expect(validRich(s)).toBe(true);
    for (const break_ of wrong) {
      const bad = structuredClone(s);
      break_(bad.rich!);
      expect(validRich(bad), String(break_)).toBe(false);
    }
    expect(Object.keys(ways)).toHaveLength(5);
    expect(Object.keys(staff)).toHaveLength(3);
  });
});
