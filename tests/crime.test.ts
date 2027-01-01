import { describe, expect, it } from "vitest";
import {
  act,
  actions,
  canSkipYears,
  jobSearch,
  monthlyBalance,
  start,
  type Life,
} from "../src/life";
import { begin, type Crime } from "../src/crime/state";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

function life(seed = 42, age = 30, crime: Partial<Crime> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = age;
  s.home = "Studio";
  s.cash = 50000;
  Object.assign(begin(s), crime);
  return s;
}
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    expect(
      now.choice ? now.choice.options[id] : (actions(now)[id] ?? id),
    ).toBeTruthy();
    const next = act(now, id);
    expect(next).not.toBe(now);
    return next;
  }, s);
// Tries seeds until a life goes the way the test needs, so odds can change freely.
function find(make: (seed: number) => Life, ok: (s: Life) => boolean) {
  for (let seed = 1; seed < 400; seed++) {
    const s = make(seed);
    if (ok(s)) return s;
  }
  throw Error("No seed matched");
}
const facing = (kind: "theft" | "robbery", evidence: number, rest = {}) => {
  const s = life(42, 30, { case: { kind, evidence }, ...rest });
  s.choice = { title: "", text: "", options: {} };
  return s;
};
const jail = (seed = 42, rest: Partial<Crime> = {}, years = 6) => ({
  ...life(seed, 30, {
    record: [{ kind: "robbery", age: 30, years }],
    inside: { from: 30, until: 30 + years, kind: "robbery", conduct: 40 },
    ...rest,
  }),
  job: "Unemployed",
  pay: 0,
});
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));

describe("jobs", () => {
  it("shows the odds first, then hides large takings until they are cleaned", async () => {
    const won = find(
      (seed) =>
        pick(
          life(seed, 30, { craft: 40 }),
          "crime",
          "crime:plan:house",
          "crime:go:house:careful",
        ),
      (s) => !!s.crime?.stash,
    );
    expect(won.cash).toBe(50000);
    expect(won.crime!.open).toEqual([{ kind: "burglary", age: 30 }]);
    expect(won.energy).toBe(65);
    const stash = won.crime!.stash;
    const clean = pick(won, "crime", "crime:money", "crime:wash:shop");
    expect(clean.cash).toBe(50000 + Math.round(stash * 0.7));
    expect(clean.crime!.stash).toBe(0);
    expect(await save(clean)).toEqual(clean);
  });
  it("gives the same result however often you reload", () => {
    const go = () =>
      pick(life(7), "crime", "crime:plan:lift", "crime:go:lift:bold");
    expect(go()).toEqual(go());
  });
  it("limits teenagers to shoplifting and a caution", () => {
    const teen = (seed: number) => ({ ...start(seed, "Jo"), age: 15 });
    const menu = act(teen(3), "crime");
    expect(Object.keys(menu.choice!.options)).toEqual([
      "crime:plan:lift",
      "crime:back",
    ]);
    const caught = find(
      (seed) =>
        pick(teen(seed), "crime", "crime:plan:lift", "crime:go:lift:bold"),
      (s) => !!s.crime?.seen.includes("teen"),
    );
    expect(caught.crime!.record).toEqual([]);
    expect(caught.choice).toBeNull();
    expect(caught.people.mum.trust).toBe(45);
  });
  it("needs a finance job to skim the accounts and loses it when caught", () => {
    expect(
      act(life(42, 30, { craft: 50 }), "crime").choice!.options,
    ).not.toHaveProperty("crime:plan:books");
    const caught = find(
      (seed) => {
        const s = life(seed, 30, { craft: 20 });
        Object.assign(s, { track: "finance", rank: 1, job: "Budget analyst" });
        return pick(s, "crime", "crime:plan:books", "crime:go:books:bold");
      },
      (s) => !!s.crime?.case,
    );
    expect(caught.pay).toBe(0);
    expect(caught.choice!.options).toHaveProperty("crime:law:plead");
  });
});

