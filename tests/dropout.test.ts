import { expect, test } from "vitest";
import {
  act,
  actions,
  start,
  monthlyBalance,
  jobSearch,
  canSkipYears,
  type Life,
} from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";
import { begin } from "../src/crime/state";
import { chargeSheet } from "../src/crime/law";
import { mixStories } from "../src/storyMix";
import { notice } from "../src/dropout";
import { home } from "../src/dropout/state";

function adult(seed = 42) {
  const s = act(start(seed, "Jo", 18), "food");
  return Object.assign(s, { age: 32, home: "Studio", cash: 0 });
}
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));
function choose(s: Life, key: string) {
  const menu = act(s, "drift");
  expect(menu.choice?.options).toHaveProperty("drift:" + key);
  return act(menu, "drift:" + key);
}
function year(s: Life) {
  let n = act(s, "age");
  expect(n.age).toBe(s.age + 1);
  while (n.choice) {
    const next = act(n, Object.keys(n.choice.options)[0]);
    expect(next).not.toBe(n);
    n = next;
  }
  return n;
}
test("leave a job without a permanent address, resume and rebuild", async () => {
  let s = choose(adult(), "street");
  expect(home(s)).toBe("Sleeping rough");
  expect(actions(s)).not.toHaveProperty("friend:chores");
  expect(monthlyBalance(s)).toBe(0);
  expect(jobSearch(s)).toBeNull();
  expect(canSkipYears(s)).toBe(true);
  expect(actions(s)).not.toHaveProperty("raise");
  s = choose(await restore(s), "post");
  expect(act(s, "drift").choice?.options).not.toHaveProperty("drift:forms");
  s = choose(year(s), "forms");
  expect(s.dropout).toBeDefined();
  s = choose(year(s), "exit");
  expect(s.dropout).toBeUndefined();
  expect(jobSearch(s)).toBeTruthy();
  expect(await restore(s)).toEqual(s);
});

