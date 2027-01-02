import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { awardGroups } from "../src/awards";
import { fashionBirthday } from "../src/fashion";
import { choose, scenePage } from "../src/fashion/plan";
import { fits, scenes } from "../src/fashion/scenes";
import {
  cast,
  crooked,
  ends,
  fashionYear,
  lookIds,
  muse,
  street,
  taste,
  wanted,
  type Fashion,
  type Label,
  type Model,
} from "../src/fashion/state";
import { validFashion } from "../src/fashion/validate";
import { begin as growOld } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, roll } from "../src/storyMix";
import { storySnapshot } from "../src/story";

const life = (seed: number, rest: Partial<Life> = {}): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  age: 30,
  end: 90,
  energy: 100,
  cash: 60000,
  choice: null,
  ...rest,
});
const model = (rest: Partial<Model> = {}): Model => ({
  agency: "none",
  book: 50,
  debt: 0,
  rules: [],
  on: true,
  ...rest,
});
const label = (rest: Partial<Label> = {}): Label => ({
  title: "own",
  from: 25,
  factory: "boyle",
  seasons: 0,
  hits: 0,
  owing: false,
  ...rest,
});
const fashion = (rest: Partial<Fashion> = {}): Fashion => ({
  from: 20,
  craft: 40,
  name: 40,
  ties: { agent: 50, rival: 50, cutter: 50, critic: 50, partner: 50, muse: 50 },
  exits: [],
  deeds: [],
  ...rest,
});
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "f.json"));
function press(s: Life, ...keys: string[]) {
  for (const key of keys) {
    const next = act(s, "fashion:" + key);
    expect(next !== s, `${key} on ${s.choice?.title}`).toBe(true);
    s = next;
  }
  return s;
}
const options = (s: Life, ...keys: string[]) =>
  press(s, "home", ...keys).choice!.options;
const seeded = (
  test: (s: Life) => unknown,
  make: (seed: number) => Life = life,
) => {
  for (let seed = 1; seed < 4000; seed++) {
    const s = make(seed);
    if (test(s)) return s;
  }
  throw Error("No life like that");
};
const earned = (s: Life, id: string) =>
  !!awardGroups
    .flatMap((g) => g.awards)
    .find((a) => a.id === id)!
    .earned(s);

it("opens at 18, costs nothing to look at, and always lets you out", () => {
  expect(actions(life(7, { age: 17 }))["fashion:home"]).toBeUndefined();
  const s = life(7, { age: 18 });
  expect(actions(s)["fashion:home"]).toBe("Fashion");
  const out = press(s, "home", "go:model", "go:agency", "go:model", "go:home");
  expect(
    press(out, "go:sew", "go:place", "go:sew", "go:home", "close"),
  ).toEqual(s);
  for (const away of [
    { crime: { inside: {} } },
    { sea: { away: 18 } },
    { orbit: { aboard: {} } },
  ] as unknown as Partial<Life>[])
    expect(act({ ...s, ...away }, "fashion:home")).toMatchObject({
      choice: null,
    });
});

it("takes one job a year, pays what it said, and hides what you can’t manage", async () => {
  let s = press(life(7), "home", "go:model");
  expect(s.choice!.options["fashion:job:runway"]).toBeUndefined();
  const before = s.cash;
  s = press(s, "job:book");
  expect(s.cash - before).toBe(2400);
  expect(s.energy).toBe(85);
  expect(s.fashion!.model!.book).toBe(5);
  expect(await save(s)).toEqual(s);
  expect(Object.keys(options(s, "go:model")).join()).not.toContain("job");
  expect(
    Object.keys(options(life(7, { energy: 12 }), "go:model")).filter((k) =>
      k.includes("job"),
    ),
  ).toEqual(["fashion:job:call"]);
  expect(
    options(life(7, { cash: 100 }), "go:sew", "go:place"),
  ).not.toHaveProperty("fashion:place:stall");
});