describe("the law", () => {
  it("spares a first small offence from prison but keeps the record", () => {
    const s = facing("theft", 80);
    s.choice!.options["crime:law:plead"] = "Plead";
    const next = act(s, "crime:law:plead");
    expect(next.crime!.inside).toBeUndefined();
    expect(next.crime!.record).toHaveLength(1);
    expect(next.pay).toBe(s.pay);
  });
  it("takes the job, the home and hidden money after a conviction", async () => {
    const s = facing("robbery", 95, { stash: 40000 });
    s.dating = true;
    s.memories.push("peer:since:25");
    s.people.peer.closeness = 30;
    s.choice!.options["crime:law:plead"] = "Plead";
    const next = act(s, "crime:law:plead");
    expect(next.crime!.inside).toMatchObject({ from: 30, until: 34 });
    expect(next).toMatchObject({
      pay: 0,
      home: "Temporary room",
      dating: false,
    });
    expect(next.crime!.stash).toBe(0);
    expect(monthlyBalance(next)).toBe(0);
    // The only other thing open inside is the prison kitchen.
    expect(Object.keys(actions(next))).toEqual(["prison", "chef:home"]);
    expect(await save(next)).toEqual(next);
  });
  it("makes a better lawyer worth the money", () => {
    const outcomes = (id: string) => {
      let free = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const s = facing("robbery", 60);
        s.seed = seed;
        s.choice!.options[id] = "Fight";
        if (!act(s, id).crime!.inside) free++;
      }
      return free;
    };
    const duty = outcomes("crime:law:duty");
    const hired = outcomes("crime:law:hired");
    expect(duty).toBeGreaterThan(50);
    expect(duty).toBeLessThan(110);
    expect(hired).toBeGreaterThan(duty + 25);
  });
  it("can bring back a killing decades after going straight", () => {
    let found = 0;
    for (let seed = 1; seed <= 150; seed++) {
      let s = life(seed, 40, {
        open: [{ kind: "killing", age: 40 }],
        seen: ["killing"],
        left: 40,
        jobs: 4,
      });
      s.home = "Family home";
      for (let step = 0; step < 90 && s.age < 65 && !s.crime!.case; step++) {
        const id = s.choice ? Object.keys(s.choice.options)[0] : "age";
        const next = act(s, id);
        if (next === s) throw Error("Stuck on " + id);
        s = next;
      }
      if (s.crime!.case) found++;
    }
    expect(found).toBeGreaterThan(30);
    expect(found).toBeLessThan(130);
  });
});

describe("prison", () => {
  it("passes year by year, then opens the gate", async () => {
    let s = pick(jail(), "prison", "crime:in:study", "prison", "crime:in:home");
    expect(s.skill).toBe(8);
    expect(actions(s)).toEqual({});
    expect(canSkipYears(s)).toBe(true);
    let guard = 0;
    while (s.crime!.inside && guard++ < 20) {
      s = act(s, s.choice ? Object.keys(s.choice.options).at(-1)! : "age");
      expect(await save(s)).toEqual(s);
    }
    expect(s.crime!.out).toBe(s.age);
    expect(s.choice?.title).toBe("The gate");
    const home = act(s, "crime:out:family");
    expect(home.home).toBe("Family home");
    expect(jobSearch(home)).not.toBeNull();
    expect(actions(home).crime).toBeTruthy();
  });
  it("replaces ordinary birthday decisions", () => {
    const s = jail();
    s.age = 24;
    s.crime!.inside!.from = 24;
    s.crime!.record[0].age = 24;
    const next = act(s, "age");
    expect(next.age).toBe(25);
    expect(next.choice?.title).not.toBe("Back at the fair");
  });
  it("lets a partner wait or go", () => {
    const s = jail(42, { seen: ["in:parole"] });
    s.dating = true;
    s.memories.push("peer:since:25");
    const ask = act(s, "age");
    expect(ask.choice?.title).toBe("Across the table");
    expect(act(ask, "crime:in:wait").dating).toBe(true);
    expect(act(ask, "crime:in:release").dating).toBe(false);
  });
  it("ends a life inside without a peaceful death", () => {
    const s = jail(42, {}, 20);
    s.age = s.end - 1;
    s.crime!.inside = {
      from: s.age,
      until: s.age + 20,
      kind: "robbery",
      conduct: 40,
    };
    const end = act(s, "age");
    expect(end.log.at(-1)!.text).toContain("died in prison");
    expect(storySnapshot(end).text).toContain("You died in prison.");
  });
});

