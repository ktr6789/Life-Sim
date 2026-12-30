import { describe, expect, it } from "vitest";
import {
  act,
  actions,
  canSkipYears,
  jobSearch,
  monthlyBalance,
  netWorth,
  nextRole,
  start,
  type Life,
} from "../src/life";
import { careers, coursePlan } from "../src/careers";
import { begin } from "../src/crime/state";
import { exportBackup, readBackup } from "../src/save";
import { present, storyKeys } from "../src/service/events";
import {
  branches,
  enlist,
  fall,
  takeRank,
  type Branch,
  type Service,
} from "../src/service/state";
import { serviceOption, serviceStories } from "../src/service";
import { storySnapshot } from "../src/story";

function civilian(seed = 42, age = 24) {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = age;
  s.home = "Studio";
  s.cash = 60000;
  s.skill = 40;
  return s;
}
function officer(
  branch: Branch = "police",
  rank = 1,
  rest: Partial<Service> = {},
  seed = 42,
  age = 34,
) {
  const s = civilian(seed, 24);
  enlist(s, branch);
  s.age = age;
  s.used = [];
  takeRank(s, rank);
  // No scene for a while unless the test asks for one.
  Object.assign(s.service!, { years: age - 25, last: age, step: 25, ...rest });
  return s;
}
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    expect(
      now.choice ? now.choice.options[id] : (actions(now)[id] ?? id),
      id,
    ).toBeTruthy();
    const next = act(now, id);
    expect(next, id).not.toBe(now);
    return next;
  }, s);
function find(make: (seed: number) => Life, ok: (s: Life) => boolean) {
  for (let seed = 1; seed < 400; seed++) {
    const s = make(seed);
    if (ok(s)) return s;
  }
  throw Error("No seed matched");
}
const scene = (s: Life, key: string) => ({ ...s, choice: present(s, key) });
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const ways = (s: Life) => s.service?.past.map((p) => p.how);

describe("joining", () => {
  it("shows the chance, then a year of training and a test you can fail", async () => {
    const menu = act(civilian(), "service");
    expect(menu.choice!.options["svc:join:police"]).toMatch(/\d+% chance/);
    const recruit = find(
      (seed) => pick(civilian(seed), "service", "svc:join:police"),
      (s) => !!s.service,
    );
    expect(recruit.job).toBe("Police recruit");
    expect(recruit.energy).toBe(65);
    expect(canSkipYears({ ...recruit, age: 30 })).toBe(false);
    expect(await save(recruit)).toEqual(recruit);
    const drilled = pick(recruit, "service", "svc:train:drill");
    expect(drilled.service!.ready).toBeGreaterThan(recruit.service!.ready);

    const sit = (seed: number) => {
      const s = civilian(seed, 26);
      enlist(s, "fire");
      s.age = 27;
      return pick(scene(s, "exam"), "svc:ev:exam:sit");
    };
    expect(find(sit, (s) => s.rank === 1).job).toBe("Firefighter");
    const failed = find(sit, (s) => s.rank === 0);
    expect(failed.job).toBe("Recruit firefighter");
    const out = find(
      (seed) => {
        const s = { ...structuredClone(failed), seed, age: 28, used: [] };
        return pick(scene(s, "exam"), "svc:ev:exam:sit");
      },
      (s) => s.job === "Unemployed",
    );
    expect(ways(out)).toEqual(["failed"]);
    expect(actions(out).service).toBe("Life after the uniform");
  });
  it("uses the life lived to decide who can apply", () => {
    const options = (s: Life) => act(s, "service").choice!;
    const unfit = { ...civilian(), fitness: 45 };
    expect(options(unfit).options).not.toHaveProperty("svc:join:police");
    expect(options(unfit).options).toHaveProperty("svc:join:ambulance");
    expect(options(unfit).text).toContain("You need 50 fitness and have 45.");
    const old = civilian(42, 38);
    expect(options(old).options).not.toHaveProperty("svc:join:army");
    const convicted = civilian(42, 38);
    begin(convicted).record.push({ kind: "theft", age: 20, years: 1 });
    expect(options(convicted).options).not.toHaveProperty("svc:join:police");
    expect(options(convicted).options).toHaveProperty("svc:join:fire");
    expect(actions(civilian(42, 51)).service).toBeUndefined();
    expect(actions(start(42, "Jo")).service).toBeUndefined();
  });
  it("asks about crimes nobody has proved", () => {
    const s = civilian();
    Object.assign(begin(s), { jobs: 3, open: [{ kind: "theft", age: 23 }] });
    const asked = pick(s, "service", "svc:join:police");
    expect(asked.choice!.title).toBe("Question fourteen");
    const lied = find(
      (seed) =>
        pick(
          { ...structuredClone(s), seed },
          "service",
          "svc:join:police",
          "svc:apply:police:hide",
        ),
      (n) => !!n.service,
    );
    expect(lied.service!.deeds.map((d) => d.key)).toContain("hid");
  });
  it("stays out of college, ordinary promotions and branch closures", () => {
    const rich = { ...civilian(), cash: 90000 };
    for (const track of Object.keys(branches))
      expect(coursePlan(rich).options).not.toHaveProperty("learn:" + track);
    const s = officer();
    expect(nextRole(s)).toBeNull();
    expect(jobSearch({ ...s, job: "Unemployed", pay: 0 })).toBeNull();
    const closing = officer("police", 1, { last: 43 }, 41, 43);
    expect(closing.seed % 4).toBe(1);
    expect(act(closing, "age").choice?.title).not.toBe("The last shift");
  });
});