it("remembers what you won’t do, and it costs you odds and not money", () => {
  const s = life(7, { fashion: fashion({ model: model() }) });
  const odds = (x: Life) =>
    Number(/(\d+)%/.exec(options(x, "go:model")["fashion:job:call"])![1]);
  const ruled = press(
    s,
    "home",
    "go:model",
    "go:rules",
    "rule:body",
    "rule:paid",
    "go:model",
  );
  expect(ruled.fashion!.model!.rules).toEqual(["body", "paid"]);
  expect(odds({ ...ruled, choice: null })).toBe(odds(s) - 6);
  expect(press(ruled, "go:rules", "rule:body").fashion!.model!.rules).toEqual([
    "paid",
  ]);
});

it("makes the crooked agency easy to join and dear to leave", () => {
  let s = press(
    life(7, { cash: 2000 }),
    "home",
    "go:model",
    "go:agency",
    "glass",
  );
  expect(s.fashion!.model).toMatchObject({ agency: "glass", debt: 900 });
  for (let n = 0; n < 3; n++) {
    s.age++;
    fashionYear(s);
  }
  expect(s.fashion!.model!.debt).toBe(3000);
  const agency = options(s, "go:model", "go:agency");
  expect(agency["fashion:payoff"]).toBeUndefined();
  s.fashion!.model!.book = 50;
  const left = press(s, "home", "go:model", "go:agency", "bolt");
  expect(left.fashion!.model).toMatchObject({
    agency: "none",
    debt: 0,
    book: 30,
  });
  const rich = { ...s, cash: 5000 };
  const paid = press(rich, "home", "go:model", "go:agency", "payoff");
  expect(paid.cash).toBe(2000);
  expect(paid.fashion!.model!.book).toBe(50);
});

it("rings less from 32, drops you when the book’s empty, and starts again at 45", () => {
  const s = life(7, {
    age: 31,
    fashion: fashion({ model: model({ agency: "larch", book: 40, last: 31 }) }),
  });
  while (s.age < 44) {
    s.age++;
    fashionYear(s);
  }
  expect(s.fashion!.exits.map((e) => e.how)).toEqual(["dropped"]);
  expect(s.fashion!.model).toMatchObject({ agency: "none", book: 0, on: true });
  s.fashion!.model!.book = 10;
  s.fashion!.model!.last = 44;
  s.age++;
  fashionYear(s);
  expect(s.fashion!.model!.book).toBe(25);
});

it("reads the year off a bus that’s right two times in three, and a muse who always is", () => {
  let right = 0;
  for (let seed = 1; seed <= 600; seed++) {
    const s = life(7, { seed });
    expect(lookIds).toContain(street(s));
    right += Number(street(s) === wanted(s));
  }
  expect(right / 600).toBeGreaterThan(0.6);
  expect(right / 600).toBeLessThan(0.74);
  const s = seeded(
    (x) => street(x) !== wanted(x),
    (seed) => life(seed, { fashion: fashion({ label: label() }) }),
  );
  const bus = press(s, "home", "go:label", "go:rail").choice!.text;
  s.fashion!.deeds.push({ key: "ask", age: 29, answer: 0 });
  s.fashion!.ties.muse = 80;
  expect(muse(s)).toBe(true);
  expect(press(s, "home", "go:label", "go:rail").choice!.text).not.toBe(bus);
});