test("a rent shortfall opens the same menu and children still need support", async () => {
  const s = adult();
  s.pay = 0;
  s.job = "Unemployed";
  s.memories.push("child:arrival:30", "peer:end");
  const menu = act(act(s, "age"), "drift:budget");
  expect(menu.choice?.text).toContain("Two names");
  const street = act(await restore(menu), "drift:street");
  expect(monthlyBalance(street)).toBe(-350);
  const bills = act(street, "age");
  expect(bills.choice?.text).toContain("$4,200");
  expect(act(bills, "arrears").cash).toBe(-4200);
  expect(act(bills, "drift:exit").home).toBe("Temporary room");
});
test("a successful application restores wages and a normal lease", async () => {
  const street = choose(adult(4), "street");
  const filed = year(choose(year(choose(street, "post")), "forms"));
  const lease = choose(await restore(filed), "lease");
  expect(lease.dropout).toBeUndefined();
  expect(lease.home).toBe("Studio");
  expect(lease.job).toBe("Barista");
  expect(monthlyBalance(lease)).toBe(400);
  expect(storySnapshot(lease).text).toContain("stamped forms");
});
test("a boat berth lasts across saves and a trip home takes a season", async () => {
  const boat = choose(choose(adult(2), "sell"), "boat");
  expect(home(await restore(boat))).toBe("Crew bunk");
  expect(boat.cash).toBe(1200);
  const visit = choose(year(boat), "visit");
  expect(act(visit, "drift").choice?.options).not.toHaveProperty(
    "drift:season",
  );
  expect(actions(visit)).not.toHaveProperty("relocate");
  expect(actions(choose(visit, "exit"))).toHaveProperty("relocate");
});
test("pressure comes only to lives with the story and cannot be rerolled", async () => {
  const old = adult(42);
  old.cash = -100;
  expect(notice(old)).toBeNull();
  expect(notice(mixStories(old))).toBeNull();
  const lives = Array.from({ length: 50 }, (_, i) =>
    mixStories({ ...adult(i), cash: -100 }),
  );
  const s = lives.find((life) => notice(life))!;
  expect(s).toBeDefined();
  const saved = await restore({ ...s, choice: notice(s) });
  const help = act(saved, "drift:stay");
  expect(help.choice).toBeNull();
  expect(notice(help)).toBeNull();
  expect(act(saved, "drift:look").choice?.options).toHaveProperty(
    "drift:street",
  );
});
test("a sofa can be refused and a dead parent cannot answer", async () => {
  const s = adult();
  s.people.friend.trust = 0;
  s.people.mum.lostAt = 31;
  s.people.dad.lostAt = 32;
  const menu = act(choose(s, "street"), "drift");
  expect(menu.choice?.options).not.toHaveProperty("drift:family");
  expect(menu.choice?.options["drift:sofa"]).toContain("0%");
  expect(home(act(await restore(menu), "drift:sofa"))).toBe("Sleeping rough");
});
test("a van keeps its costs and selling it puts you back on foot", async () => {
  const s = adult();
  s.memories.push("car:licence");
  s.vehicle = { model: "Van", debt: 0, sinceService: 1, years: 1 };
  const van = choose(s, "road");
  expect(home(van)).toBe("Camper van");
  expect(monthlyBalance(van)).toBe(-250);
  const onFoot = act(act(van, "transport"), "car:sell");
  expect(home(onFoot)).toBe("On the road");
  const menu = act(onFoot, "drift");
  expect(act(await restore(menu), "drift:season")).toEqual(
    act(menu, "drift:season"),
  );
  expect(choose(onFoot, "visit").people.friend.trust).toBe(75);
});
test("a controlling founder can be exposed or replaced", async () => {
  let s = adult(1);
  s.cash = 9000;
  s = choose(choose(s, "hill"), "serve");
  s = choose(year(s), "give");
  expect(s.cash).toBe(0);
  const keeper = year(await restore(s));
  const evidence = choose(year(choose(keeper, "books")), "books");
  const free = choose(year(evidence), "expose");
  expect(free.dropout).toBeUndefined();
  expect(storySnapshot(free).text).toContain("brought down");
  const leader = choose(
    year(choose(year(choose(keeper, "serve")), "serve")),
    "closed",
  );
  expect(year(leader).cash).toBe(6000);
  expect(storySnapshot(choose(year(leader), "reform")).text).toContain(
    "gave everyone a key",
  );
});
test("an engaged couple can marry at an open farm", async () => {
  const s = adult(2);
  s.dating = true;
  s.memories.push("peer:since:30", "vows:engaged");
  const farm = year(choose(choose(s, "hill"), "serve"));
  expect(act(farm, "drift").choice?.options).not.toHaveProperty("drift:give");
  const married = choose(farm, "vows");
  expect(married.memories).toContain("vows:quiet");
  expect(storySnapshot(await restore(married)).text).toContain("pear trees");
  expect(actions(married)).toHaveProperty("peer:breakup");
});
test("building and selling a cabin takes real years and money", async () => {
  const s = adult(2);
  s.cash = 22000;
  const shed = choose(choose(s, "land"), "build");
  expect(shed.cash).toBe(3000);
  const cabin = choose(year(shed), "build");
  expect(home(cabin)).toBe("Cabin");
  expect(cabin.cash).toBe(0);
  expect(choose(await restore(cabin), "exit").cash).toBe(19000);
});
test("retirement and inheritance keep a long life playable", async () => {
  const first = adult();
  first.age = 64;
  first.end = 68;
  first.memories.push("child:arrival:42", "will:child");
  first.cash = 18000;
  let s = year(choose(first, "land"));
  expect(s.pay).toBe(3100);
  while (s.age < s.end) s = year(s);
  expect(s.cash).toBe(3 * 12 * 3100 + 14000);
  expect(actions(s)).toEqual({});
  const heir = act(await restore(s), "continueChild");
  expect(heir.dropout).toBeUndefined();
  expect(heir.lineage?.inheritance).toBe(s.cash);
  expect(await restore(heir)).toEqual(heir);
});
test("a prison sentence ends a road life", async () => {
  const s = choose(adult(), "road");
  begin(s).case = { kind: "fraud", evidence: 80 };
  s.choice = chargeSheet(s);
  const jail = act(s, "crime:law:plead");
  expect(jail.crime?.inside).toBeDefined();
  expect(jail.dropout).toBeUndefined();
  expect(actions(jail)).not.toHaveProperty("drift");
  expect(await restore(jail)).toEqual(jail);
});
test("old lives stay unchanged and malformed path data is rejected", async () => {
  const s = adult();
  expect(await restore(s)).toEqual(s);
  const road = choose(s, "road");
  for (const fields of [
    { since: 33 },
    { since: 23 },
    { ride: "van" },
    { seasons: 5 },
    { path: "sea" },
    { extra: true },
    { seasons: -1 },
  ]) {
    await expect(
      restore({ ...road, dropout: { ...road.dropout, ...fields } } as Life),
    ).rejects.toThrow();
  }
});

test("a firm must close first, and a new home elsewhere ends the path", async () => {
  const owner = act(act({ ...adult(), cash: 9000 }, "empire"), "corp:shop");
  expect(owner.empire?.firm).toBeDefined();
  const ready = { ...owner, choice: null };
  expect(act(ready, "drift").choice?.options).toEqual({
    "drift:back": "Back to life",
  });
  const s = choose(adult(), "street");
  expect(actions(s)).not.toHaveProperty("athome");
  expect(actions(s)).not.toHaveProperty("empire");
  const housed = act({ ...s, home: "Studio" }, "age");
  expect(housed.dropout).toBeUndefined();
  expect(housed.home).toBe("Studio");
  expect(await restore(housed)).toEqual(housed);
});
