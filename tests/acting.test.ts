import { actingYear as pass } from "../src/acting";
import { expect, it } from "vitest";
import { actingYear, type Acting } from "../src/acting";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed = 42): Life => ({
  ...act(start(seed, "Jo", 18), "food"),
  age: 30,
  cash: 5000,
  energy: 85,
  mood: 50,
});
const working: Acting = {
  tried: 29,
  studied: 29,
  craft: 6,
  fame: 3,
  roles: 2,
  hits: 1,
  awards: 0,
  idle: 0,
  type: { kind: "comedy", run: 1 },
};
const actor = (change: Partial<Acting> = {}, seed = 42): Life => ({
  ...adult(seed),
  acting: { ...structuredClone(working), ...change },
});
const role = (s: Life, id: string) => act(act(s, "acting"), "role:" + id);
const menu = (s: Life) => act(s, "acting").choice!;
const birthday = (s: Life): Life => ({
  ...act({ ...s, choice: null }, "age"),
  choice: null,
  energy: 85,
});
const seeds = (n: number) => Array.from({ length: n }, (_, seed) => seed);
const inSeries = {
  series: { kind: "comedy" as const, seasons: 1, pay: 15000, asked: 29 },
};

it("starts from 18 with one audition and one class a year", () => {
  expect(actions({ ...adult(), age: 17 }).acting).toBeUndefined();
  const s = role(adult(), "begin");
  expect(s.acting).toMatchObject({ craft: 1, fame: 0, roles: 0 });
  const taught = role(s, "study");
  expect(taught.acting!.craft).toBe(2);
  expect(taught.cash).toBe(s.cash - 400);
  expect(menu(taught).options["role:study"]).toBeUndefined();
  const tried = role(taught, "try:drama");
  expect(tried.energy).toBe(35);
  expect(menu(tried).options["role:try:drama"]).toBeUndefined();
  expect(menu({ ...s, energy: 29 }).text).toContain("takes 30 energy");
  // Unknown actors only see small parts.
  for (const label of Object.values(menu(s).options).filter((o) =>
    o.includes("%"),
  ))
    expect(label).toContain("small part");
});

it("auditions follow the odds shown and pay what they say", () => {
  let expected = 0,
    got = 0;
  for (const seed of seeds(800)) {
    const s = actor({}, seed);
    const label = menu(s).options["role:try:drama"];
    expected += Number(label.match(/(\d+)%/)![1]);
    const done = role(s, "try:drama");
    if (done.acting!.roles === 2) {
      expect(done.cash).toBe(s.cash);
      continue;
    }
    got++;
    expect(done.cash - s.cash).toBe(
      Number(label.split("$")[1].replace(/,/g, "")),
    );
    expect(done.acting!.type).toEqual({ kind: "drama", run: 1 });
  }
  expect(Math.abs(got / 8 - expected / 800)).toBeLessThan(5);
});

it("three parts of one kind make that kind easier and the others harder", () => {
  const odds = (s: Life, kind: string) =>
    Number(menu(s).options["role:try:" + kind].match(/(\d+)%/)![1]);
  const free = actor({ craft: 4, roles: 3 });
  const cast = actor({ craft: 4, roles: 3, type: { kind: "comedy", run: 3 } });
  expect(odds(cast, "comedy") - odds(free, "comedy")).toBe(15);
  expect(odds(free, "drama") - odds(cast, "drama")).toBe(15);
  expect(menu(cast).text).toContain("same sort of part");
});

it("an agent improves the odds, keeps 15% and leaves after two idle years", () => {
  const s = actor();
  expect(menu(actor({ fame: 1 })).options["role:agent"]).toBeUndefined();
  const signed = role(s, "agent");
  expect(menu(signed).options["role:agent"]).toBeUndefined();
  expect(menu(signed).options["role:series"]).toContain("$12,750");
  const one = birthday(signed);
  expect(one.acting).toMatchObject({ agent: true, fame: 3, idle: 1 });
  const two = birthday(one);
  expect(two.acting!.agent).toBeUndefined();
  expect(two.acting!.fame).toBe(2);
});

