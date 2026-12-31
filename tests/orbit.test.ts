import { describe, expect, it } from "vitest";
import {
  act,
  actions,
  canSkipYears,
  netWorth,
  start,
  type Life,
} from "../src/life";
import { orbitBirthday, present, ready } from "../src/orbit/events";
import { scenes } from "../src/orbit/scenes";
import { orbitPlan } from "../src/orbit/plan";
import {
  begin,
  ends,
  finish,
  has,
  intake,
  later,
  posts,
  setPost,
  wayIds,
  type Aboard,
  type Post,
} from "../src/orbit/state";
import { orbitNotice, orbitStories } from "../src/orbit/story";
import { validOrbit } from "../src/orbit/validate";
import { begin as raise } from "../src/raising/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

const adult = (seed = 77, age = 28): Life =>
  Object.assign(mixStories(act(start(seed, "Jo", 18), "food")), {
    age,
    cash: 50000,
    energy: 100,
    choice: null,
  });
const go = (s: Life, ...ids: string[]) =>
  ids.reduce((life, id) => {
    const next = act(life, id);
    expect(next, id).not.toBe(life);
    return next;
  }, s);
const reload = async (s: Life, what = "") => {
  const back = await readBackup(new File([await exportBackup(s)], "jo.json"));
  expect(back, what).toEqual(s);
};
const partner = (s: Life) => {
  s.dating = true;
  s.people.peer.trust = 60;
  s.people.peer.closeness = 60;
  return s;
};
const child = (s: Life, at: number) => {
  s.memories.push("child:arrival:" + at, "child:name:Kit");
  raise(s);
  return s;
};
const posted = (post: Post, s = adult(), rank = 0) => {
  begin(s);
  setPost(s, post, rank);
  return s;
};
const away = (
  kind: "orbit" | "ice",
  s = posted("corps", adult(77, 34), 1),
  who: Aboard["with"] = "both",
) => {
  begin(s).aboard = {
    kind,
    step: 2,
    wear: 30,
    work: 20,
    with: kind === "ice" ? "none" : who,
    did: [],
  };
  return s;
};
// The first seed from here that rolls the way the test needs.
const find = (make: (seed: number) => Life | null) => {
  for (let seed = 50; seed < 400; seed++) {
    const s = make(seed);
    if (s) return s;
  }
  throw Error("nobody did it");
};
const launched = () =>
  find((seed) => {
    const s = posted("corps", adult(seed, 34), 1);
    s.orbit!.seat = 34;
    const next = go(s, "orbit:home", "orbit:do:go");
    return next.orbit!.aboard ? next : null;
  });
const wintering = () =>
  find((seed) => {
    const next = go(adult(seed), "orbit:home", "orbit:do:ice");
    return next.orbit!.aboard ? next : null;
  });

describe("the way in", () => {
  it("is open from 18, and leaves nothing behind until you do something", () => {
    const s = adult(77, 18);
    expect(actions(s)["orbit:home"]).toBe("The long way up");
    const open = go(s, "orbit:home");
    expect(open.orbit).toBeUndefined();
    expect(open.choice!.text).toContain("Eleven thousand");
    expect(go(open, "orbit:close").orbit).toBeUndefined();
    expect(go(open, "orbit:do:ready").orbit!.ready).toBe(23);
  });
  it("opens every four years, between 21 and 45, and shows the odds", () => {
    for (let age = 19; age < 49; age++) {
      const label = orbitPlan(adult(77, age)).options["orbit:do:apply"];
      expect(!!label, String(age)).toBe(
        intake(adult(77, age)) && age >= 21 && age <= 45,
      );
      if (label) expect(label).toMatch(/\d+% chance/);
    }
  });
  it("goes from the form to the thick envelope, or to a no with somewhere to go", async () => {
    const got = { in: 0, no: 0 };
    for (let n = 1; n <= 120; n++) {
      // Small seeds next to each other roll alike.
      const seed = (n * 2654435761) >>> 0;
      let s = adult(seed);
      while (!intake(s)) s.age++;
      begin(s).ready = 100;
      s = go(s, "orbit:home", "orbit:do:apply");
      while (s.choice) {
        expect(
          Object.keys(s.choice.options).every((k) => k.startsWith("orbit:ev:")),
        ).toBe(true);
        if (n < 10) await reload(s);
        const [first] = Object.keys(s.choice.options);
        const no = first.startsWith("orbit:ev:pick:no");
        s = go(s, first);
        if (no) got.no++;
      }
      if (s.orbit!.post) {
        got.in++;
        expect(s.job).toBe("Trainee astronaut");
        expect(s.pay).toBeGreaterThan(0);
      }
    }
    expect(got.no).toBeGreaterThan(80);
    expect(got.in).toBeGreaterThan(0);
    expect(got.in).toBeLessThan(25);
  });
  it("lets you say you nearly went, once", () => {
    const s = adult();
    begin(s).tries = 1;
    s.choice = present(s, "pick:no");
    const told = go(s, "orbit:ev:pick:no:2");
    expect(told.orbit!.due.map((d) => d.key)).toContain("out:boast");
    expect(Object.keys(present(told, "pick:no")!.options)).not.toContain(
      "orbit:ev:pick:no:2",
    );
  });
  it("won’t take somebody with a case, a course or a company to run", () => {
    const s = adult();
    s.course = { track: "tech", years: 1 } as unknown as Life["course"];
    const plan = orbitPlan(s);
    expect(plan.options["orbit:do:control"]).toBeUndefined();
    expect(plan.text).toContain("course");
  });
});

