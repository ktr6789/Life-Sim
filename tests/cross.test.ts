import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { setOut } from "../src/belief/state";
import {
  crossBirthday,
  fits,
  pathBirthday,
  show,
  validCrossed,
} from "../src/cross";
import { scenes } from "../src/cross/scenes";
import { begin as beginCrime } from "../src/crime/state";
import type { Good } from "../src/good/state";
import { start as plough } from "../src/land/state";
import { obituary } from "../src/lateLife/funeral";
import { begin as beginLate } from "../src/lateLife/state";
import { start as lie } from "../src/mask/state";
import { begin as beginPolitics } from "../src/politics/state";
import type { Attempt } from "../src/quest/state";
import { begin as beginRaising, brood } from "../src/raising/state";
import { exportBackup, readBackup } from "../src/save";
import type { Sea } from "../src/sea/state";
import { mixStories, quietYear } from "../src/storyMix";
import { storySnapshot } from "../src/story";
import { enter } from "../src/student/state";

const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed = 7, rest: Partial<Life> = {}) =>
  Object.assign(act(mixStories(start(seed, "Jo", 18)), "food"), {
    age: 42,
    end: 90,
    cash: 60000,
    energy: 85,
    used: [],
    choice: null,
    ...rest,
  }) as Life;
const sail = (s: Life, rest: Partial<Sea> = {}) => {
  s.sea = {
    kind: "fish",
    from: 22,
    last: 41,
    sailed: 41,
    trips: 8,
    rank: 1,
    hull: 80,
    crew: 55,
    shore: 60,
    stay: false,
    charged: false,
    end: null,
    until: 0,
    seen: [],
    ...rest,
  };
};
const help = (s: Life, rest: Partial<Good> = {}) => {
  s.good = {
    kind: "kitchen",
    why: "love",
    from: 22,
    last: 41,
    worked: 41,
    years: 8,
    reach: 40,
    strain: 30,
    dirt: 10,
    trust: 50,
    charged: false,
    end: null,
    until: 0,
    seen: [],
    ...rest,
  };
};
const attempt: Attempt = {
  kind: "engine",
  from: 24,
  last: 40,
  step: 2,
  race: 30,
  help: 60,
  strings: 0,
  doubt: 0,
  bonus: 0,
  stole: false,
  viral: false,
};
const kids = (s: Life) => {
  s.memories.push("child:arrival:23");
  beginRaising(s);
};
// The least each one needs, and something that takes it away again.
const setups: Record<string, [(s: Life) => void, (s: Life) => void]> = {
  quay: [
    (s) => (sail(s), (s.dating = true)),
    (s) => {
      s.dating = false;
    },
  ],
  queue: [
    (s) => (help(s), kids(s)),
    (s) => {
      s.good!.kind = "march";
    },
  ],
  kitbag: [
    (s) => (sail(s), kids(s)),
    (s) => {
      s.sea!.end = "quit";
    },
  ],
  envelope: [
    (s) => (kids(s), (s.quest = { on: attempt, past: [], seen: [] })),
    (s) => {
      s.quest!.on = { ...attempt, last: 0 };
    },
  ],
  blankets: [
    (s) => (help(s), sail(s, { kind: "contraband" })),
    (s) => {
      s.good!.kind = "secret";
    },
  ],
  drawing: [
    (s) => (help(s, { kind: "mask" }), (s.track = "police"), (s.pay = 4000)),
    (s) => {
      s.pay = 0;
    },
  ],
  delegation: [
    (s) => (help(s), (beginPolitics(s).role = 1)),
    (s) => {
      s.politics!.role = 0;
    },
  ],
  coves: [
    (s) => (sail(s, { kind: "contraband" }), (beginPolitics(s).role = 1)),
    (s) => {
      s.sea!.trips = 0;
    },
  ],
  bag: [
    (s) => {
      help(s, { end: "saint", until: 38 });
      beginCrime(s).record.push({ kind: "fraud", age: 40, years: 1 });
    },
    (s) => {
      s.crime!.record = [];
    },
  ],
  gangway: [
    (s) => (sail(s), plough(s, "cattle", "bought")),
    (s) => {
      s.land!.on!.beast.gone = 41;
    },
  ],
  presenting: [
    (s) => {
      lie(s, "seer");
      s.quest = {
        past: [{ ...attempt, step: 5, end: "won", age: 40 }],
        seen: [],
      };
    },
    (s) => {
      s.quest!.past[0].end = "sold";
    },
  ],
  grace: [
    (s) => (help(s), setOut(s, "flock")),
    (s) => {
      s.good!.end = "handed";
    },
  ],
  weeknine: [
    (s) => {
      Object.assign(
        s,
        ["university", "uni:nursing", "uni:pay"].reduce(act, s),
        { choice: null },
      );
      if (!s.student) enter(s);
      help(s);
    },
    (s) => {
      s.good!.years = 1;
    },
  ],
  horn: [
    (s) => {
      sail(s);
      const gone = ["abroad", "abroad:port", "abroad:port:adventure"].reduce(
        act,
        s,
      );
      Object.assign(s, gone, { choice: null });
    },
    (s) => {
      s.sea!.end = "wreck";
    },
  ],
  comparing: [
    (s) => {
      s.age = 70;
      sail(s, { end: "harbour", until: 60 });
      help(s);
    },
    (s) => {
      s.age = 60;
    },
  ],
  rotas: [
    (s) => (sail(s), help(s)),
    (s) => {
      s.good!.worked = 39;
    },
  ],
};
const ready = (key: string) => {
  const s = adult();
  setups[key][0](s);
  return s;
};

