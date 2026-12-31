import { describe, expect, it } from "vitest";
import {
  act,
  actions,
  display,
  monthlyBalance,
  netWorth,
  start,
  type Life,
} from "../src/life";
import { answer, nightBirthday, present, ready } from "../src/nights/events";
import { scenes } from "../src/nights/scenes";
import {
  aliases,
  clients,
  finish,
  kindIds,
  later,
  nightIncome,
  projectIds,
  ruleIds,
  rules,
  setWage,
  whys,
  type Kind,
} from "../src/nights/state";
import { nightNotice, nightStories } from "../src/nights/story";
import { nightYear } from "../src/nights/year";
import { freeze, learn, nameOf } from "../src/nights/who";
import { begin as raise } from "../src/raising/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { storySnapshot } from "../src/story";
import { validNights } from "../src/nights/validate";

const adult = (seed = 77, age = 24): Life =>
  Object.assign(mixStories(act(start(seed, "Jo", 18), "food")), {
    age,
    cash: 50000,
    energy: 100,
    nsfw: true,
    choice: null,
  });
const go = (s: Life, ...ids: string[]) =>
  ids.reduce((life, id) => {
    const next = act(life, id);
    expect(next, id).not.toBe(life);
    return next;
  }, s);
const begin = (kind: Kind = "floor", s = adult()) =>
  go(
    s,
    "nights:home",
    "nights:start:" + kind,
    `nights:why:${kind}:curious`,
    `nights:as:${kind}:curious:tuesday`,
  );
const reload = async (s: Life) => {
  const back = await readBackup(new File([await exportBackup(s)], "jo.json"));
  expect(back).toEqual(s);
};
// Everything a screen would show.
const shown = (s: Life) =>
  [
    ...s.log.map((e) => display(e, s.nsfw)),
    s.choice?.title,
    s.choice?.text,
    ...Object.values(s.choice?.options ?? {}),
    ...Object.values(actions(s)),
    storySnapshot(s).text,
  ].join("\n");
const telling =
  /Nightjar|Ludmila|Miss Tuesday|subscri|stage|agency|switchboard|night(s|jar)\b|Tranter|client|Contessa/i;

describe("taking it up", () => {
  it("needs the switch, and somebody of 21", () => {
    expect(actions(adult())["nights:home"]).toBe("Working nights");
    expect(actions(adult(77, 20))["nights:home"]).toBeUndefined();
    const off = Object.assign(adult(), { nsfw: false });
    expect(actions(off)["nights:home"]).toBeUndefined();
    expect(act(off, "nights:start:floor")).toBe(off);
    expect(act(off, "nights:as:floor:curious:tuesday")).toBe(off);
    const young = adult(77, 20);
    expect(act(young, "nights:as:floor:curious:tuesday")).toBe(young);
  });
  it("offers five kinds of work that pay differently", async () => {
    const pay = new Set<number>();
    for (const kind of kindIds) {
      const s = begin(kind);
      expect(s.nights?.kind).toBe(kind);
      pay.add(s.nights!.wage);
      await reload(s);
    }
    expect(pay.size).toBe(5);
    expect(begin("house").cash).toBe(10000);
    const poor = Object.assign(adult(), { cash: 100 });
    expect(act(poor, "nights:start:house")).toBe(poor);
  });
  it("does nothing to a life that never takes it up", () => {
    const s = adult();
    nightYear(s);
    expect(nightBirthday(s)).toBeNull();
    expect(nightIncome(s)).toBe(0);
    expect(nightStories(s)).toEqual([]);
    expect(validNights(s)).toBe(true);
  });
  it("brings nothing uninvited in old lives or seed 42", () => {
    for (const s of [begin("floor", adult(42)), begin()]) {
      if (s.seed !== 42) delete s.missing;
      for (s.age = 25; s.age < 60; s.age++) expect(nightBirthday(s)).toBeNull();
    }
  });
});

