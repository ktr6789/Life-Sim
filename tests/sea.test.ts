import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { seaBirthday, seaYear } from "../src/sea";
import { seaNotice, seaStories } from "../src/sea/story";
import { scenes } from "../src/sea/scenes";
import { type End } from "../src/sea/state";
import { validSea } from "../src/sea/validate";
import { begin, brood } from "../src/raising/state";
import { mixStories, yearRoll, quietYear } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";

const life = (seed = 7): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  cash: 200000,
  energy: 85,
  end: 90,
  used: [],
  choice: null,
});
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((l, id) => act(l, "sea:" + id), s);
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "jo.json"));
it("offers a berth at sixteen and pays for only one trip a year", async () => {
  const s = { ...mixStories(start(7, "Jo")), age: 16 };
  expect(actions({ ...s, age: 15 })["sea:home"]).toBeUndefined();
  expect(actions(s)["sea:home"]).toBe("At sea");
  const menu = pick(s, "home");
  expect(menu.choice?.options["sea:join:contraband"]).toBeUndefined();
  expect(
    Object.keys(menu.choice!.options).filter((id) =>
      id.startsWith("sea:join:"),
    ),
  ).toHaveLength(6);
  const trip = pick(s, "home", "join:fish", "home", "short");
  expect(trip.sea?.trips).toBe(1);
  expect(pick(trip, "home").choice?.options["sea:short"]).toBeUndefined();
  expect(await restore(trip)).toEqual(trip);
});

it("makes time away cost a job, a lease and trust at home", async () => {
  const s = Object.assign(life(), { age: 35, home: "Studio" });
  const solo = pick(s, "home", "join:freight", "home", "long");
  expect(solo.job).toBe("Unemployed");
  expect(solo.home).toBe("Temporary room");
  expect(await restore(solo)).toEqual(solo);
  s.dating = true;
  s.people.peer.trust = 80;
  s.memories.push("child:arrival:28", "second:arrival:31");
  begin(s);
  const short = pick(s, "home", "join:freight", "home", "short");
  const long = pick(s, "home", "join:freight", "home", "long");
  expect(short.job).toBe(s.job);
  expect(long.home).toBe(s.home);
  expect(long.people.peer.trust).toBe(62);
  expect(long.cash).toBeGreaterThan(short.cash);
  expect(brood(long).map((c) => c.kid.trust)).toEqual(
    brood(s).map((c) => c.kid.trust - 8),
  );
  expect(await restore(long)).toEqual(long);
  const love = pick(long, "home", "love");
  expect(love.sea?.end).toBe("love");
  expect(await restore({ ...love, dating: false })).toMatchObject({
    sea: love.sea,
  });
});

it("can stay on deck or take command and own a fleet", async () => {
  let s = pick({ ...life(), cash: 350000 }, "home", "join:liner");
  for (let n = 0; n < 6; n++) {
    if (n === 2) {
      const stay = pick(s, "home", "stay");
      expect(stay.sea?.stay).toBe(true);
      expect(pick(stay, "home").choice?.options["sea:up"]).toBeUndefined();
    }
    if (n === 2 || n === 4) s = pick(s, "home", "up");
    s = pick(s, "home", "short");
    s.age++;
    s.energy = 85;
  }
  expect(s.sea?.trips).toBe(6);
  s = pick(s, "home", "up", "home", "buy", "home", "fleet");
  expect(s.sea?.end).toBe("fleet");
  expect(seaNotice(s)).toContain("fleet");
  expect(await restore(s)).toEqual(s);
  s.age += 20;
  s.pace = "quiet";
  s.choice = seaBirthday(s);
  expect(s.choice?.options["sea:ev:fleet:0"]).toBeTruthy();
  s = act(s, "sea:ev:fleet:0");
  expect(seaStories(s).join(" ")).toContain("pencil rubbing");
  expect(seaBirthday(s)).toBeNull();
  expect(await restore(s)).toEqual(s);
});

it("uses the criminal court and records the sentence only after conviction", async () => {
  let s = life();
  for (let seed = 1; seed < 100; seed++) {
    s = pick(life(seed), "home", "join:contraband", "home", "short");
    if (s.sea?.charged) break;
  }
  expect(s.sea?.end).toBeNull();
  expect(await restore(s)).toEqual(s);
  s = act(s, "crime:law:plead");
  expect(s.crime?.inside?.kind).toBe("fraud");
  expect(s.sea?.end).toBe("prison");
  expect(await restore(s)).toEqual(s);
});

