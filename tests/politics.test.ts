import { describe, expect, it } from "vitest";
import { act, actions, monthlyBalance, start, type Life } from "../src/life";
import { chargeSheet } from "../src/crime/law";
import { begin as beginCrime } from "../src/crime/state";
import { electionPlan } from "../src/politics/elections";
import { scandalPlan, skeletons } from "../src/politics/scandal";
import { politicsBirthday } from "../src/politics/events";
import { begin, type Politics } from "../src/politics/state";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { income } from "../src/workload";

function life(politics: Partial<Politics> | null = {}, seed = 42, age = 40) {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = age;
  s.home = "Studio";
  s.cash = 60000;
  if (politics)
    Object.assign(begin(s), { party: "common", polls: 36, next: 90 }, politics);
  return s;
}
const prime = (rest: Partial<Politics> = {}, seed = 42) =>
  life(
    {
      role: 3,
      power: "lead",
      since: 38,
      terms: 1,
      best: 4,
      voice: 50,
      standing: 60,
      ...rest,
    },
    seed,
  );
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    expect(now.choice ? now.choice.options[id] : actions(now)[id]).toBeTruthy();
    const next = act(now, id);
    expect(next).not.toBe(now);
    return next;
  }, s);
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const facing = (s: Life, choice: Life["choice"]) => {
  s.choice = choice;
  return s;
};
// Tries seeds until a life goes the way the test needs, so odds can change freely.
function find(make: (seed: number) => Life, ok: (s: Life) => boolean) {
  for (let seed = 1; seed < 400; seed++) {
    const s = make(seed);
    if (ok(s)) return s;
  }
  throw Error("No seed matched");
}
const has = (s: Life, text: string) => s.log.some((e) => e.text.includes(text));

describe("parties", () => {
  it("takes a newcomer from a branch meeting to a place on the ballot", async () => {
    const joined = pick(life(null), "politics", "pol:join:green");
    expect(joined.politics).toMatchObject({ party: "green", role: 0 });
    expect(
      act(joined, "politics").choice!.options["pol:stand"],
    ).toBeUndefined();
    joined.politics!.standing = 40;
    const standing = pick(joined, "politics", "pol:stand");
    standing.politics!.next = 41;
    const election = act(standing, "age");
    expect(election.choice?.title).toBe("Election year");
    expect(election.choice?.options["pol:run:quiet"]).toMatch(/\d+% to win/);
    expect(await save(election)).toEqual(election);
  });
  it("keeps an existing seat when its holder joins a party", () => {
    const s = life(null);
    s.parliament = {
      age: 39,
      place: "Sydney",
      share: 60,
      party: false,
      vote: "abstain",
    };
    const joined = pick(s, "politics", "pol:join:enterprise");
    expect(joined.politics).toMatchObject({ role: 1, next: 42 });
    expect(joined.parliament!.resigned).toBe(true);
  });
  it("lets a known independent found a party and lead it into parliament", () => {
    const s = life({ party: "none", voice: 70, polls: 2 });
    const founded = pick(s, "politics", "pol:found", "pol:name:1");
    expect(founded.cash).toBe(45000);
    expect(founded.politics).toMatchObject({
      party: "own",
      name: "Plain Speaking",
    });
    const won = find(
      (seed) => {
        const t = structuredClone(founded);
        t.seed = seed;
        t.politics!.candidate = true;
        return pick(facing(t, electionPlan(t)), "pol:run:promise");
      },
      (t) => t.politics!.role > 0,
    );
    expect(won.politics!.role).toBe(3);
  });
});

describe("elections", () => {
  const run = (seed: number, voice: number, id = "quiet") => {
    const s = life({ role: 1, voice, standing: voice }, seed);
    return pick(facing(s, electionPlan(s)), "pol:run:" + id);
  };
  it("shows odds that match what happens", () => {
    const s = life({ role: 1, voice: 30, standing: 30 });
    const shown = Number(
      electionPlan(s).options["pol:run:quiet"].match(/(\d+)%/)![1],
    );
    let won = 0;
    for (let seed = 1; seed <= 400; seed++)
      if (run(seed * 7, 30).politics!.role) won++;
    expect(Math.abs(won / 4 - shown)).toBeLessThan(9);
  });
  it("returns you to your old job after losing, and lets you stand again", () => {
    const lost = find(
      (seed) => run(seed, 5),
      (s) => !s.politics!.role,
    );
    expect(lost.job).toBe("Barista");
    expect(income(lost)).toBe(lost.pay);
    lost.politics!.standing = 60;
    expect(act(lost, "politics").choice!.options["pol:stand"]).toBeTruthy();
  });
  it("gives the same result however often you reload", () => {
    expect(run(9, 40, "smear")).toEqual(run(9, 40, "smear"));
  });
});

