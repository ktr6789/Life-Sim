import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
import { tvBirthday } from "../src/tv";
import { open } from "../src/tv/events";
import { affordable, context } from "../src/tv/context";
import { breaks, visits } from "../src/tv/scenes";
import {
  begin,
  chance,
  first,
  onTv,
  posts,
  rivalName,
  station,
  take,
  tvNotice,
  tvStories,
  tvYear,
  wars,
  warsOf,
  type Post,
  type Tv,
} from "../src/tv/state";
import { begin as family } from "../src/raising/state";
import { validTv } from "../src/tv/validate";
import { cells, sights, tripChoice } from "../src/tv/war";
import { jobs } from "../src/tv/work";

const life = (seed = 7, age = 30): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  age,
  end: 90,
  energy: 95,
  cash: 60000,
  choice: null,
  used: [],
});
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
function pick(s: Life, ...keys: string[]) {
  for (const key of keys) {
    const next = act(s, "tv:" + key);
    expect(next !== s, key + " at " + s.choice?.title).toBe(true);
    expect(validTv(next), key).toBe(true);
    s = next;
  }
  return s;
}
const later = (s: Life, by = 1): Life => ({
  ...structuredClone(s),
  age: s.age + by,
  energy: 95,
  choice: null,
  used: [],
});
// Somebody already settled in a job, with the numbers a test needs.
function settled(post: Post, patch: Partial<Tv> = {}, seed = 7, age = 40) {
  const s = life(seed, age);
  begin(s, "runner");
  s.tv!.from = 22;
  s.tv!.moved = age;
  take(s, post);
  if (post === "maker") s.tv!.firm = { till: 40, hits: 0 };
  Object.assign(s.tv!, { craft: 70, trust: 60, name: 50 }, patch);
  s.tv!.moved = age - 2;
  if (s.tv!.until) s.tv!.until = age + 1;
  expect(validTv(s)).toBe(true);
  return s;
}
// Finds a seed where this year's roll lands where the test needs it.
function roll(s: Life, key: string, ok: (n: number) => boolean) {
  for (s.seed = 1; !ok(chance(s, key)); s.seed++);
  return s;
}