it("pays for reading the year, charges for misreading it, and only once a year", async () => {
  const s = life(7, { fashion: fashion({ label: label() }) });
  const good = wanted(s),
    bad = lookIds.find((l) => l !== good)!;
  const made = (look: string) =>
    press(
      s,
      "home",
      "go:label",
      "go:rail",
      "go:run-" + look,
      `make:${look}:full`,
    );
  const hit = made(good),
    miss = made(bad);
  const [, worth] = /worth \$([\d,]+)/.exec(
    options(s, "go:label", "go:rail", "go:run-" + good)[
      `fashion:make:${good}:full`
    ],
  )!;
  expect(hit.cash - s.cash).toBe(Number(worth.replace(",", "")) - 10000);
  expect(miss.cash - s.cash).toBe(-5000);
  expect(hit.fashion!.name).toBeGreaterThan(miss.fashion!.name);
  expect(hit.fashion!.label).toMatchObject({ seasons: 1, hits: 1 });
  expect(options(hit, "go:label")["fashion:go:rail"]).toBeUndefined();
  expect(await save(miss)).toEqual(miss);
  const cheap = press(s, "home", "go:label", "go:factory", "factory:unit");
  expect(
    options({ ...cheap, choice: null }, "go:label", "go:rail", "go:run-own")[
      "fashion:make:own:full"
    ],
  ).toContain("$6,000");
});

it("can set the fashion, or steal it and be seen doing it", () => {
  const ready = (seed: number) =>
    life(seed, {
      fashion: fashion({
        craft: 100,
        name: 50,
        label: label({
          seasons: 1,
          last: {
            age: 28,
            look: "coats",
            size: "small",
            way: "read",
            hit: false,
          },
        }),
      }),
    });
  const go = (s: Life, way: string) =>
    press(
      s,
      "home",
      "go:label",
      "go:rail",
      "go:run-" + way,
      `make:${way}:full`,
    );
  const set = seeded((s) => go(s, "own").fashion!.deeds.length, ready);
  expect(earned(go(set, "own"), "everywhere")).toBe(true);
  const seen = seeded((s) => go(s, "copy").fashion!.ties.critic < 50, ready);
  const copied = go(seen, "copy").fashion!;
  expect(copied.ties.rival).toBe(25);
  expect(copied.deeds.map((d) => d.key)).toEqual(["copy"]);
});

it("gives one life an honest partner and another a thief", async () => {
  const owner = (seed: number) =>
    life(seed, {
      fashion: fashion({ label: label({ partner: { from: 25, skim: 0 } }) }),
    });
  for (const thief of [true, false]) {
    let s = seeded((x) => crooked(x) === thief, owner);
    const good = wanted(s);
    s = press(
      s,
      "home",
      "go:label",
      "go:rail",
      "go:run-" + good,
      `make:${good}:full`,
    );
    const p = s.fashion!.label!.partner!;
    expect(p.skim > 0).toBe(thief);
    const look = press(s, "home", "go:label", "go:partner", "books");
    expect(look.choice?.title).toBe(
      thief ? "Thread, miscellaneous" : undefined,
    );
    if (!thief) {
      expect(look.fashion!.ties.partner).toBe(30);
      expect(look.fashion!.label!.partner!.checked).toBe(30);
      look.age++;
      const again = press(look, "home", "go:label", "go:partner", "books");
      expect(again.fashion!.label!.partner).toBeUndefined();
      continue;
    }
    expect(await save(look)).toEqual(look);
    const back = press(look, "scene:ledger:0");
    expect(back.cash - look.cash).toBe(Math.floor(p.skim / 2));
    expect(back.fashion!.label!.partner).toBeUndefined();
    const half = press(look, "scene:ledger:2");
    expect(half.crime!.open.map((o) => o.kind)).toEqual(["fraud"]);
    expect(half.fashion!.label!.partner).toBeDefined();
    // Left alone for long enough, they go.
    const gone = structuredClone(s);
    let years = 0;
    while (gone.fashion!.label!.partner && years++ < 40) {
      gone.cash = 60000;
      gone.age++;
      fashionYear(gone);
    }
    expect(gone.fashion!.exits.map((e) => e.how)).toEqual(["fled"]);
    expect(gone.fashion!.label).toBeDefined();
  }
});

