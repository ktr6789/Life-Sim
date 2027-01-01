import { describe, expect, it } from "vitest";
import { careerPath } from "../src/careers";
import {
  act,
  actions,
  canSkipYears,
  jobSearch,
  livingExpenses,
  monthlyBalance,
  start,
  type Life,
} from "../src/life";
import { homePension } from "../src/homeLife";
import { support, thrift, type HomeLife } from "../src/homeLife/state";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

function life(seed = 42, rest: Partial<Life> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  return Object.assign(s, { age: 33, cash: 20000, home: "Studio" }, rest);
}
function couple(seed = 42, rest: Partial<Life> = {}) {
  const s = life(seed, { dating: true, ...rest });
  s.home = "Studio with " + s.people.peer.name;
  s.memories.push("peer:since:25", "peer:ritual");
  Object.assign(s.people.peer, { closeness: 80, trust: 80 });
  return s;
}
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    const next = act(now, id);
    expect(next, id).not.toBe(now);
    return next;
  }, s);
const settled = (seed = 42, home: Partial<HomeLife> = {}) => {
  const s = pick(couple(seed), "athome", "hearth:begin");
  Object.assign(s.homeLife!, { terms: "shared" }, home);
  return s;
};
function find(make: (seed: number) => Life, ok: (s: Life) => boolean) {
  for (let seed = 1; seed < 600; seed++) {
    const s = make(seed);
    if (ok(s)) return s;
  }
  throw Error("No seed matched");
}
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
// Answers whatever comes up, preferring to stay together and at home.
function live(s: Life, until: number) {
  for (let i = 0; i < 400 && s.age < Math.min(until, s.end); i++) {
    if (s.choice) {
      const ids = Object.keys(s.choice.options);
      const id =
        ["hearth:ev:wait", "hearth:back", "hearth:ev:list"].find((x) =>
          ids.includes(x),
        ) ?? ids.at(-1)!;
      s = pick(s, id);
    } else s = pick(s, canSkipYears(s) ? "skipYears" : "age");
  }
  return s;
}

