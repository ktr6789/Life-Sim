import { expect, it } from "vitest";
import { begin as beginCrime } from "../src/crime/state";
import {
  act,
  actions,
  start,
  cost,
  monthlyBalance,
  type Life,
} from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, yearRoll } from "../src/storyMix";
import { abroadBirthday, abroadPlan, abroadYear } from "../src/abroad";
import { current, history, validAbroad, prefix } from "../src/abroad/state";
import { storySnapshot } from "../src/story";
import { begin } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";
import { income } from "../src/workload";
import { freshLiving } from "../src/lifestyle/state";
import { localStory } from "../src/abroad/districts";
import { places } from "../src/abroad/state";
const adult = (seed = 42) =>
  Object.assign(act(start(seed, "Jo", 18), "food"), {
    cash: 50000,
    energy: 85,
    used: [],
  });
function go(s: Life, ...ids: string[]): Life {
  for (const id of ids) {
    const key = id === "abroad" || id === "age" ? id : "abroad:" + id;
    expect((s.choice?.options ?? actions(s))[key], key).toBeTruthy();
    s = act(s, key);
  }
  return s;
}
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "jo.json"));
const leave = (seed = 42) =>
  go(adult(seed), "abroad", "port", "port:adventure");
it("has another supper to tell you about next year", () => {
  const s = leave(116);
  current(s)!.friend = "close";
  const cook = (l: Life) =>
    go({ ...l, age: l.age + 1, used: [], energy: 85 }, "abroad", "club");
  const first = cook(s);
  expect(cook(first).log.at(-1)?.text).not.toBe(first.log.at(-1)?.text);
});
it("replaces work and housing, suppresses local offers and returns to a room", () => {
  const s = leave();
  expect(s.pay).toBe(0);
  expect(cost(s)).toBe(650);
  expect(monthlyBalance(s)).toBe(-1100);
  for (const id of [
    "working",
    "jobs",
    "news",
    "neighbour",
    "publicLife",
    "politics",
    "athome",
    "apply",
    "raise",
    "property",
    "relocate",
    "move",
  ])
    expect(actions(s)[id]).toBeUndefined();
  const back = go(s, "abroad", "return");
  expect(back.home).toBe("Temporary room");
  expect(back.job).toBe("Unemployed");
  expect(actions(back).apply).toBeTruthy();
});
function next(s: Life, n = 1) {
  const t = structuredClone(s);
  while (n--) {
    t.age++;
    t.used = [];
    abroadYear(t);
  }
  return t;
}
it("charges the quoted fees, follows the odds and keeps a refusal for the year", () => {
  const results = new Set<boolean>();
  for (let seed = 1; seed <= 16; seed++) {
    const menu = go(adult(seed), "abroad", "frost");
    const odds = Number(
      menu.choice!.options[prefix + "frost:work"].match(/(\d+)%/)![1],
    );
    const won = yearRoll(menu, "emigrate:entry:frostwork") * 100 < odds;
    const t = go(menu, "frost:work");
    results.add(won);
    expect(!!current(t)).toBe(won);
    expect(t.cash).toBe(50000 - (won ? 4000 : 100));
    expect(go(t, "abroad").choice?.options).not.toHaveProperty(prefix + "port");
  }
  expect(results.size).toBe(2);
});
it("can request a permit on credit after spending the last dollar on the fare", () => {
  const s = adult();
  s.cash = 1200;
  const moved = go(s, "abroad", "port", "port:adventure");
  const year = act(moved, "age");
  expect(year.cash).toBe(-13200);
  const menu = go(year, "abroad");
  expect(menu.choice!.options["abroad:papers"]).toContain("credit");
  expect(go(menu, "papers").cash).toBe(year.cash - 300);
});
it("expires papers, removes overstayers and preserves home city moves", () => {
  const s = next(leave(), 2);
  expect(current(s)?.status).toBe("overstayed");
  const back = next(s, 25);
  expect(back.abroad?.[0].ending).toBe("removed");
  expect(actions(back).relocate).toBeTruthy();
  expect(storySnapshot(back).text).toContain("deported");
});
it("pays local wages through normal payroll and drops them when the permit expires", async () => {
  const s = adult(42);
  s.living = freshLiving();
  s.skill = 100;
  let t = go(s, "abroad", "port", "port:work");
  expect(t.job).toBe("Fish packer");
  expect(t.pay).toBe(2400);
  expect(income(t)).toBeLessThan(t.pay);
  expect(monthlyBalance(t)).toBe(income(t) - 1100);
  expect(await save(t)).toEqual(t);
  t = next(t, 4);
  expect(t.pay).toBe(0);
  expect(current(t)?.status).toBe("overstayed");
  expect(go(t, "abroad").choice?.options).toHaveProperty("abroad:casual");
  expect(go(t, "abroad").choice?.options).not.toHaveProperty("abroad:visit");
});
it("asks who travels, charges for passengers and lets a separated family call", async () => {
  const s = adult();
  s.age = 30;
  s.dating = true;
  s.memories.push("child:arrival:24");
  const offer = go(s, "abroad", "hill", "hill:adventure");
  const withFamily = go(await save(offer), "hill:adventure:together");
  expect(withFamily.cash).toBe(s.cash - 2200 - 1600);
  expect(cost(withFamily)).toBe(1400);
  const solo = go(offer, "hill:adventure:apart");
  expect(solo.people.peer.trust).toBeLessThan(s.people.peer.trust);
  expect(go(next(solo), "abroad", "call").used).toContain("peer:chat");
});
it("opens a business over three years and remembers a sale twenty years later", async () => {
  let s = leave();
  current(s)!.status = "resident";
  for (let i = 0; i < 3; i++) s = go(next(await save(s)), "abroad", "shop");
  const a = current(s)!;
  expect(a.founder).toBe(21);
  expect(localStory(s, a, "heir")).toBeUndefined();
  s.age = 41;
  localStory(s, a, "heir")![2][3]!();
  expect(storySnapshot(await save(s)).text).toContain(
    "apprentice bought the soup boat",
  );
});
it("has different people and careers in each place and a callback after twenty years", () => {
  for (const town of Object.keys(places) as (keyof typeof places)[]) {
    const s = go(adult(), "abroad", town, town + ":adventure");
    const a = current(s)!;
    s.age = 25;
    const meet = localStory(s, a, "first")!;
    expect(meet[1]).toContain(places[town].local);
    meet[2][3]!();
    expect(localStory(s, a, "legacy")).toBeUndefined();
    s.age = 46;
    expect(localStory(s, a, "legacy")?.[1]).toContain(places[town].local);
  }
});
it("can build a permanent life and leave a record in the obituary", async () => {
  let s = leave();
  for (let i = 0; i < 20 && current(s)?.status !== "citizen"; i++) {
    s = next(s);
    const a = current(s)!;
    const key =
      a.status === "visitor" ||
      a.status === "overstayed" ||
      (a.status === "permit" && (a.until <= s.age || a.language >= 30)) ||
      (a.status === "resident" && a.language >= 60 && i >= 7)
        ? "papers"
        : "class";
    s = go(s, "abroad", key);
  }
  expect(current(s)?.status).toBe("citizen");
  expect(await save(s)).toEqual(s);
  s.age = s.end;
  begin(s).wishes.notice = "true";
  expect(obituary(s)).toContain("never came back");
  expect(storySnapshot(s).text).toContain("Port Vela");
});
it("rejects corrupt travel histories", async () => {
  for (const damage of [
    { language: 101 },
    { rank: -1 },
    { seen: ["bogus"] },
    { from: 90 },
    { until: null },
    { status: "fake" },
    { place: "constructor" },
    { to: 18 },
    { ending: "returned" },
    { sent: 999 },
    { extra: true },
  ]) {
    const s = leave();
    Object.assign(current(s)!, damage);
    await expect(save(s)).rejects.toThrow();
  }
});
it("saves surprise decisions and respects quiet lives and busy birthdays", async () => {
  const s = leave(7);
  current(s)!.status = "citizen";
  for (s.age = 20; s.age < 60; s.age++) {
    expect(abroadBirthday(s, false)).toBeNull();
    s.missing = [];
    if (abroadBirthday(s, false)) break;
    delete s.missing;
  }
  expect(abroadBirthday(s, true)).toBeNull();
  const busy = structuredClone(s);
  begin(busy).due.push("ward");
  expect(abroadBirthday(busy, false)).toBeNull();
  expect(abroadBirthday({ ...s, seed: 42 }, false)).toBeNull();
  s.choice = abroadBirthday(s, false);
  const key = Object.keys(s.choice!.options)[0];
  const resumed = act(await save(s), key);
  expect(resumed).toEqual(act(s, key));
  expect(current(resumed)?.seen).toHaveLength(1);
});
it("keeps the debt after a move and suspends travel for a criminal case", () => {
  const s = adult(1);
  s.cash = -30;
  const offer = go(s, "abroad", "port");
  expect(offer.choice?.options[prefix + "port:debts"]).toBeTruthy();
  const t = go(offer, "port:debts");
  expect(t.cash).toBe(current(t) ? -1230 : -130);
  const c = adult();
  beginCrime(c).case = { kind: "theft", evidence: 45 };
  expect(go(c, "abroad").choice?.text).toContain("court case");
});
it("keeps a family remittance and a visit in a resumed life", async () => {
  let s = leave();
  current(s)!.status = "resident";
  const trust = s.people.mum.trust + s.people.dad.trust;
  s = go(next(s), "abroad", "send");
  expect(s.people.mum.trust + s.people.dad.trust).toBeGreaterThan(trust);
  s = go(next(s), "abroad", "visit");
  expect(current(await save(s))).toMatchObject({ sent: 600, visits: 1 });
});
it(
  "plays seeded yearly plans and measures competing birthdays from 25 through 74",
  { timeout: 180000 },
  () => {
    const counts: number[] = [];
    for (let seed = 1; seed <= 12; seed++) {
      let s = mixStories(leave(seed));
      s.age = 25;
      s.end = 85;
      s.cash = 2000000;
      s.used = [];
      current(s)!.status = "citizen";
      for (let step = 0; step < 55 && s.age < 75; step++) {
        const menu = act(s, "abroad");
        const keys = Object.keys(menu.choice?.options ?? {}).filter(
          (k) =>
            k.startsWith(prefix) &&
            ![prefix + "close", prefix + "return"].includes(k),
        );
        if (keys.length)
          s = act(menu, keys[Math.floor(yearRoll(s, "plan") * keys.length)]);
        s = act(s, "age");
        const id = Object.keys(s.choice?.options ?? {})[0];
        if (id?.startsWith(prefix)) s = act(s, id);
        else s.choice = null;
        expect(validAbroad(s)).toBe(true);
        for (const stat of [s.energy, s.mood, s.skill, s.fitness])
          expect(stat >= 0 && stat <= 100).toBe(true);
      }
      expect(s.age).toBe(75);
      counts.push(current(s)!.seen.length);
    }
    console.log("Scenes in 50 years", counts);
    expect(new Set(counts).size).toBeGreaterThan(1);
  },
);
it("keeps old lives, holiday choices and the fare home separate", async () => {
  const s = adult();
  expect(actions(start(42, "Jo"))).not.toHaveProperty("abroad");
  expect((await save(s)).abroad).toBeUndefined();
  expect(act(s, "holiday").choice?.options["away:cancel"]).toBeTruthy();
  const offer = go(s, "abroad", "port");
  expect(offer.choice?.options["abroad:port:adventure"]).toContain("100%");
  const moved = go(await save(offer), "port:adventure");
  expect(moved.cash).toBe(48800);
  expect(moved.abroad?.at(-1)?.status).toBe("visitor");
  expect(go(moved, "abroad").choice?.options).not.toHaveProperty(
    "abroad:class",
  );
  expect(go(await save(moved), "abroad", "return").abroad?.[0].ending).toBe(
    "returned",
  );
});
it("keeps emigrating and belonging to a movement apart", () => {
  const away = leave();
  expect(actions(away)).not.toHaveProperty("faith");
  expect(act(away, "faith:poor:cloister")).toBe(away);
  const joined = adult();
  joined.belief = { road: "group" } as Life["belief"];
  const plan = abroadPlan(joined);
  expect(plan.text).toContain("Leave there first");
  expect(Object.keys(plan.options)).toEqual([prefix + "close"]);
  joined.belief = { road: "quiet" } as Life["belief"];
  expect(Object.keys(abroadPlan(joined).options).length).toBeGreaterThan(1);
});
it("goes back to the list of places", () => {
  const plan = go(adult(), "abroad", "port");
  expect(go(plan, "back").choice?.options).toHaveProperty(prefix + "hill");
});
it("lets somebody in uniform emigrate and still save", async () => {
  const s = adult(7);
  s.missing = [];
  const working = act(act(s, "age"), "working");
  expect(working.working).toBeTruthy();
  const uniform = {
    ...working,
    choice: null,
    track: "ambulance",
    job: "Paramedic",
    cash: 50000,
    energy: 85,
    used: [],
  };
  const away = go(uniform, "abroad", "port", "port:adventure");
  expect((await save(away)).working?.track).not.toBe("ambulance");
});
it("leaves no loose spaces in the obituary", () => {
  const s = leave();
  expect(history(s).every((line) => line === line.trim())).toBe(true);
});