it("replaces your job, and leaves it when another path hires you", async () => {
  expect(actions({ ...life(), age: 17 })["tv:home"]).toBeUndefined();
  const s = pick(life(), "home", "join:runner");
  expect(s.job).toBe(posts.runner[0]);
  expect(s.pay).toBeGreaterThan(0);
  expect(actions(s).raise).toBeUndefined();
  expect(await restore(s)).toEqual(s);
  const sent = act(act(s, "chef:home"), "chef:join:pots");
  expect(sent.tv!.post).toBeUndefined();
  expect(sent.tv!.exits.at(-1)!.how).toBe("swept");
  expect(onTv(sent)).toBe(false);
  expect(validTv(sent)).toBe(true);
});
it("opens doors that your past has earned, and only those", () => {
  const doors = (s: Life) => Object.keys(act(s, "tv:home").choice!.options);
  expect(doors(life())).toEqual([
    "tv:join:runner",
    "tv:join:course",
    "tv:join:weather",
    "tv:close",
  ]);
  expect(doors({ ...life(), cash: 0 })).not.toContain("tv:join:course");
  expect(doors({ ...life(), energy: 5 })).toEqual(["tv:close"]);
  let s: Life = { ...life(), age: 30 };
  s = act(act(s, "newsroom:home"), "newsroom:join:local");
  const clip = { method: "plain", accuse: true, checked: true } as const;
  s.press!.clips = [30, 31].map((age, id) => ({
    ...clip,
    id,
    age,
    sued: false,
    prize: false,
  }));
  s.age = 32;
  s.energy = 95;
  const moved = pick(s, "home", "join:paper");
  expect(moved.tv!.post).toBe("reporter");
  expect(moved.tv!.craft).toBeGreaterThan(20);
});
it("gives the job to your rival when you miss out, and remembers the score", () => {
  const base = settled("reporter");
  const won = roll(structuredClone(base), "try", (n) => n < 10);
  const signed = pick(won, "home", "page:jobs", "try:sofa", "sign:sofa:same");
  expect(signed.tv!.post).toBe("sofa");
  expect(signed.tv!.score).toEqual([1, 0]);
  expect(signed.tv!.until).toBe(signed.age + 3);
  const missed = roll(structuredClone(base), "try", (n) => n > 90);
  const out = pick(missed, "home", "page:jobs", "try:sofa");
  expect(out.tv!.post).toBe("reporter");
  expect(out.tv!.score).toEqual([0, 1]);
  expect(out.log.at(-1)!.text).toContain(rivalName(out));
  expect(pick(out, "home").choice!.options["tv:page:jobs"]).toBeUndefined();
});
it("lets you push a contract, and lose it", () => {
  const base = settled("anchor", { ratings: 60 });
  const ok = roll(structuredClone(base), "deal", (n) => n < 10);
  const more = pick(ok, "home", "page:deal", "deal:more");
  expect(more.pay).toBeGreaterThan(ok.pay);
  expect(more.tv!.until).toBe(more.age + 3);
  const bad = roll(structuredClone(base), "deal", (n) => n > 90);
  const gone = pick(bad, "home", "page:deal", "deal:more");
  expect(gone.tv!.exits.at(-1)!.how).toBe("dropped");
  expect(gone.pay).toBe(0);
});
it("plays every set piece and every scene, both ways, and reloads each", async () => {
  for (const post of Object.keys(jobs) as Post[])
    for (let i = 0; i < jobs[post].length; i++) {
      const s = settled(post);
      s.tv!.done = jobs[post].map((_, n) => post + ":" + n);
      s.tv!.done.splice(i, 1);
      const on = pick(s, "home", "work");
      expect(on.choice!.title).toBe(jobs[post][i].title);
      expect(on.choice!.options["tv:home"]).toBe("Back");
      expect(on.choice!.text.split(" ").length).toBeLessThan(52);
      for (const id of Object.keys(on.choice!.options)) {
        const next = pick(on, id.slice(3));
        if (id === "tv:home") continue;
        expect(next.tv!.worked).toBe(next.age);
        expect(next.tv!.done).toContain(post + ":" + i);
      }
      expect(await restore(on)).toEqual(on);
    }
  for (const key of Object.keys(visits)) {
    const s = settled("anchor", {
      trips: 3,
      tripped: 30,
      name: 60,
      dirt: ["faked", "leak", "freebie", "cruel", "fixer"],
    });
    s.people.peer.name = "Alex";
    s.dating = true;
    s.memories.push("second:arrival:18", "child:arrival:30");
    family(s);
    const [w, x] = warsOf(s);
    s.tv!.fixers = { [w]: { bond: 70, fate: "lost" }, [x]: { bond: 70 } };
    if (key === "desk") s.tv!.fixers[x]!.fate = "here";
    s.tv!.shot = { war: w, age: 25, shown: key === "subject" };
    for (const empty of [false, true]) {
      if (empty) s.cash = s.energy = 0;
      const c = context(s);
      const v = visits[key];
      const shown = v.options(c).filter((o) => affordable(s, o));
      expect(shown.length, key).toBeGreaterThan(0);
      expect(v.text(c).split(" ").length, key).toBeLessThan(52);
      expect(v.text(c)).not.toMatch(/undefined| {2}/);
    }
  }
});
it("answers each scene it offers, and waits for the ones that follow", async () => {
  const met = new Set<string>();
  for (let seed = 1; seed <= 160; seed++) {
    let s = settled(
      (["sofa", "anchor", "chat", "foreign"] as const)[seed % 4],
      { dirt: seed % 2 ? ["faked"] : ["leak"], junior: 60, crew: 60 },
      seed,
      32,
    );
    if (seed % 3) {
      s.dating = true;
      s.memories.push("child:arrival:31");
      family(s);
    }
    if (seed % 4 === 3)
      Object.assign(s.tv!, {
        trips: 4,
        tripped: 31,
        strain: 60,
        held: 1,
        fixers: { [warsOf(s)[0]]: { bond: 60 } },
        shot: { war: warsOf(s)[0], age: 31, shown: seed % 8 === 3 },
      });
    for (let y = 0; y < 50; y++) {
      const c = tvBirthday(s);
      if (c) {
        const open = { ...s, choice: c };
        const ids = Object.keys(c.options);
        const id = ids[(seed + y) % ids.length];
        met.add(id.split(":")[2]);
        s = pick(open, id.slice(3));
        expect(s.tv!.seen.at(-1)!.age).toBe(s.age);
      }
      s = later(s);
      tvYear(s);
      expect(validTv(s), JSON.stringify(s.tv)).toBe(true);
    }
    if (seed % 40 === 0) expect(await restore(s)).toEqual(s);
  }
  console.log(
    "Scenes never met",
    Object.keys(visits)
      .filter((k) => !met.has(k))
      .join(" "),
  );
  expect(met.size).toBeGreaterThan(30);
  const s = settled("anchor", {
    seen: [
      { key: "junior_first", age: 30, answer: 0 },
      { key: "junior_break", age: 33, answer: 0 },
    ],
  });
  expect(open({ ...s, age: 42 })).not.toContain("junior_chair");
  const old = { ...s, age: 44 };
  expect(open(old)).toContain("junior_chair");
  const cover = pick(
    { ...old, choice: tvBirthday(old) },
    "event:junior_chair:0",
  );
  expect(cover.tv!.exits.at(-1)!.how).toBe("replaced");
  expect(cover.tv!.junior).toBeGreaterThan(70);
  // The same slip, blamed on them, comes back as a different boss.
  const other = structuredClone(old);
  other.tv!.seen[1].answer = 1;
  expect(open(other)).toContain("junior_return");
  expect(open(other)).not.toContain("junior_chair");
});
it("plays every scene through the game, every way it can go, and reloads", async () => {
  const play = (key: string) => {
    // Rivals come in three sorts, and some scenes need a particular one.
    for (let seed = 1; seed < 400; seed++)
      for (const post of ["reporter", "anchor", "foreign"] as const)
        for (const age of [33, 50, 63, 70]) {
          const s = settled(post, {}, seed, age);
          const m = s.tv!;
          const [w, x] = warsOf(s);
          Object.assign(m, {
            trips: 4,
            tripped: 23,
            held: 1,
            strain: 60,
            junior: 80,
            crew: 70,
            moved: age - 2,
            dirt: ["faked", "leak", "freebie", "cruel", "fixer"],
            shot: { war: w, age: 23, shown: key === "subject" },
            jobs: ["runner", "reporter", "foreign", "anchor"],
            fixers: {
              [w]: { bond: 70, fate: "lost" },
              [x]: key === "desk" ? { bond: 70, fate: "here" } : { bond: 70 },
            },
          });
          s.dating = true;
          if (key === "break_affair")
            s.lovers = {
              affair: { id: "x", name: "Robin", since: 30, bond: 40 },
              seen: [],
            } as never;
          s.memories.push("second:arrival:18", "child:arrival:" + (age - 9));
          family(s);
          const chain = [];
          for (let v = visits[key]; v.after; v = visits[v.after[0]])
            chain.unshift({ key: v.after[0], answer: v.after[1] ?? 0 });
          // Anything earlier has to be far enough back for the next to follow.
          m.seen = chain.map((e, i) => ({ ...e, age: 22 + i * 2 }));
          if (
            age > 64 ||
            ["lighthouse", "junior_call", "podcast", "shopping"].includes(key)
          ) {
            m.exits = [{ age: age - 1, post, how: "left" }];
            delete m.post;
            delete m.until;
            m.years = 0;
            s.job = "Unemployed";
            s.pay = 0;
          }
          if (validTv(s) && open(s).includes(key)) return s;
        }
  };
  const missing: string[] = [];
  for (const key of Object.keys(visits)) {
    const s = play(key);
    if (!s) {
      missing.push(key);
      continue;
    }
    const c = context(s);
    for (const [i, o] of visits[key].options(c).entries()) {
      const id = `tv:event:${key}:${i}`;
      for (const good of o.odds === undefined ? [true] : [true, false]) {
        const t = structuredClone(s);
        if (o.odds !== undefined) {
          let n = 0;
          // Only the roll changes, so move the age and seed along together.
          while (chance(t, "event:" + key) < o.odds !== good && n++ < 300)
            t.seed += 7919 * 3;
          if (!open(t).includes(key)) continue;
        }
        t.choice = { title: "x", text: "x", options: { [id]: "x" } };
        const next = act(t, id);
        expect(next, id).not.toBe(t);
        expect(next.tv!.seen.at(-1), id).toEqual({
          key,
          age: t.age,
          answer: i,
        });
        expect(next.log.length, id).toBeGreaterThan(t.log.length);
        expect(validTv(next), id + JSON.stringify(next.tv)).toBe(true);
        if (good && !s.lovers) expect(await restore(next), id).toEqual(next);
      }
    }
  }
  // These need a police record, a habit or a false story from another path.
  expect(missing).toEqual(["break_record", "break_habit", "break_print"]);
});
it("turns what you did into a scandal, and denying it can end the job", () => {
  const s = settled("anchor", { dirt: ["faked"] });
  expect(open(s)).toContain("break_faked");
  expect(open(settled("anchor"))).not.toContain("break_faked");
  expect(open(settled("anchor", { dirt: ["faked"], name: 5 }))).not.toContain(
    "break_faked",
  );
  const choice = {
    title: "x",
    text: "x",
    options: { "tv:event:break_faked:1": "x" },
  };
  const bad = roll(structuredClone(s), "event:break_faked", (n) => n > 75);
  const out = pick({ ...bad, choice }, "event:break_faked:1");
  expect(out.tv!.exits.at(-1)!.how).toBe("sacked");
  expect(out.tv!.cold).toBe(out.age + 3);
  const back = pick(later(out), "home", "page:jobs");
  expect(back.choice!.options["tv:try:anchor"]).toBeUndefined();
  expect(back.choice!.options["tv:try:reporter"]).toBeDefined();
  const healed = pick(later(out, 3), "home", "page:jobs");
  expect(healed.choice!.options["tv:try:sofa"]).toBeDefined();
  expect(Object.keys(breaks).length).toBe(9);
});