describe("the job", () => {
  it("replaces the ordinary career while it lasts", () => {
    const s = posted("corps");
    for (const id of ["apply", "raise", "hours", "empire", "service:home"])
      expect(actions(s)[id], id).toBeUndefined();
    const left = go(s, "orbit:home", "orbit:do:leave");
    expect(left.orbit!.post).toBeUndefined();
    expect(left.job).not.toBe("Trainee astronaut");
    expect(left.pay).toBe(0);
  });
  it("gives up the post when another story changes your job", async () => {
    for (const post of Object.keys(posts) as Post[]) {
      const s = posted(post);
      s.job = "Shepherd";
      const next = go(s, "orbit:home", "orbit:close");
      expect(next.orbit!.post).toBeUndefined();
      expect(next.job).toBe("Shepherd");
      await reload(next, post);
    }
  });
  it("makes you wait two years, then somebody else goes", () => {
    const s = posted("corps");
    expect(orbitPlan(s).options["orbit:do:seat"]).toBeUndefined();
    setPost(s, "corps", 1);
    expect(orbitPlan(s).options["orbit:do:seat"]).toMatch(/\d+% chance/);
    const old = posted("corps", adult(77, 55), 1);
    expect(orbitPlan(old).options["orbit:do:seat"]).toBeUndefined();
  });
  it("stops at 65 for everybody", () => {
    for (const post of Object.keys(posts) as Post[]) {
      let s = posted(post, adult(77, 64));
      s.end = 88;
      for (let i = 0; i < 40 && s.age < 66; i++)
        s = act(s, s.choice ? Object.keys(s.choice.options).at(-1)! : "age");
      expect(s.age, post).toBe(66);
      expect(s.orbit!.post, post).toBeUndefined();
      expect(s.orbit!.end, post).toBeDefined();
    }
  });
});

