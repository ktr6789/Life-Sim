import { describe, expect, it } from "vitest";
import {
  act,
  actions,
  canSkipYears,
  monthlyBalance,
  start,
  type Life,
} from "../src/life";
import { wrongedBirthday } from "../src/crime";
import { cast, begin, type Crime } from "../src/crime/state";
import { chargeSheet } from "../src/crime/law";
import { inheritCrime } from "../src/crime/family";
import type { Shadow, Wrong } from "../src/crime/shadow";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { storySnapshot } from "../src/story";

function life(seed = 42, age = 40, rest: Partial<Life> = {}) {
  const s = act(mixStories(start(seed, "Jo", 18)), "food");
  return Object.assign(s, { age, home: "Studio", cash: 60000, end: 88 }, rest);
}
function crook(seed = 42, crime: Partial<Crime> = {}, age = 40) {
  const s = life(seed, age);
  Object.assign(begin(s), crime);
  return s;
}
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    const next = act(now, id);
    expect(next, id).not.toBe(now);
    return next;
  }, s);
function find(make: (seed: number) => Life, ok: (s: Life) => boolean) {
  for (let seed = 1; seed < 600; seed++) {
    const s = make(seed);
    if (ok(s)) return s;
  }
  throw Error("No seed matched");
}
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const keeps = async (s: Life) => expect(await save(s)).toEqual(s);
const titled = (title: RegExp) => (s: Life) =>
  title.test(s.choice?.title ?? "");
const wrong = (rest: Partial<Wrong> = {}): Shadow => ({
  wrongs: [
    {
      kind: "hurt",
      age: 38,
      who: "Tam Fields",
      close: "Maya",
      stage: "police",
      due: 39,
      ...rest,
    },
  ],
});

describe("victims and witnesses", () => {
  it("reaches honest lives once or twice and never records them as criminals", async () => {
    const counts = [0, 0, 0];
    for (let seed = 1; seed <= 300; seed++) {
      const s = life(seed * 7919, 19);
      for (; s.age < s.end; s.age++) {
        s.choice = wrongedBirthday(s);
        if (!s.choice) continue;
        expect(s.crime).toBeUndefined();
        const id = Object.keys(s.choice.options)[0];
        const next = act(s, id);
        expect(next, id).not.toBe(s);
        Object.assign(s, next);
        // Signing a false report is the one first option that is a crime, and it says so.
        if (id === "crime:work:sign") {
          delete s.crime;
          s.shadow!.work!.stage = "done";
        }
        expect(s.crime).toBeUndefined();
      }
      counts[s.shadow?.wrongs.length ?? 0]++;
    }
    expect(counts[1] + counts[2]).toBeGreaterThan(200);
    expect(counts[0]).toBeGreaterThan(15);
  });
  it("leaves lives from before the story mix alone", () => {
    for (let seed = 1; seed < 80; seed++) {
      const s = life(seed);
      delete s.missing;
      expect(wrongedBirthday(s)).toBeNull();
    }
  });
  it("turns a report into a trial with an outcome years later", async () => {
    const trial = find(
      (seed) => act(life(seed, 39, { shadow: wrong() }), "age"),
      titled(/Court four|under the wiper/),
    );
    await keeps(trial);
    const verdicts = new Set<string | undefined>();
    for (let seed = 1; seed < 40; seed++)
      verdicts.add(
        act({ ...trial, seed }, "crime:vic:testify").shadow!.wrongs[0].result,
      );
    expect(verdicts).toEqual(new Set(["guilty", "acquitted"]));
    const safe = act(trial, "crime:vic:drop");
    expect(safe.shadow!.wrongs[0]).toMatchObject({
      stage: "done",
      result: "silent",
    });
    expect(storySnapshot(safe).text).toContain(
      "kept what you knew to yourself",
    );
    await keeps(safe);
  });
  it("charges you for revenge that goes wrong and pays insurance on a report", () => {
    const facing = (seed: number, kind: Wrong["kind"]) => {
      const s = life(seed, 40, {
        shadow: wrong({ kind, age: 40, due: 42, stage: "quiet", loss: 4000 }),
      });
      s.choice = {
        title: "",
        text: "",
        options: { "crime:vic:revenge": "", "crime:vic:report": "" },
      };
      return s;
    };
    const caught = find(
      (seed) => act(facing(seed, "mugged"), "crime:vic:revenge"),
      (s) => !!s.crime,
    );
    expect(caught.crime!.case!.kind).toBe("assault");
    expect(act(facing(3, "burgled"), "crime:vic:report").cash).toBe(62000);
  });
});