const reporter = (seed: number, patch: Partial<Tv> = {}) =>
  settled("foreign", { trained: true, ...patch }, seed);
it("goes to a war and comes home with a picture you chose", async () => {
  const s = roll(reporter(1), "road", (n) => n > 60);
  const war = warsOf(s)[0];
  const there = pick(
    s,
    "home",
    "page:war",
    "page:war:" + war,
    `go:${war}:fixer`,
  );
  expect(there.energy).toBe(70);
  expect(there.choice!.text).toContain(wars[war][2]);
  expect(await restore(there)).toEqual(there);
  const shoot = pick(there, "trip:0");
  expect(shoot.choice!.title).toBe("The picture");
  const shown = pick(shoot, "trip:0"),
    kept = pick(shoot, "trip:1");
  expect(shown.tv!.shot).toEqual({ war, age: 40, shown: true });
  expect(shown.tv!.name).toBeGreaterThan(kept.tv!.name);
  expect(kept.tv!.trust).toBeGreaterThan(shown.tv!.trust);
  expect(shown.tv!.strain).toBeGreaterThan(15);
  expect(shown.tv!.trip).toBeUndefined();
  expect(open({ ...shown, age: 47 })).toContain("subject");
  expect(open({ ...kept, age: 49 })).toContain("drawer");
  expect(open({ ...kept, age: 49 })).not.toContain("subject");
  expect(
    pick(shown, "home", "page:war").choice!.options["tv:page:war:" + war],
  ).toBeUndefined();
});
it("is held, and what you say about your fixer follows you home", async () => {
  const s = roll(reporter(1), "road", (n) => n >= 2 && n < 9);
  const war = warsOf(s)[0];
  const taken = pick(
    s,
    "home",
    "page:war",
    "page:war:" + war,
    `go:${war}:fixer`,
    "trip:0",
  );
  expect(taken.choice!.title).toBe(cells[0].title);
  expect(await restore(taken)).toEqual(taken);
  const told = pick(taken, "trip:1", "trip:0", "trip:1");
  expect(told.tv!.fixers[war]!.fate).toBe("lost");
  expect(told.tv!.dirt).toContain("fixer");
  expect(told.tv!.held).toBe(1);
  expect(open({ ...told, age: 43 })).toContain("sister");
  expect(open({ ...told, age: 43 })).not.toContain("visa");
  const kept = pick(taken, "trip:0", "trip:1", "trip:1");
  expect(open({ ...kept, age: 43 })).toContain("visa");
  expect(tvStories(told).join(" ")).toContain("never came back");
  expect(
    pick(later(told), "home", "page:war").choice!.options["tv:page:war:" + war],
  ).toBeUndefined();
});
it("can hurt you or kill you, and training halves the odds", () => {
  const hit = roll(reporter(1), "road", (n) => n > 15 && n < 19);
  const war = warsOf(hit)[0];
  const path = ["home", "page:war", "page:war:" + war, `go:${war}:fixer`];
  const wounded = pick(hit, ...path, "trip:0");
  expect(wounded.choice!.title).toBe("Hit");
  const home = pick(wounded, "trip:1");
  expect(home.fitness).toBeLessThan(hit.fitness - 15);
  expect(home.tv!.hurt).toBe(1);
  const dead = pick(
    roll(reporter(1), "road", (n) => n < 2),
    "home",
    "page:war",
  );
  const there = warsOf(dead)[0];
  const end = pick(dead, "page:war:" + there, `go:${there}:fixer`, "trip:0");
  expect(end.age).toBe(end.end);
  expect(end.choice).toBeNull();
  expect(end.tv!.exits.at(-1)!.how).toBe("lost");
  expect(tvNotice(end)).toContain("killed");
  const label = (s: Life) =>
    pick(s, "home", "page:war", "page:war:" + warsOf(s)[0]).choice!.options[
      `tv:go:${warsOf(s)[0]}:fixer`
    ];
  const killed = (s: Life) => Number(/(\d+)% killed/.exec(label(s))![1]);
  expect(killed(reporter(3, { trained: false }))).toBe(2 * killed(reporter(3)));
  const roof = pick(reporter(1), "home", "page:war");
  const w = warsOf(roof)[0];
  const safe = pick(roof, "page:war:" + w, `go:${w}:roof`, "trip:0");
  expect(safe.tv!.trip).toBeUndefined();
  expect(safe.fitness).toBe(roof.fitness);
});
it("carries the war home, and eases when you talk", () => {
  const s = settled("foreign", { strain: 70, trips: 2, tripped: 39 });
  s.dating = true;
  s.people.peer.trust = 70;
  const year = later(s);
  tvYear(year);
  expect(year.people.peer.trust).toBeLessThan(70);
  const talked = pick(s, "home", "page:people", "do:talk");
  expect(talked.tv!.strain).toBe(52);
  expect(
    pick(talked, "home", "page:people").choice!.options["tv:do:talk"],
  ).toBeUndefined();
});
it("drops a failing host, replaces an older one and keeps a good one", () => {
  const end = (patch: Partial<Tv>, key: string, age = 50) => {
    const s = settled("anchor", patch, 7, age);
    s.tv!.years = s.tv!.total = 2;
    roll(Object.assign(s, { age: age + 1 }), key, (n) => n < 10);
    s.tv!.until = age + 3;
    tvYear(s);
    expect(validTv(s)).toBe(true);
    return s.tv!.exits.at(-1)?.how;
  };
  expect(end({ ratings: 10, worked: 49 }, "axe")).toBe("dropped");
  expect(end({ ratings: 45, worked: 50 }, "young")).toBe("replaced");
  expect(end({ ratings: 45, worked: 38 }, "young", 38)).toBeUndefined();
  expect(end({ ratings: 80, worked: 50 }, "young")).toBeUndefined();
  expect(end({}, "axe", 64)).toBe("retired");
});
it("runs a company that can pay, sell or go under", async () => {
  const s = pick(settled("reporter"), "home", "page:jobs", "found");
  expect(s.cash).toBe(40000);
  expect(s.tv!.firm).toEqual({ till: 40, hits: 0 });
  const paid = pick(s, "home", "draw");
  expect(paid.cash).toBe(50000);
  expect(paid.tv!.firm!.till).toBe(30);
  expect(pick(s, "home", "sell").cash).toBe(80000);
  expect(await restore(paid)).toEqual(paid);
  let broke = paid;
  for (let i = 0; i < 3; i++) {
    broke = later(broke);
    tvYear(broke);
  }
  expect(broke.tv!.exits.at(-1)!.how).toBe("bust");
});
it("hides what you can’t afford, and never traps you", () => {
  const s = settled("foreign", { strain: 30 });
  Object.assign(s, { cash: 0, energy: 0 });
  for (const page of ["page:war", "page:people"]) {
    const on = pick(s, "home", page);
    for (const label of Object.values(on.choice!.options))
      expect(label).not.toMatch(/energy|· \$/);
    expect(on.choice!.options["tv:home"]).toBe("Back");
    expect(pick(on, "home", "close").choice).toBeNull();
  }
  const rich = pick(settled("reporter", { name: 90, trust: 90 }), "home");
  for (const page of ["page:jobs", "page:war", "page:people"])
    expect(
      Object.keys(pick(rich, page).choice!.options).length,
    ).toBeLessThanOrEqual(8);
  expect(Object.keys(rich.choice!.options).length).toBeLessThanOrEqual(8);
});
it("keeps uninvited scenes away from old saves and the starter life", () => {
  for (let age = 30; age < 60; age++)
    for (const patch of [{ seed: 42 }, { missing: undefined }])
      expect(
        tvBirthday({
          ...settled("anchor", { dirt: ["faked"] }),
          age,
          ...patch,
        }),
      ).toBeNull();
});
it("rejects broken records", () => {
  const s = settled("anchor");
  for (const patch of [
    { extra: 1 },
    { post: "pope" },
    { craft: 101 },
    { jobs: [] },
    { until: undefined },
    { firm: { till: 1, hits: 0 } },
    { held: 1 },
    { trips: 1 },
    { dirt: ["faked", "faked"] },
    { dirt: ["murder"] },
    { done: ["anchor:9"] },
    { seen: [{ key: "nope", age: 30, answer: 0 }] },
    { seen: [{ key: "junior_chair", age: 30, answer: 0 }] },
    { exits: [{ age: 30, post: "anchor", how: "lost" }] },
    { score: [99, 0] },
    { from: 17 },
    { fixers: { mars: { bond: 1 } } },
    {
      trip: {
        age: 40,
        war: "osk",
        way: "roof",
        step: "file",
        sight: "",
        cell: 0,
      },
    },
  ])
    expect(
      validTv({ ...s, tv: { ...s.tv!, ...patch } } as Life),
      JSON.stringify(patch),
    ).toBe(false);
});
it("plays different lives from the same start", () => {
  const cast = new Set<string>();
  for (let seed = 1; seed < 80; seed++) {
    const s = settled("anchor", {}, seed);
    cast.add([station(s)[0], rivalName(s), warsOf(s).join()].join("|"));
  }
  expect(cast.size).toBeGreaterThan(20);
  expect(Object.keys(sights).length).toBe(12);
  expect(first(rivalName(life()))).not.toContain(" ");
});