describe("being away", () => {
  it("leaves you a telephone and a bank", async () => {
    for (const make of [launched, wintering]) {
      let s = make();
      await reload(s);
      let scenesSeen = 0;
      while (s.choice) {
        s = go(s, Object.keys(s.choice.options)[0]);
        await reload(s);
        scenesSeen++;
        if (s.age >= s.end) return;
      }
      expect(scenesSeen).toBeGreaterThan(4);
      expect(Object.keys(actions(s)).sort()).toEqual([
        "bank",
        "invest",
        "orbit:home",
      ]);
      expect(canSkipYears(s)).toBe(false);
      for (const id of ["date", "apply", "sea:home", "gym", "nights:home"])
        expect(act(s, id), id).toBe(s);
      const age = s.age;
      const landing = go(s, "age");
      expect(landing.age).toBe(age);
      expect(Object.keys(landing.choice!.options)[0]).toMatch(
        /orbit:ev:(down|springplane)/,
      );
      const home = go(landing, Object.keys(landing.choice!.options)[0]);
      expect(home.orbit!.aboard).toBeUndefined();
      expect(home.orbit!.trips).toHaveLength(1);
      await reload(home);
      // The year’s gone, though you’re back.
      while (home.choice) home.choice = null;
      for (const id of [
        "sea:home",
        "quest:home",
        "good:home",
        "service:home",
        "nights:home",
      ])
        if (actions(home)[id]) {
          const menu = act(home, id);
          expect(menu.choice, id).toBeTruthy();
        }
      expect(orbitPlan(home).options["orbit:do:ice"]).toBeUndefined();
      expect(orbitPlan(home).options["orbit:do:go"]).toBeUndefined();
    }
  });
  it("won’t start in a year that something else has", () => {
    const s = posted("corps", adult(77, 34), 1);
    s.orbit!.seat = 34;
    expect(orbitPlan(s).options["orbit:do:go"]).toBeDefined();
    const caught = structuredClone(s);
    caught.memories.push("child:expecting:34");
    s.crime = { case: {} } as unknown as Life["crime"];
    expect(orbitPlan(s).options["orbit:do:go"]).toBeUndefined();
    expect(orbitPlan(s).options["orbit:do:ice"]).toBeUndefined();
    expect(orbitPlan(s).text).toContain("case");
  });
});

