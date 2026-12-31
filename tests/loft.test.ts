import { loftYear as pass } from "../src/loft";
import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { loftYear, type Loft } from "../src/loft";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed = 42, age = 40): Life => ({
  ...act(start(seed, "Jo", 18), "food"),
  age,
  cash: 5000,
  energy: 85,
  mood: 50,
});
const loft: Loft = {
  since: 38,
  acted: 39,
  bird: { n: 0, born: 37, form: 5 },
  birds: 1,
  wins: 1,
};
const keeper = (change: Partial<Loft> = {}, seed = 42): Life => ({
  ...adult(seed),
  loft: structuredClone({ ...loft, ...change }),
});
const go = (s: Life, id: string) => act(act(s, "loft"), "loft:" + id);
const menu = (s: Life) => act(s, "loft").choice!;
const year = (s: Life) => {
  const next = structuredClone({ ...s, choice: null, age: s.age + 1 });
  loftYear(next);
  return next;
};
const text = (s: Life) => s.log.map((l) => l.text).join(" ");
const seeds = (n: number) => Array.from({ length: n }, (_, seed) => seed);
const near = (found: number, n: number, percent: number) =>
  expect(Math.abs((found * 100) / n - percent)).toBeLessThan(5);

it("starts at 18 with Gerald and allows one plan a year", () => {
  expect(actions(adult(42, 17)).loft).toBeUndefined();
  const s = go(adult(), "start");
  expect(s.cash).toBe(4600);
  const trained = go(s, "train");
  expect(trained.loft!.bird.form).toBe(5);
  expect(trained.energy).toBe(65);
  for (const id of ["train", "short", "sea"])
    expect(menu(trained).options["loft:" + id]).toBeUndefined();
});

it("the odds on the menu are the real ones", () => {
  const { options } = menu(keeper());
  expect(options["loft:short"]).toContain("35% to win $400 · 5% to lose");
  expect(options["loft:sea"]).toContain("22% to win $3,000 · 20% to lose");
  const n = 1000;
  for (const [id, win, gone] of [
    ["short", 35, 5],
    ["sea", 22, 20],
  ] as const) {
    const all = seeds(n).map((seed) => go(keeper({}, seed), id));
    near(all.filter((s) => s.loft!.wins === 2).length, n, win);
    const lost = all.filter((s) => s.loft!.lost);
    near(lost.length, n, gone);
    expect(lost[0].loft).toMatchObject({
      birds: 2,
      bird: { n: 1, born: 40, form: 3 },
      lost: { n: 0, age: 40 },
    });
  }
});

it("some lost birds walk home", async () => {
  const away = keeper({
    birds: 2,
    bird: { n: 1, born: 38, form: 3 },
    lost: { n: 0, age: 38 },
  });
  const after = seeds(400).map((seed) => year({ ...away, seed }));
  expect(after.every((s) => !s.loft!.lost)).toBe(true);
  near(
    after.filter((s) => text(s).includes("Gerald came home after 3 years"))
      .length,
    400,
    50,
  );
  expect(await restore(away)).toEqual(away);
});

it("birds grow old, retire and are followed by chicks", () => {
  const old = keeper({ since: 30, bird: { n: 0, born: 31, form: 7 } });
  expect(menu(old).text).toContain("would rather walk");
  expect(menu(old).options["loft:train"]).toBeUndefined();
  expect(year(old).loft!.bird.form).toBe(6);
  expect(go(old, "retire").loft).toMatchObject({
    birds: 2,
    bird: { n: 1, born: 40, form: 3 },
  });
  const last = year(keeper({ since: 27, bird: { n: 0, born: 27, form: 0 } }));
  expect(last.loft!.bird.n).toBe(1);
  expect(text(last)).toContain("facing south");
});

it("asking Dot to stop is remembered", async () => {
  expect(menu(keeper()).options["loft:dot:asked"]).toBeUndefined();
  let s = go(keeper({ since: 36 }), "dot:asked");
  expect(menu(s).options["loft:dot:asked"]).toBeUndefined();
  for (let i = 0; i < 6; i++) s = year(s);
  expect(text(s)).toContain("This one really can fly");
  expect(s.loft!.bird).toEqual({ n: 1, born: 46, form: 8 });
  expect(await restore(s)).toEqual(s);
});

it("cheating with Dot wins more until a camera sees it", async () => {
  const joined = go(keeper({ since: 36 }), "dot:joined");
  expect(menu(joined).options["loft:short"]).toContain("60% to win");
  const all = seeds(600).map((seed) => year({ ...joined, seed }));
  const caught = all.filter((s) => s.loft!.banned);
  near(caught.length, 600, 20);
  const s = caught[0];
  expect(s.loft).toMatchObject({ banned: 44, wins: 0 });
  expect(menu(s).options["loft:short"]).toBeUndefined();
  expect(menu(s).options["loft:train"]).toBeTruthy();
  expect(menu({ ...s, age: 44 }).options["loft:short"]).toContain("35% to win");
  expect(await restore(s)).toEqual(s);
  expect(storySnapshot(s).text).toContain(
    "raced 1 pigeon after losing the rest to a traffic camera.",
  );
  const told = go(keeper({ since: 36 }), "dot:told");
  expect(menu(told).options["loft:short"]).toContain("40% to win");
});

it("giving up the loft is final", () => {
  const s = go(keeper(), "end");
  expect(actions(s).loft).toBeUndefined();
  expect(storySnapshot(s).text).toContain("raced 1 pigeon and won 1 race.");
});

it("resumes a decision and rejects impossible lofts", async () => {
  const s = act(keeper(), "loft");
  expect(act(await restore(s), "loft:sea")).toEqual(act(s, "loft:sea"));
  for (const change of [
    { since: 17 },
    { acted: 41 },
    { birds: 2 },
    { bird: { n: 0, born: 41, form: 5 } },
    { bird: { n: 0, born: 38, form: 11 } },
    { wins: 4 },
    { lost: { n: 0, age: 39 } },
    { dot: { age: 40, choice: "sued" } },
    { banned: 42 },
    { ended: 41 },
  ])
    await expect(
      restore(keeper(change as unknown as Partial<Loft>)),
      JSON.stringify(change),
    ).rejects.toThrow();
});

it("whoever is closest to you has a say, and can say no", async () => {
  const home = (trust: number, seed = 42): Life => {
    const s = keeper({ since: 36 }, seed);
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
  const came = go(home(100), "tie:along");
  expect(came.loft!.tie).toMatchObject({ who: "peer", answer: "along" });
  expect(go(home(0), "tie:along").loft!.tie!.answer).toBe("refused");
  expect(menu(came).options["loft:tie:along"]).toBeUndefined();
  expect(
    menu({ ...came, age: came.age + 6 }).options["loft:tie:along"],
  ).toBeDefined();
  const time = next(go(home(50), "tie:time"));
  const alone = next(go(home(50), "tie:alone"));
  expect(time.people.peer.closeness).toBe(53);
  expect(alone.people.peer).toMatchObject({ trust: 45, closeness: 46 });
  expect(alone.energy - time.energy).toBe(10);
  await expect(restore(came)).resolves.toBeTruthy();
  const bad = structuredClone(came);
  bad.loft!.tie!.age = 99;
  await expect(restore(bad)).rejects.toThrow();
  const single: Life = { ...home(50), dating: false };
  expect(menu(single).options["loft:tie:time"]).toContain(
    single.people.friend.name,
  );
});
