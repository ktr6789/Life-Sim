import { it, expect } from "vitest";
import { act, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { spouse } from "../src/relationships/friendWedding";
import { childInfo } from "../src/relationships/parenting";
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
function couple(seed = 42) {
  const s = act(start(seed, "Jo", 18), "food");
  Object.assign(s, {
    age: 32,
    cash: 120000,
    home: "Studio",
    dating: true,
    nsfw: true,
  });
  s.memories.push("peer:since:22", "vows:quiet", "peer:ritual");
  return s;
}
function play(s: Life, ...ids: string[]) {
  return ids.reduce((p, id) => {
    const n = act(p, id);
    expect(n, id).not.toBe(p);
    return n;
  }, s);
}
it("divides net equity and makes maintenance part of monthly care", async () => {
  const s = couple();
  s.home = "Wattle Street flat";
  s.mortgage = 240000;
  s.memories.push("child:arrival:26");
  const split = play(await save(play(s, "peer:breakup")), "peer:weekends");
  expect(split.cash).toBe(87000);
  expect(split.home).toBe("Studio");
  expect(childInfo(split)?.monthly).toBe(500);
  expect(await save(split)).toEqual(split);
});
it("lets a spouse refuse separate finances and accept a buyout", async () => {
  const s = couple();
  s.people.peer.trust = 10;
  s.home = "Wattle Street flat";
  s.mortgage = 240000;
  const menu = play(s, "peer:breakup");
  expect(menu.choice?.options["peer:end"]).toBeUndefined();
  const kept = await save(play(menu, "peer:buyout"));
  expect(kept.mortgage).toBe(240000);
  expect(kept.cash).toBe(30000);
});
it("remembers a wedding between a friend and a past partner", async () => {
  const s = play(couple(19), "peer:breakup", "peer:divide");
  s.age = 33;
  const married = await save(play(s, "age", "ex:attend:original"));
  expect(spouse(married)).toBe(s.people.peer.name);
});
it("lets a bitter ex turn up after a new relationship", async () => {
  const s = play(
    couple(4),
    "peer:breakup",
    "peer:court",
    "introductions",
    "meet:kai",
    "meet:message:kai",
    "date",
  );
  const scene = await save(play(s, "age"));
  expect(scene.choice?.text).toContain("turns up");
  expect(play(scene, "ex:argue:original").people.peer.trust).toBeLessThan(
    scene.people.peer.trust,
  );
});
it("lets you turn down an invitation after recovery", async () => {
  const s = couple(13);
  s.habits = {
    seen: [],
    drink: { urge: 0, hooked: false, lost: 500, owed: 0, clean: 31 },
  };
  const invite = await save(play(s, "age"));
  expect(play(invite, "habit:ev:resist").habits?.drink?.clean).toBe(31);
  expect(play(invite, "habit:use:drink").habits?.drink?.hooked).toBe(true);
});
it("connects dependence with work and missed time at home", async () => {
  const s = couple(2);
  s.people.peer.trust = 80;
  s.memories.push("child:arrival:25");
  s.habits = {
    seen: [],
    drink: { urge: 70, hooked: true, lost: 500, owed: 0 },
  };
  const next = await save(play(s, "age"));
  expect(next.pay).toBe(0);
  expect(next.people.peer.trust).toBeLessThan(80);
  expect(next.fitness).toBeLessThan(s.fitness);
  expect(next.memories).toContain("child:missed");
  expect(play(next, "child", "child:stories").memories).not.toContain(
    "child:missed",
  );
});
it("keeps a newborn in People after a fling", async () => {
  const s = play(couple(2), "night", "love:fling");
  const parent = play(await save(s), "baby:solo");
  expect(childInfo(parent)).toMatchObject({
    age: -1,
    solo: true,
    adoptedAt: null,
  });
  expect(childInfo(play(parent, "age"))?.age).toBe(0);
});
it("offers help before a habit takes hold", async () => {
  const s = play(
    couple(),
    "substances",
    "habit:use:drink",
    "age",
    "substances",
    "habit:use:drink",
    "substances",
  );
  expect(s.choice?.options["habit:help:drink:group"]).toBeTruthy();
  expect(await save(s)).toEqual(s);
});
it("lets either affair raise doubt, including after a reload", async () => {
  const secret = play(couple(4), "night", "love:start", "night", "love:meet");
  const wronged = couple(3);
  wronged.choice = {
    title: "Since March",
    text: "They tell you.",
    options: { "love:ev:forgive": "Stay" },
  };
  for (const offer of [secret, play(wronged, "love:ev:forgive")]) {
    const tested = play(await save(offer), "baby:test");
    expect(tested).toEqual(play(offer, "baby:test"));
    expect(tested.choice?.options["baby:test"]).toBeUndefined();
    expect(childInfo(play(tested, "baby:adopt"))).toBeNull();
  }
});
it("shares a surprise child with a partner with mature content off", async () => {
  const s = couple(1);
  s.nsfw = false;
  s.people.peer.trust = 80;
  const parent = play(s, "night", "love:away", "baby:share");
  expect(childInfo(await save(parent))).toMatchObject({ solo: false, age: -1 });
});
it("lets an ex return without restoring the marriage", async () => {
  const s = play(couple(24), "peer:breakup", "peer:court");
  s.age = 36;
  const next = play(await save(play(s, "age")), "ex:retry:original");
  expect(next.dating).toBe(true);
  expect(next.memories).not.toContain("vows:quiet");
  expect(await save(next)).toEqual(next);
});
it("lets a stepchild challenge a spouse", () => {
  const s = couple(4);
  s.memories.push("child:arrival:22", "child:alone");
  expect(play(s, "age", "ex:rule").used).toContain("child");
});
it("warns before a fatal year and allows recovery and relapse instead", async () => {
  const s = couple(16);
  s.habits = {
    seen: [],
    drugs: { urge: 35, hooked: false, lost: 180, owed: 0 },
  };
  const hooked = play(s, "substances", "habit:use:drugs");
  expect(hooked.log.at(-1)?.text).toContain("8%");
  const dead = await save(play(hooked, "age"));
  expect(dead.end).toBe(33);
  expect(dead.log.at(-1)?.text).toContain("overdose");
  let clean = play(hooked, "substances", "habit:help:drugs:clinic");
  for (let i = 0; i < 3; i++) clean = play({ ...clean, choice: null }, "age");
  expect(clean.habits?.drugs?.clean).toBe(35);
  const relapse = play(
    { ...clean, choice: null },
    "substances",
    "habit:use:drugs",
  );
  expect(relapse.habits?.drugs?.hooked).toBe(true);
  expect(await save(relapse)).toEqual(relapse);
});
it("rejects orphaned ex records and bad habit values", async () => {
  const s = play(couple(), "peer:breakup", "peer:divide");
  s.exes![0].id = "unknown";
  await expect(save(s)).rejects.toThrow(/damaged/);
  const bad = couple();
  bad.habits = {
    seen: [],
    drink: { urge: 101, hooked: false, lost: 0, owed: 0 },
  };
  await expect(save(bad)).rejects.toThrow(/damaged/);
});