it("can end an arrangement with the partner in an ordinary criminal trial", () => {
  const guilty = (seed: number) => {
    const s = life(seed, {
      fashion: fashion({
        label: label({ partner: { from: 20, skim: 9000 } }),
        deeds: [{ key: "ledger", age: 24, answer: 2 }],
      }),
    });
    return { ...s, choice: scenePage(s, "audit") };
  };
  const results = new Set<string>();
  for (let seed = 1; seed < 30; seed++) {
    const s = press(guilty(seed), "scene:audit:1");
    expect(s.fashion!.label!.partner).toBeUndefined();
    results.add(s.choice?.title ?? "walked");
    expect(!!s.crime?.case).toBe(!!s.choice);
  }
  expect([...results].sort()).toEqual(["Interview room two", "walked"]);
});

it("sells your name, keeps you from using it, and sells it back for less each year", async () => {
  const s = life(7, {
    fashion: fashion({
      name: 60,
      label: label({
        seasons: 3,
        hits: 1,
        last: { age: 29, look: "coats", size: "full", way: "read", hit: true },
      }),
    }),
  });
  const sold = press(s, "home", "go:ways", "go:sell", "sell");
  expect(sold.cash - s.cash).toBe(400000);
  expect(sold.fashion!.label).toBeUndefined();
  const names = Object.keys(options(sold, "go:sew", "go:found"));
  expect(names).toContain("fashion:open:nobody:alone");
  expect(names.some((n) => n.includes(":own:"))).toBe(false);
  expect(options(sold, "go:ways")["fashion:buyback"]).toBeUndefined();
  const later = { ...sold, age: 33 },
    muchLater = { ...sold, age: 39 };
  const ask = (x: Life) =>
    Number(
      /\$([\d,]+)/
        .exec(options(x, "go:ways")["fashion:buyback"])![1]
        .replace(/,/g, ""),
    );
  expect(ask(muchLater)).toBeLessThan(ask(later));
  const other = press(
    muchLater,
    "home",
    "go:sew",
    "go:found",
    "open:nobody:alone",
  );
  const back = press(other, "home", "go:ways", "buyback");
  expect(back.fashion!.label!.title).toBe("own");
  expect(earned(back, "ownname")).toBe(true);
  expect(earned(sold, "ownname")).toBe(false);
  expect(await save(back)).toEqual(back);
  const fakes = press(muchLater, "home", "go:ways", "fakes");
  expect(earned(fakes, "genuine")).toBe(true);
  expect(Object.keys(options(fakes))).toEqual([
    "fashion:again",
    "fashion:close",
  ]);
  expect(press(fakes, "home", "again").fashion!.end).toBeUndefined();
});

it("goes broke after two years in the red, with a warning first", () => {
  const s = life(7, { cash: -500, fashion: fashion({ label: label() }) });
  s.age++;
  fashionYear(s);
  expect(s.fashion!.label!.owing).toBe(true);
  const saved = { ...structuredClone(s), cash: 50000 };
  s.age++;
  fashionYear(s);
  expect(s.fashion!.label).toBeUndefined();
  expect(s.fashion!.exits[0].how).toBe("broke");
  saved.age++;
  fashionYear(saved);
  expect(saved.fashion!.label!.owing).toBe(false);
});

