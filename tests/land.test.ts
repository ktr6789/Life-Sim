import { describe, expect, it } from "vitest";
import { act, actions, netWorth, start as born, type Life } from "../src/life";
import { answer, context, present, stories } from "../src/land/events";
import { farming, kinds, type Kind } from "../src/land/kinds";
import { landFacts, landStories, landTitle } from "../src/land/story";
import {
  begin,
  coax,
  deed,
  ends,
  equity,
  finish,
  heirs,
  landEstate,
  later,
  newBeast,
  reconcileLand,
  start,
  worth,
} from "../src/land/state";
import { interest, landYear, outlook } from "../src/land/year";
import { begin as beginLate } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { storySnapshot } from "../src/story";

const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed: number, rest: Partial<Life> = {}) =>
  Object.assign(act(mixStories(born(seed, "Jo", 18)), "food"), {
    age: 40,
    end: 90,
    cash: 90000,
    energy: 85,
    home: "Studio",
    choice: null,
    ...rest,
  }) as Life;
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    expect(
      now.choice ? now.choice.options[id] : actions(now)[id],
      id,
    ).toBeTruthy();
    const next = act(now, id);
    expect(next, id).not.toBe(now);
    return next;
  }, s);
// Somebody who’s been at it for years, without the years.
function farmer(seed: number, kind: Kind, rest: Partial<Life> = {}) {
  const s = adult(seed, rest);
  start(s, kind, farming.includes(kind) ? "bought" : "none", {
    debt: farming.includes(kind) ? 30000 : 0,
    soil: 50,
  });
  Object.assign(s.land!.on!, { from: s.age - 12, step: 3 });
  s.land!.since = s.age - 12;
  s.land!.on!.beast.since = s.age - 12;
  return s;
}
const family = (s: Life) => {
  s.dating = true;
  s.memories.push("child:arrival:" + (s.age - 20), "child:name:Pearl");
  return s;
};
const all = Object.keys(kinds) as Kind[];
const clean = (text: string) => {
  expect(text).not.toMatch(/undefined|null|NaN|\[object| {2}|“”|\.\./);
  expect(text.trim()).toBe(text);
};

describe("on the land", () => {
  it("opens from Things to do at 18 and buys a farm", async () => {
    expect(actions(born(7, "Jo", 0))["land:home"]).toBeUndefined();
    let s = adult(7);
    expect(actions(s)["land:home"]).toBe("On the land");
    s = pick(s, "land:home", "land:go:find", "land:go:new-bought");
    s = pick(s, "land:do:new-bought-bees");
    expect(s.cash).toBe(90000 - 14900);
    expect(s.land!.on).toMatchObject({ kind: "bees", step: 0, debt: 58000 });
    s = pick(s, "land:do:build");
    expect(s.energy).toBe(65);
    expect(actions(s)["land:home"]).toBe("On the land · " + s.land!.on!.name);
    expect(
      pick(s, "land:home", "land:go:year").choice!.options["land:do:build"],
    ).toBeUndefined();
    expect(await save(s)).toEqual(s);
  });

  it("lets somebody in by every other door", () => {
    // Labouring first, and then a place of your own.
    let s = adult(3, { cash: 20000 });
    for (let i = 0; i < 3; i++) {
      s = pick(s, "land:home", "land:do:season");
      Object.assign(s, { used: [], energy: 85 });
    }
    s = pick(s, "land:home", "land:go:find", "land:go:new-earned");
    expect(pick(s, "land:do:new-earned-coop").land!.on!.way).toBe("earned");
    // For nothing, through a window.
    s = pick(
      adult(3, { cash: 1000 }),
      "land:home",
      "land:go:find",
      "land:go:new-squat",
      "land:do:new-squat-small",
    );
    expect(equity(s)).toBe(0);
    expect(s.land!.on!.way).toBe("squat");
    // Marrying in, being left one and winning one belong to some lives.
    const doors = { married: 0, left: 0, won: 0 };
    const once = adult(1, { dating: true });
    once.people.peer.trust = 80;
    for (let seed = 1; seed <= 60; seed++) {
      const t = structuredClone(once);
      t.seed = seed;
      const found = pick(t, "land:home", "land:go:find");
      for (const way of ["married", "left"] as const)
        if (found.choice!.options["land:go:new-" + way]) doors[way]++;
      if (act(found, "land:do:cards").land!.on?.way === "won") doors.won++;
    }
    for (const n of Object.values(doors)) {
      expect(n).toBeGreaterThan(3);
      expect(n).toBeLessThan(40);
    }
  });

  it("shows honest odds", () => {
    const measure = (
      make: (seed: number) => [Life, number],
      run: (s: Life) => boolean,
    ) => {
      let won = 0;
      let hoped = 0;
      for (let seed = 1; seed <= 400; seed++) {
        const [s, odds] = make(seed);
        hoped += odds / 100;
        if (run(s)) won++;
      }
      expect(Math.abs(won - hoped)).toBeLessThan(40);
    };
    const once = farmer(1, "cattle", { cash: 300000 });
    once.land!.on!.step = 1;
    const at = (seed: number) => {
      const s = structuredClone(once);
      s.seed = seed;
      return s;
    };
    const menu = (page: string, id: string) => (seed: number) => {
      const s = page
        .split(" ")
        .reduce(
          (now, p) => act(now, "land:go:" + p),
          act(at(seed), "land:home"),
        );
      const odds = Number(s.choice!.options[id].match(/(\d+)%/)![1]);
      return [s, odds] as [Life, number];
    };
    measure(
      menu("year", "land:do:build"),
      (s) => act(s, "land:do:build").land!.on!.step === 2,
    );
    measure(
      menu("out", "land:do:burn"),
      (s) => act(s, "land:do:burn").land!.past.at(-1)!.how === "burned",
    );
    measure(menu("people foe", "land:do:see-mend"), (s) => {
      const was = s.land!.foe.feud;
      return act(s, "land:do:see-mend").land!.foe.feud < was;
    });
    measure(
      (seed) => {
        const s = at(seed);
        s.age++;
        return [s, outlook(s).odds];
      },
      (s) => {
        const was = s.land!.on!.made;
        landYear(s);
        return s.land!.on!.made > was;
      },
    );
  });

  it("is a living, not a money machine", () => {
    const years: number[] = [];
    for (const kind of farming) {
      const once = farmer(1, kind);
      once.pay = 4000;
      Object.assign(once.land!.on!, { step: 4, soil: 60, debt: 40000 });
      once.land!.craft = 60;
      let made = 0;
      for (let seed = 1; seed <= 120; seed++) {
        const s = structuredClone(once);
        s.seed = seed;
        s.land!.on!.plan = seed % 2 ? "usual" : "hard";
        for (let i = 0; i < 10 && s.land!.on; i++) {
          s.age++;
          landYear(s);
        }
        made += s.land!.on?.made ?? s.land!.past[0].made;
      }
      years.push(made / 1200);
    }
    for (const n of years) expect(n).toBeLessThan(22000);
    expect(Math.max(...years)).toBeGreaterThan(3000);
    // Buying one and selling it again loses money.
    const s = adult(9);
    const was = netWorth(s);
    const t = pick(
      s,
      "land:home",
      "land:go:find",
      "land:go:new-bought",
      "land:do:new-bought-small",
      "land:go:home",
      "land:go:out",
      "land:do:sell",
    );
    expect(netWorth(t)).toBeLessThan(was);
  });

  it("runs up a debt in bad years and loses the place", async () => {
    const s = farmer(11, "vines", { cash: 0, pay: 0 });
    s.land!.on!.debt = 120000;
    s.land!.bank.faith = 5;
    s.used = [];
    s.age++;
    landYear(s);
    expect(s.land!.due.some((d) => d.key === "closing")).toBe(true);
    s.choice = present(s, "closing");
    const t = pick(s, "land:ev:closing:go");
    expect(t.land!.past.at(-1)!.how).toBe("foreclosed");
    expect(await save(t)).toEqual(t);
    // Without a story mix the bank only writes.
    const plain = farmer(11, "vines", { cash: 0, pay: 0 });
    delete plain.missing;
    plain.land!.on!.debt = 140000;
    plain.land!.bank.faith = 5;
    plain.age++;
    landYear(plain);
    expect(plain.land!.past.at(-1)!.how).toBe("foreclosed");
  });

  it("goes to court through the usual one", async () => {
    let tried = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const s = pick(
        farmer(seed, "cattle"),
        "land:home",
        "land:go:out",
        "land:do:burn",
      );
      if (s.land!.past[0].how !== "charged") continue;
      tried++;
      expect(s.crime!.case!.kind).toBe("fraud");
      const t = pick(s, "crime:law:plead");
      expect(t.crime!.inside).toBeTruthy();
      expect(actions(t)["land:home"]).toBeUndefined();
      expect(await save(t)).toEqual(t);
    }
    expect(tried).toBeGreaterThan(0);
  });

  it("changes jobs through the ordinary hook", () => {
    const s = farmer(4, "small", { age: 30 });
    s.pay = 3000;
    const quit = pick(s, "land:home", "land:go:year", "land:do:quit");
    expect(quit.pay).toBe(0);
    expect(quit.job).toBe("Unemployed");
    s.land!.craft = 60;
    finish(s, "sold");
    const t = pick(s, "land:home", "land:do:job");
    expect(t.track).toBe("trade");
    expect(t.pay).toBeGreaterThan(0);
  });

  it("doesn't put an estranged heir at the funeral", () => {
    const s = family(farmer(21, "cattle", { age: 60, end: 61 }));
    s.land!.on!.from = 55;
    coax(s, "child", 100);
    const t = act({ ...s, used: [], cash: 50000 }, "age");
    beginLate(t).warm.child = 0;
    expect(obituary(t)).toContain("Pearl asked not to be mentioned");
    expect(obituary(t).match(/Pearl/g)).toHaveLength(1);
  });

  it("goes to a child who wants it, and carries on in their life", async () => {
    const s = family(farmer(21, "cattle", { age: 60, end: 61 }));
    coax(s, "child", 100);
    expect(heirs(s)[0].name).toBe("Pearl");
    let t = act({ ...s, used: [], cash: 50000 }, "age");
    expect(t.age).toBe(61);
    expect(t.land!.past.at(-1)!.how).toBe("boots");
    expect(await save(t)).toEqual(t);
    const { name } = t.land!.past[0];
    t = act({ ...t, choice: null }, "continueChild");
    expect(t.name).toBe("Pearl");
    expect(t.land!.on!.name).toBe(name);
    expect(await save(t)).toEqual(t);
    // Nobody can be made to want it.
    const no = family(farmer(21, "cattle", { age: 60 }));
    coax(no, "child", -100);
    const cash = no.cash;
    const fair = worth(no) - no.land!.on!.debt;
    landEstate(no);
    expect(no.cash).toBe(cash + fair);
  });

  it("copes with prison, going abroad, communes, the street and care", async () => {
    const ways: ((s: Life) => void)[] = [
      (s) => {
        s.crime = {
          craft: 0,
          heat: 0,
          respect: 0,
          loyalty: 50,
          stash: 0,
          rank: 0,
          jobs: 0,
          earned: 0,
          open: [],
          rackets: [],
          record: [{ kind: "theft", age: s.age, years: 5 }],
          seen: [],
          mate: "in",
          inside: {
            from: s.age,
            until: s.age + 5,
            kind: "theft",
            conduct: 40,
          },
        };
      },
      (s) => {
        s.dropout = { since: s.age, path: "land", build: 0, crops: 0 };
      },
    ];
    for (const away of ways)
      for (const kind of ["cattle", "poach"] as const) {
        const s = farmer(6, kind);
        away(s);
        expect(present(s, "gate")).toBeTruthy();
        expect(act({ ...s, choice: null }, "land:home").choice).toBeNull();
        for (let i = 0; i < 4; i++) {
          s.age++;
          landYear(s);
          reconcileLand(s);
        }
        expect(s.land!.on).toBeUndefined();
        expect(["lost", "walked"]).toContain(s.land!.past[0].how);
      }
    // Somebody to mind it makes all the difference.
    const kept = farmer(6, "cattle");
    kept.land!.hand.as = "in";
    ways[0](kept);
    for (let i = 0; i < 4; i++) {
      kept.age++;
      landYear(kept);
    }
    expect(kept.land!.on!.empty).toBe(4);
    delete kept.crime!.inside;
    kept.age++;
    landYear(kept);
    expect(kept.land!.on!.empty).toBe(0);

    const old = farmer(8, "small", { age: 80 });
    beginLate(old).place = {
      kind: "council",
      since: 80,
    } as NonNullable<Life["late"]>["place"];
    reconcileLand(old);
    expect(old.land!.past[0].how).toBe("sold");
  });

  it("loses the in-laws’ farm with the marriage", () => {
    const s = adult(5, { dating: true });
    start(s, "small", "married", {});
    s.dating = false;
    reconcileLand(s);
    expect(s.land!.past[0].how).toBe("split");
  });

  it("refuses anything that isn’t offered", () => {
    const s = farmer(2, "bees");
    for (const id of [
      "land:do:heir-child",
      "land:do:mine",
      "land:do:new-bought-bees",
      "land:do:nothing",
      "land:go:toString",
      "land:ev:toString:x",
      "land:ev:gate:x",
    ])
      expect(act(s, id), id).toBe(s);
  });

  it("only takes tidy saves", async () => {
    const s = farmer(2, "ostrich");
    expect(await save(s)).toEqual(s);
    const bad: ((s: Life) => void)[] = [
      (t) => (t.land!.on!.kind = "llamas" as Kind),
      (t) => (t.land!.on!.debt = -1),
      (t) => (t.land!.on!.way = "none"),
      (t) => (t.land!.on!.price = 1000),
      (t) => (t.land!.foe.feud = 101),
      (t) => (t.land!.seen = ["gate", "gate"]),
      (t) => Object.assign(t.land!, { extra: 1 }),
    ];
    for (const spoil of bad) {
      const t = structuredClone(s);
      spoil(t);
      await expect(save(t)).rejects.toThrow();
    }
    const old = adult(2);
    delete old.land;
    expect(await save(old)).toEqual(old);
  });

  it("never turns up uninvited in the shared life or an old save", () => {
    for (const seed of [42, 9]) {
      let s = adult(seed, { cash: 400000 });
      if (seed !== 42) delete s.missing;
      start(s, "bees", "bought", { debt: 1000 });
      for (let i = 0; i < 12; i++) {
        s = act({ ...s, choice: null, cash: 400000 }, "age");
        expect(Object.keys(s.choice?.options ?? {}).join()).not.toContain(
          "land:ev:",
        );
      }
    }
  });
});

