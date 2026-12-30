import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { leftOut, mixStories, storyOdds, type Story } from "../src/storyMix";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const all = Object.keys(storyOdds) as Story[];
const missing = (seed: number, last?: string[]) =>
  mixStories(start(seed, "Jo"), last).missing!;

it("gives each seed its own fixed mix", async () => {
  expect(missing(7)).toEqual(missing(7));
  const mixes = new Set(
    Array.from({ length: 50 }, (_, seed) => missing(seed).join()),
  );
  expect(mixes.size).toBeGreaterThan(40);
  const s = mixStories(start(7, "Jo"));
  expect((await resume(s)).missing).toEqual(s.missing);
});

it("includes each story about as often as its odds say", () => {
  const seeds = Array.from({ length: 4000 }, (_, n) => (n * 2654435761) >>> 0);
  const lives = seeds.map((seed) => missing(seed));
  for (const id of all) {
    const share = lives.filter((l) => !l.includes(id)).length / lives.length;
    expect(Math.abs(share - storyOdds[id])).toBeLessThan(0.04);
  }
});

it("favours stories the last life left out", () => {
  const seeds = Array.from({ length: 2000 }, (_, n) => n);
  const included = (last?: string[]) =>
    seeds.filter((seed) => !missing(seed, last).includes("neighbour")).length;
  expect(included(["neighbour"])).toBeGreaterThan(included());
  expect(included([])).toBeLessThan(included());
});

it("keeps every story in saves from before the mix", async () => {
  const old = await resume(act(start(42, "Jo", 18), "food"));
  expect(old.missing).toBeUndefined();
  expect(all.some((id) => leftOut(old, id))).toBe(false);
});

it("carries the mix past school and gives an heir a new one", () => {
  const child = mixStories(start(9, "Jo"));
  expect(act(child, "skipSchool").missing).toEqual(child.missing);
  const s = act(mixStories(start(9, "Jo", 18)), "food");
  s.age = s.end;
  s.memories.push("child:arrival:" + (s.end - 30));
  const heir = act({ ...s, choice: null }, "continueChild");
  expect(heir.name).not.toBe("Jo");
  expect(heir.missing).toEqual(missing(heir.seed, s.missing));
});

it.each([
  ["neighbour", "neighbour", { movedIn: 25 }],
  ["patient", "patient", { track: "nursing", rank: 1 }],
  ["corner", "corner", { track: "planning", rank: 1 }],
  ["classroom", "classroom", { track: "education", rank: 1 }],
  ["festival", "festival", { track: "finance", rank: 1 }],
  ["apprentice", "apprentice", { track: "trade", rank: 2 }],
  ["oldProgram", "oldProgram", { track: "tech", rank: 2 }],
  ["houseboat", "houseboat", { track: "law", rank: 1 }],
  ["reunion", "mail:oldclass", { age: 46 }],
  ["nightShow", "nightShow", { track: "radio", rank: 1 }],
] as const)("a life without %s never offers it", (story, id, change) => {
  const s: Life = {
    ...act(start(42, "Jo", 18), "food"),
    age: 32,
    choice: null,
    ...change,
  };
  expect(actions(s)[id]).toBeDefined();
  expect(actions({ ...s, missing: [story] })[id]).toBeUndefined();
});

it("leaves out inbox, family and business stories too", () => {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 33;
  s.dating = true;
  s.home = "Studio";
  s.memories.push("peer:since:25", "vows:engaged", "child:arrival:18");
  s.people.friend.trust = 60;
  s.business = {
    cash: 4000,
    due: 0,
    price: 1200,
    staffed: true,
    years: 4,
    lost: false,
  };
  const offered = (missing: string[]) => {
    const life = { ...s, choice: null, missing };
    return [
      actions(life)["mail:offer"],
      actions(life).moneyTalk,
      actions(life)["teen:child"],
      act(life, "business").choice?.options["firm:mina"],
      act(life, "age").business!.rival,
    ].map(Boolean);
  };
  expect(offered([])).toEqual([true, true, true, true, true]);
  expect(offered(all)).toEqual([false, false, false, false, false]);
});

it("rejects a damaged list", async () => {
  const s = start(42, "Jo");
  for (const list of ["neighbour", [3], ["corner", "corner"]])
    await expect(
      resume({ ...s, missing: list as unknown as string[] }),
    ).rejects.toThrow();
});