// Lives in which each scene could turn up, whatever it needs to have happened first.
function setting(key: string, seed: number): Life {
  const q = scenes[key];
  const worked = {
    age: key === "blackout" || key === "goat" || key === "shoes" ? 60 : 59,
    look: "coats",
    size: "show",
    way: "read",
    hit: key !== "reviewed",
  } as const;
  const before = q.after
    ? [{ key: q.after[0], age: 60 - q.after[1], answer: q.after[2] ?? 0 }]
    : key === "rivals"
      ? [
          { key: "stairs", age: 30, answer: 0 },
          { key: "cancelled", age: 41, answer: 0 },
        ]
      : key === "drawer"
        ? [{ key: "seams", age: 30, answer: 0 }]
        : [];
  const s = life(seed, {
    age: 60,
    dating: true,
    press: undefined,
    fashion: fashion({
      name: 45,
      model: model({
        agency: key === "bill" ? "glass" : "larch",
        debt: key === "bill" ? 2000 : 0,
      }),
      place: key === "credit" ? "house" : "stall",
      label: label({
        from: 30,
        seasons: 4,
        hits: 2,
        factory: ["unit9", "door"].includes(key) ? "unit" : "boyle",
        last: { ...worked },
        partner: { from: 30, skim: 5000 },
      }),
      deeds: before,
    }),
  });
  const f = s.fashion!;
  if (["credit", "daughter", "shoulders"].includes(key)) delete f.label;
  if (key === "daughter") f.ties.agent = 80;
  if (key === "card") s.age = 36;
  if (key === "card") {
    f.label!.last!.age = 35;
  }
  if (["mats", "cushion", "charity"].includes(key)) {
    delete f.label;
    f.sold = { age: 50, price: 200000 };
    f.exits = [{ how: "sold", age: 50 }];
  }
  if (key === "drawer") {
    s.age = 63;
    f.ties.cutter = 80;
  }
  return s;
}

it("plays every answer to every scene, and every state it leaves can be saved", async () => {
  for (const key of Object.keys(scenes)) {
    let s = setting(key, 11);
    if (key === "ledger")
      s = seeded(
        (x) => crooked(x),
        (n) => setting(key, n),
      );
    expect(fits(s, key), key).toBe(true);
    for (const answered of scenes[key].after?.[2] === undefined &&
    scenes[key].after
      ? [0, 1]
      : [scenes[key].after?.[2] ?? 0]) {
      if (scenes[key].after) s.fashion!.deeds[0].answer = answered;
      const choice = scenePage(s, key);
      expect(
        choice.text.split(/\s+/).length,
        `${key}: ${choice.text}`,
      ).toBeLessThanOrEqual(52);
      // Somebody with nothing left can still answer.
      const poor = scenePage({ ...s, cash: -900, energy: 0 }, key);
      expect(Object.keys(poor.options).length, key).toBeGreaterThan(0);
      const open = { ...s, choice };
      expect(await save(open)).toEqual(open);
      for (const id of Object.keys(choice.options))
        for (const seed of [s.seed, s.seed + 1, s.seed + 2]) {
          const next = act({ ...open, seed }, id);
          // Another seed may have an honest partner, and then there’s nothing to find.
          if (key === "ledger" && seed !== s.seed) continue;
          expect(next.fashion!.deeds.at(-1), id).toMatchObject({ key });
          expect(next.log.length).toBeGreaterThan(open.log.length);
          expect(await save(next), id).toEqual(next);
          expect(act({ ...next, choice }, id).fashion).toEqual(next.fashion);
        }
    }
  }
});

it("never leaves a pressured model with only a yes, and a kind answer costs no health", () => {
  const s = setting("measure", 11);
  for (const id of Object.keys(scenePage(s, "measure").options)) {
    const next = act({ ...s, choice: scenePage(s, "measure") }, id);
    expect(next.fitness).toBe(s.fitness);
    expect(next.mood).toBeGreaterThanOrEqual(s.mood);
    expect(next.fashion!.ties.agent).toBeGreaterThanOrEqual(50);
  }
});

it("brings people back years later according to what you did", () => {
  const wait = (answer: number) => {
    const s = life(7, {
      age: 40,
      fashion: fashion({ deeds: [{ key: "stairs", age: 30, answer }] }),
    });
    expect(fits({ ...s, age: 39 }, "cancelled")).toBe(false);
    return scenePage(s, "cancelled").title;
  };
  expect(wait(0)).toBe("The other half");
  expect(wait(1)).toBe("It’s been cancelled");
});