describe("a life at home", () => {
  it("can start at 18 without ever having a job", async () => {
    const s = pick(start(42, "Jo", 18), "hearth:stay");
    expect(s).toMatchObject({ job: "At home", pay: 0, choice: null });
    expect(careerPath(s)).toEqual(["At home"]);
    expect(jobSearch(s)).toBeNull();
    expect(monthlyBalance(s)).toBeGreaterThanOrEqual(0);
    expect(await save(s)).toEqual(s);
    // Reaching the age apprentices qualify doesn't hand you a job.
    const later = live(s, 24);
    expect(later.job).toBe("At home");
    const worker = pick(
      { ...later, energy: 85, choice: null, used: [] },
      "athome",
      "hearth:open:work",
      "hearth:work:cafe",
    );
    expect(worker.job).toBe("Barista");
    expect(worker.pastJobs).toBeUndefined();
    expect(careerPath(worker)).toEqual(["Barista"]);
    expect(await save(worker)).toEqual(worker);
    // Taking a café job ends a food course you no longer need.
    const course = { track: "food", started: 24, fee: 600, qualified: false };
    const student = pick(
      { ...later, track: "tech", course, energy: 85, choice: null, used: [] },
      "athome",
      "hearth:open:work",
      "hearth:work:cafe",
    );
    expect(student.course).toBeUndefined();
    expect(await save(student)).toEqual(student);
  });

  it("negotiates pay with a partner who can say no", async () => {
    const ask = (seed: number) =>
      pick(couple(seed), "athome", "hearth:ask:shared");
    const yes = find(ask, (s) => s.homeLife?.terms === "shared");
    find(ask, (s) => s.homeLife?.terms === "allowance");
    expect(yes.job).toBe("Barista");
    expect(yes.choice!.title).toBe("Life at home");
    expect(await save(yes)).toEqual(yes);
    const home = pick(yes, "hearth:begin");
    expect(home.job).toBe("At home");
    expect(monthlyBalance(home)).toBeGreaterThan(0);
    // Leaving without a word costs trust and gets grudging money.
    const sudden = pick(couple(), "athome", "hearth:begin");
    expect(sudden.homeLife!.terms).toBe("grudging");
    expect(sudden.people.peer.trust).toBe(65);
    expect(support(home, 2000, "shared")).toBeGreaterThan(
      support(home, 2000, "grudging"),
    );
  });

  it("supports a homemaker for decades and lets quiet years pass", async () => {
    let years = 0;
    let steps = 0;
    for (let seed = 1; seed <= 30; seed++) {
      let s = settled(seed);
      const from = s.age;
      while (s.age < 64 && s.homeLife?.them && steps < 5000) {
        steps++;
        s = live(s, s.age + 1);
        expect(s.job, `seed ${seed} at ${s.age}`).toMatch(
          /At home|Shop owner|Retired/,
        );
        if (s.homeLife!.them && s.homeLife!.them.out === undefined)
          expect(s.cash).toBeGreaterThan(0);
        expect(jobSearch(s)).toBeNull();
      }
      years += s.age - from;
      expect(await save(s)).toEqual(s);
    }
    expect(years).toBeGreaterThan(600);
    // A skip covers more than one year when nothing needs deciding.
    expect(steps).toBeLessThan(years);
    const quiet = settled(42);
    quiet.homeLife!.seen = ["rival", "invisible", "envy"];
    expect(canSkipYears(quiet)).toBe(true);
    expect(pick(quiet, "skipYears").age).toBeGreaterThan(34);
  });

  it("is precarious without a wage, and benefits and family help", async () => {
    const s = pick(life(), "athome", "hearth:begin");
    const bare = monthlyBalance(s);
    expect(bare).toBeLessThan(-2000);
    const helped = pick(
      s,
      "athome",
      "hearth:open:money",
      "hearth:benefit",
      "athome",
      "hearth:open:money",
      "hearth:family",
    );
    expect(monthlyBalance(helped)).toBe(bare + 1250 + 800);
    expect(await save(helped)).toEqual(helped);
    // Savings above the limit stop benefits.
    expect(monthlyBalance({ ...helped, cash: 50000 })).toBe(bare + 800);
  });

  it("lets the house thrive or slide with where the year goes", () => {
    const after = (focus: string) => {
      let s = pick(
        settled(42, { focus: "garden" }),
        "athome",
        "hearth:open:focus",
        "hearth:focus:" + focus,
      );
      s = live(s, 42);
      return s.homeLife!;
    };
    const kept = after("house");
    const left = after("rest");
    expect(kept.house).toBeGreaterThan(75);
    expect(left.house).toBeLessThan(35);
    expect(kept.skills.cook).toBeGreaterThan(left.skills.cook);
  });

  it("keeps a sideline tiny or builds it into a shop", async () => {
    let s = settled(42, {
      skills: { cook: 90, mend: 10, grow: 5, run: 15 },
      standing: 90,
    });
    s.cash = 60000;
    s = pick(s, "athome", "hearth:open:side", "hearth:side:suppers");
    const tiny = monthlyBalance(s);
    for (let i = 0; i < 30 && s.homeLife!.side!.size < 4; i++) {
      s = { ...s, energy: 85, used: [], age: 33 + i, choice: null };
      s = pick(s, "athome", "hearth:open:side", "hearth:side:grow");
    }
    expect(s.job).toBe("Shop owner");
    expect(monthlyBalance(s)).toBeGreaterThan(tiny + 3000);
    expect(await save(s)).toEqual(s);
    const sold = pick(s, "athome", "hearth:open:side", "hearth:side:stop");
    expect(sold.job).toBe("At home");
    expect(sold.cash).toBe(s.cash + 12000);
  });

  it("climbs the committee and can be voted off", () => {
    const make = (seed: number) => {
      const s = settled(seed, { post: 2, standing: 95, heat: 70 });
      s.homeLife!.seen.push("rival");
      return s;
    };
    const chair = find(
      (seed) =>
        pick(make(seed), "athome", "hearth:open:street", "hearth:street:stand"),
      (s) => s.homeLife!.post === 3,
    );
    expect(storySnapshot({ ...chair, age: 60 }).text).toContain(
      "You ran the street association",
    );
    const coup = find(
      (seed) => act(make(seed), "age"),
      (s) => /Item nine/.test(s.choice?.title ?? ""),
    );
    expect(pick(coup, "hearth:ev:walk").homeLife!.post).toBe(0);
  });

  it("leaves you with a claim, not a pension, when a partner goes", async () => {
    const make = (seed: number) => {
      const s = settled(seed, { gap: 20, tin: 4000 });
      s.age = 53;
      s.cash = 40000;
      s.homeLife!.them!.since = 33;
      s.memories = s.memories.filter((k) => k !== "peer:ritual");
      s.people.peer.closeness = 45;
      return act(s, "age");
    };
    const told = find(make, (s) => /years$/.test(s.choice?.title ?? ""));
    const left = pick(told, "hearth:ev:bags");
    expect(left.dating).toBe(false);
    expect(left.cash).toBeLessThan(told.cash);
    expect(left.homeLife!.tin).toBe(4000);
    expect(left.choice!.title).toBe("What it was worth");
    expect(await save(left)).toEqual(left);
    const pension = homePension(left);
    expect(pension).toBeLessThan(2200);
    for (const how of ["claim", "take", "nothing"]) {
      const done = pick(left, "hearth:settle:" + how);
      expect(done.homeLife!.owed).toBeUndefined();
      expect(await save(done)).toEqual(done);
    }
  });

  it("offers a settlement after a break-up from elsewhere", () => {
    let s = settled(42);
    s.age = 45;
    s = pick(s, "peer:breakup", "peer:end", "athome");
    expect(s.homeLife!.owed).toMatchObject({ years: 12 });
    expect(pick(s, "hearth:open:money").choice!.title).toBe(
      "What it was worth",
    );
  });

  it("can outlive a partner, who leaves the contact list", async () => {
    const make = (seed: number) => {
      const s = settled(seed, { gap: 25 });
      Object.assign(s, { age: 71, end: 90, job: "Retired", pay: 2150 });
      s.memories.push("vows:quiet");
      s.homeLife!.them!.since = 33;
      return act(s, "age");
    };
    const s = find(make, (x) => x.choice?.title === "One cup");
    const name = s.people.peer.name;
    expect(s).toMatchObject({ dating: false, pay: 3100, home: "Studio" });
    expect(await save(s)).toEqual(s);
    const next = pick(s, "hearth:ev:wake");
    expect(actions(next)["peer:chat"]).toBeUndefined();
    expect(actions(next).groupDinner).toBeUndefined();
    const met = pick(next, "introductions", "meet:kai", "meet:message:kai");
    expect(actions(met)["switch:original"]).toBeUndefined();
    expect(storySnapshot(next).text).toMatch(
      new RegExp(`You were with ${name} until (she|he|they) died`),
    );
  });

  it("goes back to work lower down after a long gap", async () => {
    const make = (seed: number) => {
      const s = settled(seed);
      Object.assign(s, { age: 46, rank: 3, energy: 85 });
      return pick(s, "athome", "hearth:open:work", "hearth:work:old");
    };
    const back = find(make, (s) => s.job !== "At home");
    expect(back.rank).toBe(1);
    expect(back.job).toBe("Shift leader");
    expect(careerPath(back)).toContain("Area manager");
    expect(back.homeLife!.spells).toEqual([{ from: 33, to: 46 }]);
    expect(await save(back)).toEqual(back);
    find(make, (s) => s.job === "At home");
  });

  it("turns 65 with a smaller pension and a life story of its own", async () => {
    const s = live(settled(7), 100);
    expect(s.age).toBe(s.end);
    const story = storySnapshot(s).text;
    expect(story).toMatch(/Your life’s work was a home|never had a job/);
    expect(story).not.toMatch(/undefined| {2}/);
    expect(await save(s)).toEqual(s);
    expect(
      s.log.some((x) => x.text.includes("Nobody has told the washing")),
    ).toBe(true);
  });

  it("rejects damaged records and pauses in prison", async () => {
    const s = settled();
    for (const bad of [
      { house: 101 },
      { terms: "love" },
      { tin: -1 },
      { since: 99 },
      { side: { kind: "jam", size: 5, since: 33 } },
    ])
      await expect(
        save({ ...s, homeLife: { ...s.homeLife, ...bad } } as Life),
      ).rejects.toThrow();
    expect(thrift(s)).toBeGreaterThan(0);
    s.crime = {
      ...(s.crime ?? {}),
      craft: 0,
      heat: 0,
      respect: 0,
      loyalty: 50,
      stash: 0,
      rank: 0,
      jobs: 1,
      earned: 0,
      open: [],
      rackets: [],
      record: [],
      seen: [],
      mate: "in",
      inside: { from: 33, until: 36, kind: "theft", conduct: 40 },
    };
    expect(monthlyBalance(s)).toBe(0 - livingExpenses(s));
    expect(actions(s).athome).toBeUndefined();
    expect(await save(act(s, "age"))).toBeTruthy();
  });
});
