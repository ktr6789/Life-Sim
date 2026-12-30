import { expect, it } from "vitest";
import {
  act,
  actions,
  monthlyBalance,
  netWorth,
  start,
  type Life,
} from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
function couple() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 33;
  s.cash = 12000;
  s.dating = true;
  s.energy = 0;
  s.people.peer.trust = 60;
  s.people.peer.closeness = 60;
  s.memories.push("vows:quiet", "peer:ritual");
  return s;
}
const plan = (s: Life, id: string) => act(act(s, "moneyTalk"), "pot:" + id);
const split = (s: Life) => act(act(s, "peer:breakup"), "peer:end");

it("loads an older married save without a dating anniversary and leaves the talk optional", async () => {
  const s = couple();
  const old = await resume(s);
  expect(old).toEqual(s);
  expect(actions(old).moneyTalk).toBeTruthy();
  expect(plan(old, "back")).toEqual(s);
  const dates = { ...s, memories: ["peer:since:32"] };
  expect(actions(dates).moneyTalk).toBeUndefined();
  const home = "Studio with " + s.people.peer.name;
  expect(actions({ ...dates, home }).moneyTalk).toBeTruthy();
  expect(
    actions({ ...dates, home, memories: ["peer:since:33"] }).moneyTalk,
  ).toBeUndefined();
  expect(
    actions({ ...dates, memories: ["vows:engaged"] }).moneyTalk,
  ).toBeTruthy();
});
it("reserves just your half and returns it once even with no energy", async () => {
  const s = couple();
  const open = await resume(act(s, "moneyTalk"));
  const jar = await resume(act(open, "pot:jar"));
  expect(jar.cash).toBe(11880);
  expect(netWorth(jar)).toBe(netWorth(s));
  expect(monthlyBalance(jar)).toBe(monthlyBalance(s));
  expect(jar.energy).toBe(0);
  expect(plan(jar, "jar")).toEqual(act(jar, "moneyTalk"));
  const separate = plan(jar, "separate");
  expect(separate.cash).toBe(s.cash);
  const stop = plan(plan(separate, "jar"), "stop");
  expect(stop.cash).toBe(s.cash);
  expect(act(stop, "pot:stop")).toEqual(stop);
  expect(plan({ ...s, cash: 120 }, "jar").cash).toBe(0);
  expect(
    act({ ...s, cash: 119 }, "moneyTalk").choice?.options["pot:jar"],
  ).toBeUndefined();
  s.people.peer.trust = 39;
  expect(act(s, "moneyTalk").choice?.options["pot:jar"]).toBeUndefined();
  expect(act(s, "moneyTalk").choice?.options["pot:separate"]).toBeTruthy();
});
it.each(["jar", "separate"])(
  "settles %s once through a quiet skip without replacing other choices",
  async (id) => {
    const s = couple();
    const saved = await resume(plan(s, id));
    const next = act(saved, "skipYears");
    expect(next.age).toBe(34);
    expect(next).toEqual(act(saved, "age"));
    const baseline = act(s, "age");
    expect(next.choice).toEqual(baseline.choice);
    expect(next.cash).toBe(baseline.cash - (id === "jar" ? 120 : 0));
    expect(netWorth(next)).toBe(netWorth(baseline) - (id === "jar" ? 120 : 0));
    expect(next.people.peer.closeness).toBe(id === "jar" ? 68 : 60);
    expect(next.people.peer.trust).toBe(id === "jar" ? 60 : 64);
    const detail = id === "jar" ? "bow tie" : "library cards";
    expect(storySnapshot(await resume(next)).text).toContain(detail);
    expect(next.log.some((e) => e.text.includes(detail))).toBe(true);
    expect(actions(next).moneyTalk).toBeUndefined();
    const later = act({ ...next, choice: null }, "age");
    expect(later.people.peer).toEqual(next.people.peer);
    expect(later.log.filter((e) => e.text.includes(detail))).toHaveLength(1);
    expect(split({ ...next, choice: null }).cash).toBe(next.cash);
  },
);
it("refunds divorce and partner-led separation before the order and starts fresh with Sol", async () => {
  const s = couple();
  const ex = await resume(split(plan(s, "jar")));
  expect(ex.dating).toBe(false);
  expect(ex.cash).toBe(s.cash);
  const met = act(
    act(act({ ...ex, energy: 85 }, "introductions"), "meet:sol"),
    "meet:message:sol",
  );
  expect(met.people.peer.name).toBe("Sol");
  expect(met.memories.some((k) => k.startsWith("peer:money:"))).toBe(false);
  expect(storySnapshot(met).text).toContain("each took back");
  const pending = {
    ...s,
    memories: ["peer:promise"],
    home: "Studio with " + s.people.peer.name,
  };
  const gone = act(plan(pending, "jar"), "age");
  expect(gone.dating).toBe(false);
  expect(gone.cash).toBe(act(pending, "age").cash);
});
it("settles the estate before an adopted child continues", async () => {
  const s = { ...couple(), age: 26, energy: 85 };
  const ready = act(act(act(s, "adopt"), "adopt:prepare"), "age");
  const joined = act(act(ready, "adopt"), "adopt:joint");
  expect(joined.memories).toContain("adopt:joint");
  const last = { ...joined, age: joined.end - 1 };
  const end = await resume(act(plan(last, "jar"), "age"));
  expect(end.cash).toBe(act(last, "age").cash);
  expect(end.log.some((e) => e.text.includes("your estate"))).toBe(true);
  const heir = await resume(act(end, "continueChild"));
  expect(heir.lineage).toBeDefined();
  expect(heir.memories.some((k) => k.startsWith("peer:money:"))).toBe(false);
});
it("rejects duplicate, unknown or orphaned pots in backups", async () => {
  const s = plan(couple(), "jar");
  for (const change of [
    { dating: false },
    { memories: [...s.memories, "peer:money:jar"] },
    { memories: ["peer:money:invalid"] },
  ]) {
    await expect(resume({ ...s, ...change })).rejects.toThrow(/damaged/);
  }
});

it("posts the portraits while the partner works away and keeps the job return", async () => {
  const away = act(act(couple(), "mail:offer"), "reply:apart");
  expect(away.memories).toContain("peer:offer:apart:33");
  const next = act(await resume(plan(away, "jar")), "age");
  expect(next.log.some((e) => e.text.includes("bow tie"))).toBe(true);
  const back = act(next, "age");
  expect(back.log.some((e) => e.text.includes("two suitcases"))).toBe(true);
});

it("keeps the age 23 housing choice and never composes double spaces", () => {
  const s = { ...couple(), age: 22 };
  const jar = plan(s, "jar");
  const open = act(jar, "moneyTalk");
  expect(open.choice?.text).not.toContain("  ");
  const next = act(plan(jar, "separate"), "age");
  expect(next.choice?.options.stay).toBeTruthy();
  expect(next.choice).toEqual(act(s, "age").choice);
  expect(next.log.every((e) => !e.text.includes("  "))).toBe(true);
});

// The game has no partner mortality schedule. Model loss before birthday settlement.
it("returns only the surviving player's share after partner loss", async () => {
  const s = plan(couple(), "jar");
  const loss = act({ ...s, dating: false }, "age");
  expect(loss.cash).toBe(act({ ...couple(), dating: false }, "age").cash);
  expect(storySnapshot(await resume(loss)).text).toContain("partner’s estate");
  expect(loss.people.peer.closeness).toBe(60);
  expect(act(loss, "age").cash).toBe(
    act(act({ ...couple(), dating: false }, "age"), "age").cash,
  );
});
