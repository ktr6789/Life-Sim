import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { chargeSheet } from "../src/crime/law";
import { begin as beginCrime } from "../src/crime/state";
import { electionPlan } from "../src/politics/elections";
import { lawIncome } from "../src/politics";
import { begin, primeMinister, type Politics } from "../src/politics/state";
import { plotOdds, ruleBirthday, ruleNotice, ruleYear } from "../src/rule";
import { dealOdds, hang } from "../src/rule/hung";
import { feels, openSources, reformOdds, reforms } from "../src/rule/reforms";
import { available, mole, scenePlan, scenes } from "../src/rule/scenes";
import {
  approve,
  close,
  hows,
  leaders,
  reformIds,
  take,
  type How,
  type Term,
} from "../src/rule/state";
import { validRule } from "../src/rule/validate";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, roll } from "../src/storyMix";
import { storySnapshot } from "../src/story";

function life(politics: Partial<Politics> = {}, seed = 7, age = 40): Life {
  const s = act(mixStories(start(seed, "Jo", 18)), "food");
  Object.assign(s, {
    age,
    end: 90,
    home: "Studio",
    cash: 60000,
    energy: 85,
    choice: null,
  });
  Object.assign(
    begin(s),
    {
      party: "common",
      polls: 40,
      next: 88,
      voice: 50,
      standing: 60,
      role: 1,
      best: 1,
    },
    politics,
  );
  return s;
}
function prime(
  term: Partial<Term> = {},
  politics: Partial<Politics> = {},
  seed = 7,
) {
  const s = life(
    { role: 3, power: "lead", since: 38, terms: 1, best: 4, ...politics },
    seed,
  );
  Object.assign(take(s)!, { from: 36, way: "steady" }, term);
  return s;
}
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    const offered = now.choice ? now.choice.options : actions(now);
    expect(offered["rule:" + id], id).toBeTruthy();
    const next = act(now, "rule:" + id);
    expect(next, id).not.toBe(now);
    return next;
  }, s);
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const facing = (s: Life, choice: Life["choice"]) => ({ ...s, choice });
function find<T extends Life>(
  make: (seed: number) => T,
  ok: (s: T) => boolean,
) {
  for (let seed = 1; seed < 500; seed++) {
    if (seed === 42) continue;
    const s = make(seed);
    if (ok(s)) return s;
  }
  throw Error("No seed matched");
}
const titled = (make: (seed: number) => Life, title: string) =>
  find(
    (seed) => {
      const s = make(seed);
      return facing(s, ruleBirthday(s));
    },
    (s) => s.choice?.title === title,
  );

describe("the way up", () => {
  it("wins votes with lunches, and can lose everything on the night", async () => {
    const s = life({
      role: 2,
      brief: "health",
      power: "lead",
      standing: 95,
    });
    const before = plotOdds(s);
    const fed = pick(s, "home", "go:plot", "plot:lunch");
    expect(plotOdds(fed)).toBe(before + 14);
    expect(fed.energy).toBe(s.energy - 20);
    expect(
      pick(fed, "home", "go:plot").choice!.options["rule:plot:lunch"],
    ).toBeUndefined();
    expect(await save(fed)).toEqual(fed);
    const night = (seed: number) =>
      pick({ ...fed, seed }, "home", "go:plot", "plot:strike");
    const won = find(night, primeMinister);
    expect(won.rule!.on).toBeTruthy();
    expect(won.rule!.plot).toBeUndefined();
    const lost = find(night, (x) => !primeMinister(x));
    expect(lost.politics).toMatchObject({ role: 1, standing: 71 });
    expect(await save(won)).toEqual(won);
  });
  it("catches a plotter who leaves names on a napkin", () => {
    const s = titled((seed) => {
      const x = life({}, seed);
      x.rule = {
        past: [],
        tax: 0,
        reforms: [],
        sold: [],
        deeds: [],
        plot: { votes: 30, risk: 80 },
      };
      return x;
    }, "A short meeting");
    const sorry = pick(s, "caught:sorry");
    expect(sorry.rule!.plot).toBeUndefined();
    expect(sorry.politics!.standing).toBe(50);
  });
  it("walks out with colleagues to start a party", async () => {
    const s = life({ standing: 70 });
    const out = pick(s, "home", "go:split", "split:1");
    expect(out.politics).toMatchObject({
      party: "own",
      name: "New Harbour",
      role: 3,
      roots: 10,
    });
    expect(out.cash).toBe(40000);
    expect(await save(out)).toEqual(out);
    const poor = pick({ ...s, cash: 10 }, "home", "go:split");
    expect(Object.keys(poor.choice!.options)).toEqual(["rule:home"]);
  });
});

