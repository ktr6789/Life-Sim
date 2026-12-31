import { boxingYear as pass } from "../src/boxing";
import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import type { Boxing } from "../src/boxing";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed = 42): Life => ({
  ...act(start(seed, "Jo", 18), "food"),
  age: 26,
  cash: 5000,
  energy: 85,
  mood: 50,
});
const pro: Boxing = {
  status: "pro",
  fought: 25,
  trained: 25,
  skill: 6,
  damage: 0,
  wins: 6,
  losses: 1,
  slump: 0,
  rank: 6,
  belts: 0,
  manager: "marge",
  coached: { age: 0, years: 0 },
};
const boxer = (change: Partial<Boxing> = {}, seed = 42, age = 26): Life => ({
  ...adult(seed),
  age,
  boxing: { ...structuredClone(pro), ...change },
});
const box = (s: Life, ...ids: string[]) =>
  ids.reduce((life, id) => act(life, "box:" + id), act(s, "boxing"));
const menu = (s: Life, ...ids: string[]) => box(s, ...ids).choice!;
const birthday = (s: Life): Life => ({
  ...act({ ...s, choice: null }, "age"),
  choice: null,
  energy: 85,
});
// The first seed whose life matches, so results never depend on one lucky number.
function find(make: (seed: number) => Life, test: (s: Life) => boolean) {
  for (let seed = 0; seed < 500; seed++) {
    const s = make(seed);
    if (test(s)) return s;
  }
  throw Error("no seed found");
}
const beaten = (change: Partial<Boxing>, id = "go", age = 26) =>
  find(
    (seed) =>
      box(
        boxer(change, seed, age),
        id === "belt" ? "title" : "fight",
        id + ":press",
      ),
    (s) => s.boxing!.losses > (change.losses ?? pro.losses),
  );
const winner = (change: Partial<Boxing>, id = "go", age = 26) =>
  find(
    (seed) =>
      box(
        boxer(change, seed, age),
        id === "belt" ? "title" : "fight",
        id + ":press",
      ),
    (s) => s.boxing!.wins > (change.wins ?? pro.wins),
  );

it("joins at 16, trains once a year and turns professional after three wins", () => {
  expect(actions({ ...adult(), age: 15 }).boxing).toBeUndefined();
  expect(actions({ ...adult(), age: 41 }).boxing).toBeUndefined();
  const s = box({ ...adult(), age: 16 }, "join");
  expect(s.boxing).toMatchObject({ status: "amateur", skill: 1 });
  const trained = box(s, "train");
  expect(trained.boxing!.skill).toBe(2);
  expect(trained.energy).toBe(s.energy - 20);
  expect(menu(trained).options["box:train"]).toBeUndefined();
  expect(menu(trained).options["box:fight"]).toBeTruthy();
  const amateur = {
    ...pro,
    status: "amateur" as const,
    rank: undefined,
    manager: undefined,
  };
  const ready = boxer(amateur);
  expect(menu(boxer({ ...amateur, wins: 2 })).options["box:turn"]).toBe(
    undefined,
  );
  expect(menu(ready).options["box:turn"]).toBeTruthy();
  for (const manager of ["marge", "vic"])
    expect(box(ready, "turn", "sign:" + manager).boxing).toMatchObject({
      status: "pro",
      rank: 10,
      manager,
    });
});

it("fights follow the odds shown, and going forward costs more damage", () => {
  for (const tactic of ["distance", "press", "counter"]) {
    let expected = 0,
      won = 0;
    for (let seed = 0; seed < 600; seed++) {
      const s = boxer({}, seed);
      const label = menu(s, "fight").options["box:go:" + tactic];
      expected += Number(label.match(/(\d+)%/)![1]);
      const done = box(s, "fight", "go:" + tactic);
      const win = done.boxing!.wins === 7;
      won += win ? 1 : 0;
      expect(done.boxing!.wins + done.boxing!.losses).toBe(8);
      expect(done.boxing!.rank).toBe(win ? 4 : 8);
      expect(done.cash - s.cash).toBe(win ? 4950 : 2500);
      expect(done.boxing!.damage).toBe(
        (tactic === "press" ? 1 : 0) + (win ? 0 : 1),
      );
    }
    expect(Math.abs(won / 6 - expected / 600)).toBeLessThan(6);
  }
}, 20_000);

it("each life has its own natural limit, and Marge tells you when you reach it", () => {
  const limits = new Set<number>();
  for (let seed = 0; seed < 100; seed++) {
    let s = boxer({ skill: 1, trained: 0 }, seed);
    while (menu(s).options["box:train"])
      s = { ...box(s, "train"), age: s.age + 1, energy: 85, choice: null };
    expect(menu(s).text).toContain("as good as you’ll get");
    limits.add(s.boxing!.skill);
  }
  expect([...limits].sort((a, b) => a - b)).toEqual([7, 8, 9, 10]);
});