it("only calls uninvited on lives with a story mix, and never in the first life", () => {
  let calls = 0;
  for (let seed = 1; seed < 300; seed++) {
    const s = setting("weather", seed);
    const choice = fashionBirthday(s);
    if (!choice) continue;
    calls++;
    const [id] = Object.keys(choice.options);
    expect(act({ ...s, choice }, id).fashion!.deeds).toHaveLength(1);
    expect(fashionBirthday({ ...s, missing: undefined })).toBeNull();
    expect(fashionBirthday({ ...s, seed: 42 })).toBeNull();
  }
  expect(calls).toBeGreaterThan(40);
  expect(calls).toBeLessThan(120);
});

it("reaches every ending from a button or a birthday, and prints it afterwards", async () => {
  const base = (rest: Partial<Fashion>, more: Partial<Life> = {}) =>
    life(7, { age: 60, fashion: fashion(rest), ...more });
  const run = label({
    seasons: 6,
    hits: 2,
    last: { age: 59, look: "coats", size: "full", way: "read", hit: true },
  });
  const ties = { ...fashion().ties, cutter: 90 };
  const own = {
    exits: [{ how: "sold" as const, age: 50 }],
    sold: { age: 50, price: 90000 },
  };
  const yearly = (s: Life) => {
    s.age++;
    fashionYear(s);
    return s;
  };
  const said = (key: string, n: number) => {
    const s = setting(key, 11);
    return act(
      { ...s, choice: scenePage(s, key) },
      `fashion:scene:${key}:${n}`,
    );
  };
  const thief = seeded(
    (s) => {
      if (!crooked(s)) return false;
      return yearly(structuredClone(s)).fashion!.exits.length;
    },
    (seed) => ({
      ...base({ label: { ...run, partner: { from: 25, skim: 900 } } }),
      seed,
    }),
  );
  const ways = (s: Life, ...keys: string[]) =>
    press(s, "home", "go:ways", ...keys);
  const over: Record<keyof typeof ends, Life> = {
    quiet: ways(base({ place: "stall" }), "quiet"),
    broke: yearly(base({ label: { ...run, owing: true } }, { cash: -9 })),
    closed: ways(base({ label: run }), "shut"),
    fled: yearly(thief),
    sold: ways(base({ label: run }), "go:sell", "sell"),
    cashed: ways(
      base({ label: { ...run, title: "button" } }),
      "go:sell",
      "sell",
    ),
    scandal: said("door", 1),
    handed: ways(base({ label: run, ties }), "give"),
    museum: ways(base({ label: run, name: 80 }), "museum"),
    fakes: ways(base(own), "fakes"),
    daughter: said("daughter", 0),
    dropped: yearly(base({ model: model({ agency: "larch", book: 3 }) })),
    lastwalk: ways(base({ model: model() }), "lastwalk"),
    modelled: ways(base({ model: model({ book: 5 }) }), "unmodel"),
  };
  for (const [how, s] of Object.entries(over)) {
    expect(s.fashion!.exits.at(-1)?.how).toBe(how);
    expect(await save({ ...s, choice: null }), how).toBeTruthy();
    const old = { ...structuredClone(s), choice: null, end: s.age };
    growOld(old);
    const line = ends[how as keyof typeof ends];
    expect(storySnapshot(old).text, how).toContain(line);
    if (how !== "dropped") expect(obituary(old), how).toContain(line);
  }
});

it("casts two lives differently", () => {
  const sets = new Set(
    Array.from({ length: 60 }, (_, i) => {
      const s = life(i + 1);
      const c = cast(s);
      const found = Object.keys(scenes).filter(
        (k) => roll(s.seed, "fashion:" + k) < scenes[k].odds,
      );
      return [
        c.rival,
        c.critic,
        c.partner,
        c.muse,
        crooked(s),
        taste(s),
        found.length,
      ].join();
    }),
  );
  expect(sets.size).toBeGreaterThan(40);
});

