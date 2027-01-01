import { describe, expect, it } from "vitest";
import {
  act,
  actions,
  cost,
  livingExpenses,
  monthlyBalance,
  start,
  type Life,
} from "../src/life";
import {
  answer,
  beliefBirthday,
  calling,
  dropStale,
  show,
  story,
  storyKeys,
} from "../src/belief/events";
import { beliefPlan } from "../src/belief/plan";
import {
  beliefIncome,
  communal,
  deed,
  depart,
  did,
  exits,
  moveIn,
  raise,
  roads,
  setOut,
  takeUp,
  vocation,
  type Belief,
  type Road,
} from "../src/belief/state";
import { beliefFacts, beliefRites, beliefStories } from "../src/belief/story";
import { begin as beginCrime } from "../src/crime/state";
import { home as homeLabel } from "../src/dropout/state";
import { begin as beginLate } from "../src/lateLife/state";
import { funeral } from "../src/lateLife/funeral";
import { begin as beginPolitics } from "../src/politics/state";
import {
  begin as beginRaising,
  brood,
  deed as kidDeed,
} from "../src/raising/state";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { begin as beginStudent } from "../src/student/state";
import { finish as sellUp, start as plough } from "../src/land/state";
import { finish as endLie, start as pretend } from "../src/mask/state";
import { mixStories } from "../src/storyMix";

function life(seed = 7, age = 45, rest: Partial<Life> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  Object.assign(s, {
    age,
    home: "Studio",
    cash: 60000,
    used: [],
    energy: 85,
    mood: 60,
    choice: null,
    end: Math.max(s.end, 84, age + 6),
  });
  s.people.mum.lostAt = s.people.dad.lostAt = 80;
  return Object.assign(s, rest);
}
const mixed = (seed = 7, age = 45, rest: Partial<Life> = {}) =>
  mixStories(life(seed, age, rest));