describe("the job", () => {
  it("counts in the budget, and rules cost pay", () => {
    let s = begin("line");
    const before = s.nights!.wage;
    expect(nightIncome(s)).toBe(before);
    const without = structuredClone(s);
    without.nights!.wage = 0;
    expect(monthlyBalance(s) - monthlyBalance(without)).toBe(before);
    s = go(s, "nights:home", "nights:open:rules");
    for (const id of ruleIds) s = go(s, "nights:do:rule:" + id);
    expect(Object.keys(s.nights!.rules)).toHaveLength(ruleIds.length);
    expect(s.nights!.wage).toBeLessThan(before);
    s = go(s, "nights:do:rule:clock");
    expect(s.nights!.rules.clock).toBeUndefined();
  });
  it("charges for keeping a rule and for bending one", () => {
    for (const id of ruleIds) {
      const s = begin();
      s.nights!.rules[id] = { since: 24, kept: 0, broke: 0 };
      s.choice = present(s, "push:" + id);
      const [keep, bend, cross] = Object.keys(s.choice!.options);
      expect(go(s, keep).nights!.rules[id]!.kept).toBe(1);
      expect(go(s, keep).nights!.name).toBeLessThan(s.nights!.name);
      const bent = go(s, bend);
      expect(bent.cash).toBeGreaterThan(s.cash);
      expect(bent.nights!.strain).toBeGreaterThan(s.nights!.strain);
      expect(bent.nights!.due.map((d) => d.key)).toContain("bent:" + id);
      expect(go(s, cross).nights!.rules[id]).toBeUndefined();
      s.nights!.rules[id]!.kept = 3;
      expect(ready(s, "push:" + id)).toBe(false);
    }
  });
  it("wears you out, and stops you before it breaks you", () => {
    const s = begin();
    s.nights!.hours = 3;
    s.nights!.strain = 95;
    nightYear(s);
    expect(s.nights!.hours).toBe(0);
    expect(s.nights!.due.map((d) => d.key)).toContain("burnout");
  });
  it("lets you go full time by leaving a job, and come back to one", () => {
    let s = begin();
    expect(s.pay).toBeGreaterThan(0);
    s = go(s, "nights:home", "nights:open:hours", "nights:do:hours:3");
    expect(s.pay).toBe(0);
    s.nights!.years = 2;
    s = go(s, "nights:home", "nights:open:out", "nights:do:out:truth");
    expect(s.nights!.end?.how).toBe("straight");
    expect(s.pay).toBeGreaterThan(0);
    expect(s.nights!.knows.some((k) => k.who === "boss")).toBe(true);
  });
  it("lets undeclared tax grow until it’s paid", async () => {
    let s = begin("line");
    s = go(s, "nights:home", "nights:open:money", "nights:do:books:cash");
    s.nights!.owed = 4000;
    await reload(s);
    const cash = s.cash;
    s = go(s, "nights:home", "nights:open:money", "nights:do:pay");
    expect(s.nights!.owed).toBe(0);
    expect(s.cash).toBe(cash - 4000);
  });
  it("can give everybody a co-operative, a safe flat or a new law", () => {
    for (const id of projectIds) {
      let s = begin();
      s.nights!.years = 3;
      s.nights!.mates = 90;
      s.nights!.name = 90;
      s = go(s, "nights:home", "nights:open:bigger", "nights:do:big:" + id);
      for (let i = 0; i < 60 && s.nights!.big; i++) {
        Object.assign(s, { age: s.age + 1, energy: 100, cash: 50000 });
        s.end = 200;
        s = go(s, "nights:home", "nights:open:bigger", "nights:do:step");
      }
      expect(s.nights!.deeds.map((d) => d.key)).toContain(id);
    }
  });
});

describe("who knows", () => {
  it("keeps track of people one at a time, and by how they heard", () => {
    const s = begin();
    learn(s, "friend", "told", 40);
    learn(s, "bank", "found", 40);
    expect(s.nights!.knows).toMatchObject([
      { who: "friend", how: "told", took: "well" },
      { who: "bank", how: "found" },
    ]);
    learn(s, "friend", "found");
    expect(s.nights!.knows).toHaveLength(2);
  });
  it("never includes a child who isn’t grown up", () => {
    const s = begin("floor", adult(77, 40));
    s.memories.push("child:arrival:25", "child:name:Kit");
    raise(s);
    expect(nameOf(s, "child")).toBeNull();
    s.age = 50;
    expect(nameOf(s, "child")).toBe("Kit");
  });
  it("only puts in the obituary what people already knew", () => {
    const s = begin();
    s.nights!.years = 9;
    expect(nightNotice(s)).toBeNull();
    learn(s, "bank", "found", 40);
    expect(nightNotice(s)).toBeNull();
    learn(s, "friend", "told", 40);
    expect(nightNotice(s)).toContain("knew");
    learn(s, "town", "told", 40);
    expect(nightNotice(s)).toContain("never said sorry");
  });
});