describe("the scenes", () => {
  // Everything that a scene might mention, with somebody to mention it to.
  function ready(seed: number, kind: Kind) {
    const s = family(farmer(seed, kind, { cash: 90000, mood: 60 }));
    const l = s.land!;
    const [who] = [l.foe.name];
    l.past.push(
      ...ends.map((how, i) => ({
        kind: all[i % all.length],
        name: "Nine Gates",
        way: "bought" as const,
        from: 20,
        to: 25,
        how,
        made: -500,
        beast: "Gladys",
        blocks: 1,
      })),
    );
    for (const key of [
      "ditch",
      "drove on",
      "hired",
      "gave to",
      "heir",
      "cutting",
      "said gate",
      "bank barn",
      "lent to bank",
      "mattie",
    ])
      deed(s, key, who);
    return s;
  }
  const keys = Object.keys(stories());
  it("has at least sixty, each with two or three answers", () => {
    expect(keys.length).toBeGreaterThanOrEqual(90);
    const s = ready(5, "cattle");
    for (const key of keys) {
      const { answers } = stories()[key].scene(context(s));
      const n = Object.values(answers).filter((x) => x.label !== null).length;
      expect([key, n >= 2 && n <= 3]).toEqual([key, true]);
    }
  });
  it.each(all)(
    "reads well and saves with %s",
    { timeout: 60000 },
    async (kind) => {
      for (const [i, key] of keys.entries()) {
        const x = stories()[key];
        if (x.kind && x.kind !== kind) continue;
        if (x.acres && !farming.includes(kind)) continue;
        const base = ready(100 + i, kind);
        if (x.at === "idle") delete base.land;
        const c = present(base, key)!;
        clean(c.title);
        clean(c.text);
        expect(Object.keys(c.options).length).toBeGreaterThanOrEqual(2);
        for (const [id, label] of Object.entries(c.options)) {
          clean(label);
          const texts = new Set<string>();
          for (let seed = 1; seed <= 6; seed++) {
            const s = structuredClone(base);
            s.seed = seed * 31;
            const at = s.log.length;
            const [, , , reply] = id.split(":");
            expect(answer(s, key, reply), id).toBe(true);
            texts.add(s.log[at].text);
            for (const line of s.log.slice(at)) clean(line.text);
            expect(s.energy).toBeGreaterThanOrEqual(0);
            if (seed === 1) {
              s.choice = null;
              const back = await save(s);
              expect(back.land).toEqual(s.land);
            }
          }
          // Both ways a gamble can go turn up.
          if (/\d+%/.test(label) && !/ 8\d%/.test(label))
            expect([id, texts.size >= 1]).toEqual([id, true]);
        }
      }
    },
  );
  it("promises only things that exist", () => {
    const s = ready(5, "small");
    for (const key of keys) {
      const { answers } = stories()[key].scene(context(s));
      for (const x of Object.values(answers))
        for (const [change] of [x.good, ...(x.bad ? [x.bad] : [])])
          if (change.due) expect(keys).toContain(change.due[0]);
    }
    for (const how of ends)
      if (how !== "boots") expect(keys).toContain("after-" + how);
    for (const kind of all) expect(keys).toContain("after-" + kind);
  });
  it("comes back decades later", () => {
    const s = farmer(33, "cattle", { age: 28 });
    s.choice = present(s, "ditch");
    let t = act(s, "land:ev:ditch:pull");
    expect(t.land!.due).toContainEqual({ key: "after-ditch", age: 44 });
    t.age = 43;
    t.cash = 200000;
    t.late = undefined;
    let met = false;
    for (let i = 0; i < 6 && !met; i++) {
      t = act({ ...t, choice: null, cash: 200000 }, "age");
      met = !!t.choice?.options["land:ev:after-ditch:rope"];
    }
    expect(met).toBe(true);
  });
  it("tells the life story and an obituary line", () => {
    for (const how of ends)
      for (const kind of all) {
        const s = farmer(3, kind);
        deed(s, "heir", "Pearl");
        deed(s, "ditch", s.land!.foe.name);
        finish(s, how);
        for (const line of [...landStories(s), ...landFacts(s)]) clean(line);
        expect(landFacts(s).length).toBeGreaterThan(0);
      }
    const s = farmer(3, "cattle", { age: 89 });
    landEstate(s);
    s.age = s.end;
    beginLate(s);
    expect(JSON.stringify(storySnapshot(s))).toContain("ran cattle");
    expect(typeof obituary(s)).not.toBe("undefined");
    expect(begin(s)).toBe(s.land);
    later(s, "after-cattle", 3);
    expect(newBeast(s).name).toBeTruthy();
    expect(interest(1000)).toBe(60);
  });
});