describe("where the new paths meet the old ones", () => {
  it("has a way into every scene", () => {
    expect(Object.keys(setups).sort()).toEqual(Object.keys(scenes).sort());
  });
  it.each(Object.keys(scenes))("plays %s both ways, once", (key) => {
    expect(fits(adult(), key)).toBe(false);
    for (const n of [0, 1]) {
      const s = ready(key);
      expect(fits(s, key)).toBe(true);
      s.choice = show(s, key);
      expect(s.choice.text).not.toMatch(/undefined|null|NaN|\[object/);
      const next = act(s, `cross:${key}:${n}`);
      expect(next).not.toBe(s);
      expect(next.choice).toBeNull();
      expect(next.crossed).toEqual([{ key, age: s.age, answer: n }]);
      expect(next.log.map((x) => x.text).join(" ")).not.toMatch(
        /undefined|NaN|\[object/,
      );
      expect(validCrossed(next)).toBe(true);
      expect(storySnapshot(next).text).toContain(scenes[key].told[n]);
      next.age++;
      expect(fits(next, key)).toBe(false);
    }
    const s = ready(key);
    setups[key][1](s);
    expect(fits(s, key)).toBe(false);
  });
  it("only says what the label said it would cost", () => {
    for (const key of Object.keys(scenes))
      for (const n of [0, 1]) {
        const s = ready(key);
        s.choice = show(s, key);
        const label = s.choice.options[`cross:${key}:${n}`];
        const paid = act(s, `cross:${key}:${n}`).cash - s.cash;
        expect(label.includes("$"), label).toBe(paid !== 0);
        if (paid)
          expect(label).toContain("$" + Math.abs(paid).toLocaleString("en-US"));
      }
  });
});

describe("saving them", () => {
  it("still loads when the ship, the cause and the child have gone", async () => {
    let s = ready("queue");
    s.choice = show(s, "queue");
    s = act(s, "cross:queue:0");
    expect(await save(s)).toEqual(s);
    delete s.good;
    s.memories = s.memories.filter((m) => !m.startsWith("child:"));
    delete s.raising;
    expect(await save(s)).toEqual(s);
    expect(brood(s)).toHaveLength(0);
    beginLate(s);
    expect(obituary(s)).toContain("Always fed the back of the queue");
  });
  it("rejects damage and leaves old saves as they were", async () => {
    const s = adult();
    expect(await save(s)).toEqual(s);
    const one = { key: "quay", age: 30, answer: 0 };
    for (const crossed of [
      [],
      {},
      [null],
      [{ ...one, key: "constructor" }],
      [{ ...one, answer: 2 }],
      [{ ...one, age: 43 }],
      [{ ...one, extra: 1 }],
      [one, { ...one, age: 31 }],
      [one, { ...one, key: "horn" }],
    ])
      expect(validCrossed({ ...s, crossed } as Life)).toBe(false);
    const crossed = [one, { key: "horn", age: 31, answer: 1 }];
    expect(await save({ ...s, crossed })).toEqual({ ...s, crossed });
    await expect(
      save({ ...s, crossed: [{ ...one, answer: 2 }] }),
    ).rejects.toThrow(/damaged/);
  });
});

describe("the place they share in the year", () => {
  const full = (seed: number, rest: Partial<Life> = {}) => {
    const s = adult(seed, rest);
    sail(s);
    help(s);
    s.quest = { on: structuredClone(attempt), past: [], seen: [] };
    return s;
  };
  const asked = (pace: Life["pace"], paths = full) => {
    let n = 0;
    for (let seed = 100; seed < 400; seed++)
      if (pathBirthday(paths(seed, { pace }))) n++;
    return n / 300;
  };
  it("asks no more of three paths than of one", () => {
    const one = asked(undefined, (seed, rest) => {
      const s = adult(seed, rest);
      sail(s);
      return s;
    });
    const three = asked(undefined);
    expect(one).toBeGreaterThan(0.2);
    expect(three).toBeLessThan(0.85);
    expect(asked("quiet")).toBeLessThan(three);
  });
  it("gives each of them a turn", () => {
    const kinds = new Set<string>();
    for (let seed = 100; seed < 400; seed++) {
      const id = Object.keys(pathBirthday(full(seed))?.options ?? {})[0];
      if (id) kinds.add(id.split(":")[0]);
    }
    expect([...kinds].sort()).toEqual(["cross", "good", "quest", "sea"]);
  });
  it("says nothing in old saves, the shared first life or a quiet year", () => {
    for (let age = 23; age < 60; age++) {
      const at = { last: age - 1, sailed: age - 1 };
      for (const rest of [{ seed: 42 }, { missing: undefined }]) {
        const s = full(7, { age, ...rest });
        Object.assign(s.sea!, at);
        expect(crossBirthday(s)).toBeNull();
        expect(pathBirthday(s)).toBeNull();
      }
      const s = full(7, { age, pace: "quiet" });
      if (quietYear(s, true)) expect(crossBirthday(s)).toBeNull();
    }
  });
});

describe("one body, one year", () => {
  const at = (s: Life, id: string) => act(s, id).choice!;
  it("can’t hold a job or a rota from the middle of the sea", async () => {
    const s = adult(7, { age: 42 });
    sail(s);
    help(s);
    s.quest = { on: structuredClone(attempt), past: [], seen: [] };
    const gone = act(act(s, "sea:home"), "sea:long");
    expect(gone.sea!.away).toBe(42);
    expect(actions(gone).apply).toBeUndefined();
    expect(at(gone, "good:home").options["good:work"]).toBeUndefined();
    expect(at(gone, "quest:home").options["quest:work"]).toBeUndefined();
    expect(await save(gone)).toEqual(gone);
    const back = { ...gone, age: 43, energy: 85 };
    expect(at(back, "good:home").options["good:work"]).toBeTruthy();
  });
  it("can’t sail for nine months once the year’s been given away", () => {
    const long = (change: (s: Life) => void) => {
      const s = adult();
      sail(s);
      change(s);
      return !!at(s, "sea:home").options["sea:long"];
    };
    expect(long(() => {})).toBe(true);
    expect(long((s) => help(s, { last: 42, worked: 42 }))).toBe(false);
    expect(
      long((s) => {
        s.quest = { on: { ...attempt, last: 42 }, past: [], seen: [] };
      }),
    ).toBe(false);
    expect(long((s) => (beginPolitics(s).role = 1))).toBe(false);
    expect(long((s) => (s.age = 75))).toBe(false);
  });
});

it("keeps a long voyage and a case out of the same year", () => {
  const pick = (s: Life, ...ids: string[]) =>
    ids.reduce((state, id) => act(state, "eye:" + id), s);
  const base = adult(7, { cash: 9000, energy: 95 });
  sail(base);
  const open = pick(base, "home", "open", "home", "take:gnome");
  const plan = (s: Life, id: string) => act(s, id).choice!.options;
  expect(plan(open, "sea:home")["sea:long"]).toBeDefined();
  expect(
    plan(pick(open, "home", "lead:0"), "sea:home")["sea:long"],
  ).toBeUndefined();
  const gone = act(act(open, "sea:home"), "sea:long");
  gone.choice = null;
  expect(gone.sea!.away).toBe(gone.age);
  expect(plan(gone, "eye:home")["eye:lead:0"]).toBeUndefined();
});
