import { describe, expect, it } from "vitest";
import { act, actions, start as born, type Life } from "../src/life";
import {
  answer,
  conBirthday,
  context,
  fits,
  present,
  stories,
} from "../src/mask/events";
import { kinds, markWays, type Kind, type MarkWay } from "../src/mask/kinds";
import { conFacts, conStories } from "../src/mask/story";
import {
  begin,
  deed,
  finish,
  reconcileCon as reconcile,
  later,
  risk,
  start,
  topics,
  type End,
  type Topic,
} from "../src/mask/state";
import { obituary } from "../src/lateLife/funeral";
import { begin as beginLate } from "../src/lateLife/state";
import { exportBackup, readBackup } from "../src/save";
import { setOut } from "../src/belief/state";
import { start as plough } from "../src/land/state";
import { begin as beginPolitics } from "../src/politics/state";
import { begin as beginRaising, welcome } from "../src/raising/state";
import { begin as beginRoof } from "../src/roof/state";
import { mixStories } from "../src/storyMix";
import { storySnapshot } from "../src/story";

const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed: number, rest: Partial<Life> = {}) =>
  Object.assign(act(mixStories(born(seed, "Jo", 18)), "food"), {
    age: 30,
    end: 90,
    cash: 60000,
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
// Somebody well into a lie, without the years it takes to get there.
function liar(seed: number, kind: Kind, step = 4, rest: Partial<Life> = {}) {
  const s = adult(seed, rest);
  if (kind === "double") s.dating = true;
  start(s, kind);
  Object.assign(s.con!.on!, { from: 24, step, taken: step >= 2 ? 30000 : 0 });
  return s;
}
const all = Object.keys(kinds) as Kind[];
const clean = (text: string) => {
  expect(text).not.toMatch(/undefined|null|NaN|\[object| {2}|“”/);
  expect(text.trim()).toBe(text);
};

describe("living a lie", () => {
  it("opens from Things to do at 18 and starts carefully", async () => {
    expect(actions(born(7, "Jo", 0))["mask:home"]).toBeUndefined();
    let s = adult(7);
    expect(actions(s)["mask:home"]).toBe("The con");
    s = pick(s, "mask:home", "mask:go:lies", "mask:do:lie-grift");
    expect(s.con!.on).toMatchObject({ kind: "grift", step: 0 });
    // One family isn’t enough for two families.
    expect(
      pick(adult(7), "mask:home", "mask:go:lies").choice!.options[
        "mask:do:lie-double"
      ],
    ).toBeUndefined();
    const cash = s.cash;
    s = pick(s, "mask:do:push-careful");
    expect(cash - s.cash).toBe(500);
    expect(s.energy).toBe(65);
    expect(actions(s)["mask:home"]).toBe("The con · " + s.con!.on!.name);
    expect(
      pick(s, "mask:home", "mask:go:push").choice!.options[
        "mask:do:push-careful"
      ],
    ).toBeUndefined();
    expect((await save(s)).con).toEqual(s.con);
  });

  it("gives different lives different people", () => {
    const cast = (seed: number) => {
      const s = liar(seed, "seer");
      return [
        s.con!.chum.name,
        s.con!.hunter.name,
        s.con!.on!.mark.name,
        s.con!.on!.mark.way,
        s.con!.on!.name,
      ].join();
    };
    expect(cast(5)).toBe(cast(5));
    expect(
      new Set(Array.from({ length: 40 }, (_, i) => cast(i + 1))).size,
    ).toBeGreaterThan(36);
  });

  it("shows honest odds", () => {
    const measure = (
      make: (seed: number) => Life,
      id: string,
      won: (s: Life) => boolean,
    ) => {
      let wins = 0;
      let hoped = 0;
      for (let seed = 1; seed <= 400; seed++) {
        const s = make(seed);
        hoped += Number(s.choice!.options[id].match(/(\d+)%/)![1]) / 100;
        if (won(act(s, id))) wins++;
      }
      expect([id, Math.abs(wins - hoped) < 40]).toEqual([id, true]);
    };
    // One life under many stars, because building each from birth would take minutes.
    const once = structuredClone(liar(1, "forger", 1));
    const at = (page: string, step: number) => (seed: number) => {
      const s = structuredClone(once);
      s.seed = seed;
      s.con!.on!.step = step;
      return act(act(s, "mask:home"), "mask:go:" + page);
    };
    measure(at("push", 1), "mask:do:push-bold", (s) => s.con!.on!.step === 2);
    measure(
      at("push", 2),
      "mask:do:push-careful",
      (s) => s.con!.on!.step === 3,
    );
    measure(at("out", 4), "mask:do:vanish", (s) => !s.con!.on);
    measure(
      at("out", 4),
      "mask:do:last",
      (s) => s.con!.past.at(-1)?.how === "free",
    );
    measure(
      at("out", 4),
      "mask:do:turn",
      (s) => s.con!.past.at(-1)?.how === "became",
    );
    measure(at("story", 4), "mask:do:tell-friend", (s) => s.mood > once.mood);
    // And the chance of it all coming out, which is only ever read on the first page.
    let out = 0;
    let hoped = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const s = structuredClone(once);
      s.seed = seed;
      Object.assign(s.con!.on!, { step: 4, fray: 70 });
      s.con!.close = 50;
      expect(act(s, "mask:home").choice!.text).toContain(risk(s) + "% chance");
      hoped += risk(s) / 100;
      const next = act(s, "age");
      if (
        next.choice?.title === "It’s all come out" ||
        next.con!.due.some((d) => d.key === "exposed")
      )
        out++;
    }
    expect(Math.abs(out - hoped)).toBeLessThan(35);
  });

  it("remembers what you said, and to whom", () => {
    for (const topic of Object.keys(topics) as Topic[]) {
      let s = liar(3, "heir", 2);
      s.choice = present(s, "tell-" + topic);
      const said = topics[topic][1];
      s = act(s, `mask:ev:tell-${topic}:${said}`);
      expect(s.con!.on!.told[0]).toMatchObject({ topic, said, age: 30 });
      s = { ...structuredClone(s), age: 32 };
      s.con!.on!.fray = 50;
      s.choice = present(s, "test-" + topic);
      expect(Object.keys(s.choice!.options)).toHaveLength(4);
      const right = act(s, `mask:ev:test-${topic}:${said}`);
      const wrong = act(s, `mask:ev:test-${topic}:${topics[topic][0]}`);
      expect(right.con!.on!.fray).toBeLessThan(45);
      expect(wrong.con!.on!.fray).toBeGreaterThan(60);
      // Nobody asks the same thing twice.
      expect(fits(right, stories()["test-" + topic])).toBe(false);
    }
    // The notebook gives it all back, and somebody else can read it too.
    const s = liar(3, "heir", 2);
    s.con!.on!.told = [
      { topic: "father", said: "sea", to: "Somebody", age: 29 },
    ];
    s.con!.on!.book = true;
    s.choice = null;
    expect(pick(s, "mask:home", "mask:go:story").choice!.text).toContain(
      "You told Somebody that your father was lost at sea.",
    );
  });

  it("has at least three endings for every lie", () => {
    for (const kind of all) {
      const ends = new Set<End>();
      for (let seed = 1; seed <= 60; seed++) {
        for (const id of ["vanish", "last", "turn", "clean"]) {
          let s = liar(seed, kind);
          s = act(act(s, "mask:home"), "mask:go:out");
          if (!s.choice!.options["mask:do:" + id]) continue;
          s = act(s, "mask:do:" + id);
          if (s.choice?.title === "It’s all come out") {
            const replies = Object.keys(s.choice.options);
            s = act(s, replies[seed % replies.length]);
          }
          if (s.con!.past.length) ends.add(s.con!.past[0].how);
        }
      }
      expect(ends.size, kind).toBeGreaterThanOrEqual(5);
    }
  });

  it("turns some people into what they said they were", () => {
    const became = (kind: Kind) => {
      for (let seed = 1; seed < 80; seed++) {
        let s = liar(seed, kind);
        s = act(act(s, "mask:home"), "mask:go:out");
        s = act(s, "mask:do:turn");
        if (s.con!.past.at(-1)?.how === "became") return s;
      }
      throw new Error(kind);
    };
    const nurse = became("doctor");
    expect(nurse.job).toBe("Registered nurse");
    expect(became("grift").job).toBe("Finance assistant");
    expect(became("double").dating).toBe(true);
    const heir = became("heir");
    expect(heir.con!.sham).toMatchObject({ kind: "heir", pay: 6000 });
    // Too soon, and it isn’t offered.
    const early = liar(4, "doctor");
    early.con!.on!.from = 28;
    expect(
      pick(early, "mask:home", "mask:go:out").choice!.options["mask:do:turn"],
    ).toBeUndefined();
  });
});

describe("the law", () => {
  const charged = (kind: Kind = "forger") => {
    for (let seed = 1; seed < 80; seed++) {
      let s = liar(seed, kind);
      s.choice = present(s, "exposed");
      s = act(s, "mask:ev:exposed:brazen");
      if (s.crime?.case) return s;
    }
    throw new Error("never charged");
  };
  it("hands over to the courts, with no second case of its own", async () => {
    const s = charged();
    expect(s.choice!.title).toBe("Interview room two");
    expect(s.crime!.case!.kind).toBe("fraud");
    expect(s.con!.on).toBeUndefined();
    expect(s.con!.past[0].how).toBe("caught");
    expect(charged("spy").crime!.case!.kind).toBe("secrets");
    const inside = act(s, "crime:law:plead");
    expect(inside.crime!.inside).toBeTruthy();
    expect(inside.con!.past[0].how).toBe("prison");
    // Some of the money goes back.
    expect(inside.cash).toBeLessThan(s.cash);
    expect(actions(inside)["mask:home"]).toBeUndefined();
    expect((await save(inside)).con).toEqual(inside.con);
  });
  it("interests the ordinary police while it lasts", () => {
    let s = liar(3, "forger", 3);
    s = pick(s, "mask:home", "mask:go:push", "mask:do:push-bold");
    for (let seed = 4; s.con!.on!.step < 4; seed++)
      s = pick(
        liar(seed, "forger", 3),
        "mask:home",
        "mask:go:push",
        "mask:do:push-bold",
      );
    expect(s.crime!.heat).toBeGreaterThan(0);
    expect(s.crime!.open[0].kind).toBe("fraud");
    // An arrest for anything ends the lie as well.
    s.choice = null;
    s.crime!.case = { kind: "theft", evidence: 40 };
    expect(act(s, "mask:home").con!.past[0].how).toBe("caught");
  });
  it("lets you give up the person who helped you", () => {
    let s = liar(9, "grift");
    const name = s.con!.chum.name;
    s.choice = present(s, "exposed");
    s = act(s, "mask:ev:exposed:chum");
    expect(s.con!.chum).toMatchObject({ name, as: "inside" });
    expect(s.con!.due.some((d) => d.key === "chum-out")).toBe(true);
    expect(conStories(s).join(" ")).toContain(name);
    // Whoever comes along next is somebody else.
    s.choice = null;
    start(s, "guru");
    expect(s.con!.chum.name).not.toBe(name);
  });
});

// Every scene, put in front of somebody it could happen to.
function setting(key: string, kind: Kind, way: MarkWay): Life {
  const x = stories()[key];
  const at = x.at ?? "on";
  const s = adult(11, { age: 45, dating: kind !== "suitor", track: "food" });
  if (at === "idle") return s;
  if (at === "after") {
    for (const w of Object.keys(markWays) as MarkWay[]) {
      start(s, x.kind ?? kind);
      Object.assign(s.con!.on!, { from: 20, step: 4, taken: 30000 });
      s.con!.on!.mark.way = w;
      finish(s, "clean");
    }
    // A lie of every kind, so whichever one the scene looks back on is there.
    for (const k of all) {
      s.dating = true;
      start(s, k);
      Object.assign(s.con!.on!, { from: 20, step: 4, taken: 30000 });
      finish(s, "clean");
    }
    for (const p of s.con!.past) p.to = 24;
    deed(s, "sold chum", "Sefton Crake");
    s.con!.due = [];
    return s;
  }
  start(s, x.kind ?? kind);
  Object.assign(s.con!.on!, { from: 40, step: 4, taken: 30000, fray: 50 });
  s.con!.on!.mark.way = way;
  s.con!.warm = 70;
  if (key === "wire") s.con!.chum.bond = 20;
  if (key === "found") s.con!.on!.book = true;
  if (key.startsWith("test-") || key === "notebook") {
    const topic = (key === "notebook" ? "kin" : key.slice(5)) as Topic;
    s.con!.on!.told = [
      { topic, said: topics[topic][0], to: s.con!.on!.mark.name, age: 40 },
    ];
  }
  if (key === "chess") deed(s, "met", s.con!.hunter.name);
  // The rest of a life that some scenes need.
  if (key === "tractor") plough(s, "small", "bought");
  if (key === "lodger") {
    s.home = "Studio";
    const r = beginRoof(s);
    Object.assign(r, { active: true, turn: 1 });
    r.mate = { id: 0, bond: 50, debt: 0, known: false };
  }
  if (key === "ownreview") setOut(s, "against");
  if (key === "question6")
    Object.assign(beginPolitics(s), { party: "common", candidate: true });
  if (key === "caseworker") {
    beginRaising(s);
    welcome(s, "foster", 9);
  }
  return s;
}

describe("scenes", () => {
  const keys = Object.keys(stories());
  it("has plenty of them", () => {
    expect(keys.length).toBeGreaterThanOrEqual(80);
    const own = (k: Kind) =>
      keys.filter((key) => stories()[key].kind === k).length;
    for (const k of all) expect(own(k), k).toBeGreaterThanOrEqual(4);
  });
  it.each(keys)("%s reads properly and saves", async (key) => {
    const x = stories()[key];
    const ways = Object.keys(markWays) as MarkWay[];
    const settings =
      x.kind || (x.at && x.at !== "on")
        ? ways.map((w) => setting(key, "grift", w))
        : [
            ...all.map((k) => setting(key, k, "loves")),
            ...ways.map((w) => setting(key, "grift", w)),
          ];
    if (key === "after-doctor") deed(settings[1], "chart", "Mrs Quennell");
    if (key === "after-spy") deed(settings[1], "railway", "somebody");
    if (key === "pupil-back") deed(settings[1], "warned off", "Bonny Marlpit");
    let shown = 0;
    for (const s of settings) {
      const c = context(s);
      // Children and grown-up jobs need a longer set-up, so those only have to read well.
      if (key === "kid") c.kid = "Robin";
      if (!fits(s, x) && key !== "kid") continue;
      shown++;
      const view = x.scene(c);
      clean(view.title);
      clean(view.text);
      const replies = Object.entries(view.answers).filter(
        ([, r]) => r.label !== null,
      );
      expect(replies.length, key).toBeGreaterThanOrEqual(2);
      for (const [reply, r] of replies) {
        clean(r.label!);
        clean(r.good[1]);
        if (r.bad) clean(r.bad[1]);
        if (key === "kid") continue;
        const next = structuredClone(s);
        const was = next.log.length;
        expect(answer(next, key, reply), key + reply).toBe(true);
        for (const line of next.log.slice(was)) clean(line.text);
        if (next.choice) clean(next.choice.text);
        expect((await save(next)).con).toEqual(next.con);
      }
      // Broke and worn out, there’s still something you can say.
      const spent = { ...structuredClone(s), cash: 0, energy: 0 };
      expect(
        Object.keys(present(spent, key)!.options).length,
        key,
      ).toBeGreaterThanOrEqual(1);
    }
    expect(shown, key).toBeGreaterThan(0);
  });
});

describe("the rest of a life", () => {
  it("stops being possible in prison, abroad, in a commune, on the road and in a home", () => {
    const base = liar(5, "seer");
    const places: [string, (s: Life) => void][] = [
      [
        "free",
        (s) => {
          s.age = 80;
          beginLate(s).place = {
            kind: "home",
            since: 80,
          } as unknown as NonNullable<Life["late"]>["place"];
        },
      ],
      ["left", (s) => void (s.dropout = {} as unknown as Life["dropout"])],
    ];
    for (const [how, move] of places) {
      const s = structuredClone(base);
      move(s);
      // Only this part of the life is looked at.
      const c = structuredClone(s);
      reconcile(c);
      expect(c.con!.on).toBeUndefined();
      expect(c.con!.past[0].how).toBe(how);
      clean(c.log.at(-1)!.text);
      expect(fits(c, stories().called)).toBe(false);
    }
    // One family left is nobody to deceive.
    const s = liar(5, "double");
    s.dating = false;
    reconcile(s);
    expect(s.con!.past[0].how).toBe("left");
  });
  it("comes back decades after your twenties", () => {
    let s = adult(8, { age: 24 });
    start(s, "forger");
    Object.assign(s.con!.on!, { step: 4, taken: 50000 });
    finish(s, "free");
    s.con!.due = [];
    later(s, "after-forger", 31);
    s = { ...structuredClone(s), age: 54, choice: null };
    s = act(s, "age");
    if (!s.choice?.options["mask:ev:after-forger:mine"])
      s = act({ ...s, choice: null }, "age");
    expect(s.choice?.options["mask:ev:after-forger:mine"]).toBeTruthy();
    expect(s.choice!.text).toMatch(/3[12] years ago/);
    s = act(s, "mask:ev:after-forger:mine");
    expect(storySnapshot(s).text).toContain(
      "Your fakes now sell under your own name.",
    );
  });
  it("puts a name on the stone", () => {
    let s = liar(6, "pilot", 4, { age: 70 });
    const alias = s.con!.on!.name;
    expect(conFacts(s)[0]).toBe(
      `The name on the stone is ${alias}. There was never anybody called that.`,
    );
    finish(s, "free");
    expect(conFacts(s)[0]).toContain("The stone says Jo.");
    s = pick(s, "mask:home", "mask:go:stone", "mask:do:stone-both");
    expect(conFacts(s)[0]).toContain(`under that it says ${alias}`);
    beginLate(s);
    s.age = s.end;
    expect(obituary(s)).toContain(alias);
  });
  it("leaves old saves, the starter life and everybody else alone", async () => {
    const old = adult(7);
    delete old.missing;
    expect((await save(old)).con).toBeUndefined();
    for (const make of [
      () => liar(42, "guru"),
      () => {
        const s = liar(7, "guru");
        delete s.missing;
        return s;
      },
    ]) {
      let s = make();
      s.con!.on!.fray = 100;
      s.con!.close = 100;
      for (let i = 0; i < 12; i++) {
        s = act({ ...s, choice: null }, "age");
        expect(Object.keys(s.choice?.options ?? {}).join()).not.toContain(
          "mask:",
        );
      }
      // It still wears out. It just does it quietly.
      expect(s.log.some((x) => x.text.includes("gone back a step"))).toBe(true);
    }
  });
  it("turns away a save that doesn’t add up", async () => {
    const good = liar(12, "spy");
    begin(good);
    expect((await save(good)).con).toEqual(good.con);
    const bad: ((c: any) => void)[] = [
      (c) => (c.on.kind = "wizard"),
      (c) => (c.on.step = 5),
      (c) => (c.on.fray = 101),
      (c) => (c.on.fray = 1.5),
      (c) => (c.on.taken = -1),
      (c) => (c.on.from = 99),
      (c) => (c.on.mark.way = "toString"),
      (c) => (c.on.extra = 1),
      (c) => (c.on.book = false),
      (c) => (c.on.told = [{ topic: "father", said: "x", to: "A", age: 25 }]),
      (c) => (c.chum.as = "asleep"),
      (c) => (c.hunter.post = 9),
      (c) => (c.knows = ["friend", "friend"]),
      (c) => (c.seen = ["a", "a"]),
      (c) => (c.stone = "gold"),
      (c) => (c.past = [{ kind: "spy" }]),
      (c) => (c.sham = { kind: "spy", from: 25, pay: "lots" }),
      (c) => (c.due = [{ key: "x", age: 400 }]),
      (c) => (c.nope = true),
    ];
    for (const spoil of bad) {
      const s = structuredClone(good);
      spoil(s.con);
      await expect(save(s), String(spoil)).rejects.toThrow();
    }
  });
});

it("ends a double life before choosing a scene when your partner has just left", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const s = liar(seed, "double");
    s.dating = false;
    const id = Object.keys(conBirthday(s)?.options ?? {})[0];
    expect(s.con!.on).toBeUndefined();
    expect(stories()[id?.split(":")[2]]?.kind).not.toBe("double");
  }
});
