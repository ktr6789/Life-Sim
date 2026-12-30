import { describe, expect, it } from "vitest";
import {
  act,
  actions,
  cost,
  monthlyBalance,
  start,
  type Life,
} from "../src/life";
import { begin as beginCrime } from "../src/crime/state";
import { home } from "../src/dropout/state";
import { beneficiary } from "../src/laterLife";
import { successor } from "../src/legacy";
import { exportBackup, readBackup } from "../src/save";
import { present, storyKeys } from "../src/lateLife/events";
import { lateStories, mourners, obituary } from "../src/lateLife/funeral";
import {
  begin,
  did,
  movePlace,
  secrets,
  warmth,
  type Late,
} from "../src/lateLife/state";
import { mixStories } from "../src/storyMix";
import { storySnapshot } from "../src/story";

// A retired life with two grown children, set up without playing the first sixty years.
function elder(seed = 42, age = 74, rest: Partial<Life> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  Object.assign(s, {
    age,
    home: "Studio",
    cash: 90000,
    pay: 3100,
    job: "Retired",
    rank: 2,
    used: [],
    energy: 85,
    end: Math.max(s.end, age + 8),
  });
  s.memories.push(
    "child:arrival:30",
    "child:stories:35",
    "child:stories:36",
    "second:arrival:33",
  );
  return Object.assign(s, rest);
}
function mixedElder(seed: number, age = 74, rest: Partial<Life> = {}) {
  return mixStories(elder(seed, age, rest));
}
// Everything a long life could have behind it.
function eventful(s: Life) {
  Object.assign(beginCrime(s), {
    jobs: 5,
    rank: 1,
    open: [{ kind: "burglary", age: 40 }],
  });
  s.lovers = { risk: 10, flings: 2, seen: [] };
  s.exes = [{ id: "original", age: 45, temper: "kind", city: "Sydney" }];
  s.memories.push("peer:end", "grand:child:born:59", "car:licence");
  s.vehicle = { model: "Small", debt: 0, years: 3, sinceService: 1 };
  s.sibling = {
    kind: "older",
    name: "Ash",
    bond: 20,
    creative: true,
    rift: true,
  };
  s.log.push({
    age: 25,
    text: "You chose a family for the baby. They sent a photo.",
  });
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
const scene = (s: Life, key: string) => {
  begin(s);
  return { ...s, choice: present(s, key) };
};
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const year = (s: Life) => act({ ...s, choice: null }, "age");
function find(make: (seed: number) => Life, ok: (s: Life) => boolean) {
  for (let seed = 1; seed < 400; seed++) {
    const s = make(seed);
    if (ok(s)) return s;
  }
  throw Error("No seed matched");
}
function die(s: Life) {
  s.end = s.age + 1;
  return act({ ...s, choice: null }, "age");
}

describe("growing old", () => {
  it("opens at 60 and leaves old saves and the starter life alone", async () => {
    expect(actions(elder(42, 59))).not.toHaveProperty("late");
    const s = elder();
    expect(await save(s)).toEqual(s);
    let quiet = s;
    for (let n = 0; n < 6; n++) quiet = year(quiet);
    expect(quiet.late).toBeUndefined();
    const starter = year(mixStories(elder(42)));
    expect(starter.late).toBeUndefined();
    const open = pick(s, "late", "late:go:way", "late:do:way-menace");
    expect(open.late?.way).toBe("menace");
    expect(await save(open)).toEqual(open);
    expect(year(open).late?.ways.menace).toBe(1);
  });

  it("lets a way of living change money and family", () => {
    const as = (way: string) => {
      let s = pick(elder(), "late", "late:go:way", "late:do:way-" + way);
      for (let n = 0; n < 5; n++) s = year(s);
      return s;
    };
    const miser = as("miser");
    const head = as("head");
    expect(miser.cash - head.cash).toBe(5 * 2400);
    expect(warmth(head, "child")).toBeGreaterThan(warmth(miser, "child"));
    expect(storySnapshot(miser).text).toContain("spending nothing");
  });

  it("starts from the childhood each child had", () => {
    const s = elder();
    expect(warmth(s, "child")).toBeGreaterThan(warmth(s, "second"));
    s.memories.push("child:missed");
    beginCrime(s).record.push({ kind: "burglary", age: 35, years: 3 });
    expect(warmth(s, "child")).toBeLessThan(35);
  });
});

describe("one last big idea", () => {
  it("prepares a job over years and either pays or ends in an interview room", async () => {
    const run = (seed: number) => {
      let s = pick(elder(seed), "late", "late:go:dream", "late:do:gang");
      s = pick(s, "late", "late:go:dream", "late:do:ready");
      s = { ...year(s), choice: null, energy: 85 };
      const ready = pick(s, "late", "late:go:dream");
      expect(ready.choice!.options["late:do:go"]).toMatch(
        /\d+% to pull it off/,
      );
      return act(ready, "late:do:go");
    };
    const won = find(run, (s) => !!did(s, "job:won"));
    expect(won.crime!.stash).toBe(25000);
    expect(won.crime!.open).toHaveLength(1);
    expect(won.late!.job).toBeUndefined();
    expect(await save(won)).toEqual(won);
    const caught = find(run, (s) => !!did(s, "job:caught"));
    expect(caught.choice!.title).toBe("Interview room two");
    expect(await save(caught)).toEqual(caught);
    expect(find(run, (s) => !!did(s, "job:lost")).choice).toBeNull();
  });

  it("runs away to the coast, keeps the room across saves and can come back", async () => {
    let s = pick(elder(), "late", "late:go:dream", "late:do:bolt");
    expect(home(s)).toContain("bait shop");
    expect(cost(s)).toBe(950);
    expect(actions(s)).not.toHaveProperty("move");
    expect(await save(s)).toEqual(s);
    s = year(s);
    expect(s.late?.place?.kind).toBe("bolt");
    s = pick(
      { ...s, choice: null },
      "late",
      "late:go:dream",
      "late:do:leave-bolt",
    );
    expect([s.home, s.late?.place]).toEqual(["Studio", undefined]);
  });

  it("falls in love through the ordinary relationship system", async () => {
    const s = act(scene(mixedElder(7), "dance"), "late:ev:dance:yes");
    expect(s.dating).toBe(true);
    expect(s.connections?.active).not.toBe("original");
    expect(await save(s)).toEqual(s);
    expect(year(s).choice?.title).toBe("Somebody has to say it");
  });

  it("meets the child you placed only if there was one", () => {
    const s = eventful(elder());
    const met = act(scene(s, "found"), "late:ev:found:meet");
    expect(did(met, "found")).toBeTruthy();
    expect(secrets(met).map((x) => x.key)).not.toContain("baby");
    expect(secrets(elder())).toEqual([]);
  });
});

describe("family power", () => {
  it("splits an estate once and hands an heir only their share", () => {
    const s = pick(elder(), "late", "late:go:family", "late:do:will-split");
    expect(beneficiary(s)).toBe("your children in equal shares");
    const end = die(s);
    expect(end.age).toBe(end.end);
    const heir = successor(end)!;
    expect(heir.inheritance).toBe(Math.floor(end.cash / 2));
    const next = act(end, "continueChild");
    expect(next.cash).toBe(2400 + heir.inheritance);
    expect(next.late).toBeUndefined();
  });

  it("lets the ordinary will replace a late one, and the other way round", () => {
    let s = pick(elder(), "late", "late:go:family", "late:do:will-cats");
    expect(successor(die(s))!.inheritance).toBe(0);
    s = pick(s, "will", "will:child");
    expect(beneficiary(s)).toBe("Kit");
    expect(s.memories.filter((k) => k.startsWith("will:"))).toEqual([
      "will:child",
    ]);
    expect(successor(die(s))!.inheritance).toBeGreaterThan(0);
  });

  it("gives a contested estate to the kindest child", () => {
    const s = pick(elder(), "late", "late:go:family", "late:do:will-contest");
    s.late!.warm = { child: 20, second: 80 };
    const end = die(s);
    expect(successor(end)!.id).toBe("second");
    expect(successor(end)!.inheritance).toBe(end.cash);
  });

  it("takes real money from early gifts and never pays it back at the end", () => {
    const s = elder();
    const gave = pick(s, "late", "late:go:family", "late:do:early");
    expect(gave.cash).toBe(s.cash - 22000);
    const plain = die(structuredClone(s));
    expect(plain.cash - die(gave).cash).toBe(22000);
  });

  it("puts you in front of a tribunal that can take your money away", async () => {
    const heard = (seed: number) =>
      act(scene(elder(seed), "tribunal"), "late:ev:tribunal:fight");
    const lost = find(heard, (s) => !!s.late!.guard);
    expect(await save(lost)).toEqual(lost);
    const menu = pick({ ...lost, energy: 85 }, "late", "late:go:family");
    expect(menu.choice!.options).not.toHaveProperty("late:do:early");
    expect(menu.choice!.options).toHaveProperty("late:do:hearing");
    expect(
      find(heard, (s) => !!did(s, "won tribunal")).late!.guard,
    ).toBeUndefined();
  });

  it("hides whether a carer steals until you look", () => {
    const hired = (seed: number) => {
      const s = pick(elder(seed), "late", "late:go:help", "late:do:carer");
      return year(s);
    };
    const bent = find(hired, (s) => !!s.late!.carer?.bent);
    const good = find(hired, (s) => s.late!.carer?.bent === false);
    expect(bent.late!.carer!.taken).toBeGreaterThan(0);
    expect(good.late!.carer!.taken).toBe(0);
    expect(monthlyBalance(good)).toBe(3100 - 3000 - 1100);
    const caught = act(scene(bent, "tin"), "late:ev:tin:watch");
    expect(caught.late!.carer).toBeUndefined();
    expect(
      did(act(scene(good, "tin"), "late:ev:tin:sack"), "wronged carer"),
    ).toBeTruthy();
  });
});

describe("care and decline", () => {
  it("runs a care home life with a vote, cards and a way over the wall", async () => {
    let s = pick(elder(), "late", "late:go:help", "late:do:council");
    expect(cost(s)).toBe(2480);
    expect(await save(s)).toEqual(s);
    s = pick(s, "late", "late:go:help");
    for (const key of ["vote", "cards", "escape", "own"])
      expect(s.choice!.options).toHaveProperty("late:do:" + key);
    const over = find(
      (seed) => {
        const x = elder(seed);
        begin(x);
        movePlace(x, "council");
        return pick(x, "late", "late:go:help", "late:do:escape");
      },
      (x) => !!did(x, "escaped"),
    );
    expect(over.late!.place!.kind).toBe("bolt");
  });

  it("keeps or sells a flat when you move", async () => {
    const s = elder(42, 76, { home: "Wattle Street flat", mortgage: 0 });
    const kept = act(scene(s, "movein"), "late:ev:movein:go");
    expect([kept.late!.place!.flat, kept.mortgage]).toEqual([true, 0]);
    expect(cost(kept)).toBe(1600);
    expect(await save(kept)).toEqual(kept);
    const later = pick(kept, "property", "unit:sell");
    expect(later.late!.place!.flat).toBeUndefined();
    expect(cost(later)).toBe(600);
    expect(await save(later)).toEqual(later);
    const sold = act(scene(s, "movein"), "late:ev:movein:sell");
    expect(sold.cash).toBe(s.cash + 294000);
    expect(await save(sold)).toEqual(sold);
  });

  it("moves you when the money runs out, and stops when you drop out", () => {
    const s = elder(42, 76, { cash: 70000 });
    let now = pick(s, "late", "late:go:help", "late:do:private");
    for (let n = 0; n < 4 && now.late!.place!.kind === "private"; n++) {
      now = act({ ...now, choice: null }, "age");
      if (now.choice?.options.arrears) now = act(now, "late:council");
    }
    expect(now.late!.place!.kind).toBe("council");
    const road = pick({ ...now, choice: null }, "drift", "drift:street");
    expect(road.late!.place).toBeUndefined();
    expect(home(road)).toBe("Sleeping rough");
  });

  it("forgets only in some lives, and a former leader has an answer", () => {
    const fog = (seed: number) => {
      let s = mixedElder(seed, 72);
      s.end = 90;
      while (s.age < 86) s = year(s);
      return s.late!.fog;
    };
    const all = Array.from({ length: 30 }, (_, n) => fog(n + 1));
    expect(all.some((n) => n === 0)).toBe(true);
    expect(all.some((n) => n >= 40)).toBe(true);
    const s = elder();
    s.politics = { best: 4, terms: 1 } as Life["politics"];
    expect(present(s, "test")?.text).toContain("it used to be you");
  });

  it("grieves a partner once and leaves them out of People", async () => {
    const s = elder(42, 78, { dating: true });
    s.memories.push("peer:since:40", "vows:quiet");
    const after = act(scene(s, "widow"), "late:ev:widow:home");
    expect([after.dating, after.cash]).toEqual([false, s.cash + 20000]);
    expect(await save(after)).toEqual(after);
    expect(
      act(after, "age").late!.deeds.filter((d) => d.key === "widowed"),
    ).toHaveLength(1);
  });
});

describe("the ending", () => {
  it("writes an obituary from what really happened", () => {
    const s = eventful(elder());
    s.crime!.record.push({ kind: "burglary", age: 41, years: 3 });
    s.memories.push("drift:road");
    begin(s).deeds.push({ key: "saved library", age: 70 });
    const text = obituary(s);
    for (const fact of ["burglary", "on the road", "library", "Kit"])
      expect(text).toContain(fact);
    expect(
      obituary(Object.assign(elder(), { late: begin(elder()) })),
    ).not.toMatch(/burglary|library|road/);
    s.late!.wishes.notice = "lies";
    expect(obituary(s)).toContain("concert pianist");
  });

  it("uses your place, words, letters and guests", async () => {
    let s = pick(elder(), "late", "late:go:end", "late:do:send-party");
    s = pick(s, "late", "late:go:end", "late:do:letter-friend");
    s = pick(s, "late", "late:go:end", "late:do:where", "late:ev:where:sea");
    s = pick(s, "late:ev:words:joke");
    expect(await save(s)).toEqual(s);
    const end = die(s);
    const text = end.log.map((e) => e.text).join("\n");
    expect(text).toContain("a little after the tide turned");
    expect(text).toContain("Is it always this slow in here?");
    expect(text).toContain("there was a band");
    expect(text).toContain("for red lights");
    expect(text).toContain("obituary");
    expect(await save(end)).toEqual(end);
    expect(storySnapshot(end).text).toContain("who has died aged");
    expect(act(end, "late")).toBe(end);
  });

  it("holds no funeral for someone in prison or under another name", () => {
    const s = elder();
    begin(s);
    beginCrime(s).inside = { from: 72, until: 90, kind: "fraud", conduct: 50 };
    s.home = "Temporary room";
    const end = die(s);
    expect(end.log.at(-1)!.text).toBe("You died in prison at 75.");
  });

  it("fills the room for a loved life and empties it for a shut door", () => {
    const loved = elder();
    begin(loved).warm = { child: 90, second: 90 };
    loved.late!.ways = { head: 10 };
    const shut = elder();
    begin(shut).warm = { child: 5, second: 5 };
    shut.late!.ways = { recluse: 12 };
    expect(mourners(loved)).toBeGreaterThan(20);
    expect(mourners(shut)).toBe(0);
  });

  it("lets a confession cost something", () => {
    const own = (seed: number) =>
      pick(
        eventful(elder(seed, 70)),
        "late",
        "late:go:end",
        "late:do:tell-crime",
      );
    expect(find(own, (s) => !s.choice).crime!.open).toEqual([]);
    expect(find(own, (s) => !!s.choice).choice!.title).toBe(
      "Interview room two",
    );
  });

  it("warns some lives, and treatment can buy two years once", () => {
    const s = elder(42, 80, { end: 81 });
    const treated = find(
      (seed) => act(scene({ ...s, seed }, "doctor"), "late:ev:doctor:treat"),
      (x) => x.end === 83,
    );
    expect(present(treated, "doctor")!.options).not.toHaveProperty(
      "late:ev:doctor:treat",
    );
  });
});

describe("every scene and every save", () => {
  it("reads cleanly with a full life, a partner, or nobody", async () => {
    const lives: [string, () => Life][] = [
      ["full", () => eventful(mixedElder(8, 78))],
      [
        "paired",
        () => {
          const s = mixedElder(9, 78, { dating: true });
          s.memories.push("peer:since:40", "vows:quiet");
          s.lovers = { risk: 0, flings: 1, seen: [] };
          return s;
        },
      ],
      [
        "alone",
        () => {
          const s = mixedElder(10, 78);
          s.memories = s.memories.filter((k) => !/^(child|second):/.test(k));
          return s;
        },
      ],
    ];
    for (const [name, make] of lives)
      for (const key of storyKeys()) {
        const s = make();
        const l = begin(s);
        const needsChild = /^(ring|movein|loan|contest|spent|newchild|rules)$/;
        if (name === "alone" && needsChild.test(key)) continue;
        if (
          name !== "full" &&
          /^(found|newchild|again|runaway|rift|podcast)$/.test(key)
        )
          continue;
        l.deeds.push(
          { key: "early", age: 70, name: "Kit" },
          { key: "found", age: 70, name: "Ellery" },
          { key: "comic", age: 70 },
        );
        l.warm = { child: 60, second: 12 };
        if (/^(tin|kindness)$/.test(key))
          l.carer = { name: "Bonnie", since: 74, bent: false, taken: 0 };
        if (/^(pudding|raid|dayroom|arrival|outing|enquiry)$/.test(key))
          movePlace(s, "council");
        if (key === "rules") movePlace(s, "child", "child");
        if (/^(traced|newname)$/.test(key)) movePlace(s, "bolt");
        if (key === "raid") l.place!.racket = true;
        const c = present(s, key)!;
        expect(Object.keys(c.options).length, key).toBeGreaterThan(1);
        for (const id of Object.keys(c.options)) {
          const next = act({ ...s, choice: c }, id);
          expect(next.choice?.title, name + id).not.toBe(c.title);
          expect(await save(next), id).toEqual(next);
          for (const text of [
            c.title,
            c.text,
            ...Object.values(c.options),
            ...next.log.map((e) => e.text),
            ...lateStories(next),
          ])
            expect(text, id).not.toMatch(/undefined|NaN|null| {2}|\{|'|@/);
          for (const n of [next.energy, next.mood, next.fitness])
            expect(n >= 0 && n <= 100, id).toBe(true);
        }
      }
  });

  it("rejects damaged records", async () => {
    const bad: ((l: Late) => void)[] = [
      (l) => (l.body = 101),
      (l) => (l.fog = 1.5),
      (l) => (l.way = "saint" as Late["way"]),
      (l) => (l.ways = { menace: 90 }),
      (l) => (l.since = 12),
      (l) => (l.warm = { third: 4 } as Late["warm"]),
      (l) => (l.job = { kind: "vault", since: 70, ready: 9 }),
      (l) => (l.place = { kind: "council", since: 70, standing: 3, post: 0 }),
      (l) => (l.place = { kind: "child", since: 70, standing: 3, post: 0 }),
      (l) => (l.carer = { name: "", since: 70, bent: true, taken: 0 }),
      (l) => (l.guard = { name: "Kit", since: 99 }),
      (l) => (l.wishes = { send: "rocket" } as unknown as Late["wishes"]),
      (l) => (l.letters = [{ key: "child", age: 200 }]),
      (l) => (l.due = [4 as unknown as string]),
      (l) => Object.assign(l, { extra: 1 }),
    ];
    const good = elder();
    begin(good);
    expect(await save(good)).toEqual(good);
    for (const damage of bad) {
      const s = elder();
      damage(begin(s));
      await expect(save(s), String(damage)).rejects.toThrow();
    }
  });

  it(
    "restores every save through random old ages",
    { timeout: 60000 },
    async () => {
      const lives = new Set<string>();
      for (let seed = 1; seed <= 24; seed++) {
        let s = mixedElder(seed, 60, {
          job: "Unemployed",
          pay: 0,
          end: 76 + (seed % 17),
        });
        if (seed % 3 === 0) eventful(s);
        if (seed % 4 === 0)
          Object.assign(s, { home: "Wattle Street flat", mortgage: 24000 });
        if (seed % 5 === 0)
          s.memories = s.memories.filter((k) => !/^(child|second):/.test(k));
        let n = seed * 7919;
        const roll = (max: number) => {
          n = (Math.imul(n, 1103515245) + 12345) >>> 0;
          return Math.floor((n / 4294967296) * max);
        };
        for (let step = 0; step < 700 && s.age < s.end; step++) {
          const list = s.choice
            ? Object.keys(s.choice.options)
            : roll(3)
              ? ["age"]
              : roll(3) && actions(s).late
                ? ["late"]
                : Object.keys(actions(s));
          const id = list[roll(list.length)] ?? "age";
          const next = act(s, id);
          if (next === s) {
            expect(id, "stuck on " + id).not.toMatch(/^late/);
            s = s.choice ? { ...s, choice: null } : act(s, "age");
            continue;
          }
          s = await save(next);
          expect(s, seed + " " + id).toEqual(next);
        }
        if (s.late && s.age === s.end)
          lives.add(s.late.deeds.map((d) => d.key).join());
      }
      expect(lives.size).toBeGreaterThan(12);
    },
  );
});