describe("a hung parliament", () => {
  const hung = (seed: number, lead = 1, was: Politics["power"] = "none") => {
    const s = life({ role: 3, best: 3, power: was, next: 43 }, seed);
    if (was === "lead") take(s);
    s.politics!.results = [{ age: 40, share: 55, won: true }];
    hang(s, lead);
    return s;
  };
  it("comes out of a close national vote", () => {
    const s = find(
      (seed) => {
        const x = life({ role: 3, best: 3, next: 40, polls: 38 }, seed);
        return act(facing(x, electionPlan(x)), "pol:run:quiet");
      },
      (x) => !!x.rule?.hung,
    );
    expect(s.choice!.title).toBe("Nobody won");
    expect(s.politics!.next).toBe(43);
  });
  it("turns a law into a majority, or costs you the country", async () => {
    const won = find(
      (seed) => pick(hung(seed), "hung:green"),
      (x) => primeMinister(x),
    );
    expect(won.rule!.on!.partner).toEqual({ party: "green", trust: 60 });
    expect(won.politics!.laws.map((l) => l.id)).toEqual(["homes"]);
    expect(won.rule!.hung).toBeUndefined();
    expect(await save(won)).toEqual(won);
    const lost = find(
      (seed) => pick(hung(seed, -3, "lead"), "hung:alone"),
      (x) => !primeMinister(x),
    );
    expect(lost.rule!.past.at(-1)!.how).toBe("voted");
    expect(lost.politics!.power).toBe("none");
  });
  it("keeps its promise about the odds, and saves halfway", async () => {
    const s = hung(5);
    expect(await save(s)).toEqual(s);
    const shown = dealOdds(s, "party");
    let won = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const x = { ...s, seed: seed * 13 };
      if (primeMinister(act(x, "rule:hung:green"))) won++;
    }
    expect(Math.abs(won / 3 - shown)).toBeLessThan(8);
  });
  it("loses a neglected partner", () => {
    const s = titled(
      (seed) => prime({ partner: { party: "order", trust: 5 } }, {}, seed),
      "Packing",
    );
    expect(s.choice!.text).toContain(leaders.order);
    expect(pick(s, "walkout:pay").rule!.on!.partner!.trust).toBe(55);
    expect(pick(s, "walkout:alone").rule!.on!.partner).toBeUndefined();
  });
});