describe("the crew", () => {
  const birthday = (rest: Partial<Crime>, title: RegExp) =>
    find(
      (seed) => act(life(seed, 33, rest), "age"),
      (s) => title.test(s.choice?.title ?? ""),
    );
  it("recruits, promotes and hands over the top job", () => {
    const joined = pick(
      birthday({ jobs: 5, respect: 20, seen: ["bail"] }, /table at the back/),
      "crime:ev:join",
    );
    expect(joined.crime!.rank).toBe(1);
    const bid = (seed: number) => {
      const s = act(
        life(seed, 33, { rank: 2, respect: 80, seen: ["bail", "fall"] }),
        "age",
      );
      return /is dying/.test(s.choice?.title ?? "")
        ? act(s, "crime:ev:throne")
        : s;
    };
    const boss = find(bid, (s) => s.crime!.rank === 3);
    // Not everyone in the room votes for you.
    expect(find(bid, (s) => s.crime!.rank === 0).crime!.stash).toBe(0);
    boss.cash = 100000;
    const open = pick(boss, "crime", "crime:open:cards");
    expect(open.cash).toBe(80000);
    let next = act(open, "age");
    expect(next.log.some((l) => /rackets brought in/.test(l.text))).toBe(true);
    expect(next.crime!.earned).toBeGreaterThan(20000);
  });
  it("confirms a killing before anything happens", () => {
    const rival = birthday(
      { rank: 3, rackets: ["cards"], loyalty: 90, seen: ["bail"] },
      /wants your street/,
    );
    const warning = pick(rival, "crime:ev:kill");
    expect(warning.crime).toEqual(rival.crime);
    expect(warning.choice!.text).toContain("never closes");
    const done = pick(warning, "crime:ev:killed");
    expect(done.crime!.open.some((o) => o.kind === "killing")).toBe(true);
    expect(storySnapshot(done).text).toContain("never solved");
  });
  it("throws out a boss the crew no longer trusts", () => {
    const s = life(42, 33, { rank: 3, rackets: ["cards"], loyalty: 20 });
    const next = act(s, "age");
    expect(next.crime).toMatchObject({ rank: 0, rackets: [] });
  });
  it("offers a price or a risk to leave", () => {
    const s = life(42, 33, { rank: 1 });
    const paid = pick(s, "crime", "crime:leave", "crime:quit:buy");
    expect(paid.cash).toBe(25000);
    expect(paid.crime).toMatchObject({ rank: 0, left: 33 });
  });
  it("only tempts people who are short of money", () => {
    const broke = (seed: number) => {
      const s = act(start(seed, "Jo", 18), "food");
      Object.assign(s, { age: 33, cash: 500, home: "Family home", pay: 1000 });
      s.end = 90;
      return act(s, "age");
    };
    const offer = find(broke, (s) => s.choice?.title === "Easy money");
    const driven = pick(offer, "crime:ev:drive");
    expect(driven.crime!.stash).toBe(5000);
    expect(pick(offer, "crime:ev:refuse").crime).toBeUndefined();
  });
});

it("rejects a damaged criminal record", async () => {
  const s = life();
  for (const crime of [
    { ...s.crime!, heat: 101 },
    { ...s.crime!, rank: 4 },
    { ...s.crime!, open: [{ kind: "arson", age: 20 }] },
    { ...s.crime!, rackets: ["cards", "cards"] },
  ])
    await expect(save({ ...s, crime: crime as Crime })).rejects.toThrow();
});