it("a series pays yearly until it is cancelled", () => {
  const joined = role(actor(), "series");
  expect(joined.cash).toBe(5000 + 15000);
  expect(joined.acting!.series).toMatchObject({ seasons: 1, pay: 15000 });
  expect(menu(joined).options["role:try:comedy"]).toBeUndefined();
  let cancelled = 0;
  for (const seed of seeds(400)) {
    const s = actor(inSeries, seed);
    const next = birthday(s);
    if (!next.acting!.series) {
      cancelled++;
      expect(next.log.some((l) => l.text.includes("was cancelled"))).toBe(true);
    } else {
      expect(next.acting!.series.seasons).toBe(2);
      expect(next.acting!.fame).toBe(4);
    }
  }
  expect(Math.abs(cancelled / 4 - 25)).toBeLessThan(6);
});

it("a series replaces an actor who goes to prison", () => {
  const s = actor(inSeries);
  s.crime = { inside: {} } as Life["crime"];
  actingYear(s);
  expect(s.acting!.series).toBeUndefined();
  expect(s.cash).toBe(5000);
  expect(s.log.at(-1)!.text).toContain("while you were in prison");
});

it("asking for more can end the part, and walking out is remembered", () => {
  let raised = 0;
  for (const seed of seeds(300)) {
    const s = role(actor(inSeries, seed), "raise");
    if (!s.acting!.series) continue;
    raised++;
    expect(s.acting!.series.pay).toBe(22500);
    expect(menu(s).options["role:raise"]).toBeUndefined();
  }
  expect(Math.abs(raised / 3 - 50)).toBeLessThan(9);
  const gone = role(actor(inSeries), "walk");
  expect(gone.acting).toMatchObject({ difficultTo: 33, fame: 2 });
  expect(gone.acting!.series).toBeUndefined();
  const later = birthday(gone);
  later.acting!.fame = 5;
  expect(menu(later).text).toContain("difficult until you are 33");
  expect(menu(later).options["role:series"]).toBeUndefined();
  expect(menu({ ...later, age: 33 }).options["role:series"]).toBeTruthy();
  expect(role(actor(inSeries), "finish").acting!.difficultTo).toBeUndefined();
});

it("Rowan answers four years later and helping improves the odds", () => {
  const kind = (id: string) =>
    seeds(200).filter((seed) => {
      let s = role(actor({ roles: 3 }, seed), id);
      expect(menu(s).options["role:help"]).toBeUndefined();
      s = { ...s, age: 33 };
      const text =
        birthday(s).log.at(-1)!.text +
        birthday(s)
          .log.map((l) => l.text)
          .join();
      expect(text).toContain("Rowan Pell");
      return /thanked you by name|the making of them/.test(text);
    }).length / 2;
  expect(menu(actor()).options["role:help"]).toBeUndefined();
  expect(Math.abs(kind("help") - 70)).toBeLessThan(11);
  expect(Math.abs(kind("refuse") - 25)).toBeLessThan(11);
});

it("wins awards for leads and tells the story", () => {
  const star = { craft: 10, fame: 10, roles: 8, hits: 4 };
  const winner = seeds(500)
    .map((seed) => role(actor(star, seed), "try:drama"))
    .find((s) => s.acting!.awards === 1)!;
  expect(winner.log.at(-1)!.text).toContain("Golden Haddock");
  expect(storySnapshot(winner).text).toContain(
    "acted in 9 productions and won a Golden Haddock",
  );
  const flop = seeds(500)
    .map((seed) => role(actor(star, seed), "try:drama"))
    .find((s) => s.log.at(-1)!.text.includes("closed on the Tuesday"))!;
  expect(flop.acting!.fame).toBe(8);
});

it("each life has its own limit, and good actors can teach", () => {
  const limits = new Set<number>();
  for (const seed of seeds(100)) {
    let s = actor({ craft: 1, studied: 0 }, seed);
    while (menu(s).options["role:study"])
      s = { ...role(s, "study"), age: s.age + 1, energy: 85, cash: 5000 };
    limits.add(s.acting!.craft);
    expect(menu(s).options["role:teach"]).toBeTruthy();
  }
  expect([...limits].sort((a, b) => a - b)).toEqual([6, 7, 8, 9, 10]);
  expect(role(actor(), "teach").cash).toBe(6500);
  expect(menu(actor({ craft: 5 })).options["role:teach"]).toBeUndefined();
});