const creed = {
  name: "the Lost Property",
  core: "lost",
  rule: "lunch",
  ask: "tenth",
} as const;
// Puts somebody on a road the way the menu would, some years ago.
function place(s: Life, road: Road, rank = 0, years = 12) {
  setOut(s, road);
  const b = s.belief!;
  if (road === "own") b.creed = { ...creed };
  if (road === "cloister" || (road === "group" && rank > 0 && rank < 4))
    moveIn(s);
  else if (road === "flock" && rank >= 2) takeUp(s);
  raise(s, rank);
  if (road === "group" && rank === 4) takeUp(s);
  if (road === "stage" || road === "own") {
    b.crowd = 400;
    b.pot = 50000;
  }
  b.since = Math.max(18, s.age - years);
  b.step = Math.max(18, s.age - Math.min(years, 6));
  b.standing = 60;
  return s;
}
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
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const keeps = async (s: Life, id: string) => {
  const back = await save(s).catch(() => id + " won’t restore");
  expect(back, id).toEqual(s);
};
const year = (s: Life) => act({ ...s, choice: null }, "age");
const clean = (text: string) => {
  expect(text).not.toMatch(/undefined|NaN|null|\[object|\{|'| {2}|“”/);
  expect(text.length).toBeGreaterThan(2);
};
const parentOf = (s: Life, at = 12) => {
  s.memories.push(`child:arrival:${s.age - at}`);
  beginRaising(s);
  return brood(s)[0];
};
const past = (s: Life, road: Road, rank = 2, years = 6) => {
  s.belief!.past.push({
    road,
    from: s.age - years - 5,
    to: s.age - years,
    rank,
    crowd: road === "own" || road === "stage" ? 300 : 0,
    how: "doubt",
  });
};
const ago = (s: Life, key: string, years: number, name?: string) => {
  deed(s, key, name);
  s.belief!.deeds.at(-1)!.age = s.age - years;
};

// A life each scene can happen to.
const setups: Record<string, (seed: number) => Life> = {
  spade: (n) => {
    const s = mixed(n);
    plough(s, "small", "bought").from = 30;
    sellUp(s, "sold");
    return place(s, "cloister", 1);
  },
  marmalade: (n) => {
    const s = mixed(n);
    beginPolitics(s).best = 1;
    return place(s, "cloister", 1);
  },
  supervisor: (n) => {
    const s = mixed(n);
    beginStudent(s).doc = { from: 40, done: 1, doubt: 20, topic: 1 };
    return place(s, "group", 1);
  },
  pause: (n) => {
    const s = mixed(n);
    Object.assign(pretend(s, "seer"), { from: 30, step: 2 });
    endLie(s, "clean");
    return place(s, "group", 1);
  },
  leaflet: (n) => mixed(n),
  released: (n) => {
    const s = mixed(n);
    beginCrime(s).out = s.age;
    return s;
  },
  thursday: (n) => {
    const s = mixed(n);
    s.habits = {
      drink: { urge: 70, hooked: true, owed: 0, lost: 0 },
      seen: [],
    };
    return s;
  },
  empty: (n) => {
    const s = mixed(n);
    s.people.mum.lostAt = s.age;
    return s;
  },
  halves: (n) =>
    mixed(n, 45, {
      dating: false,
      exes: [{ id: "original", age: 45, temper: "kind", city: "Sydney" }],
    }),
  boiler: (n) => mixed(n),
  uncle: (n) => mixed(n, 26),
  window: (n) => mixed(n, 45, { fitness: 15 }),
  rota: (n) => place(mixed(n), "flock", 1),
  roof: (n) => place(mixed(n), "flock", 2),
  tin: (n) => {
    const s = place(mixed(n), "flock", 1);
    deed(s, "tin");
    return s;
  },
  count: (n) => {
    const s = place(mixed(n), "flock", 1);
    ago(s, "stole tin", 2);
    return s;
  },
  told: (n) => place(mixed(n), "flock", 2),
  told2: (n) => {
    const s = place(mixed(n), "flock", 2);
    ago(s, "kept it", 4, "Mrs Pellow");
    return s;
  },
  dunstan: (n) => place(mixed(n), "flock", 2),
  fourteen: (n) => place(mixed(n), "flock", 2),
  nothing: (n) => place(mixed(n), "flock", n % 2 ? 1 : 2),
  ninth: (n) => place(mixed(n), "flock", 2),
  trial: (n) => {
    const s = place(mixed(n), "flock", 2);
    ago(s, "rang nine", 1, "Hester Vane");
    return s;
  },
  cupboard: (n) => place(mixed(n), "flock", 4),
  leak: (n) => {
    const s = place(mixed(n), "flock", 4);
    ago(s, "shut it", 5);
    return s;
  },
  vows: (n) => place(mixed(n), "cloister", 0, 2),
  hum: (n) => place(mixed(n), "cloister", 1),
  hum2: (n) => {
    const s = place(mixed(n), "cloister", 1);
    ago(s, "hum note", 9);
    return s;
  },
  cabbage: (n) => place(mixed(n), "cloister", 1),
  post: (n) => {
    const s = mixed(n, 55);
    if (n % 2) parentOf(s, 25);
    return place(s, "cloister", 1);
  },
  bread: (n) => place(mixed(n, 45, { dating: false }), "cloister", 1),
  gin: (n) => place(mixed(n), "cloister", 1),
  speak: (n) => {
    const s = place(mixed(n), "cloister", 1);
    if (n % 2) deed(s, "sat with", "Ida");
    return s;
  },
  chair: (n) => place(mixed(n), "cloister", 2, 16),
  shoulder: (n) => place(mixed(n), "stage", 0, 1),
  earpiece: (n) => place(mixed(n), "stage", 1),
  tablets: (n) => place(mixed(n), "stage", 1),
  daughter: (n) => {
    const s = place(mixed(n), "stage", 1);
    ago(s, "died", 3, "Mrs Pellow");
    return s;
  },
  eight40: (n) => place(mixed(n), "stage", 2),
  jet: (n) => {
    const s = place(mixed(n), "stage", 3);
    s.belief!.pot = 900000;
    return s;
  },
  real: (n) => {
    const s = place(mixed(n), "stage", 1);
    if (n % 2) s.belief!.fraud = true;
    return s;
  },
  expose: (n) => {
    const s = place(mixed(n), "stage", 2);
    s.belief!.heat = 70;
    if (n % 2) deed(s, "earpiece", "Perry Lund");
    return s;
  },
  duel: (n) => place(mixed(n), "stage", 1),
  shopping: (n) => {
    const s = mixed(n);
    place(s, "quiet");
    ago(s, "exposed", 3);
    delete s.belief!.road;
    return s;
  },
  named: (n) => place(mixed(n), "group", 1, 1),
  purse: (n) => place(mixed(n), "group", 1),
  phone: (n) => place(mixed(n), "group", 1),
  barn: (n) => {
    const s = mixed(n);
    parentOf(s, 10);
    return place(s, "group", 1);
  },
  shoes: (n) => place(mixed(n), "group", 1),
  kind: (n) => place(mixed(n), "group", 1),
  fever: (n) => place(mixed(n), "group", 1),
  cabinet: (n) => place(mixed(n), "group", 2),
  gates: (n) => {
    const s = place(mixed(n), "group", 2);
    ago(s, "copied", 3);
    if (n % 2) depart(s, "doubt");
    return s;
  },
  vacancy: (n) => place(mixed(n), "group", 3),
  chairman: (n) => place(mixed(n), "group", 4),
  postcard: (n) => {
    const s = place(mixed(n), "group", 1);
    ago(s, n % 2 ? "gave shoes" : "told on", 4, "Perry Lund");
    if (n % 3) depart(s, "escaped");
    return s;
  },
  cereal: (n) => {
    const s = place(mixed(n), "group", 1);
    depart(s, "escaped");
    return s;
  },
  partner: (n) => {
    const s = mixed(n, 45, { dating: true });
    s.people.peer.trust = n % 2 ? 80 : 40;
    return place(s, "group", 1);
  },
  notebook: (n) => place(mixed(n), "own", 0, 1),
  scone: (n) => place(mixed(n), "own", 1),
  land: (n) => place(mixed(n), "own", 1),
  circle: (n) => place(mixed(n), "own", 1),
  rival: (n) => place(mixed(n), "own", 1),
  date: (n) => place(mixed(n), "own", 1),
  theday: (n) => {
    const s = place(mixed(n), "own", 1);
    s.belief!.clock = s.age;
    return s;
  },
  house: (n) => place(mixed(n), "own", 1),
  tax: (n) => place(mixed(n), "own", 1),
  winter: (n) => {
    const s = place(mixed(n), "own", 1);
    ago(s, "compound", 3);
    return s;
  },
  statue: (n) => place(mixed(n), "own", 2),
  accident: (n) => place(mixed(n), n % 2 ? "own" : "stage", 1),
  home: (n) => {
    const s = mixed(n, 45, { dating: true });
    s.people.peer.trust = n % 2 ? 80 : 20;
    return place(s, n % 2 ? "own" : "stage", 1);
  },
  coup: (n) => place(mixed(n), "own", 1),
  handover: (n) => {
    const s = mixed(n, 66);
    if (n % 2) parentOf(s, 30).kid.warm = 80;
    return place(s, "own", 2);
  },
  bloc: (n) => {
    const s = mixed(n);
    if (n % 2) beginPolitics(s).party = "green";
    place(s, n % 3 ? "own" : "flock", 3);
    if (n % 3) s.belief!.crowd = 4000;
    return s;
  },
  visit: (n) => {
    const s = mixed(n);
    if (n % 2) beginCrime(s).jobs = 3;
    return place(s, "flock", 1);
  },
  wontcome: (n) => {
    const s = mixed(n);
    parentOf(s, 14);
    return place(s, "flock", 1);
  },
  why: (n) => {
    const s = mixed(n, 55);
    const c = parentOf(s, 25);
    kidDeed(s, c, n % 2 ? "field" : "dragged");
    c.kid.warm = n % 3 ? 60 : 30;
    return place(s, "quiet");
  },
  whylater: (n) => {
    const s = mixed(n, 55);
    const c = parentOf(s, 25);
    kidDeed(s, c, n % 2 ? "field" : "dragged");
    place(s, "quiet");
    depart(s, "drifted");
    return s;
  },
  sister: (n) => {
    const s = place(mixed(n), "quiet");
    s.people.friend.trust = 60;
    return s;
  },
  service: (n) => place(mixed(n, 70), "quiet"),
  radio: (n) => place(mixed(n), "against", 0),
  widow: (n) => place(mixed(n), "against", 1),
  mothers: (n) => {
    const s = mixed(n);
    s.people.mum.trust = s.people.dad.trust = 60;
    return place(s, "against", 1);
  },
  signs: (n) => place(mixed(n), "against", 1),
  sink: (n) => place(mixed(n, 45, { dating: n % 2 === 0 }), "quiet"),
  ward: (n) => place(mixed(n), "quiet"),
  bump: (n) => {
    const s = place(mixed(n), "quiet");
    delete s.belief!.road;
    past(s, "flock");
    if (n % 2) deed(s, "told the truth", "Hester Vane");
    return s;
  },
  memoir: (n) => {
    const s = place(mixed(n), "quiet");
    delete s.belief!.road;
    past(s, "own");
    return s;
  },
  convert: (n) => {
    const s = mixed(n, 45, { dating: true });
    s.people.peer.trust = n % 2 ? 80 : 20;
    return place(s, n % 3 ? "against" : "flock", 1);
  },
};

describe("something to believe in", () => {
  it("leaves old saves and the starter life alone", async () => {
    const s = life(42);
    expect(await save(s)).toEqual(s);
    let quiet: Life = mixStories(life(42, 30));
    for (let n = 0; n < 12; n++) quiet = year(quiet);
    expect(quiet.belief).toBeUndefined();
    let unmixed = life(7, 30);
    for (let n = 0; n < 12; n++) unmixed = year(unmixed);
    expect(unmixed.belief).toBeUndefined();
  });

  it("joins, restores and leaves every road by the menu", async () => {
    for (const road of Object.keys(roads) as Road[]) {
      const s = life(7, 30);
      const joined =
        road === "own"
          ? pick(
              s,
              "faith",
              "faith:do:own",
              "faith:own:end",
              "faith:own:end:hats",
              "faith:own:end:hats:tin",
            )
          : road === "cloister"
            ? pick(s, "faith", "faith:do:join:cloister", "faith:poor:house")
            : pick(s, "faith", "faith:do:join:" + road);
      expect(joined.belief!.road).toBe(road);
      expect(await save(joined)).toEqual(joined);
      const later = { ...year(joined), choice: null };
      expect(await save(later)).toEqual(later);
      const gone = pick(later, "faith", "faith:do:leave");
      expect(gone.belief!.road).toBeUndefined();
      expect(exits).toContain(gone.belief!.past[0].how);
      expect(await save(gone)).toEqual(gone);
      expect(beliefStories(gone).length).toBeGreaterThan(0);
    }
  });

  it("rejects anything it can’t have written itself", async () => {
    const s = place(life(), "own", 1);
    expect(await save(s)).toEqual(s);
    const bad: ((b: Belief) => unknown)[] = [
      (b) => (b.road = "moon" as Road),
      (b) => (b.road = "toString" as Road),
      (b) => (b.rank = 9),
      (b) => (b.rank = 0.5),
      (b) => (b.since = 12),
      (b) => (b.since = s.age + 1),
      (b) => (b.faith = 101),
      (b) => (b.heat = -1),
      (b) => (b.crowd = 3e6),
      (b) => (b.pot = -5),
      (b) => (b.take = "all" as "lots"),
      (b) => delete b.creed,
      (b) => (b.creed!.core = "valueOf" as "lost"),
      (b) => (b.creed!.name = ""),
      (b) => (b.clock = 400),
      (b) => (b.full = true),
      (b) => (b.live = true),
      (b) => (b.fraud = false as true),
      (b) => b.deeds.push({ key: "x", age: 90 }),
      (b) => b.due.push({ key: "", age: 50 }),
      (b) => (b.seen = [4] as never),
      (b) =>
        b.past.push({
          road: "flock",
          from: 40,
          to: 30,
          rank: 0,
          crowd: 0,
          how: "doubt",
        }),
      (b) => Object.assign(b, { extra: 1 }),
    ];
    for (const spoil of bad) {
      const x = structuredClone(s);
      spoil(x.belief!);
      await expect(save(x), String(spoil)).rejects.toThrow();
    }
    const paid = place(life(), "flock", 2);
    paid.pay = 4000;
    await expect(save(paid)).rejects.toThrow();
    const lodger = place(life(), "cloister", 1);
    lodger.home = "Studio";
    await expect(save(lodger)).rejects.toThrow();
  });

  it("has a life ready for every scene", () => {
    expect(Object.keys(setups).sort()).toEqual(storyKeys().sort());
  });
  const keys = Object.keys(setups);
  for (let part = 0; part < 4; part++)
    it(`plays every answer of every scene, part ${part + 1}`, async () => {
      for (const key of keys.filter((_, i) => i % 4 === part)) {
        const played = new Set<string>();
        const all = new Set<string>();
        for (let seed = 1; seed <= 12; seed++) {
          const s = setups[key](seed);
          if (story(key)!.on && s.belief?.road)
            expect(story(key)!.on, key).toContain(s.belief.road);
          const when = story(key)!.when;
          if (when) expect(when(s), key).toBe(true);
          if (!s.belief) place(s, "quiet");
          if (story(key)!.call) delete s.belief!.road;
          const answers = story(key)!.scene(s).answers;
          for (const [id, [label]] of Object.entries(answers))
            if (label !== null) all.add(id);
          s.choice = show(s, key);
          clean(s.choice!.title);
          clean(s.choice!.text);
          expect(Object.keys(s.choice!.options).length, key).toBeGreaterThan(1);
          for (const [id, label] of Object.entries(s.choice!.options)) {
            clean(label);
            const next = act(s, id);
            expect(next, id).not.toBe(s);
            played.add(id.split(":")[3]);
            if (next.choice) expect(next.crime?.case, id).toBeTruthy();
            const said = next.log.slice(s.log.length);
            expect(said.length, id).toBeGreaterThan(0);
            for (const x of said) clean(x.text);
            clean(storySnapshot(next).text.replace(/\n+/g, " "));
            if (seed <= 6) await keeps(next, id);
            const later = year(next);
            if (seed <= 2) await keeps(later, id);
          }
        }
        expect([...played].sort(), key).toEqual([...all].sort());
      }
    }, 60000);

  it("won’t take an answer that isn’t there", () => {
    const s = place(mixed(), "flock", 1);
    expect(answer(s, "rota", "toString")).toBe(false);
    expect(answer(s, "nowhere", "x")).toBe(false);
    s.choice = show(s, "rota");
    expect(act(s, "faith:ev:rota:fly")).toBe(s);
  });

  it("gives up a job, home and savings, and gets a career back", async () => {
    const s = life(7, 30, { pay: 5000 });
    const track = s.track;
    const inside = pick(
      s,
      "faith",
      "faith:do:join:cloister",
      "faith:poor:friend",
    );
    expect(inside.cash).toBe(0);
    expect(inside.pay).toBe(0);
    expect(communal(inside)).toBe(true);
    expect(cost(inside)).toBe(0);
    expect(monthlyBalance(inside)).toBe(0);
    expect(homeLabel(inside)).toBe("A room in the Quiet House");
    for (const id of [
      "jobs",
      "apply",
      "property",
      "relocate",
      "night",
      "heart",
    ])
      expect(actions(inside)).not.toHaveProperty(id);
    const later = { ...year(inside), choice: null };
    expect(later.cash).toBe(0);
    expect(communal(later)).toBe(true);
    const out = pick(later, "faith", "faith:do:leave");
    expect(out.track).toBe(track);
    expect(out.job).toBe("Unemployed");
    expect(actions(out)).toHaveProperty("apply");
    expect(livingExpenses(out)).toBeGreaterThan(0);
    expect(await save(out)).toEqual(out);
  });

  it("stops being your work when something else takes over", async () => {
    const keeper = place(life(), "flock", 2);
    expect(vocation(keeper)).toBe(true);
    expect(beliefIncome(keeper)).toBeGreaterThan(1500);
    expect(keeper.job).toBe("Keeper of the bellhouse");
    const hired = structuredClone(keeper);
    hired.pay = 4000;
    hired.job = "Cook";
    const next = pick(hired, "faith");
    expect(vocation(next)).toBe(false);
    expect(next.belief!.rank).toBe(1);
    expect(await save(next)).toEqual(next);
  });

  it("closes a scene if you’ve left the place it happens in", () => {
    const novice = place(life(), "cloister", 0, 2);
    novice.choice = show(novice, "vows");
    dropStale(novice);
    expect(novice.choice?.title).toBe("Two years, and then the scissors");
    depart(novice, "called");
    dropStale(novice);
    expect(novice.choice).toBeNull();
  });

  it("asks for patience, not a perfect record", () => {
    // Stands for the coat every year, helping in between.
    let made = 0;
    for (let seed = 1; seed <= 40; seed++) {
      let s = life(seed, 30);
      s = pick(s, "faith", "faith:do:join:flock");
      for (let n = 0; n < 14 && s.belief?.road && s.belief.rank < 2; n++) {
        s = { ...s, choice: null };
        const plan = beliefPlan(s).options;
        const id = plan["faith:do:step"] ? "faith:do:step" : "faith:do:help";
        s = year(pick(s, "faith", id));
        s = { ...s, choice: null, cash: 60000 };
      }
      if (s.belief?.rank === 2) made++;
    }
    expect(made).toBeGreaterThan(30);
  });

  it("only knocks on a few doors, and never twice in a hurry", () => {
    let heard = 0;
    let most = 0;
    for (let seed = 100; seed < 300; seed++) {
      const s = mixed(seed, 19);
      const at: number[] = [];
      for (s.age = 19; s.age < 80; s.age++) {
        s.end = 90;
        if (calling(s)) at.push(s.age);
      }
      if (at.length) heard++;
      most = Math.max(most, at.length);
      if (at.length > 1) expect(at[1] - at[0]).toBeGreaterThanOrEqual(12);
    }
    expect(most).toBeLessThanOrEqual(2);
    expect(heard).toBeGreaterThan(60);
    expect(heard).toBeLessThan(190);
  });

  it("leaves room between scenes and gives way to later life", () => {
    const s = place(mixed(), "flock", 2);
    s.belief!.last = s.age - 1;
    expect(beliefBirthday(s)).toBeNull();
    s.belief!.due = [{ key: "trial", age: s.age }];
    ago(s, "rang nine", 1);
    beginLate(s).due.push("x");
    expect(beliefBirthday(s)).toBeNull();
    expect(s.belief!.due).toHaveLength(1);
    s.late!.due = [];
    expect(beliefBirthday(s)?.title).toBe("The matter of the ninth");
  });

  it("is remembered at the end", () => {
    const s = place(mixed(9, 80), "own", 3, 30);
    deed(s, "expelled by own", "Piers Halloran");
    deed(s, "rites doubt", "Fergus Nye");
    deed(s, "moustache");
    beginLate(s);
    expect(beliefFacts(s).join(" ")).toContain("expelled from it");
    expect(beliefRites(s).join(" ")).toContain("Colin");
    funeral(s);
    const said = s.log.slice(-2).map((x) => x.text);
    said.forEach(clean);
    expect(said.join(" ")).toContain("handed a sandwich");
    expect(did(s, "moustache")).toBeTruthy();
  });
});