describe("every scene", () => {
  const set = (key: string, nsfw = true) => {
    const s = begin(scenes[key].on?.[0] ?? "floor");
    Object.assign(s, { age: 50, nsfw, cash: 0, energy: 0, dating: true });
    s.memories.push("child:arrival:22", "child:name:Kit");
    raise(s);
    s.nights!.held = 900;
    s.nights!.heldAt = 50;
    s.nights!.owed = 5000;
    for (const id of ruleIds)
      s.nights!.rules[id] = { since: 50, kept: 0, broke: 0 };
    return s;
  };
  it("has an answer for somebody with no money and no energy", () => {
    const stuck = Object.keys(scenes).filter(
      (key) => !Object.keys(present(set(key), key)!.options).length,
    );
    expect(stuck).toEqual([]);
  });
  it("answers, reads properly and still loads, whichever is chosen", () => {
    for (const key of Object.keys(scenes))
      scenes[key].answers.forEach((_, i) => {
        for (const nsfw of [true, false]) {
          const s = set(key, nsfw);
          if (!nsfw && !scenes[key].plain) continue;
          // There’s only one child in this family. The seeded lives cover two.
          if (key === "found:second") continue;
          Object.assign(s, { cash: 30000, energy: 100 });
          s.choice = present(s, key);
          const text = shown(s);
          expect(text, key).not.toMatch(
            /undefined|\bnull\b|NaN|\[object|\{name\}/,
          );
          if (!nsfw) expect(text, key).not.toMatch(telling);
          expect(answer(s, `nights:ev:${key}:${i}`), key + i).toBe(true);
          s.choice = null;
          expect(validNights(s), key + i).toBe(true);
          expect(s.log.every((e) => e.text.trim())).toBe(true);
          if (!nsfw) expect(shown(s)).not.toMatch(telling);
        }
      });
  });
  it("has the same number of plain answers as real ones", () => {
    for (const [key, { plain, answers }] of Object.entries(scenes))
      if (plain) {
        expect(plain.labels, key).toHaveLength(answers.length);
        if (plain.lines) expect(plain.lines).toHaveLength(answers.length);
      }
  });
  it("only promises scenes that exist and only comes back to ended ones", () => {
    for (const { answers } of Object.values(scenes))
      for (const [, fx, , bad] of answers)
        for (const [key] of [...(fx.then ?? []), ...(bad?.[1].then ?? [])])
          expect(scenes[key]?.due, key).toBe(true);
  });
});

describe("turning the switch off", () => {
  it("closes the ways in", () => {
    let s = go(adult(), "nights:home", "nights:start:floor");
    s = go(s, "toggle");
    expect(s.choice).toBeNull();
    expect(actions(s)["nights:home"]).toBeUndefined();
    expect(shown(s)).not.toMatch(telling);
  });
  it.each(kindIds)(
    "keeps money, privacy and leaving for a %s, in neutral words",
    async (kind) => {
      let s = begin(kind);
      s.age = 28;
      Object.assign(s.nights!, { years: 4, owed: 3000 });
      setWage(s);
      const wage = nightIncome(s);
      s = go(s, "nights:home", "nights:open:rules", "toggle");
      expect(s.choice).toBeNull();
      expect(nightIncome(s)).toBe(wage);
      expect(actions(s)["nights:home"]).toBe("Private work");
      s = go(s, "nights:home");
      expect(Object.keys(s.choice!.options)).toEqual([
        "nights:open:hours",
        "nights:open:work",
        "nights:open:knows",
        "nights:open:money",
        "nights:open:out",
        "nights:close",
      ]);
      for (const id of Object.keys(s.choice!.options)) {
        const page = go(s, id);
        expect(shown(page)).not.toMatch(telling);
        for (const deal of Object.keys(page.choice?.options ?? {}))
          expect(shown(go(page, deal)), deal).not.toMatch(telling);
      }
      // What it doesn’t show it doesn’t do either.
      expect(act(s, "nights:do:rule:face")).toBe(s);
      expect(act(s, "nights:do:big:law")).toBe(s);
      await reload(s);
      s = go(s, "nights:open:out");
      s = go(s, "nights:do:out:" + (kind === "house" ? "sold" : "quiet"));
      expect(s.nights!.end).toBeTruthy();
      // Still there while tax is owed, and gone once it’s paid.
      expect(actions(s)["nights:home"]).toBe("Private work");
      s = go(s, "nights:home", "nights:open:money", "nights:do:pay");
      expect(actions(s)["nights:home"]).toBeUndefined();
      expect(shown(s)).not.toMatch(telling);
      await reload(s);
      expect(shown(go(s, "toggle"))).toMatch(/Nightjar|agency|page|nights/i);
    },
  );
  it("never strands a scene that’s already open", async () => {
    for (const key of Object.keys(scenes)) {
      const s = begin(scenes[key].on?.[0] ?? "floor");
      s.nights!.held = 900;
      s.nights!.heldAt = 24;
      s.nights!.owed = 700;
      if (scenes[key].after === true) finish(s, "quiet", "You stopped.");
      s.choice = present(s, key);
      const ids = Object.keys(s.choice!.options);
      const off = go(s, "toggle");
      expect(shown(off)).not.toMatch(telling);
      if (scenes[key].plain) {
        expect(Object.keys(off.choice!.options)).toEqual(ids);
        expect(Object.keys(go(off, "toggle").choice!.options)).toEqual(ids);
        for (const id of ids) go(off, id);
      } else {
        expect(off.choice).toBeNull();
        go(off, "age");
      }
    }
  });
  it("still sorts out the bank, the tax office and being worn out", () => {
    for (const key of ["frozen", "taxman", "burnout", "grey2", "leak"]) {
      const s = begin();
      s.nsfw = false;
      if (key === "frozen") freeze(s);
      if (key === "taxman") s.nights!.owed = 5000;
      later(s, key, 0);
      s.age = 25;
      const choice = nightBirthday(s);
      expect(Object.keys(choice!.options)[0], key).toBe(`nights:ev:${key}:0`);
      expect(choice!.text).not.toMatch(telling);
    }
  });
  it("shows only essential scenes, and none of the rest", () => {
    for (let age = 24; age < 60; age++) {
      const s = begin("floor", adult(9091, 24));
      s.nsfw = false;
      s.nights!.due = [];
      s.age = age;
      expect(nightBirthday(s)).toBeNull();
    }
  });
  it("keeps a second, plain version of a finished life", () => {
    let s = begin();
    s.nights!.years = 6;
    const kept = storySnapshot(s);
    expect(kept.text).toMatch(telling);
    expect(kept.plain).toContain("private work");
    expect(kept.plain).not.toMatch(telling);
    s = go(s, "toggle");
    expect(storySnapshot(s).plain).toBeUndefined();
  });
});

describe("saving", () => {
  it("loads a life from before this, and refuses nonsense", async () => {
    await reload(adult());
    const s = begin("company");
    for (const bad of [
      { from: 20 },
      { hours: 4 },
      { wage: 1.5 },
      { strain: 101 },
      { held: 10 },
      { book: ["thursday", "thursday"] },
      { kind: "toString" },
      { rules: { sleep: { since: 24, kept: 0, broke: 0 } } },
      { due: [{ key: "nobody", age: 30 }] },
      { extra: 1 },
    ])
      expect(
        validNights({ ...s, nights: { ...s.nights, ...bad } } as Life),
        JSON.stringify(bad),
      ).toBe(false);
  });
  it("counts what the bank’s holding, and the building", () => {
    const s = begin();
    const worth = netWorth(s);
    freeze(s);
    expect(s.nights!.held).toBeGreaterThan(0);
    expect(netWorth(s)).toBe(worth);
    s.age = s.end;
    const held = s.nights!.held;
    const cash = s.cash;
    nightYear(s);
    expect(s.cash).toBe(cash + held);
    expect(validNights(s)).toBe(true);
  });
  it("uses words that exist for everything on offer", () => {
    for (const list of [aliases, whys, rules, clients])
      expect(Object.keys(list).length).toBeGreaterThan(3);
  });
});