describe("governing", () => {
  it("gives two lives different ministers", () => {
    const names = (seed: number) =>
      Object.values(prime({}, {}, seed).rule!.on!.cabinet)
        .map((m) => m.id)
        .join();
    expect(names(7)).not.toBe(names(8));
  });
  it("moves people freely at first, and makes an enemy later", () => {
    const post = pick(prime({ from: 40 }), "home", "go:cabinet", "post:health");
    const swap = Object.keys(post.choice!.options).find((k) =>
      k.startsWith("rule:name"),
    )!;
    const early = act(post, swap);
    expect(early.rule!.on!.sacked).toEqual([]);
    const old = prime();
    const was = old.rule!.on!.cabinet.health.id;
    const open = pick(old, "home", "go:cabinet", "post:health");
    const other = Object.keys(open.choice!.options).find((k) =>
      k.startsWith("rule:name"),
    )!;
    const late = act(open, other);
    expect(late.rule!.on!.sacked).toEqual([was]);
    const again = pick(late, "home", "go:cabinet", "post:health");
    expect(
      Object.keys(again.choice!.options).some((k) => k.startsWith("rule:name")),
    ).toBe(false);
  });
  it("makes a budget a trade, and takes its tax from your own pay", () => {
    const s = prime();
    const up = pick(s, "home", "go:budget", "from:up", "spend:up:wards");
    expect(up.politics!.purse).toBe(55);
    expect(up.politics!.services).toBe(59);
    expect(lawIncome(up, 10000) - lawIncome(s, 10000)).toBe(-300);
    const cut = pick(s, "home", "go:budget", "from:cut", "spend:cut:old");
    expect(lawIncome(cut, 10000) - lawIncome(s, 10000)).toBe(300);
    expect(cut.politics!.voice).toBeGreaterThan(up.politics!.voice);
    expect(pick(up, "home").choice!.options["rule:go:budget"]).toBeUndefined();
    const sold = pick(s, "home", "go:budget", "from:ports", "spend:ports:save");
    expect(openSources(sold)).not.toContain("ports");
    expect(openSources(sold)).toContain("water");
  });
  it("changes your rent, pension, pay and prison term the year after", () => {
    const law = (id: (typeof reformIds)[number], age = 40, pay = 0) => {
      const s = prime({}, {});
      s.age = age;
      s.pay = pay;
      s.politics!.role = 0;
      delete s.rule!.on;
      const before = lawIncome(s, pay);
      s.rule!.reforms = [{ id, age: age - 1 }];
      expect(feels(s, id)).toBe(true);
      return lawIncome(s, pay) - before;
    };
    expect(law("rents")).toBe(250);
    expect(law("early", 61)).toBe(600);
    expect(law("early", 50)).toBe(0);
    expect(law("flat", 40, 9000)).toBeGreaterThan(0);
    expect(law("flat", 40, 2000)).toBeLessThan(0);
    const court = (id?: "mercy" | "stern") => {
      const s = life();
      if (id) {
        take(Object.assign(s, {}));
        s.rule = {
          past: [],
          tax: 0,
          reforms: [{ id, age: 38 }],
          sold: [],
          deeds: [],
        };
      }
      Object.assign(beginCrime(s), { case: { kind: "fraud", evidence: 90 } });
      return Number(chargeSheet(s)!.text.match(/about (\d+) year/)![1]);
    };
    expect([court("mercy"), court(), court("stern")]).toEqual([1, 3, 5]);
  });
  it("passes a law at the odds shown, and swaps it for its opposite", () => {
    const s = prime();
    const shown = reformOdds(s, "fortune", "vote");
    let won = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const x = { ...structuredClone(s), seed: seed * 17 };
      const end = pick(x, "home", "go:reform", "law:fortune").choice!;
      expect(end.options["rule:pass:fortune:vote"]).toContain(shown + "%");
      if (act(facing(x, end), "rule:pass:fortune:vote").rule!.reforms.length)
        won++;
    }
    expect(Math.abs(won / 3 - shown)).toBeLessThan(8);
    s.rule!.reforms = [{ id: "fortune", age: 38 }];
    const flat = find(
      (seed) =>
        pick(
          { ...structuredClone(s), seed },
          "home",
          "go:reform",
          "law:flat",
          "pass:flat:deals",
        ),
      (x) => x.rule!.reforms.some((r) => r.id === "flat"),
    );
    expect(flat.rule!.reforms).toContainEqual({
      id: "fortune",
      age: 38,
      gone: true,
    });
  });
  it("explains what moved your approval", () => {
    const s = prime();
    approve(s, 9, "The dam");
    approve(s, -4, "The budget");
    ruleYear(s);
    const on = s.rule!.on!;
    expect(on.mark).toBe(s.politics!.voice);
    expect(on.last!.why[0].text).toBe("The dam");
    expect(on.why).toEqual([]);
    expect(pick(s, "home").choice!.text).toContain("The dam +9");
  });
  it("finds the leak if you read the clue", () => {
    for (let seed = 1; seed < 12; seed++) {
      const s = prime({}, {}, seed);
      if (!available(s).includes("leak")) continue;
      const posts = ["treasury", "justice", "foreign"];
      const right = posts.indexOf(mole(s));
      const ask = facing(s, scenePlan(s, "leak"));
      const wrong = (right + 1) % 3;
      const loyal = (x: Life, i: number) =>
        x.rule!.on!.cabinet[posts[i] as "treasury"].loyalty;
      expect(loyal(pick(ask, "ev:leak:" + right), right)).toBeGreaterThan(
        loyal(s, right),
      );
      expect(loyal(pick(ask, "ev:leak:" + wrong), wrong)).toBeLessThan(
        loyal(s, wrong),
      );
    }
  });
  it("remembers the dam a year later", () => {
    const wet = find(
      (seed) => prime({}, {}, seed),
      (s) => roll(s.seed, "rule:dam") < 0.5 && available(s).includes("dam"),
    );
    const ending = (i: number) => {
      let s = pick(facing(wet, scenePlan(wet, "dam")), "ev:dam:" + i);
      expect(available(s)).not.toContain("damEnd");
      s = { ...s, age: 41, energy: 85 };
      const before = s.politics!.voice;
      s = pick(facing(s, scenePlan(s, "damEnd")), "ev:damEnd:0");
      return s.politics!.voice - before;
    };
    expect(ending(0)).toBeGreaterThan(0);
    expect(ending(1)).toBeLessThan(0);
  });
});