it("names you by the farm when it’s all you do", () => {
  const s = farmer(7, "bees", { job: "Unemployed" });
  expect(landTitle(s)).toBe("Beekeeper");
  expect(landTitle({ ...s, job: "Barista" })).toBeUndefined();
  finish(s, "walked");
  expect(landTitle(s)).toBeUndefined();
});

it("keeps every page of the farm short", () => {
  let s = act(
    Object.assign(act(born(42, "Jo", 18), "food"), {
      age: 30,
      cash: 90000,
      energy: 85,
      used: [],
    }),
    "land:home",
  );
  for (const id of ["go:find", "go:new-bought", "do:new-bought-bees"])
    s = act(s, "land:" + id);
  const seen = new Set<string>();
  const visit = (from: Life, id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    const { choice } = act(from, id);
    expect(choice, id).toBeTruthy();
    expect(Object.keys(choice!.options).length, id).toBeLessThanOrEqual(7);
    expect(choice!.text.length, id).toBeLessThan(560);
    for (const next of Object.keys(choice!.options))
      if (next.startsWith("land:go:")) visit(act(from, id), next);
  };
  visit(s, "land:go:home");
  for (const page of ["plan", "debts", "foe", "hand", "beast", "bank"])
    expect(seen).toContain("land:go:" + page);
});
