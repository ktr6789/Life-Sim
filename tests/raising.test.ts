import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { begin as beginCrime } from "../src/crime/state";
import { begin as beginPolitics } from "../src/politics/state";
import { begin as beginLate, warmth } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";
import {
  about,
  raisingBirthday,
  show,
  story,
  storyKeys,
} from "../src/raising/events";
import {
  became,
  begin,
  bond,
  brood,
  deed,
  did,
  find,
  natures,
  portrait,
  retell,
  shift,
  styles,
  welcome,
  wounds,
  gifts,
  type Ctx,
  type Raising,
  type Style,
} from "../src/raising/state";
import { chances, turns, type Turn } from "../src/raising/turns";
import { childActions } from "../src/relationships/parenting";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { mixStories, roll } from "../src/storyMix";

// A parent with one or two children, set up without playing up to it.
function parent(seed = 42, age = 36, rest: Partial<Life> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  Object.assign(s, {
    age,
    home: "Studio",
    dating: true,
    cash: 90000,
    used: [],
    energy: 85,
    end: Math.max(s.end, 80, age + 6),
  });
  s.memories.push("child:arrival:28", "second:arrival:31");
  return Object.assign(s, rest);
}
const mixedParent = (seed: number, age = 28, rest: Partial<Life> = {}) =>
  mixStories(parent(seed, age, rest));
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
const year = (s: Life) => act({ ...s, choice: null }, "age");
// A year without money starts with a letter about the rent.
const brokeYear = (s: Life) => {
  const next = year({ ...s, cash: 0, pay: 0 });
  return next.choice?.options.arrears ? act(next, "arrears") : next;
};
const kid = (s: Life, id = "child") => find(s, id)!;
const fresh = (s: Life) => ({ ...s, choice: null, used: [], energy: 85 });
const clean = (text: string) => {
  expect(text).not.toMatch(/undefined|NaN|null|\[object|\{|'| {2}|“”/);
  expect(text.length).toBeGreaterThan(3);
};
function seeded(make: (seed: number) => Life, ok: (s: Life) => boolean) {
  for (let seed = 1; seed < 400; seed++) {
    const s = make(seed);
    if (ok(s)) return s;
  }
  throw Error("No seed matched");
}
// Plays from the first birth, choosing one style for both children and spending time or not.
function bringUp(seed: number, style: Style | null, time: boolean, to = 59) {
  let s = mixedParent(seed);
  s.end = Math.max(s.end, to + 3);
  // Other people’s questions go unanswered here, and a neglected partner would ask every year.
  s.memories.push("peer:ritual");
  let scenes = 0;
  let home = 0;
  begin(s);
  while (s.age < to && s.age < s.end) {
    for (const c of brood(s))
      if (style && c.age < 18 && !c.kid.style) c.kid.style = style;
    s.cash = 90000;
    s.log = s.log.slice(-20);
    if (time) s.used.push("child", "second");
    s = act({ ...s, choice: null }, "age");
    const ids = Object.keys(s.choice?.options ?? {});
    if (ids[0]?.startsWith("kid:ev:")) {
      if (brood(s).some((c) => c.age < 18)) scenes++;
      s = act(s, ids[Math.floor(roll(seed, "answer:" + s.age) * ids.length)]);
    }
    if (brood(s).some((c) => c.age < 18)) home++;
  }
  return { s, scenes, home };
}

describe("bringing them up", () => {
  it("opens with a child, saves, and leaves old saves and the starter life alone", async () => {
    const s = parent();
    expect(await save(s)).toEqual(s);
    let quiet = s;
    for (let n = 0; n < 6; n++) quiet = year(quiet);
    expect(quiet.raising).toBeUndefined();
    expect(year(mixStories(parent(42))).raising).toBeUndefined();
    const open = pick(s, "kids", "kid:go:child", "kid:way:child");
    expect(open.choice!.options).not.toHaveProperty("kid:be:child:poison");
    const strict = pick(open, "kid:be:child:strict");
    expect(kid(strict).kid.style).toBe("strict");
    expect(await save(strict)).toEqual(strict);
    const later = year(strict);
    expect(kid(later).kid.styles.strict).toBe(1);
    expect(await save(later)).toEqual(later);
  });

  it("rejects anything it can’t have written itself", async () => {
    const s = parent();
    begin(s);
    welcome(s, "foster", 9);
    expect(await save(s)).toEqual(s);
    const bad: ((r: Raising) => unknown)[] = [
      (r) => (r.kids.child!.warm = 101),
      (r) => (r.kids.child!.trust = 1.5),
      (r) => (r.kids.child!.since = s.age + 1),
      (r) => (r.kids.child!.style = "cruel" as Style),
      (r) => (r.kids.child!.styles = { push: 40 }),
      (r) => (r.kids.child!.turn = "wizard" as Turn),
      (r) => (r.kids.child!.turn = "toString" as Turn),
      (r) => (r.kids.child!.gone = 4),
      (r) => (r.kids.child!.place = "moon" as "school"),
      (r) => r.kids.child!.deeds.push({ key: "x", age: 90 }),
      (r) => (r.kids.child!.guest = { name: "Kit", was: 3 }),
      (r) => (r.kids.foster!.guest!.was = 30),
      (r) => delete r.kids.foster!.guest,
      (r) => (r.kids.foster!.guest!.name = ""),
      (r) => Object.assign(r.kids, { third: r.kids.child }),
      (r) => Object.assign(r, { extra: 1 }),
      (r) => (r.seen = Array(400).fill("biter")),
      (r) => (r.due = [3] as unknown as string[]),
      (r) =>
        (r.past = {
          parent: "Jo",
          nature: "mule",
          warm: 5,
          trust: 5,
          load: 5,
        }),
    ];
    for (const spoil of bad) {
      const x = structuredClone(s);
      spoil(x.raising!);
      await expect(save(x), String(spoil)).rejects.toThrow();
    }
    const childless = structuredClone(s);
    childless.memories = childless.memories.filter(
      (k) => !k.includes("arrival"),
    );
    await expect(save(childless)).rejects.toThrow();
  });

  it("charges for a style, and drops it when the money runs out", () => {
    const base = pick(parent(), "kids", "kid:go:child", "kid:way:child");
    const spoil = year(pick(base, "kid:be:child:spoil"));
    const plain = year({ ...base, choice: null });
    expect(plain.cash - spoil.cash).toBe(2400);
    const broke = brokeYear(pick(base, "kid:be:child:spoil"));
    expect(kid(broke).kid.style).toBeUndefined();
    expect(broke.log.some((x) => x.text.includes("other pockets"))).toBe(true);
  });

  it("only offers to turn them against somebody you’ve left", () => {
    const s = parent();
    s.dating = false;
    const page = pick(s, "kids", "kid:go:child");
    expect(page.choice!.options).toHaveProperty("kid:do:child:turn");
    const way = pick(page, "kid:way:child", "kid:be:child:poison");
    const before = kid(way).kid.load;
    const after = kid(year(way));
    expect(after.kid.load).toBeGreaterThan(before);
    expect(did(after, "poisoned")).toBeTruthy();
  });

  it("sends a child away and has them back", async () => {
    let s = pick(parent(42, 40), "kids", "kid:go:child", "kid:do:child:school");
    expect(kid(s).kid.place).toBe("school");
    const warm = bond(s, kid(s));
    expect(await save(s)).toEqual(s);
    s = year(s);
    expect(bond(s, kid(s))).toBeLessThan(warm);
    const back = pick(fresh(s), "kids", "kid:go:child", "kid:do:child:home");
    expect(kid(back).kid.place).toBeUndefined();
    const broke = brokeYear(s);
    expect(kid(broke).kid.place).toBeUndefined();
  });

  it("notices time spent, prison and a parent who isn’t there", () => {
    const s = parent();
    begin(s);
    const spent = year({ ...s, used: ["child"] });
    const missed = year(s);
    expect(bond(spent, kid(spent))).toBeGreaterThan(bond(missed, kid(missed)));
    const jailed = structuredClone(s);
    Object.assign(beginCrime(jailed), {
      record: [{ kind: "burglary", age: s.age, years: 4 }],
      inside: { until: s.age + 4, kind: "burglary" },
    });
    const after = year(jailed);
    expect(did(kid(after), "prison")).toBeTruthy();
    expect(bond(after, kid(after))).toBeLessThan(bond(missed, kid(missed)));
  });
});

describe("children who arrive another way", () => {
  it("fosters a child without touching the family’s costs or inheritance", async () => {
    let s = pick(parent(3), "kids", "kid:agency", "kid:apply");
    expect(s.choice!.title).toBe("One bin bag");
    expect(await save(s)).toEqual(s);
    s = act(s, Object.keys(s.choice!.options)[0]);
    expect(actions(s).kids).toContain(kid(s, "foster").name);
    expect(pick(s, "kids").choice!.options).not.toHaveProperty("kid:agency");
    expect(storySnapshot(s).text).toContain("Foster child");
    const crook = parent(3);
    beginCrime(crook).record.push({ kind: "burglary", age: 25, years: 1 });
    expect(pick(crook, "kids").choice!.options).not.toHaveProperty(
      "kid:agency",
    );
  });

  it("brings a stepchild with a partner, who leaves with them", async () => {
    let s = mixedParent(5, 36);
    begin(s);
    s.choice = show(s, "package", about(s, "self")!);
    s = act(s, "kid:ev:package:self:meet");
    expect(kid(s, "step").kid.guest!.with).toBe(s.people.peer.name);
    expect(await save(s)).toEqual(s);
    s.dating = false;
    s = year(s);
    expect(kid(s, "step").kid.guest!.left).toBe(s.age);
    s.choice = show(s, "leftover", kid(s, "step"));
    s = act(s, "kid:ev:leftover:step:keep");
    expect(pick(fresh(s), "kids").choice!.options).toHaveProperty(
      "kid:go:step",
    );
  });
});

describe("grown children", () => {
  const estranged = (seed: number) => {
    const s = parent(seed, 55);
    begin(s);
    kid(s).kid.turn = "plain";
    kid(s).kid.gone = 50;
    kid(s).kid.warm = 8;
    deed(s, kid(s), "missedshow");
    return s;
  };
  it("stops calls and lunches when someone has stopped speaking to you", async () => {
    const s = estranged(4);
    expect(childActions(s)).toEqual({});
    expect(portrait(s, kid(s))).toContain("Doesn’t speak to you");
    expect(await save(s)).toEqual(s);
  });

  it("lets you look for one who left, and sometimes find them", async () => {
    const search = (seed: number) =>
      pick(estranged(seed), "kids", "kid:go:child", "kid:do:child:look");
    const found = seeded(search, (s) => !!s.choice);
    expect(found.choice!.title).toBe("A blue door");
    expect(await save(found)).toEqual(found);
    expect(seeded(search, (s) => !s.choice).energy).toBe(55);
    const home = seeded(
      (seed) => {
        const s = estranged(seed);
        s.choice = show(s, "found", kid(s));
        return act(s, "kid:ev:found:child:sorry");
      },
      (s) => kid(s).kid.gone === undefined,
    );
    expect(did(kid(home), "mended:missedshow")).toBeTruthy();
    expect(childActions({ ...home, choice: null })).not.toEqual({});
  });

  it("keeps one shared feeling with later life, and prints it in the obituary", () => {
    const s = parent(9, 68);
    begin(s);
    beginLate(s);
    kid(s).kid.turn = "con";
    shift(s, kid(s), { warm: 77 - bond(s, kid(s)) });
    expect(warmth(s, "child")).toBe(77);
    s.end = s.age + 1;
    const end = act({ ...s, choice: null }, "age");
    expect(JSON.stringify(obituary(end))).toContain("a con artist");
  });

  it("describes grown children as people and groups identical careers in the paper", () => {
    const s = parent(126, 68);
    const r = begin(s);
    beginLate(s);
    r.kids.child!.turn = r.kids.second!.turn = "drifter";
    expect(storySnapshot(s).text).not.toContain("grew up to be a postcard");
    r.kids.child!.turn = r.kids.second!.turn = "comic";
    expect(obituary(s)).toContain("Raised 2 children. Each became a comedian");
    expect(obituary(s)).not.toContain("whose act is you");
  });

  it("waits when later life has already promised a scene", () => {
    const s = mixedParent(7, 74, { late: undefined });
    begin(s).due.push("march:child");
    beginLate(s).due.push("wedding");
    expect(raisingBirthday(s)).toBeNull();
    expect(s.raising!.due).toEqual(["march:child"]);
    s.late!.due = [];
    expect(raisingBirthday(s)?.title).toBe("It’s March");
  });

  it("hands the upbringing to whoever carries on", async () => {
    const s = parent(9, 68);
    begin(s);
    Object.assign(kid(s).kid, {
      turn: "lawyer",
      warm: 22,
      trust: 20,
      styles: { push: 9 },
    });
    s.raising!.kids.second!.gone = 60;
    deed(s, kid(s), "missedshow");
    s.end = s.age + 1;
    const end = act({ ...s, choice: null }, "age");
    const heir = act(end, "continueChild");
    expect(heir.raising!.past).toMatchObject({
      style: "push",
      turn: "lawyer",
      wound: "missedshow",
    });
    expect(heir.track).toBe("law");
    expect(await save(heir)).toEqual(heir);
    expect(storySnapshot(heir).text).toContain("missed the recital");
    let next = heir;
    for (
      let n = 0;
      n < 4 && next.choice?.title !== "The second drawer down";
      n++
    )
      next = year(next);
    expect(next.choice?.title).toBe("The second drawer down");
  });

  it("says a memory from either side", () => {
    expect(retell(wounds.hidden, "I")).toBe("told you my work was a drill");
    expect(retell(wounds.door, "they")).toBe("took your bedroom door off");
    for (const phrase of [...Object.values(wounds), ...Object.values(gifts)])
      for (const who of ["I", "they"] as const) clean(retell(phrase, who));
  });
});

// Different pasts, so that scenes with a memory show each of their versions.
function pasts(s: Life, c: Ctx, n: number) {
  if (c.id === "self") return;
  Object.assign(c.kid, {
    warm: [15, 80, 45][n % 3],
    trust: [70, 20, 45][n % 3],
  });
  c.kid.load = [70, 10, 30][n % 3];
  c.kid.styles = n % 2 ? { push: 6 } : { steady: 6 };
  if (c.age >= 18)
    c.kid.turn = (Object.keys(turns) as Turn[])[n % Object.keys(turns).length];
  if (n % 3 === 0)
    for (const key of ["missedshow", "secretfav", "favourite", "covered"])
      deed(s, c, key);
  if (n % 3 === 1) for (const key of ["came", "place", "kept"]) deed(s, c, key);
}
function stage(key: string, seed: number, n: number) {
  const x = story(key)!;
  const gone = ["number", "found"].includes(key);
  const who = x.self ? "self" : x.guests && n % 2 ? "foster" : "child";
  const only = ["package", "leftover"].includes(key)
    ? "step"
    : ["bag", "bread", "papers", "knock"].includes(key)
      ? "foster"
      : who;
  const target = x.self
    ? 9
    : x.ages
      ? Math.min(x.ages[1], x.ages[0] + (n % 4))
      : 24;
  const s = mixedParent(seed, 28 + target, { cash: 90000, energy: 90 });
  s.end = Math.max(s.end, s.age + 12);
  if (n % 2 && key !== "ferry") s.dating = false;
  begin(s);
  if (only === "step" || only === "foster") {
    welcome(s, only, 9);
    s.raising!.kids[only]!.guest!.was = Math.min(17, target);
    if (key === "leftover") {
      s.raising!.kids.step!.guest!.left = s.age;
      delete s.raising!.kids.step!.guest!.with;
    }
  }
  if (key === "ferry")
    s.lovers = {
      risk: 10,
      flings: 0,
      seen: [],
      affair: { id: "affair:" + s.age, name: "Remy", since: s.age, bond: 40 },
    };
  if (key === "search") Object.assign(beginCrime(s), { heat: 50, jobs: 4 });
  if (key === "gate") beginPolitics(s, 40).role = 1;
  if (key === "owed")
    Object.assign(beginCrime(s), {
      out: s.age,
      record: [{ kind: "burglary", age: s.age - 3, years: 3 }],
    });
  if (key === "wheel") s.memories.push("car:licence");
  if (key === "sink")
    s.habits = {
      seen: [],
      drink: { urge: 70, hooked: true, owed: 0, lost: 0 },
    };
  if (["barred", "monitor"].includes(key))
    s.memories.push("grand:child:born:" + (s.age - 3));
  if (["boxes", "voice", "asked"].includes(key)) {
    s.lineage = { name: "Sam", age: 80 } as unknown as Life["lineage"];
    s.raising!.past = {
      parent: "Sam",
      nature: "mule",
      warm: n % 2 ? 20 : 80,
      trust: 50,
      load: 20,
      ...(n % 3 ? { wound: "missedshow", gift: "came" } : {}),
    };
  }
  const id = x.self ? "self" : only;
  const c = about(s, id)!;
  pasts(s, c, n);
  if (gone) c.kid.gone = s.age - 5;
  if (key === "boxroom") delete c.kid.turn;
  if (key === "papers") {
    c.kid.since -= 3;
    c.kid.guest!.was -= 3;
    c.kid.deeds = [];
  }
  if (x.when && !x.when(s, c)) return null;
  s.choice = show(s, key, c);
  return s;
}

describe("the scenes", () => {
  it("has two to four answers for each, all of which work and read cleanly", async () => {
    const missing: string[] = [];
    for (const key of storyKeys()) {
      let saved = 0;
      let shown = 0;
      for (let n = 0; n < 63; n++) {
        const s = stage(key, 100 + n * 7, n);
        if (!s) continue;
        shown++;
        const { title, text, options } = s.choice!;
        clean(title);
        clean(text);
        const ids = Object.keys(options);
        expect(ids.length, key).toBeGreaterThanOrEqual(2);
        expect(ids.length, key).toBeLessThanOrEqual(4);
        for (const id of ids) {
          clean(options[id]);
          const next = act(s, id);
          expect(next, id).not.toBe(s);
          expect(next.log.length, id).toBeGreaterThan(s.log.length);
          clean(next.log.at(-1)!.text);
          expect(next.cash, id).toBeGreaterThanOrEqual(0);
          for (const c of brood(next)) clean(portrait(next, c));
          if (saved < 2 && !["boxes", "voice", "asked"].includes(key))
            expect(await save(next).catch(() => null), id).toEqual(next);
        }
        saved++;
      }
      if (shown < 2) missing.push(key);
    }
    expect(missing).toEqual([]);
  }, 180000);

  it("gives a parent about one every three years, and not the same ones", () => {
    let scenes = 0;
    let years = 0;
    const orders = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const run = bringUp(seed, null, true, 48);
      scenes += run.scenes;
      years += run.home;
      orders.add(run.s.raising!.seen.slice(0, 4).join());
    }
    // Children go first, but a year can rest and a partner’s promises come before them (D143).
    expect(scenes / years).toBeGreaterThan(0.27);
    expect(scenes / years).toBeLessThan(0.55);
    expect(orders.size).toBeGreaterThan(36);
  }, 180000);
});

// Set to true to print the numbers quoted in docs/playtests.md.
const report = false;
describe("who they become", () => {
  it("depends on how they were raised, across hundreds of lives", () => {
    const ways: [string, Style | null, boolean][] = [
      ["steady", "steady", true],
      ["push", "push", false],
      ["ignore", "ignore", false],
      ["spoil", "spoil", true],
      ["none", null, false],
    ];
    const result = Object.fromEntries(
      ways.map(([name, style, time]) => {
        const jobs: Record<string, number> = {};
        let gone = 0;
        let warm = 0;
        let total = 0;
        for (let seed = 1; seed <= (report ? 200 : 50); seed++) {
          const { s } = bringUp(seed, style, time);
          for (const c of brood(s)) {
            const turn = became(s, c);
            if (!turn || c.kid.guest) continue;
            jobs[turn] = (jobs[turn] ?? 0) + 1;
            total++;
            warm += bond(s, c);
            if (c.kid.gone !== undefined || did(c, "came back")) gone++;
          }
        }
        return [name, { jobs, gone: gone / total, warm: warm / total, total }];
      }),
    );
    if (report) console.log(JSON.stringify(result));
    const share = (way: string, ...list: Turn[]) =>
      list.reduce((n, k) => n + (result[way].jobs[k] ?? 0), 0) /
      result[way].total;
    for (const way of Object.keys(result)) {
      // No upbringing decides everything, and none leads to one kind of person.
      expect(Object.keys(result[way].jobs).length, way).toBeGreaterThan(12);
      expect(Math.max(...Object.values(result[way].jobs)), way).toBeLessThan(
        result[way].total * 0.35,
      );
    }
    expect(result.steady.warm).toBeGreaterThan(result.push.warm + 15);
    expect(result.push.warm).toBeGreaterThan(result.ignore.warm);
    expect(result.steady.gone).toBeLessThan(0.06);
    expect(result.ignore.gone).toBeGreaterThan(0.25);
    expect(share("push", "doctor", "lawyer", "money")).toBeGreaterThan(
      share("ignore", "doctor", "lawyer", "money") * 1.5,
    );
    expect(share("ignore", "crook", "lost", "drifter")).toBeGreaterThan(
      share("steady", "crook", "lost", "drifter") * 2,
    );
    expect(share("spoil", "nest", "con")).toBeGreaterThan(
      share("push", "nest", "con"),
    );
  }, 180000);

  it("gives every nature a real chance of several lives", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 80; seed++) {
      const s = mixedParent(seed, 55);
      begin(s);
      const c = kid(s);
      seen.add(c.nature);
      const all = chances(s, c);
      const sum = all.reduce((n, [, w]) => n + w, 0);
      expect(all.filter(([, n]) => n / sum >= 0.02).length).toBeGreaterThan(5);
    }
    expect(seen.size).toBe(Object.keys(natures).length);
    expect(Object.keys(styles)).toHaveLength(8);
  });
});

describe("whole lives", () => {
  it("survives random play, restoring every save", async () => {
    let menus = 0;
    for (let seed = 1; seed <= 14; seed++) {
      let s = mixedParent(seed * 13, 28);
      s.end = Math.max(s.end, 74);
      for (let n = 0; n < 260 && s.age < s.end; n++) {
        const options = s.choice?.options ?? actions(s);
        const ids = Object.keys(options);
        const kids = ids.filter((id) => id === "kids" || id.startsWith("kid:"));
        const at = roll(seed, "play:" + n);
        const from = kids.length && roll(seed, "kid?" + n) < 0.75 ? kids : ids;
        const id =
          !s.choice && roll(seed, "age?" + n) < 0.4
            ? "age"
            : from[Math.floor(at * from.length)];
        const next = act(s, id ?? "age");
        if (id?.startsWith("kid")) menus++;
        if (id?.startsWith("kid"))
          for (const line of next.log.slice(s.log.length)) clean(line.text);
        expect(await save(next), id).toEqual(next);
        s = next;
      }
      clean(storySnapshot(s).text.replace(/ {2}|[{}']/g, ""));
    }
    expect(menus).toBeGreaterThan(400);
  }, 180000);
});