describe("how it ends", () => {
  it("is brought down by whoever stopped being loyal", async () => {
    const out = find(
      (seed) => {
        const x = prime({}, {}, seed);
        for (const m of Object.values(x.rule!.on!.cabinet)) m.loyalty = 5;
        const ask = facing(x, ruleBirthday(x));
        return ask.choice?.options["rule:knife:fight"]
          ? pick(ask, "knife:fight")
          : x;
      },
      (x) => !primeMinister(x),
    );
    expect(out.rule!.past.at(-1)).toMatchObject({ how: "knifed" });
    expect(out.politics!.chief).toBe(out.rule!.past.at(-1)!.by);
    expect(storySnapshot(out).text).toContain("held the knife");
    expect(await save(out)).toEqual(out);
  });
  it("records a lost election", () => {
    const s = find(
      (seed) => {
        const x = prime({}, { voice: 5, polls: 12, next: 40 }, seed);
        return act(facing(x, electionPlan(x)), "pol:run:quiet");
      },
      (x) => !x.rule!.on,
    );
    expect(s.rule!.past.at(-1)!.how).toBe("voted");
  });
  it("lets you leave, choose who follows and build a library", async () => {
    let s = pick(prime(), "home", "go:leave", "hand:treasury");
    expect(s.rule!.past.at(-1)!.how).toBe("went");
    expect(s.politics!.chief).toBe(s.rule!.past.at(-1)!.by);
    s = pick(s, "home", "life:library");
    for (const how of ["pay", "pay", "ask"]) {
      s = { ...s, age: s.age + 1, used: [], energy: 85 };
      s = pick(s, "home", "lib:" + how);
    }
    expect(s.cash).toBe(10000);
    s = pick(s, "home", "lib:true");
    expect(s.rule!.deeds.at(-1)).toMatchObject({ key: "library", pick: 0 });
    expect(storySnapshot(s).text).toContain("room for your mistakes");
    expect(await save(s)).toEqual(s);
  });
  it("lets a strongman cancel a vote and give it back", () => {
    let s = prime();
    expect(
      pick(s, "home", "go:iron").choice!.options["rule:lever:vote"],
    ).toBeUndefined();
    for (const k of ["courts", "guard", "vote"]) {
      s = { ...s, used: [] };
      s = pick(s, "home", "go:iron", "lever:" + k);
    }
    expect(s.politics!.grip).toBe(3);
    expect(s.politics!.next).toBe(46);
    expect(s.rule!.on!.throne).toBe(40);
    const back = pick(s, "home", "go:iron", "giveback");
    expect(back.politics).toMatchObject({ grip: 0, next: 41 });
    expect(back.rule!.on).toMatchObject({ iron: [] });
    expect(back.rule!.on!.throne).toBeUndefined();
  });
  const tyrant = (seed: number, more: Partial<Term> = {}) =>
    prime(
      {
        iron: ["courts", "guard", "vote"],
        throne: 39,
        guard: 0,
        loot: 600000,
        ...more,
      },
      { grip: 3 },
      seed,
    );
  it("ends in exile, in court or with the guard back in line", async () => {
    const s = titled(tyrant, "The boots on the stairs");
    s.cash = 700000;
    const gone = pick(s, "coup:flee");
    expect(gone.rule!.past.at(-1)!.how).toBe("exiled");
    expect(gone.cash).toBe(640000);
    expect(gone.abroad!.at(-1)!.ending).toBeUndefined();
    expect(gone.politics!.role).toBe(0);
    expect(actions(gone)["rule:home"]).toBeUndefined();
    expect(await save(gone)).toEqual(gone);
    const tried = pick(s, "coup:yield");
    expect(tried.crime!.case!.kind).toBe("tyranny");
    expect(tried.choice!.options["crime:law:plead"]).toBeTruthy();
    expect(tried.rule!.past.at(-1)!.how).toBe("coup");
    expect(await save(tried)).toEqual(tried);
    // You can’t fly away from a flat you own.
    const owner = { ...s, mortgage: 0 };
    expect(ruleBirthday(owner)!.options["rule:coup:flee"]).toBeUndefined();
  });
  it("can be thrown out by the crowd through the older politics scenes", () => {
    const s = tyrant(9);
    s.choice = { title: "", text: "", options: { "pol:ev:speak": "" } };
    const out = act(s, "pol:ev:speak");
    expect(out.rule!.past.at(-1)!.how).toBe("ousted");
    expect(out.rule!.past.at(-1)!.throne).toBe(true);
  });
  it("dies in office, and gives each ending its own last line", () => {
    const s = prime({}, {}, 9);
    s.age = s.end;
    ruleYear(s);
    expect(s.rule!.past.at(-1)!.how).toBe("died");
    const lines = new Set(
      (Object.keys(hows) as How[]).map((how) => {
        const x = tyrant(9);
        close(x, how);
        return ruleNotice(x);
      }),
    );
    expect(lines.size).toBeGreaterThanOrEqual(5);
    const quiet = prime();
    close(quiet, "went");
    quiet.rule!.reforms = [{ id: "fourday", age: 39 }];
    expect(ruleNotice(quiet)).toContain(reforms.fourday.name);
  });
  it("holds an inquiry into what you took", () => {
    const s = tyrant(9);
    close(s, "handed");
    Object.assign(s.politics!, { role: 0, power: "none", grip: 0 });
    delete s.politics!.since;
    s.age = 43;
    expect(available(s)).toContain("inquiry");
    const told = pick(facing(s, scenePlan(s, "inquiry")), "ev:inquiry:0");
    expect(told.crime!.case!.kind).toBe("tyranny");
  });
});