describe("serving", () => {
  it("shows the risk of each posting and settles it on the next birthday", async () => {
    const s = officer("army");
    const menu = pick(s, "service", "svc:posts");
    expect(menu.choice!.options["svc:post:tour"]).toMatch(
      /10% injury · 1 in 300 risk of death/,
    );
    expect(menu.choice!.options).not.toHaveProperty("svc:post:engineers");
    const away = pick(menu, "svc:post:tour");
    expect(away.energy).toBe(s.energy - 40);
    expect(await save(away)).toEqual(away);
    const home = act(away, "age");
    expect(home.service!.post).toBeUndefined();
    expect(home.service!.standing).toBeGreaterThan(s.service!.standing);
    expect(home.service!.scars).toBeGreaterThan(0);
    expect(home.log.map((e) => e.text)).toContain(
      "The allowance came to $9,000.",
    );
    expect(act(away, "age")).toEqual(home);
  });
  it("leaves a partner at home, who may not wait", () => {
    const go = (closeness: number) => (seed: number) => {
      const s = officer("army", 1, {}, seed);
      s.dating = true;
      s.people.peer.closeness = closeness;
      s.memories.push("peer:ritual");
      return act(pick(s, "service", "svc:posts", "svc:post:tour"), "age");
    };
    const together = find(go(90), (s) => !s.choice || !!s.choice);
    expect(together.dating).toBe(true);
    expect(together.choice?.title).toBe("Everything has moved");
    const alone = find(go(40), (s) => !s.dating);
    expect(alone.log.some((e) => e.text.includes("letters got shorter"))).toBe(
      true,
    );
  });
  it("puts odds on promotion and stops asking after too many tries", () => {
    const ready = (seed: number, rest = {}) => {
      const s = officer("ambulance", 4, { standing: 95, ...rest }, seed, 50);
      s.skill = 100;
      return s;
    };
    const board = (seed: number) => act(ready(seed), "service");
    const open = find(board, (s) => !!s.choice!.options["svc:board"]);
    expect(open.choice!.options["svc:board"]).toMatch(
      /chief of ambulance · 20 energy · \d+% chance · 2 tries left/,
    );
    const top = find(
      (seed) => {
        const s = board(seed);
        return s.choice!.options["svc:board"] ? act(s, "svc:board") : s;
      },
      (s) => s.rank === 5,
    );
    expect(top.job).toBe("Chief of ambulance");
    const deeds = [47, 48].map((age) => ({ key: "passed:5", age }));
    const over = act(ready(open.seed, { deeds }), "service");
    expect(over.choice!.options).not.toHaveProperty("svc:board");
    expect(over.choice!.text).toContain("passed you over");
  });
  it("opens new postings through a special unit", () => {
    const s = find(
      (seed) =>
        pick(officer("police", 1, {}, seed), "service", "svc:unit:detective"),
      (n) => n.service!.unit === "detective",
    );
    const posts = pick(s, "service", "svc:posts").choice!.options;
    expect(posts).toHaveProperty("svc:post:murder");
    const under = pick(s, "service", "svc:posts", "svc:post:under");
    const year = act(under, "age");
    expect(year.choice!.title).toBe("A year as someone else");
    const done = act(year, "svc:ev:under:signal");
    expect(done.service!.under).toBeUndefined();
  });
  it("kills only when the risk was on the button, and ends the life there", async () => {
    const s = find(
      (seed) => {
        const s = officer("fire", 1, {}, seed);
        return pick(scene(s, "rescue"), "svc:ev:rescue:go");
      },
      (n) => n.age === n.end,
    );
    expect(ways(s)).toEqual(["died"]);
    expect(s.choice).toBeNull();
    expect(actions(s)).toEqual({});
    const story = storySnapshot(s).text;
    expect(story).toContain("You died on duty after 10 years.");
    expect(story).toContain("Mum outlived you.");
    expect(s.log.some((e) => e.text.includes("died peacefully"))).toBe(false);
    expect(await save(s)).toEqual(s);
  });
  it("hides bribes with the crime system and dismisses anyone convicted", () => {
    const took = pick(scene(officer(), "bribe"), "svc:ev:bribe:take");
    expect(took.crime!.stash).toBe(8000);
    expect(took.crime!.open[0].kind).toBe("fraud");
    const caught = structuredClone(took);
    caught.crime!.record.push({ kind: "theft", age: 34, years: 0 });
    const next = act(caught, "age");
    expect(ways(next)).toEqual(["convicted"]);
    expect(next.pay).toBe(0);
    const told = pick(scene(officer(), "bribe"), "svc:ev:bribe:report");
    const year = act(told, "age");
    expect(year.choice!.title).toBe("The seat next to you");
  });
  it("carries an inquiry over to the next year with the version you gave", async () => {
    const lied = pick(scene(officer(), "wrong"), "svc:ev:wrong:story");
    expect(await save(lied)).toEqual(lied);
    const year = act(lied, "age");
    expect(year.choice!.title).toBe("The inquiry");
    expect(year.choice!.options["svc:ev:inquiry:stand"]).toContain("40%");
    const outcomes = (id: string) => (seed: number) =>
      act({ ...structuredClone(year), seed }, "svc:ev:inquiry:" + id);
    const out = find(outcomes("stand"), (s) => s.job === "Unemployed");
    expect(ways(out)).toEqual(["dismissed"]);
    expect(find(outcomes("stand"), (s) => s.pay > 0).service!.scars).toBe(
      year.service!.scars + 10,
    );
    expect(year.choice!.options).toHaveProperty("svc:ev:inquiry:change");
  });
  it("lets an old crime turn up in uniform", () => {
    const s = officer();
    Object.assign(begin(s), { jobs: 4, loyalty: 60 });
    const met = scene(s, "known");
    expect(met.choice!.text).toContain("You’ve done 4 jobs");
    const helped = pick(met, "svc:ev:known:help");
    expect(helped.crime!.stash).toBe(12000);
    expect(serviceStories(helped).join(" ")).toContain("a favour for");
  });
});