// Presses whatever is there, the way somebody bored would, for a whole working life.
async function wander(seed: number, done: Set<string>) {
  let n = seed * 7919;
  const next = (max: number) => {
    n = (Math.imul(n, 1103515245) + 12345) >>> 0;
    return Math.floor((n / 4294967296) * max);
  };
  let s = { ...life(seed, 20), cash: 8000 };
  const ends = new Set<string>();
  for (let step = 0; step < 420 && s.age < s.end; step++) {
    const before = s;
    if (s.choice) {
      const ids = Object.keys(s.choice.options);
      // Whatever the rest of the game asks gets its last answer, and mostly television gets picked.
      const mine = ids.filter((id) => id.startsWith("tv:"));
      const from = mine.length ? mine : ids;
      s = act(s, from[next(from.length)]);
      if (s === before) s = act(s, ids.at(-1)!);
      if (mine.length) expect(s, before.choice!.title).not.toBe(before);
    } else if (next(5) < 3 && actions(s)["tv:home"]) s = act(s, "tv:home");
    else s = act(s, "age");
    if (s === before) break;
    if (s.tv) {
      expect(validTv(s), JSON.stringify(s.tv)).toBe(true);
      const copy = JSON.parse(JSON.stringify(s)) as Life;
      expect(validTv(copy)).toBe(true);
      if (s.tv.trip) expect(tripChoice(s).options).toEqual(s.choice!.options);
    }
    if (step % 30 === 0 || s.tv?.trip) expect(await restore(s)).toEqual(s);
  }
  for (const e of s.tv?.exits ?? []) ends.add(e.how);
  for (const e of ends) done.add(e);
  for (const p of s.tv?.jobs ?? []) done.add("job:" + p);
  return s;
}
it("survives being played at random, and ends in different places", async () => {
  const done = new Set<string>();
  let years = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const s = await wander(seed, done);
    years += s.age - 20;
  }
  console.log("Television lives", years / 24, [...done].join(" "));
  expect(done.size).toBeGreaterThan(8);
});