it("small parts can only make you so famous", () => {
  const small = seeds(200)
    .map((seed) => role(actor({ craft: 10, fame: 1 }, seed), "try:drama"))
    .filter((s) => s.acting!.hits === 2);
  expect(small.length).toBeGreaterThan(0);
  expect(small.every((s) => s.acting!.fame === 2)).toBe(true);
  const known = seeds(200)
    .map((seed) => role(actor({ craft: 10, fame: 4 }, seed), "try:drama"))
    .filter((s) => s.acting!.hits === 2);
  // A hit in a small part leaves a known actor where they were.
  expect(new Set(known.map((s) => s.acting!.fame))).toEqual(new Set([4, 6]));
});

it("leaves and returns with half the fame", async () => {
  const left = role(actor({ fame: 7, agent: true }), "leave");
  expect(left.acting).toMatchObject({ left: 30, fame: 7 });
  expect(left.acting!.agent).toBeUndefined();
  expect(menu(left).options["role:return"]).toBeUndefined();
  const years = birthday(birthday(left));
  expect(years.acting!.fame).toBe(7);
  const again = role(years, "return");
  expect(again.acting!.fame).toBe(3);
  expect(menu(again).options["role:try:comedy"]).toBeTruthy();
  expect(await restore(again)).toEqual(again);
  expect(await restore(years)).toEqual(years);
});

it("resumes an audition and rejects impossible careers", async () => {
  const s = act(actor(), "acting");
  expect(act(await restore(s), "role:try:monster")).toEqual(
    act(s, "role:try:monster"),
  );
  for (const change of [
    { craft: 11 },
    { fame: -1 },
    { roles: 40 },
    { hits: 3 },
    { awards: 2 },
    { tried: 31 },
    { studied: 12 },
    { idle: -1 },
    { type: undefined },
    { type: { kind: "musical", run: 1 } },
    { type: { kind: "comedy", run: 5 } },
    { agent: "Pru" },
    { series: { kind: "drama", seasons: 1, pay: 15000, asked: 29 } },
    { series: { kind: "comedy", seasons: 0, pay: 15000, asked: 29 } },
    { series: { kind: "comedy", seasons: 1, pay: 5, asked: 29 } },
    { ...inSeries, left: 30 },
    { difficultTo: 40 },
    { rowan: { age: 30, helped: true } },
    { left: 31 },
  ])
    await expect(
      restore(actor(change as unknown as Partial<Acting>)),
      JSON.stringify(change),
    ).rejects.toThrow();
});

it("a series replaces an actor who goes on the run", () => {
  const s = actor(inSeries);
  s.crime = { run: {} } as Life["crime"];
  actingYear(s);
  expect(s.acting!.series).toBeUndefined();
  expect(s.cash).toBe(5000);
  expect(s.log.at(-1)!.text).toContain("while you were on the run");
});

it("whoever is closest to you has a say, and can say no", async () => {
  const home = (trust: number, seed = 42): Life => {
    const s = actor({ roles: 3, rowan: { age: 20, helped: true } }, seed);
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
  const came = role(home(100), "tie:along");
  expect(came.acting!.tie).toMatchObject({ who: "peer", answer: "along" });
  expect(role(home(0), "tie:along").acting!.tie!.answer).toBe("refused");
  expect(menu(came).options["role:tie:along"]).toBeUndefined();
  expect(
    menu({ ...came, age: came.age + 6 }).options["role:tie:along"],
  ).toBeDefined();
  const time = next(role(home(50), "tie:time"));
  const alone = next(role(home(50), "tie:alone"));
  expect(time.people.peer.closeness).toBe(53);
  expect(alone.people.peer).toMatchObject({ trust: 45, closeness: 46 });
  expect(alone.energy - time.energy).toBe(10);
  await expect(restore(came)).resolves.toBeTruthy();
  const bad = structuredClone(came);
  bad.acting!.tie!.age = 99;
  await expect(restore(bad)).rejects.toThrow();
  const single: Life = { ...home(50), dating: false };
  expect(menu(single).options["role:tie:time"]).toContain(
    single.people.friend.name,
  );
});

it("time away costs you at work unless you cut your hours", () => {
  const s = actor({ fame: 5, roles: 3 });
  const after = (hours: 30 | 40) => {
    const at: Life = {
      ...s,
      skill: 50,
      workload: { hours, strain: 0, burned: false },
    };
    return role(at, "series").skill;
  };
  expect(after(40)).toBe(47);
  expect(after(30)).toBe(50);
});