describe("life on the run", () => {
  const accused = (seed = 42) => {
    const s = crook(seed, { case: { kind: "fraud", evidence: 70 }, jobs: 2 });
    s.choice = chargeSheet(s);
    return s;
  };
  const hiding = (seed = 42) =>
    pick(
      accused(seed),
      "crime:run:bail",
      "crime:run:to:coast",
      "crime:run:as:1",
    );
  it("leaves the job, the bank and ordinary work behind", async () => {
    const s = hiding();
    expect(s).toMatchObject({ pay: 0, home: "Temporary room", cash: 40000 });
    expect(s.crime).toMatchObject({
      stash: 20000,
      run: { base: "coast", left: 0 },
    });
    expect(s.crime!.case).toBeUndefined();
    expect(monthlyBalance(s)).toBe(0);
    expect(Object.keys(actions(s))).toEqual(["crime:run", "crime", "run"]);
    expect(canSkipYears(s)).toBe(true);
    await keeps(s);
    const paid = pick(s, "crime:run", "crime:run:work");
    expect(paid.crime!.stash).toBe(31000);
    expect(paid.cash).toBe(40000);
  });
  it("sends a runner back to court without bail, on better terms if they walk in", () => {
    const back = pick(
      hiding(),
      "crime:run",
      "crime:run:surrender",
      "crime:run:give",
    );
    expect(back.crime!.run).toBeUndefined();
    expect(back.crime!.case).toMatchObject({
      kind: "fraud",
      evidence: 60,
      held: true,
    });
    expect(back.choice!.options).not.toHaveProperty("crime:run:bail");
    expect(back.choice!.options).toHaveProperty("crime:law:plead");
  });
  const jailed = (seed: number, ready = 3) => {
    const s = crook(seed, {
      inside: {
        from: 38,
        until: 46,
        kind: "robbery",
        conduct: 40,
        plan: { help: "alone", ready },
      },
    });
    return Object.assign(s, {
      pay: 0,
      job: "Unemployed",
      home: "Temporary room",
    });
  };
  it("escapes with preparation or serves two more years", async () => {
    const go = (seed: number) =>
      pick(jailed(seed), "prison", "crime:run:think", "crime:run:out");
    const out = find(go, (s) => !!s.crime!.run);
    expect(out.crime!.run).toMatchObject({ left: 6, kind: "robbery" });
    const failed = find(go, (s) => !!s.crime!.inside);
    expect(failed.crime!.inside!.until).toBe(48);
    const caught = pick(
      out,
      "crime:run:to:city",
      "crime:run:as:0",
      "crime:run",
      "crime:run:surrender",
      "crime:run:give",
    );
    expect(caught.crime!.inside).toMatchObject({ until: 47, conduct: 40 });
    await keeps(caught);
    await keeps(failed);
  });
  it("can last decades and end under a real name or a false one", async () => {
    const outcomes = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      let s = hiding(seed);
      s.crime!.stash = 400000;
      for (let step = 0; s.crime!.run && s.age < s.end && step < 200; step++) {
        const years = s.age - s.crime!.run.since;
        const real = actions(s)["crime:run"] && years >= 20;
        if (real && seed % 2) {
          s = act(s, "crime:run");
          s = act(s, "crime:run:real");
        } else {
          const id = s.choice ? Object.keys(s.choice.options)[0] : "age";
          s = pick(s, id);
        }
        if (step % 8 === 0) await keeps(s);
      }
      outcomes.add(
        s.crime!.run
          ? "died"
          : s.crime!.seen.includes("free")
            ? "free"
            : "caught",
      );
      if (s.crime!.run) {
        expect(s.log.at(-1)!.text).toContain("as " + s.crime!.run.name);
        expect(storySnapshot(s).text).toContain("never caught");
      }
    }
    expect(outcomes).toEqual(new Set(["died", "free", "caught"]));
  });
  it("adds a new offence when a job on the run goes wrong", () => {
    const caught = find(
      (seed) => {
        const s = hiding(seed);
        s.crime!.craft = 20;
        return pick(s, "crime", "crime:plan:car", "crime:go:car:bold");
      },
      (s) => !s.crime!.run,
    );
    expect(caught.crime!.case).toMatchObject({ kind: "fraud", held: true });
  });
});