describe("office", () => {
  it("pays a salary in place of the day job and hides job hunting", () => {
    const s = life({ role: 2, power: "lead", brief: "health" });
    expect(income(s)).toBe(11500);
    expect(actions(s).raise).toBeUndefined();
    expect(actions(s).politics).toContain("Health minister");
    s.job = "Unemployed";
    s.pay = 0;
    expect(actions(s).apply).toBeUndefined();
  });
  it("limits ministers to their own department and one law a year", () => {
    const s = life({ role: 2, power: "lead", brief: "health" });
    const plan = pick(s, "politics", "pol:laws");
    expect(Object.keys(plan.choice!.options)).toEqual([
      "pol:law:hospitals",
      "pol:law:stakes",
      "pol:menu",
    ]);
    const passed = pick(plan, "pol:law:hospitals");
    expect(act(passed, "politics").choice!.options["pol:laws"]).toBeUndefined();
  });
  it("changes your own life two years after a law passes", () => {
    const s = life({ laws: [{ id: "wages", age: 40 }] });
    expect(monthlyBalance({ ...s, age: 41 })).toBe(monthlyBalance(s));
    expect(monthlyBalance({ ...s, age: 42 })).toBe(monthlyBalance(s) + 300);
    s.politics!.laws[0].gone = true;
    expect(monthlyBalance({ ...s, age: 42 })).toBe(monthlyBalance(s));
  });
  it("ends when you move away or go to prison", () => {
    const moved = pick(prime(), "relocate");
    expect(moved.choice!.text).toContain("ends your parliamentary term");
    const gone = pick(moved, "city:go");
    expect(gone.politics).toMatchObject({ role: 0, party: "common" });
    const s = prime();
    Object.assign(beginCrime(s), {
      case: { kind: "corruption", evidence: 90 },
    });
    s.choice = { title: "", text: "", options: { "crime:law:plead": "Plead" } };
    const jailed = act(s, "crime:law:plead");
    expect(jailed.crime!.inside).toBeTruthy();
    expect(jailed.politics!.role).toBe(0);
    expect(jailed.politics!.since).toBeUndefined();
  });
});

it("ends a career in office when you run from a hearing", () => {
  const s = prime();
  s.cash = 200000;
  Object.assign(beginCrime(s), { case: { kind: "corruption", evidence: 90 } });
  s.choice = chargeSheet(s);
  const gone = pick(
    s,
    "crime:run:bail",
    "crime:run:to:coast",
    "crime:run:as:1",
  );
  expect(gone.crime!.run).toBeTruthy();
  expect(gone.politics!.role).toBe(0);
  expect(income(gone)).toBe(gone.pay);
});

describe("scandals", () => {
  it("only finds things you really did", () => {
    const clean = life({ role: 2, power: "lead", brief: "health" });
    expect(skeletons(clean)).toEqual([]);
    clean.dating = true;
    clean.lovers = {
      affair: { id: "x", name: "Ash", since: 38, bond: 40 },
      risk: 0,
      flings: 0,
      seen: [],
    };
    Object.assign(beginCrime(clean), {
      record: [{ kind: "theft", age: 22, years: 0 }],
    });
    expect(skeletons(clean)).toEqual(["affair", "past"]);
  });
  it("turns a bribe into a criminal charge and tells a partner about an affair", () => {
    const s = life({ role: 2, power: "lead", brief: "health", story: "bribe" });
    const told = pick(facing(s, scandalPlan(s)), "pol:news:own");
    expect(told.crime!.case!.kind).toBe("corruption");
    expect(told.choice?.options["crime:law:plead"]).toBeTruthy();
    expect(told.politics!.role).toBe(1);
    const t = life({ role: 1, story: "affair" });
    t.dating = true;
    t.people.peer.trust = 70;
    t.lovers = {
      affair: { id: "x", name: "Ash", since: 38, bond: 40 },
      risk: 0,
      flings: 0,
      seen: [],
    };
    const home = pick(facing(t, scandalPlan(t)), "pol:news:own");
    expect(home.people.peer.trust).toBe(50);
    expect(home.lovers!.risk).toBe(100);
  });
});

it("lets a leader seize power, rig a vote and be thrown out by a crowd", async () => {
  const s = prime({ grip: 2, voice: 10 });
  const rigged = pick(facing(s, electionPlan(s)), "pol:run:count");
  expect(has(rigged, "91%")).toBe(true);
  const square = find(
    (seed) => {
      const t = structuredClone(rigged);
      t.seed = seed;
      t.choice = politicsBirthday(t);
      return t;
    },
    (t) => t.choice?.title === "The square is full",
  );
  const fallen = pick(square, "pol:ev:speak");
  expect(fallen.politics!.role).toBe(0);
  expect(fallen.crime!.case!.kind).toBe("tyranny");
  expect(await save(fallen)).toEqual(fallen);
  expect(storySnapshot(fallen).text).toContain("a crowd took them back");
});
it("records a career in the Life story and rejects damaged saves", async () => {
  const s = prime({
    years: 6,
    laws: [
      { id: "homes", age: 38 },
      { id: "taxcut", age: 36, gone: true },
    ],
  });
  const { text } = storySnapshot(s);
  expect(text).toContain("prime minister of Australia for 6 years");
  expect(text).toContain("Still in force because of you: the public homes");
  expect(text).toContain("Undone by those who came after: the tax cut");
  s.politics!.standing = 400;
  await expect(save(s)).rejects.toThrow();
});
it("answers rare events with a valid, saveable life", async () => {
  const rare = [
    ...["austerity", "rich", "print", "troops", "refuse", "medics", "write"],
    ...["home", "surge", "nine", "four", "ban", "favour", "nofavour"],
    ...["confess", "shoot", "speak", "flee", "fall", "warn", "melt"],
  ];
  for (const id of rare) {
    const s = prime({ grip: 2, seen: ["war:on"] });
    s.choice = { title: "", text: "", options: { ["pol:ev:" + id]: id } };
    const next = act(s, "pol:ev:" + id);
    expect(next.log.length, id).toBeGreaterThan(s.log.length);
    expect(await save(next), id).toEqual(next);
  }
  const s = prime();
  s.choice = { title: "", text: "", options: { "pol:ev:fall": "" } };
  expect(act(s, "pol:ev:fall").cash).toBe(48000);
});
