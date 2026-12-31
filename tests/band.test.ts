import { bandYear as pass } from "../src/band";
import { expect, it } from "vitest";
import type { Band } from "../src/band";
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
const playing: Band = {
  name: 2,
  since: 26,
  acted: 29,
  tight: 5,
  fans: 2000,
  albums: 0,
  hits: 0,
  mates: { moss: { mood: 6 }, ines: { mood: 6 }, tobe: { mood: 6 } },
  // Both situations are over unless a test asks for them.
  trouble: { age: 26, how: "talk" },
  offer: { age: 26, blessed: false },
};
const band = (change: Partial<Band> = {}, seed = 42, age = 30): Life => ({
  ...adult(seed),
  age,
  band: { ...structuredClone(playing), ...change },
});
const play = (s: Life, id: string) => act(act(s, "band"), "band:" + id);
const menu = (s: Life) => act(s, "band").choice!;
const birthday = (s: Life): Life => ({
  ...act({ ...s, choice: null }, "age"),
  choice: null,
  energy: 85,
});
const seeds = (n: number) => Array.from({ length: n }, (_, seed) => seed);
const moods = (s: Life) =>
  (["moss", "ines", "tobe"] as const).map((id) => s.band!.mates[id].mood);
const text = (s: Life) => s.log.map((l) => l.text).join(" ");

it("starts at 16 with a name you choose, and tours from 18", () => {
  expect(actions({ ...adult(), age: 15 }).band).toBeUndefined();
  const s = { ...adult(), age: 16 };
  const ids = Object.keys(menu(s).options).filter((id) => id.includes("form"));
  expect(ids).toHaveLength(3);
  const formed = act(act(s, "band"), ids[1]);
  expect(formed.band).toMatchObject({ since: 16, tight: 1, fans: 0 });
  expect(menu(formed).options["band:tour"]).toBeUndefined();
  expect(menu(formed).options["band:album"]).toBeUndefined();
  expect(menu(formed).options["band:local"]).toBeTruthy();
});

it("allows one plan a year, and each has its own cost", () => {
  const s = band({ tie: { age: 29, who: "friend", answer: "along" } });
  const rehearsed = play(s, "rehearse");
  expect(rehearsed.band!.tight).toBe(6);
  expect(rehearsed.energy).toBe(65);
  expect(Object.keys(menu(rehearsed).options)).toEqual([
    "band:split",
    "band:back",
  ]);
  expect(moods(play(s, "off"))).toEqual([8, 8, 8]);
  const toured = play(s, "tour");
  expect(moods(toured)).toEqual([4, 4, 4]);
  expect(toured.cash).toBe(5750);
  const local = play(s, "local");
  expect(moods(local)).toEqual([6, 6, 6]);
  expect(local.cash).toBe(5300);
  expect(toured.band!.fans).toBeGreaterThan(local.band!.fans);
});

it("albums follow the odds shown and a hit raises the question of credit", () => {
  let hits = 0;
  for (const seed of seeds(600)) {
    const s = band({ tight: 6 }, seed);
    if (!seed) expect(menu(s).options["band:album"]).toContain("30%");
    const done = play(s, "album");
    if (!done.band!.hits) continue;
    if (hits++) continue;
    expect(done.band).toMatchObject({ fans: 4500, tight: 4 });
    const next = { ...done, age: 31, energy: 85 };
    expect(menu(next).options["band:album"]).toBeUndefined();
    const shared = play(next, "credit:shared");
    const mine = play(next, "credit:mine");
    expect(moods(shared)).toEqual([9, 9, 9]);
    expect(moods(mine)).toEqual([3, 3, 3]);
    expect(menu(shared).options["band:album"]).toBeTruthy();
    const paid = (life: Life) =>
      birthday(life).cash - birthday({ ...life, band: undefined }).cash;
    expect(paid(mine)).toBeGreaterThan(3.5 * paid(shared));
  }
  expect(Math.abs(hits / 6 - 30)).toBeLessThan(6);
});