it("turns away damaged and invented records", () => {
  const s = life(7, {
    fashion: fashion({
      model: model(),
      label: label({ partner: { from: 25, skim: 0 } }),
    }),
  });
  expect(validFashion(s)).toBe(true);
  expect(validFashion(life(7))).toBe(true);
  const bad: [string, (f: Fashion) => void][] = [
    ["extra", (f) => Object.assign(f, { extra: 1 })],
    ["young", (f) => (f.from = 17)],
    ["ties", (f) => Object.assign(f.ties, { nobody: 3 })],
    ["craft", (f) => (f.craft = 101)],
    ["debt", (f) => (f.model!.debt = 400)],
    ["rules", (f) => (f.model!.rules = ["body", "body"])],
    ["place", (f) => Object.assign(f, { place: "constructor" })],
    ["hits", (f) => (f.label!.hits = 1)],
    ["partner", (f) => (f.label!.partner!.from = 24)],
    ["sold", (f) => (f.sold = { age: 29, price: 10 })],
    ["end", (f) => (f.end = "quiet")],
    ["deed", (f) => f.deeds.push({ key: "toString", age: 30, answer: 0 })],
    ["echo", (f) => f.deeds.push({ key: "plaque", age: 30, answer: 0 })],
    ["later", (f) => f.deeds.push({ key: "measure", age: 31, answer: 0 })],
    ["exit", (f) => f.exits.push({ how: "won" as "quiet", age: 30 })],
  ];
  for (const [why, spoil] of bad) {
    const next = structuredClone(s);
    spoil(next.fashion!);
    expect(validFashion(next), why).toBe(false);
  }
  expect(validFashion({ ...s, fashion: null } as unknown as Life)).toBe(false);
});

it("refuses buttons that aren’t on the page", () => {
  const s = life(7, { fashion: fashion({ name: 10, label: label() }) });
  for (const id of [
    "sell",
    "fakes",
    "buyback",
    "give",
    "make:own:show",
    "go:nowhere",
    "scene:weather:9",
    "job:campaign",
    "toString",
  ]) {
    const open = {
      ...s,
      choice: { title: "", text: "", options: { ["fashion:" + id]: "x" } },
    };
    expect(act(open, "fashion:" + id), id).toBe(open);
  }
  expect(choose(structuredClone(s), "fashion:nothing")).toBe(false);
});

// Whole lives of pressing whatever is there, kept to fashion where there’s a choice.
it.each([3, 5, 11, 19, 23, 31, 47, 59])(
  "survives random play and a save at every step in life %i",
  async (seed) => {
    let s = life(seed, { age: 18 });
    const pages = new Set<string>();
    let n = 0;
    while (s.age < s.end && n < 900) {
      const before = s;
      const dice = (tag: string) => roll(seed, `${tag}:${n}`);
      n++;
      if (s.choice) {
        const keys = Object.keys(s.choice.options);
        const mine = keys[0].startsWith("fashion:");
        if (mine) {
          pages.add(s.choice.title);
          expect(keys.length, s.choice.title).toBeLessThanOrEqual(8);
        }
        s = act(s, keys[Math.floor(dice("pick") * keys.length)]);
        // Other stories may offer something that leads nowhere this year.
        if (s === before && !mine)
          for (const k of keys) if ((s = act(before, k)) !== before) break;
        expect(s, JSON.stringify(before.choice)).not.toBe(before);
      } else if (dice("go") < 0.75 && actions(s)["fashion:home"])
        s = act(s, "fashion:home");
      else
        s = act(dice("win") < 0.1 ? { ...s, cash: s.cash + 20000 } : s, "age");
      if (s.fashion) {
        expect(validFashion(s), JSON.stringify(s.fashion)).toBe(true);
        expect(Number.isSafeInteger(s.cash)).toBe(true);
      }
      expect(await save(s)).toEqual(s);
    }
    expect(pages.size).toBeGreaterThan(5);
  },
);