describe("crime at the office", () => {
  const worker = (seed = 42, rest: Partial<Life> = {}) =>
    life(seed, 40, {
      track: "nursing",
      rank: 2,
      job: "Nurse educator",
      pay: 7400,
      ...rest,
    });
  it("uses the job you have and needs one", () => {
    const menu = act(worker(), "crime:office");
    expect(Object.values(menu.choice!.options).join()).toContain("storeroom");
    expect(actions(worker(42, { rank: 0 }))).not.toHaveProperty("crime:office");
    expect(
      actions(worker(42, { pay: 0, job: "Unemployed" })),
    ).not.toHaveProperty("crime:office");
  });
  it("runs every year until an auditor asks, then goes through the courts", async () => {
    let s = pick(worker(), "crime:office", "crime:off:bills:bold");
    s = act(s, "age");
    expect(s.crime!.scheme!.taken).toBe(31100);
    // Two fifths of the hidden money goes on living, now that crime has running costs.
    expect(s.crime!.stash).toBe(18700);
    expect(s.crime!.open).toEqual([{ kind: "fraud", age: 41 }]);
    await keeps(s);
    const asked = find(
      (seed) => {
        const x = worker(seed);
        Object.assign(begin(x), {
          stash: 40000,
          scheme: {
            kind: "skim",
            since: 38,
            bold: true,
            taken: 30000,
            doubt: 90,
            track: "nursing",
          },
        });
        return act(x, "age");
      },
      titled(/few questions/),
    );
    const paid = act(asked, "crime:off:repay");
    expect(paid.pay).toBe(0);
    expect(paid.crime!.scheme).toBeUndefined();
    const charged = find(
      (seed) => act({ ...asked, seed }, "crime:off:brazen"),
      (x) => !!x.crime!.case,
    );
    expect(charged.choice!.options).toHaveProperty("crime:law:plead");
  });
  it("lets a whistleblower win, settle or lose the job without a record", async () => {
    const told = {
      track: "nursing",
      age: 38,
      stage: "press" as const,
      due: 41,
    };
    const hearing = act(
      worker(42, { shadow: { wrongs: [], work: told } }),
      "age",
    );
    expect(hearing.choice?.title).toBe("The hearing");
    const settled = act(hearing, "crime:work:settle");
    expect(settled.cash - hearing.cash).toBe(40000);
    expect(settled.crime).toBeUndefined();
    const won = find(
      (seed) => act({ ...hearing, seed }, "crime:work:speak"),
      (s) => s.shadow!.work!.end === "won",
    );
    expect(won.cash - hearing.cash).toBe(60000);
    await keeps(won);
  });
});

describe("family business", () => {
  const parent = (seed: number, crime: Partial<Crime> = {}) => {
    const s = crook(
      seed,
      {
        rank: 3,
        jobs: 8,
        stash: 50000,
        respect: 60,
        loyalty: 60,
        rackets: ["cards"],
        seen: ["boss"],
        ...crime,
      },
      58,
    );
    s.memories.push("child:arrival:30", "will:child");
    return s;
  };
  const ask = (seed: number) =>
    pick(parent(seed), "crime", "crime:kin:talk:child", "crime:kin:join:child");
  it("has children who say yes, say no and take over", async () => {
    const yes = find(ask, (s) => s.crime!.kin![0].role === "in");
    find(ask, (s) => s.crime!.kin![0].role === "refused");
    const handed = pick(yes, "crime", "crime:kin:hand:child");
    expect(handed.crime).toMatchObject({ rank: 0, left: 58, rackets: [] });
    await keeps(handed);
    handed.age = handed.end;
    const heir = act(handed, "continueChild");
    expect(heir.crime).toMatchObject({ rank: 3, rackets: ["cards"] });
    expect(cast(heir).crew).toBe(cast(handed).crew);
    await keeps(heir);
  });
  it("offers an innocent heir the crew, and the enemies that come with it", async () => {
    const dead = parent(42);
    dead.age = dead.end;
    const heir = act(dead, "continueChild");
    expect(heir.crime).toBeUndefined();
    const chair = act(heir, "age");
    expect(chair.choice?.title).toBe("Jo’s chair");
    await keeps(chair);
    const boss = act(chair, "crime:heir:take");
    expect(boss.crime).toMatchObject({
      rank: 3,
      stash: 50000,
      rackets: ["cards"],
    });
    const clean = act(chair, "crime:heir:leave");
    expect(clean.crime).toBeUndefined();
    let next = act(clean, "age");
    for (
      let i = 0;
      i < 6 && !/remembers Jo/.test(next.choice?.title ?? "");
      i++
    )
      next = act(
        next,
        next.choice ? Object.keys(next.choice.options)[0] : "age",
      );
    expect(next.choice?.title).toMatch(/remembers Jo/);
    expect(next.crime).toBeUndefined();
  });
  it("leaves the children of honest parents alone", () => {
    const heir = life(5, 30);
    inheritCrime(life(4, 80), heir, "child");
    expect(heir.shadow).toBeUndefined();
  });
});

it("rejects damaged records", async () => {
  const run = {
    since: 39,
    kind: "fraud",
    left: 0,
    evidence: 50,
    name: "Robin Hale",
    base: "city",
    papers: false,
    hunt: 40,
  };
  const good = crook(42, { run } as Partial<Crime>);
  await keeps(good);
  for (const crime of [
    { run: { ...run, hunt: 101 } },
    { run: { ...run, name: "" } },
    { run: { ...run, base: "moon" } },
    { run, inside: { from: 38, until: 50, kind: "fraud", conduct: 1 } },
    { kin: [{ id: "cousin", role: "in", since: 30 }] },
    {
      scheme: {
        kind: "skim",
        since: 41,
        bold: true,
        taken: 0,
        doubt: 0,
        track: "food",
      },
    },
  ])
    await expect(save(crook(42, crime as Partial<Crime>))).rejects.toThrow();
  for (const shadow of [
    { wrongs: [{ ...wrong().wrongs[0], kind: "arson" }] },
    { wrongs: [], work: { track: "food", age: 41, stage: "told", due: 42 } },
    { wrongs: [], house: { parent: "Jo" } },
  ])
    await expect(
      save(life(42, 40, { shadow: shadow as unknown as Shadow })),
    ).rejects.toThrow();
});