it("an unhappy bandmate leaves and one bandmate isn’t a band", () => {
  const mates = { moss: { mood: 1 }, ines: { mood: 6 }, tobe: { mood: 6 } };
  const s = play(band({ mates, tight: 9 }), "tour");
  expect(s.band!.mates.moss.gone).toEqual({ age: 30, why: "left" });
  expect(s.band!.tight).toBe(8);
  expect(s.band!.split).toBeUndefined();
  const last = play(band({ mates: { ...mates, tobe: { mood: 2 } } }), "tour");
  expect(last.band!.split).toBe(30);
  expect(text(last)).toContain("weren’t enough of you left");
});

it("Tobe’s trouble ends differently for each answer", () => {
  const ask = seeds(200)
    .map((seed) => band({ trouble: undefined }, seed))
    .filter((s) => menu(s).options["band:tobe:talk"]);
  expect(Math.abs(ask.length / 2 - 35)).toBeLessThan(10);
  const later = (how: string) =>
    ask.map((s) => {
      const answered = play(s, "tobe:" + how);
      answered.band!.mates.moss.mood = 10;
      answered.band!.mates.ines.mood = 10;
      return birthday(birthday(answered));
    });
  const share = (lives: Life[], test: (s: Life) => boolean) =>
    (100 * lives.filter(test).length) / lives.length;
  const died = (s: Life) => s.band!.mates.tobe.gone?.why === "died";
  expect(
    share(later("talk"), (s) => text(s).includes("sober")),
  ).toBeGreaterThan(55);
  expect(share(later("talk"), died)).toBe(0);
  const covered = share(later("cover"), died);
  expect(covered).toBeGreaterThan(18);
  expect(covered).toBeLessThan(52);
  expect(later("fire").every((s) => text(s).includes("loaf of bread"))).toBe(
    true,
  );
});

it("Ines takes the deal, or stays for a while", () => {
  const offered = seeds(200)
    .map((seed) => band({ offer: undefined, fans: 5000 }, seed))
    .filter((s) => menu(s).options["band:ines:bless"]);
  expect(offered.length).toBeGreaterThan(50);
  expect(
    menu(band({ offer: undefined, fans: 2999 })).options,
  ).not.toHaveProperty("band:ines:bless");
  const blessed = play(offered[0], "ines:bless");
  expect(blessed.band!.mates.ines).toMatchObject({
    mood: 9,
    gone: { why: "solo" },
  });
  expect(text(birthday(birthday(birthday(blessed))))).toContain(
    "on her first album",
  );
  const kept = offered.map((s) => birthday(play(s, "ines:stay")));
  const gone = kept.filter((s) => s.band!.mates.ines.gone).length;
  expect(Math.abs((100 * gone) / kept.length - 50)).toBeLessThan(17);
});

it("a reunion waits eight years and depends on how you left things", async () => {
  const s = play(band(), "split");
  expect(menu(s).text).toContain("too soon");
  const old = (change: Partial<Band["mates"]> = {}) =>
    band(
      { split: 30, mates: { ...structuredClone(playing.mates), ...change } },
      42,
      38,
    );
  const all = menu(old());
  expect(all.text).toContain("Moss, Ines and Tobe would play");
  expect(all.options["band:reunite"]).toContain("$3,500");
  const fewer = menu(
    old({
      ines: { mood: 1 },
      tobe: { mood: 9, gone: { age: 29, why: "died" } },
    }),
  );
  expect(fewer.text).toContain(
    "Moss would play one more show. Ines won’t answer.",
  );
  expect(fewer.options["band:reunite"]).toContain("$2,500");
  const none = { mood: 0 };
  expect(menu(old({ moss: none, ines: none, tobe: none })).text).toContain(
    "Nobody will play",
  );
  const done = play(old(), "reunite");
  expect(done.band!.reunion).toBe(38);
  expect(menu(done).options["band:reunite"]).toBeUndefined();
  expect(storySnapshot(done).text).toContain(
    "played in Mild Peril for 4 years, then reunited at 38",
  );
  expect(await restore(done)).toEqual(done);
});