it("loses a worn ship, sometimes coming back from the dead", async () => {
  const endings = new Set();
  for (let seed = 1; seed <= 30 && endings.size < 2; seed++) {
    let s = pick(life(seed), "home", "join:dive");
    s.sea!.hull = 10;
    s = pick(s, "home", "short");
    endings.add(s.sea?.end);
    expect(actions(s)["sea:home"]).toBeUndefined();
    expect(await restore(s)).toEqual(s);
  }
  expect(endings).toEqual(new Set(["wreck", "ghost"]));
});

it("rejects damaged history and keeps old and quiet lives quiet", async () => {
  expect(Object.keys(scenes)).toHaveLength(70);
  const s = pick(life(), "home", "join:yacht", "home", "short");
  s.age++;
  for (const seed of [42, 7]) {
    expect(
      seaBirthday({ ...s, seed, missing: seed === 42 ? [] : undefined }),
    ).toBeNull();
  }
  s.pace = "quiet";
  while (!quietYear(s, true) || yearRoll(s, "sea:pace") >= 0.8) s.seed++;
  expect(seaBirthday(s)).toBeNull();
  const q = s.sea!;
  for (const patch of [
    { hull: -1 },
    { rank: 5 },
    { from: 100 },
    { extra: true },
    { kind: "constructor" },
    { seen: [{ key: "tram", age: 19, answer: 0 }] },
    { seen: [{ key: "cake", age: 19, answer: 2 }] },
  ]) {
    expect(validSea({ ...s, sea: { ...q, ...patch } } as Life)).toBe(false);
  }
  await expect(restore({ ...s, sea: { ...q, hull: -1 } })).rejects.toThrow(
    /damaged/,
  );
  expect(await restore(life())).toEqual(life());
});
it("can answer every scene either way and save the result", async () => {
  for (const [key, scene] of Object.entries(scenes)) {
    const later = scene.group === "later";
    const kind = ["crew", "port", "later"].includes(scene.group)
      ? "fish"
      : scene.group;
    const s = pick(life(), "home", "join:" + kind, "home", "short");
    const q = s.sea!;
    if (key === "voteout") q.rank = 3;
    if (later) {
      q.end = key as End;
      q.until = s.age;
      if (key === "ghost" || key === "wreck") q.hull = 0;
      s.age += 20;
    } else s.age++;
    for (const i of [0, 1]) {
      const id = "sea:ev:" + key + ":" + i;
      const next = act(
        {
          ...s,
          choice: {
            title: "At sea",
            text: scene.text,
            options: { [id]: scene.answers[i][0] },
          },
        },
        id,
      );
      expect(next.sea?.seen.at(-1), id).toEqual({ key, answer: i, age: s.age });
      expect(await restore(next), id).toEqual(next);
    }
  }
}, 60000);

it("keeps a captain’s vote in the save after losing command", async () => {
  const s = pick(life(), "home", "join:liner", "home", "short");
  s.age++;
  s.sea!.rank = 3;
  s.choice = {
    title: "Vote",
    text: "",
    options: { "sea:ev:voteout:0": "Accept the count" },
  };
  const next = act(s, "sea:ev:voteout:0");
  expect(next.sea?.rank).toBe(2);
  expect(await restore(next)).toEqual(next);
});

it("can leave the sea while a smuggling charge is still open", async () => {
  let s = life();
  for (let seed = 1; seed < 100; seed++) {
    s = pick(life(seed), "home", "join:contraband", "home", "short");
    if (s.sea?.charged) break;
  }
  const left = pick({ ...s, choice: null }, "home", "quit");
  expect(left.sea?.end).toBe("quit");
  expect(await restore(left)).toEqual(left);
});

it("pays a sensible wage, buys the ship back and keeps the fleet’s letters coming", async () => {
  const s = Object.assign(pick(life(), "home", "join:freight"), { age: 40 });
  Object.assign(s.sea!, { trips: 9, last: 39, sailed: 39, rank: 4, crew: 90 });
  expect(await restore(s)).toEqual(s);
  const menu = pick(s, "home").choice!.options;
  expect(menu["sea:long"]).toContain("$63,000");
  expect(menu["sea:quit"]).toContain("$38,000");
  expect(pick(s, "home", "quit").cash).toBe(s.cash + 38000);
  const fleet = pick(s, "home", "fleet");
  const cash = fleet.cash;
  seaYear(fleet);
  expect(fleet.cash).toBe(cash);
  fleet.age += 5;
  seaYear(fleet);
  expect(fleet.cash).toBe(cash + 45000);
  seaYear({ ...fleet, missing: undefined });
  expect(await restore(fleet)).toEqual(fleet);
});