it("never arrives uninvited in older lives or the starter life", () => {
  for (const change of [{ missing: undefined }, { seed: 42 }])
    for (let age = 40; age < 60; age++) {
      const s = { ...prime(), ...change, age };
      expect(ruleBirthday(s)).toBeNull();
    }
  const old = life({ role: 3, power: "lead", since: 38, best: 4 });
  delete old.missing;
  ruleYear(old);
  expect(old.rule).toBeUndefined();
  expect(act(old, "rule:home").rule!.on).toBeTruthy();
});

it("answers every scene, and every button on every page works", async () => {
  const wanted = new Set(Object.keys(scenes));
  const states: ((seed: number) => Life)[] = [
    (n) => prime({ way: "fixer" }, {}, n),
    (n) => prime({ way: "crusader" }, {}, n),
    (n) => prime({ way: "hammer" }, {}, n),
    (n) => prime({ throne: 39, iron: ["press", "guard"] }, { grip: 2 }, n),
    (n) => {
      const s = prime({}, {}, n);
      close(s, "knifed", "Greta Pyke");
      s.politics!.role = 0;
      return s;
    },
    (n) => {
      const s = prime({ iron: ["courts", "press"] }, {}, n);
      close(s, "exiled");
      s.politics!.role = 0;
      s.abroad = [];
      return s;
    },
  ];
  for (let seed = 1; seed < 12; seed++)
    for (const make of states) {
      const s = make(seed);
      s.dating = true;
      s.age = s.rule!.on ? 59 : 62;
      s.memories.push("child:arrival:38");
      s.rule!.sold = ["water"];
      s.rule!.reforms = [
        { id: "rents", age: 39 },
        { id: "mercy", age: 39, ...(seed % 2 ? { gone: true as const } : {}) },
        { id: "fourday", age: 39 },
      ];
      s.rule!.deeds = [
        { key: "dam", pick: seed % 3, age: 41 },
        { key: "trawler", pick: seed % 3, age: 41 },
      ];
      for (const key of available(s)) {
        wanted.delete(key);
        const ask = facing(s, scenePlan(s, key));
        expect(Object.keys(ask.choice!.options).length).toBeGreaterThan(0);
        expect(ask.choice!.text.split(" ").length, key).toBeLessThan(60);
        for (const id of Object.keys(ask.choice!.options)) {
          const next = act(ask, id);
          expect(next, id).not.toBe(ask);
          expect(next.log.length, id).toBeGreaterThan(ask.log.length);
          expect(validRule(next), id).toBe(true);
        }
      }
      // The menus, three deep.
      const visit = (x: Life, depth: number) => {
        for (const id of Object.keys(x.choice!.options)) {
          const next = act(x, id);
          expect(next, id).not.toBe(x);
          expect(validRule(next), id).toBe(true);
          if (next.choice && depth) visit(next, depth - 1);
          expect(Object.keys(x.choice!.options).length).toBeLessThanOrEqual(9);
        }
      };
      if (seed < 3) visit(act({ ...s, abroad: undefined }, "rule:home"), 1);
    }
  // These two start what the follow-ups above already answer.
  wanted.delete("dam");
  wanted.delete("trawler");
  expect([...wanted]).toEqual([]);
});