it("fans and patience fade when nothing happens", () => {
  const s = birthday(birthday(band({ acted: 30 })));
  expect(s.band!.fans).toBe(1840);
  expect(moods(s)).toEqual([5, 5, 5]);
});

it("resumes a plan and rejects impossible bands", async () => {
  const s = act(band(), "band");
  expect(act(await restore(s), "band:tour")).toEqual(act(s, "band:tour"));
  const gone = { mood: 5, gone: { age: 29, why: "left" as const } };
  for (const change of [
    { name: 6 },
    { since: 15 },
    { acted: 20 },
    { tight: 11 },
    { fans: -1 },
    { albums: 9 },
    { hits: 1 },
    { mates: undefined },
    { mates: { ...playing.mates, moss: undefined } },
    { mates: { ...playing.mates, moss: { mood: 11 } } },
    { mates: { ...playing.mates, moss: gone, ines: gone } },
    {
      mates: {
        ...playing.mates,
        moss: { mood: 5, gone: { age: 29, why: "bored" } },
      },
    },
    { credit: "mine" },
    { trouble: { age: 29, how: "sing" } },
    { offer: { age: 31, blessed: true } },
    { split: 31 },
    { reunion: 30 },
    { split: 28, reunion: 30 },
  ])
    await expect(
      restore(band(change as unknown as Partial<Band>)),
      JSON.stringify(change),
    ).rejects.toThrow();
});

it("tours stop after 65 and the band plays its last show at 75", async () => {
  const old = (age: number) =>
    band(
      { since: 40, acted: age - 1, trouble: undefined, offer: undefined },
      42,
      age,
    );
  expect(menu(old(65)).options["band:tour"]).toBeTruthy();
  expect(menu(old(66)).options["band:tour"]).toBeUndefined();
  expect(menu(old(66)).options["band:local"]).toBeTruthy();
  const last = birthday(old(74));
  expect(last.band!.split).toBe(75);
  expect(text(last)).toContain("played a last show");
  expect(menu({ ...last, age: 83 }).options["band:reunite"]).toBeUndefined();
  expect(await restore(last)).toEqual(last);
});

it("whoever is closest to you has a say, and can say no", async () => {
  const home = (trust: number, seed = 42): Life => {
    const s = band({}, seed);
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
  const came = play(home(100), "tie:along");
  expect(came.band!.tie).toMatchObject({ who: "peer", answer: "along" });
  expect(play(home(0), "tie:along").band!.tie!.answer).toBe("refused");
  expect(menu(came).options["band:tie:along"]).toBeUndefined();
  expect(
    menu({ ...came, age: came.age + 6 }).options["band:tie:along"],
  ).toBeDefined();
  const time = next(play(home(50), "tie:time"));
  const alone = next(play(home(50), "tie:alone"));
  expect(time.people.peer.closeness).toBe(53);
  expect(alone.people.peer).toMatchObject({ trust: 45, closeness: 46 });
  expect(alone.energy - time.energy).toBe(10);
  await expect(restore(came)).resolves.toBeTruthy();
  const bad = structuredClone(came);
  bad.band!.tie!.age = 99;
  await expect(restore(bad)).rejects.toThrow();
  const single: Life = { ...home(50), dating: false };
  expect(menu(single).options["band:tie:time"]).toContain(
    single.people.friend.name,
  );
});

it("time away costs you at work unless you cut your hours", () => {
  const s = band();
  const after = (hours: 30 | 40) => {
    const at: Life = {
      ...s,
      skill: 50,
      workload: { hours, strain: 0, burned: false },
    };
    return play(at, "tour").skill;
  };
  expect(after(40)).toBe(47);
  expect(after(30)).toBe(50);
});