it("title fights always hurt", () => {
  const s = boxer({ rank: 2 });
  expect(menu(s, "title").options["box:belt:distance"]).toContain(
    "damage +1 or +2",
  );
  expect(box(s, "title", "belt:distance").boxing!.damage).toBeGreaterThan(0);
});

it("allows one fight a year and needs energy", () => {
  const done = winner({});
  expect(menu(done).options["box:fight"]).toBeUndefined();
  const tired = { ...boxer(), energy: 29 };
  expect(menu(tired).options["box:fight"]).toBeUndefined();
  expect(menu(tired).text).toContain("30 energy");
});

it("reaches a title, keeps it and loses it", () => {
  expect(menu(boxer()).options["box:title"]).toBeUndefined();
  const champion = winner({ rank: 3, skill: 10 }, "belt");
  expect(champion.boxing).toMatchObject({ rank: 0, belts: 1 });
  const held = { rank: 0, belts: 1, skill: 10 };
  expect(Object.keys(menu(boxer(held)).options)).not.toContain("box:fight");
  expect(winner(held, "belt").boxing!.belts).toBe(2);
  expect(beaten(held, "belt").boxing).toMatchObject({ rank: 2, belts: 1 });
});

it("Vic pays more, moves faster and drops anyone who loses twice", () => {
  const vic = { manager: "vic" as const };
  const s = winner(vic);
  expect(s.boxing!.rank).toBe(3);
  expect(s.cash).toBe(5000 + 7700);
  expect(beaten(vic).boxing!.manager).toBe("vic");
  const dropped = beaten({ ...vic, slump: 1 });
  expect(dropped.boxing!.manager).toBe("marge");
  expect(dropped.log.at(-1)!.text).toContain("both phones");
});

it("losing on purpose pays now and may bring a ban a year later", async () => {
  expect(menu(boxer(), "fight").options["box:dive"]).toBeUndefined();
  let found = 0;
  for (let seed = 0; seed < 300; seed++) {
    const s = boxer({ manager: "vic" }, seed);
    const thrown = box(s, "fight", "dive");
    expect(thrown.cash).toBe(s.cash + 8000);
    expect(thrown.boxing).toMatchObject({ rank: 8, losses: 2 });
    const next = birthday(thrown);
    if (!next.boxing!.dive!.found) {
      expect(menu(next).options["box:fight"]).toBeTruthy();
      expect(menu(next, "fight").options["box:dive"]).toBeUndefined();
      continue;
    }
    if (found++) continue;
    expect(next.boxing).toMatchObject({ manager: "marge", bannedTo: 29 });
    expect(menu(next).options["box:fight"]).toBeUndefined();
    expect(await restore(next)).toEqual(next);
    const free = birthday(birthday(next));
    expect(menu(free).options["box:fight"]).toBeTruthy();
    expect(storySnapshot(free).text).toContain("banned for losing on purpose");
  }
  expect(Math.abs(found / 3 - 40)).toBeLessThan(9);
});

it("damage worries your friend and the doctor ends the career", async () => {
  const s = boxer({ damage: 9 });
  expect(menu(s).text).toContain(s.people.friend.name + " asks you to stop");
  const healed = box(s, "heal");
  expect(healed.boxing!.damage).toBe(7);
  expect(healed.cash).toBe(s.cash - 600);
  const hurt = beaten({ damage: 9 });
  expect(hurt.boxing).toMatchObject({
    status: "retired",
    damage: 10,
    left: { age: 26, why: "doctor" },
  });
  expect(hurt.people.friend.closeness).toBe(s.people.friend.closeness - 4);
  expect(hurt.fitness).toBe(Math.max(0, s.fitness - 15));
  const later = { ...hurt, age: 30, choice: null };
  expect(menu(later).options["box:return"]).toBeUndefined();
  expect(await restore(hurt)).toEqual(hurt);
});

it("skill fades after 32 and the licence ends at 41", () => {
  expect(birthday(boxer({}, 42, 31)).boxing!.skill).toBe(6);
  expect(birthday(boxer({}, 42, 32)).boxing!.skill).toBe(5);
  const old = birthday(boxer({ fought: 39, trained: 39 }, 42, 40));
  expect(old.boxing!.left).toEqual({ age: 41, why: "age" });
  expect(menu(old).options["box:return"]).toBeUndefined();
  expect(menu(old).options["box:coach"]).toBeTruthy();
});

it("allows one comeback from the bottom", () => {
  const out = box(boxer(), "retire");
  expect(menu(out).options["box:return"]).toBeUndefined();
  const again = box(birthday(out), "return");
  expect(again.boxing).toMatchObject({ status: "pro", rank: 10, skill: 4 });
  expect(again.boxing!.left).toBeUndefined();
  const over = birthday(box(again, "retire"));
  expect(menu(over).options["box:return"]).toBeUndefined();
});