describe("leaving", () => {
  it("offers work, and the old rank opens a better door", async () => {
    const s = pick(officer("army", 3), "service", "svc:leave", "svc:quit");
    expect(s.job).toBe("Unemployed");
    expect(s.service!.pension).toBe(0);
    expect(canSkipYears(s)).toBe(false);
    const guard = pick(s, "service", "svc:civ:security");
    expect(guard.job).toBe("Head of security");
    expect(await save(guard)).toEqual(guard);
    expect(nextRole(guard)!.title).toBe("Security director");
    const back = pick(s, "service", "svc:civ:old");
    expect(back.job).toBe("Barista");
  });
  it("pays a pension after twenty years or an injury", async () => {
    const s = officer("fire", 2, { years: 24 }, 42, 50);
    const plan = pick(s, "service", "svc:leave");
    expect(plan.choice!.options["svc:quit"]).toBe(
      "Take the pension · $2,150 a month",
    );
    const out = pick(plan, "svc:quit");
    expect(monthlyBalance(out)).toBe(
      monthlyBalance({ ...out, service: undefined }) + 2150,
    );
    expect(await save(out)).toEqual(out);
    const hurt = officer("fire", 1, {
      deeds: [{ key: "hurt", age: 34 }],
      due: ["board"],
    });
    const year = act(hurt, "age");
    expect(year.choice!.title).toBe("The medical board");
    const invalid = act(year, "svc:ev:board:pension");
    expect(ways(invalid)).toEqual(["injured"]);
    expect(invalid.service!.pension).toBe(1250);
  });
  it("retires at 65 and keeps service apart from prison and a new job", () => {
    let old = officer("ambulance", 2, { years: 38 }, 42, 64);
    old = act(old, "age");
    if (!old.service!.how) old = act({ ...old, choice: null }, "age");
    expect(ways(old)).toEqual(["retired"]);
    expect(old.job).toBe("Retired");
    expect(old.service!.pension).toBeGreaterThan(0);
    const jailed = officer();
    begin(jailed).inside = { from: 34, until: 38, kind: "fraud", conduct: 40 };
    Object.assign(jailed, { pay: 0, job: "Unemployed" });
    expect(ways(act(jailed, "age"))).toEqual(["convicted"]);
    const moved = officer();
    moved.pastJobs!.push({ track: "police", from: 0, rank: 1 });
    Object.assign(moved, { track: "food", rank: 0, job: "Barista" });
    const next = act(moved, "age");
    expect(ways(next)).toEqual(["resigned"]);
    expect(next.job).toBe("Barista");
  });
});