it("lets someone look at politics and walk away without joining", async () => {
  const s = life();
  delete s.politics;
  const menu = act(s, "politics");
  expect(menu.choice).toBeTruthy();
  const back = act(menu, "pol:back");
  expect(back.choice).toBeNull();
  expect(back.politics).toBeUndefined();
  expect(await save(back)).toEqual(back);
});
it("rejects damaged saves", async () => {
  const bad: ((s: Life) => void)[] = [
    (s) => (s.rule!.tax = 9),
    (s) => (s.rule!.on!.guard = 101),
    (s) => delete (s.rule!.on!.cabinet as Partial<Term["cabinet"]>).whip,
    (s) => (s.rule!.on!.cabinet.whip.id = s.rule!.on!.cabinet.health.id),
    (s) => s.rule!.deeds.push({ key: "damEnd", pick: 0, age: 40 }),
    (s) => s.rule!.deeds.push({ key: "toString", pick: 0, age: 40 }),
    (s) => (s.rule!.hung = { lead: 30, was: "none" }),
    (s) => delete s.politics,
  ];
  for (const spoil of bad) {
    const s = prime();
    expect(await save(s)).toEqual(s);
    spoil(s);
    await expect(save(s)).rejects.toThrow();
  }
});

it("plays random lives in power, saving at every step", async () => {
  const ends = new Set<string>();
  const seen = new Set<string>();
  for (let seed = 101; seed < 121; seed++) {
    let n = 0;
    const draw = (of: number) =>
      Math.floor(roll(seed * 7919 + n++, "play") * of);
    let s =
      seed % 3
        ? prime({}, { next: 60 }, seed)
        : life({ role: 3, best: 3, next: 42 }, seed);
    if (seed % 4 === 0 && s.rule?.on) delete s.rule.on.way;
    if (seed % 4 === 2 && s.rule?.on)
      for (const m of Object.values(s.rule.on.cabinet)) m.loyalty = 20;
    if (seed % 4 === 1 && s.rule?.on) {
      s.rule.on.iron = ["courts", "guard"];
      s.politics!.grip = 2;
    }
    for (let step = 0; step < 90 && s.age < s.end; step++) {
      let ids: string[];
      if (s.choice) {
        seen.add(s.choice.title);
        ids = Object.keys(s.choice.options);
        // Random people resign straight away. These ones mostly hang on.
        const stay = ids.filter(
          (k) => !/hand:|go:leave|knife:go|pol:quit|stepdown|hung:no/.test(k),
        );
        if (stay.length && draw(12)) ids = stay;
      } else
        ids =
          actions(s)["rule:home"] && draw(5) < 2
            ? ["rule:home"]
            : draw(8)
              ? ["age"]
              : ["politics", "age"];
      const id = ids[draw(ids.length)];
      const next = act(s, id);
      if (id.startsWith("rule:")) expect(next, id).not.toBe(s);
      if (next === s) s = act(s, "age");
      else s = next;
      const back = await save(s);
      expect(back, `${seed} ${s.age} ${id}`).toEqual(s);
    }
    for (const x of s.rule?.past ?? []) ends.add(x.how);
  }
  expect(ends.size).toBeGreaterThanOrEqual(4);
  expect(seen.size).toBeGreaterThan(40);
});
