import { expect, it } from "vitest";
import { begin as beginCrime } from "../src/crime/state";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, yearRoll } from "../src/storyMix";
import { abroadBirthday, abroadYear } from "../src/abroad";
import { current, validAbroad, prefix } from "../src/abroad/state";
import { storySnapshot } from "../src/story";
import { begin } from "../src/lateLife/state";
import { obituary } from "../src/lateLife/funeral";
const adult = (seed = 42) =>
  Object.assign(act(start(seed, "Jo", 18), "food"), {
    cash: 50000,
    energy: 85,
    used: [],
  });
function go(s: Life, ...ids: string[]): Life {
  for (const id of ids) {
    const key = id === "abroad" || id === "age" ? id : "away:abroad:" + id;
    expect((s.choice?.options ?? actions(s))[key], key).toBeTruthy();
    s = act(s, key);
  }
  return s;
}
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "jo.json"));
const leave = (seed = 42) =>
  go(adult(seed), "abroad", "port", "port:adventure");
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
it("expires papers, removes overstayers and preserves home city moves", () => {
  const s = next(leave(), 2);
  expect(current(s)?.status).toBe("overstayed");
  const back = next(s, 25);
  expect(back.abroad?.[0].ending).toBe("removed");
  expect(actions(back).relocate).toBeTruthy();
  expect(storySnapshot(back).text).toContain("deported");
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
it("plays seeded yearly plans and measures competing birthdays from 25 through 74", () => {
  const counts: number[] = [];
  for (let seed = 1; seed <= 12; seed++) {
    let s = mixStories(leave(seed));
    s.age = 25;
    s.home = "Studio";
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
});
it("keeps old lives, holiday choices and the fare home separate", async () => {
  const s = adult();
  expect(actions(start(42, "Jo"))).not.toHaveProperty("abroad");
  expect((await save(s)).abroad).toBeUndefined();
  expect(act(s, "holiday").choice?.options["away:cancel"]).toBeTruthy();
  const offer = go(s, "abroad", "port");
  expect(offer.choice?.options["away:abroad:port:adventure"]).toContain("100%");
  const moved = go(await save(offer), "port:adventure");
  expect(moved.cash).toBe(48800);
  expect(moved.abroad?.at(-1)?.status).toBe("visitor");
  expect(go(moved, "abroad").choice?.options).not.toHaveProperty(
    "away:abroad:class",
  );
  expect(go(await save(moved), "abroad", "return").abroad?.[0].ending).toBe(
    "returned",
  );
});
