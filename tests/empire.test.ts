import { expect, it } from "vitest";
import { act, start, netWorth, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
function adult(seed = 42) {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = 32;
  s.cash = 100000;
  s.home = "Studio";
  return s;
}
function doDeal(s: Life, id: string) {
  const menu = act(s, "empire");
  expect(menu.choice?.options["corp:" + id]).toBeTruthy();
  return act(menu, "corp:" + id);
}
async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "life.json"));
}
it("borrows into the firm without adding to personal wealth", async () => {
  const s = doDeal(adult(), "cafe");
  expect(s.cash).toBe(92000);
  const next = doDeal({ ...s, age: 33 }, "loan");
  expect(next.empire?.firm?.debt).toBe(20000);
  expect(netWorth(next)).toBe(netWorth(s));
  expect(await resume(next)).toEqual(next);
  expect(act(await resume(next), "age")).toEqual(act(next, "age"));
});

import { actions } from "../src/life";
import { begin } from "../src/crime/state";
import { yearRoll, roll } from "../src/storyMix";
import type { Firm } from "../src/empire/state";

function owner(fields: Partial<Firm> = {}, seed = 42) {
  const s = doDeal(adult(seed), "cafe");
  s.age = 50;
  Object.assign(
    s.empire!.firm!,
    { years: 3, cash: 50000, profit: 6000 },
    fields,
  );
  return s;
}
it("validates restored books and rejects forged offers", async () => {
  const s = owner();
  for (const bad of [
    { cash: 1.5 },
    { debt: 30000 },
    { trade: "constructor" },
    { sites: 0 },
    { stage: "public" },
    { heir: "child" },
    { issue: "bid" },
    { cash: -1 },
    { partner: 0 },
    { rogue: true },
  ]) {
    const copy = structuredClone(s);
    Object.assign(copy.empire!.firm!, bad);
    await expect(resume(copy)).rejects.toThrow();
  }
  const menu = act(s, "empire");
  menu.choice!.options["corp:list"] = "Free listing";
  expect(act(menu, "corp:list")).toBe(menu);
  const old = adult();
  expect(await resume(old)).toEqual(old);
});
it("keeps the cleaning round separate from its franchise", async () => {
  const s = adult();
  s.business = {
    years: 2,
    price: 1200,
    cash: 3000,
    staffed: true,
    due: 0,
    lost: false,
  };
  const next = doDeal(s, "clean");
  expect(next.business).toEqual(s.business);
  expect(next.empire?.firm?.trade).toBe("clean");
  expect((await resume(next)).business).toEqual(s.business);
});
it("funds, expands, lists, loses control and sells the remaining stake", async () => {
  let s = owner();
  for (const id of ["funded", "hire", "site", "rival"]) {
    s = doDeal(s, id);
    s.age++;
  }
  expect(s.empire?.firm?.sites).toBeGreaterThan(2);
  Object.assign(s.empire!.firm!, { sites: 12 });
  s = doDeal(s, "list");
  expect(s.empire!.firm!.stage).toBe("listed");
  s.age++;
  s.empire!.firm!.issue = "board";
  const vote = act(s, "age");
  expect(vote.age).toBe(s.age);
  const out = act(await resume(vote), "corp:quit");
  const menu = act(out, "empire");
  expect(menu.choice?.options["corp:site"]).toBeUndefined();
  const sold = doDeal(out, "sell");
  expect(sold.cash).toBe(netWorth(out));
  expect(storySnapshot(sold).text).toContain("board sacked you");
});
it("pauses for insolvency, collects the guarantee and lets you restart at 50", async () => {
  const s = owner({ issue: "broke", cash: -7000, debt: 15000 });
  s.age = 49;
  const bankrupt = act(await resume(act(s, "age")), "corp:fold");
  expect(bankrupt.cash).toBe(s.cash - 15000);
  expect(bankrupt.empire?.firm).toBeUndefined();
  expect(act(bankrupt, "empire").choice?.options["corp:shop"]).toBeUndefined();
  const next = act(bankrupt, "age");
  expect(next.age).toBe(50);
  const restart = doDeal({ ...next, choice: null }, "shop");
  expect(restart.empire?.firm?.sites).toBe(2);
  expect(storySnapshot(restart).text).toContain("bankruptcy");
});
it("shows both outcomes for family and company disputes and saves them", async () => {
  for (const [issue, a, b] of [
    ["strike", "pay", "lock"],
    ["harm", "pay", "deny"],
    ["sabotage", "pay", "ignore"],
    ["birthday", "cake", "work"],
    ["betray", "pay", "split"],
    ["bid", "accept", "resist"],
  ] as const) {
    const s = owner({
      issue,
      stage: "listed",
      staffed: true,
      trade: "code",
      partner: true,
      sites: 2,
    });
    s.memories.push("child:arrival:42");
    const menu = await resume(act(s, "empire"));
    for (const id of [a, b]) {
      const next = act(menu, "corp:" + id);
      expect(next.empire?.firm?.issue).toBeUndefined();
      expect(await resume(next)).toEqual(next);
      expect(storySnapshot(next).text).toContain(next.log.at(-1)!.text);
    }
  }
});
it("keeps a party waiting after the child turns 18 while you’re away", async () => {
  const s = owner({ issue: "birthday" });
  s.memories.push("child:arrival:30");
  const menu = await resume(act(s, "empire"));
  expect(menu.choice?.text).toContain("party starts at four");
  const next = act(menu, "corp:cake");
  expect(next.empire?.firm?.issue).toBeUndefined();
  expect(await resume(next)).toEqual(next);
});
it("lets an adult child refuse, inherit control or run the firm into the ground", async () => {
  const outcomes = new Set<string>();
  for (let seed = 1; seed < 120 && outcomes.size < 3; seed++) {
    const s = owner({}, seed);
    s.memories.push("child:arrival:27");
    s.end = 51;
    const next = doDeal(s, "givechild");
    if (!next.empire?.firm?.heir) {
      outcomes.add("refused");
      continue;
    }
    const end = act(next, "age");
    const child = act(await resume(end), "continueChild");
    if (!end.empire?.firm) {
      expect(child.empire).toBeUndefined();
      outcomes.add("failed");
    } else {
      expect(child.empire?.firm?.heir).toBeUndefined();
      expect(child.empire?.firm?.trade).toBe("cafe");
      expect(await resume(child)).toEqual(child);
      outcomes.add("continued");
    }
  }
  expect(outcomes.size).toBe(3);
});
it("settles luxury assets and company equity into cash at death", async () => {
  let s = owner();
  s.cash = 50000000;
  const before = netWorth(s);
  for (const id of ["club", "house", "yacht", "gift"]) s = doDeal(s, id);
  expect(netWorth(s)).toBe(before - 5000000);
  s.end = 51;
  const end = act(s, "age");
  expect(end.empire?.assets).toEqual(["gift"]);
  expect(end.empire?.firm).toBeUndefined();
  expect(end.cash).toBeGreaterThan(44000000);
  expect(await resume(end)).toEqual(end);
});
it("keeps running under management in prison and after retirement", async () => {
  const s = owner();
  s.age = 64;
  begin(s).inside = { kind: "fraud", from: 64, until: 67, conduct: 40 };
  expect(actions(s).empire).toBeUndefined();
  const year = act(s, "age");
  expect(year.empire?.firm?.years).toBe(4);
  expect(await resume(year)).toEqual(year);
});
it("uses both life and yearly exposure to a crash", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const s = owner({ sites: 8, cash: 1000000 }, seed);
    const next = act(s, "age");
    const crash =
      roll(seed, "empire:crash") < 0.75 &&
      yearRoll(next, "empire:crash") < 0.045;
    expect(!next.empire?.firm).toBe(crash);
  }
});