describe("every scene", () => {
  const people = {
    alone: (s: Life) => s,
    family: (s: Life) => child(partner(s), s.age - 7),
    sour: (s: Life) => {
      child(partner(s), s.age - 30);
      s.people.peer.trust = 10;
      return s;
    },
    orphan: (s: Life) => {
      s.people.mum.lostAt = s.people.dad.lostAt = s.age - 1;
      return s;
    },
    worried: (s: Life) => {
      s.people.mum.lostAt = s.age + 1;
      return s;
    },
  };
  // Not everybody’s station gets hit.
  const hit = find((seed) =>
    has(adult(seed), "hatch", 0.55) ? adult(seed) : null,
  ).seed;
  // Everything that a scene could need to have happened first.
  const deeds: string[][] = [
    [],
    [
      "in",
      "met",
      "hid",
      "sabotage",
      "sold",
      "shut",
      "valve",
      "crystal",
      "slices",
      "letter",
      "ged",
      "fitted",
      "napkin",
      "tape",
      "blamed",
    ],
    ["met", "boast"],
    ["in", "met", "lost:tibby", "sold", "blamed", "shut"],
  ];
  const states = function* (key: string) {
    const on = scenes[key].on;
    for (const [who, change] of Object.entries(people))
      for (const past of deeds)
        for (const flew of [false, true])
          for (const post of on && Object.hasOwn(posts, on)
            ? [on as Post]
            : [undefined, "corps" as const, "upward" as const]) {
            const s = change(adult(hit, flew ? 46 : 38));
            const o = begin(s);
            o.from = 20;
            o.tries = 2;
            o.ready = o.favour = o.crew = o.fame = 60;
            // What comes back has nearly always been a while.
            o.deeds = past.map((k) => ({ key: k, age: 22 }));
            if (post) setPost(s, post, flew && post !== "chair" ? 1 : 0);
            if (flew)
              o.trips = [
                { kind: "orbit", age: 30, how: "rough" },
                { kind: "ice", age: 31, how: "bad" },
              ];
            const lost = past.includes("lost:tibby");
            if (on === "orbit" || ["eve", "launch", "down"].includes(key))
              away("orbit", s, lost ? "baxter" : "both");
            if (on === "ice" || ["lastplane", "springplane"].includes(key))
              away("ice", s);
            if (key === "list") o.seat = s.age + 1;
            if (ready(s, key))
              yield [
                `${key} ${who} ${past.length} ${flew} ${post}`,
                s,
              ] as const;
          }
  };
  const keys = Object.keys(scenes);
  const wrong =
    /undefined|null|NaN|\[object|\bthe the\b|\s{2}|\s[.,?!]|\.\.(?!\.)|\b1 years|“\s|\bIt’s \w+ years ago old/;
  // In quarters, so that none is slow.
  for (const half of [0, 1, 2, 3])
    it(`can happen, can be answered with nothing, and can be saved, part ${half + 1}`, async () => {
      for (const [n, key] of keys.entries()) {
        if (n % 4 !== half) continue;
        let times = 0;
        for (const [name, s] of states(key)) {
          times++;
          const broke = structuredClone(s);
          broke.cash = broke.energy = 0;
          const least = Object.keys(present(broke, key)!.options);
          expect(least.length, name).toBeGreaterThan(0);
          const c = present(s, key)!;
          for (const line of [c.text, ...Object.values(c.options)])
            expect(line, name).not.toMatch(wrong);
          s.choice = c;
          // Every answer once per scene, and one of them for each kind of life.
          const ids = Object.keys(c.options);
          for (const id of times <= 2 ? ids : [ids[times % ids.length]]) {
            const next = act(s, id);
            expect(next, `${name} ${id}`).not.toBe(s);
            expect(validOrbit(next), `${name} ${id}`).toBe(true);
            for (const { text } of next.log.slice(s.log.length))
              expect(text, `${name} ${id}`).not.toMatch(wrong);
            if (times === 1) await reload(next, `${name} ${id}`);
          }
        }
        expect(times, key).toBeGreaterThan(0);
      }
    });
  it("names nobody who isn’t there", () => {
    for (const key of keys)
      for (const [name, s] of states(key)) {
        const c = present(s, key)!;
        if (name.includes(" alone "))
          expect(c.text, name).not.toMatch(/\bKit\b/);
        if (!s.dating) expect(c.text, name).not.toContain(s.people.peer.name);
        if (name.includes(" orphan "))
          expect(c.text, name).not.toMatch(/\b(Mum|Dad)\b/);
      }
  });
  it("only promises scenes that exist", () => {
    for (const { answers } of Object.values(scenes))
      for (const [, fx, , bad] of answers)
        for (const [key] of [...(fx.then ?? []), ...(bad?.[1].then ?? [])])
          expect(Object.hasOwn(scenes, key), key).toBe(true);
    for (const how of Object.keys(ends))
      if (how !== "lost") expect(scenes["after:" + how], how).toBeDefined();
  });
  it("only lets in people who kept quiet or owned up once", () => {
    // A promise is only ever queued once, and never again after it’s been kept.
    const s = adult();
    const o = begin(s);
    later(s, "legs", 1);
    later(s, "legs", 2);
    expect(o.due).toHaveLength(1);
    o.due = [];
    o.seen.push({ key: "legs", age: s.age, answer: 0 });
    later(s, "legs", 1);
    expect(o.due).toHaveLength(0);
  });
});

describe("keeping out of the way", () => {
  it("never turns up uninvited in a shared or older life", () => {
    for (const seed of [42, 77])
      for (let age = 26; age < 64; age++) {
        const s = posted("corps", adult(seed, age), 1);
        if (seed !== 42) delete s.missing;
        later(s, "meet", 0);
        expect(orbitBirthday(s)).toBeNull();
      }
    const none = adult(77);
    expect(orbitBirthday(none)).toBeNull();
  });
  it("keeps a promise waiting until it can be said", () => {
    const s = posted("control", adult(77, 40));
    later(s, "swam2", 0);
    expect(orbitBirthday(s)?.title).not.toBe(scenes.swam2.title);
    expect(s.orbit!.due).toHaveLength(1);
  });
});

describe("the ways it ends", () => {
  it("has an ending for each way of stopping, and lets you live on", async () => {
    for (const how of Object.keys(ends) as (keyof typeof ends)[]) {
      if (how === "lost") continue;
      const s = posted("corps", adult(77, 50), 1);
      if (how === "ice")
        s.orbit!.trips = [
          { kind: "ice", age: 40, how: "well" },
          { kind: "ice", age: 41, how: "well" },
        ].map((t) => ({ ...t, kind: "ice" as const, how: "well" as const }));
      s.orbit!.from = 30;
      finish(s, how);
      s.job = "Unemployed";
      s.pay = 0;
      expect(actions(s)["orbit:home"], how).toBeUndefined();
      expect(orbitStories(s).at(-1)).toContain("At 50 you");
      expect(s.orbit!.due.map((d) => d.key)).toEqual(["after:" + how]);
      await reload(s, how);
      s.age = 77;
      if (ready(s, "after:" + how))
        expect(orbitBirthday(s)?.title).toBe(scenes["after:" + how].title);
    }
  });
  it("can kill you, and settles what you left", async () => {
    const dead = find((seed) => {
      const s = away("orbit", partner(posted("corps", adult(seed, 36), 1)));
      s.orbit!.aboard!.wear = 100;
      s.choice = present(s, "down");
      const next = act(s, "orbit:ev:down:1");
      return next.orbit!.end?.how === "lost" ? next : null;
    });
    expect(dead.age).toBe(dead.end);
    expect(dead.choice).toBeNull();
    expect(actions(dead)).toEqual({});
    expect(dead.log.at(-1)!.text).toContain("corridor by the lifts");
    expect(orbitNotice(dead)).toContain("corridor");
    expect(Number.isFinite(netWorth(dead))).toBe(true);
    await reload(dead);
    expect(act(dead, "age")).toBe(dead);
  });
});

describe("saves", () => {
  it("reads a life that never looked up", async () => {
    const s = adult();
    expect(validOrbit(s)).toBe(true);
    await reload(s);
  });
  it("survives your job, home, marriage and children changing", async () => {
    for (const post of [...(Object.keys(posts) as Post[]), undefined]) {
      const s = post ? posted(post, adult(77, 40), 0) : adult(77, 40);
      begin(s).from = 20;
      for (const change of [
        partner,
        (x: Life) => child(x, 30),
        (x: Life) => Object.assign(x, { dating: false }),
        (x: Life) => Object.assign(x, { job: "Unemployed", pay: 0 }),
        (x: Life) => Object.assign(x, { track: "tech", rank: 2 }),
      ]) {
        change(s);
        expect(validOrbit(s)).toBe(true);
      }
    }
  });
  it("turns away nonsense", async () => {
    const good = away("orbit");
    good.orbit!.from = 20;
    good.orbit!.way = wayIds[0];
    good.orbit!.trips.push({ kind: "ice", age: 30, how: "well" });
    good.orbit!.seen.push({ key: "legs", age: 31, answer: 0 });
    good.orbit!.due.push({ key: "bored", age: 35 });
    good.orbit!.deeds.push({ key: "in", age: 28 });
    expect(validOrbit(good)).toBe(true);
    const bad: [string, (o: any) => void][] = [
      ["extra", (o) => (o.wings = 2)],
      ["missing", (o) => delete o.ready],
      ["from", (o) => (o.from = 12)],
      ["future", (o) => (o.since = 99)],
      ["meter", (o) => (o.body = 101)],
      ["fraction", (o) => (o.crew = 1.5)],
      ["way", (o) => (o.way = "toString")],
      ["post", (o) => (o.post = "pilot")],
      ["rank", (o) => (o.rank = 9)],
      ["rank without a post", (o) => delete o.post],
      ["seat", (o) => (o.seat = 80)],
      ["trip", (o) => (o.trips[0].kind = "moon")],
      ["trip age", (o) => (o.trips[0].age = 70)],
      ["how", (o) => (o.trips[0].how = "badly")],
      ["scene", (o) => (o.seen[0].key = "constructor")],
      ["answer", (o) => (o.seen[0].answer = 9)],
      ["twice", (o) => o.seen.push({ ...o.seen[0] })],
      ["due", (o) => (o.due[0].age = 400)],
      ["due twice", (o) => o.due.push({ ...o.due[0] })],
      ["deed", (o) => (o.deeds[0].key = "")],
      ["with", (o) => (o.aboard.with = "Rex")],
      ["wear", (o) => (o.aboard.wear = -1)],
      ["did", (o) => (o.aboard.did = ["mend", "mend"])],
      ["ended and still up there", (o) => (o.end = { how: "hung", age: 34 })],
      ["an ending that isn’t", (o) => (o.end = { how: "won", age: 34 })],
      ["a list", (o) => (o.due = {})],
    ];
    for (const [name, spoil] of bad) {
      const s = structuredClone(good);
      spoil(s.orbit);
      expect(validOrbit(s), name).toBe(false);
      await expect(reload(s), name).rejects.toThrow();
    }
  });
});