it.each([true, false])(
  "a pupil remembers whether you warned her: %s",
  async (warned) => {
    let s = box(boxer(), "retire");
    for (let i = 0; i < 3; i++) {
      expect(menu(s).options["box:warn"]).toBeUndefined();
      s = birthday(box(s, "coach"));
    }
    expect(menu(s).text).toContain("Vic Sparrow walks in");
    s = box(s, warned ? "warn" : "quiet");
    expect(menu(s).options["box:quiet"]).toBeUndefined();
    for (let i = 0; i < 3; i++) s = birthday(s);
    expect(s.log.some((l) => l.text.includes("won the city title"))).toBe(
      warned,
    );
    expect(s.log.some((l) => l.text.includes("bad eye"))).toBe(!warned);
    expect(storySnapshot(s).text).toContain("coached juniors for 3 seasons");
    expect(await restore(s)).toEqual(s);
  },
);

it("resumes a fight and rejects impossible careers", async () => {
  const s = box(boxer({ manager: "vic" }), "fight");
  expect(act(await restore(s), "box:go:counter")).toEqual(
    act(s, "box:go:counter"),
  );
  expect(act(s, "box:belt:press")).toEqual(s);
  for (const change of [
    { status: "judge" },
    { rank: 11 },
    { rank: undefined },
    { rank: 0 },
    { skill: 11 },
    { damage: -1 },
    { wins: 40 },
    { wins: 2 },
    { losses: 1.5 },
    { slump: 2 },
    { fought: 0 },
    { fought: 15 },
    { trained: 50 },
    { belts: 4 },
    { manager: "ron" },
    { status: "retired" },
    { left: { age: 26, why: "choice" } },
    { bannedTo: 29 },
    { dive: { age: 17 } },
    { coached: { age: 0, years: 3 } },
    { coached: null },
    { pupil: { age: 26, warned: true } },
  ])
    await expect(
      restore(boxer(change as Partial<Boxing>)),
      JSON.stringify(change),
    ).rejects.toThrow();
});

it("coaching ends at 70 and the story reads as one sentence", () => {
  const left = { age: 40, why: "choice" as const };
  const coach = (age: number) =>
    boxer({ status: "retired", left, coached: { age: 60, years: 4 } }, 42, age);
  expect(menu(coach(70)).options["box:coach"]).toBeTruthy();
  const old = menu(coach(71));
  expect(old.options["box:coach"]).toBeUndefined();
  expect(old.text).toContain("Bea runs the gym now");
  expect(menu(coach(70)).options["box:warn"]).toBeTruthy();
  expect(old.options["box:warn"]).toBeUndefined();
  const stranger = menu(boxer({ status: "retired", left }, 42, 71));
  expect(stranger.text).toContain("a younger coach");
  expect(stranger.text).not.toContain("Bea");
  expect(storySnapshot(coach(70)).text).toContain(
    "6 wins and 1 loss, and coached juniors for 4 seasons.",
  );
});

it("whoever is closest to you has a say, and can say no", async () => {
  const home = (trust: number, seed = 42): Life => {
    const s = boxer({}, seed);
    s.dating = true;
    s.people.peer = { ...s.people.peer, trust, closeness: 50 };
    return s;
  };
  const next = (s: Life, years = 1) => {
    const after = structuredClone({ ...s, choice: null, age: s.age + years });
    pass(after);
    return after;
  };
  const partner = home(50).people.peer.name;
  expect(menu(home(50)).text).toContain(partner);
  const came = box(home(100), "tie:along");
  expect(came.boxing!.tie).toMatchObject({ who: "peer", answer: "along" });
  expect(box(home(0), "tie:along").boxing!.tie!.answer).toBe("refused");
  expect(menu(came).options["box:tie:along"]).toBeUndefined();
  expect(
    menu({ ...came, age: came.age + 6 }).options["box:tie:along"],
  ).toBeDefined();
  const time = next(box(home(50), "tie:time"));
  const alone = next(box(home(50), "tie:alone"));
  expect(time.people.peer.closeness).toBe(53);
  expect(alone.people.peer).toMatchObject({ trust: 45, closeness: 46 });
  expect(alone.energy - time.energy).toBe(10);
  await expect(restore(came)).resolves.toBeTruthy();
  const bad = structuredClone(came);
  bad.boxing!.tie!.age = 99;
  await expect(restore(bad)).rejects.toThrow();
  const single: Life = { ...home(50), dating: false };
  expect(menu(single).options["box:tie:time"]).toContain(
    single.people.friend.name,
  );
});

it("time away costs you at work unless you cut your hours", () => {
  const s = boxer();
  const after = (hours: 30 | 40) => {
    const at: Life = {
      ...s,
      skill: 50,
      workload: { hours, strain: 0, burned: false },
    };
    return box(at, "fight", "go:press").skill;
  };
  expect(after(40)).toBe(47);
  expect(after(30)).toBe(50);
});