describe("text and saves", () => {
  it("reads cleanly in every service, with or without people around", () => {
    const deeds = [
      "saved",
      "lost",
      "tea",
      "coached",
      "reported",
      "took",
      "followed",
      "inquiry:blame",
      "hurt",
    ].map((key) => ({ key, age: 30, name: "Ada Quill" }));
    for (const branch of Object.keys(branches) as Branch[])
      for (const dating of [true, false])
        for (const key of storyKeys()) {
          const s = officer(branch, key === "minister" ? 5 : 3, {
            deeds,
            medals: 2,
            inquiry: "story",
            under: 32,
          });
          Object.assign(s, { dating });
          s.memories.push("child:arrival:26", "child:name:Robin");
          if (key === "grown")
            s.memories = ["child:arrival:16", "child:name:Robin"];
          begin(s).jobs = 1;
          const c = present(s, key)!;
          expect(Object.keys(c.options).length, key).toBeGreaterThan(1);
          for (const id of Object.keys(c.options)) {
            const next = act({ ...s, choice: c }, id);
            expect(next.choice, id).toBeNull();
            for (const text of [
              c.title,
              c.text,
              ...Object.values(c.options),
              ...next.log.map((e) => e.text),
              ...serviceStories(next),
            ])
              expect(text).not.toMatch(/undefined|NaN| {2}|\{|'/);
            for (const n of [next.energy, next.mood, next.fitness, next.skill])
              expect(n >= 0 && n <= 100).toBe(true);
          }
        }
  });
  it("loads old saves unchanged and rejects damaged service records", async () => {
    const old = civilian();
    expect(old.service).toBeUndefined();
    expect(await save(old)).toEqual(old);
    const bad: Partial<Service>[] = [
      { standing: 101 },
      { scars: -1 },
      { branch: "navy" as Branch },
      { pension: 99999 },
      { how: "resigned" },
      { left: 30 },
      { deeds: [{ key: "saved", age: 90 }] },
      { due: [4 as unknown as string] },
      { inquiry: "maybe" as "truth" },
    ];
    for (const rest of bad)
      await expect(save(officer("police", 1, rest))).rejects.toThrow();
    const high = { ...civilian(), rank: careers.food.length };
    await expect(save(high)).rejects.toThrow();
  });
  it("gives different lives different scenes", () => {
    const career = (seed: number) => {
      let s = officer("police", 1, { last: 25 }, seed, 26);
      const seen: string[] = [];
      while (s.age < 50 && s.pay) {
        if (s.choice) {
          const id = Object.keys(s.choice.options).at(-1)!;
          if (id.startsWith("svc:ev:")) seen.push(id.split(":")[2]);
          s = act(s, id);
        } else s = act(s, "age");
      }
      return seen.join();
    };
    const lives = [3, 14, 25, 36, 47].map(career);
    expect(new Set(lives).size).toBe(5);
    expect(career(14)).toBe(lives[1]);
  });
});

describe("a uniform and the rest of life", () => {
  it("ends when you drop out or stay at home, with a normal way back", async () => {
    for (const [menu, go] of [
      ["drift", "drift:street"],
      ["athome", "hearth:begin"],
    ]) {
      const out = pick({ ...officer(), cash: 90000 }, menu, go);
      const later = { ...act(out, "age"), choice: null };
      expect(ways(later)).toEqual(["resigned"]);
      expect(serviceOption(later)).not.toBe("Life after the uniform");
      expect(await save(later)).toEqual(later);
    }
    const s = pick({ ...officer(), cash: 90000 }, "athome", "hearth:begin");
    const work = pick(
      { ...act(s, "age"), choice: null, used: [], energy: 90 },
      "athome",
      "hearth:open:work",
    );
    expect(Object.keys(work.choice!.options)).not.toContain("hearth:work:old");
    expect(pick(work, "hearth:work:cafe").track).toBe("food");
  });

  it("settles a firm once when an owner dies on duty", () => {
    const s = structuredClone(officer());
    s.homeLife = undefined;
    const owner = { ...s, cash: 9000, choice: null };
    const firm = pick(owner, "empire", "corp:shop");
    const worth = netWorth(firm);
    fall(firm, "Gone.");
    expect(firm.empire?.firm).toBeUndefined();
    expect(Math.abs(netWorth(firm) - worth)).toBeLessThan(2);
  });
});
