import { rescueYear as pass } from "../src/rescue";
import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { rescueYear, type Rescue } from "../src/rescue";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (age = 40): Life => ({
  ...act(start(42, "Jo", 18), "food"),
  age,
  cash: 20000,
  energy: 85,
  mood: 50,
});
const open: Rescue = {
  since: 35,
  acted: 39,
  room: 6,
  animals: 4,
  waiting: 0,
  health: 6,
  homed: 10,
  abbott: 4,
};
const keeper = (change: Partial<Rescue> = {}, age = 40): Life => ({
  ...adult(age),
  rescue: { ...open, ...change },
});
const den = (s: Life, id: string) => act(act(s, "rescue"), "den:" + id);
const menu = (s: Life) => act(s, "rescue").choice!;
const year = (s: Life) => {
  const next = structuredClone({ ...s, choice: null, age: s.age + 1 });
  rescueYear(next);
  return next;
};
const text = (s: Life) => s.log.map((l) => l.text).join(" ");

it("opens from 18 and follows one plan a year", () => {
  expect(actions(adult(17)).rescue).toBeUndefined();
  expect(menu({ ...adult(), cash: 1499 }).options["den:open"]).toBeUndefined();
  const s = den(adult(), "open");
  expect(s.cash).toBe(18500);
  expect(s.rescue).toMatchObject({ animals: 2, room: 6, health: 6 });
  const cared = den(s, "care");
  expect(cared.rescue!.health).toBe(9);
  expect(cared.energy).toBe(65);
  for (const id of ["care", "homes", "fete", "shed"])
    expect(menu(cared).options["den:" + id]).toBeUndefined();
});

it("finds homes, holds open days and builds sheds as described", () => {
  const s = keeper();
  expect(menu(s).options["den:homes"]).toContain("homes for 4");
  expect(den(s, "homes").rescue).toMatchObject({ animals: 0, homed: 14 });
  const fete = den(s, "fete");
  expect(fete.cash).toBe(s.cash + 1000);
  expect(fete.rescue!.abbott).toBe(6);
  const shed = den(s, "shed");
  expect(shed.cash).toBe(s.cash - 3000);
  expect(shed.rescue).toMatchObject({ room: 10, abbott: 2 });
  expect(menu(keeper({ room: 18 })).options["den:shed"]).toBeUndefined();
});

it("charges for food, adds gifts and leaves new animals at the gate", () => {
  const next = year(keeper());
  expect(next.cash).toBe(20000 + 400 - 1000);
  expect(next.rescue!.health).toBe(5);
  expect(next.rescue!.waiting).toBeGreaterThan(0);
  const taken = den(next, "take");
  expect(taken.rescue!.animals).toBe(4 + next.rescue!.waiting);
  expect(den(next, "refuse").rescue).toMatchObject({ animals: 4, waiting: 0 });
  expect(den(next, "refuse").mood).toBe(next.mood - 4);
  expect(text(year(next))).toContain("Nobody answered the gate");
  const poor = year({ ...keeper(), cash: 0 });
  expect(poor.cash).toBe(400);
  expect(poor.rescue!.health).toBe(2);
});

it("crowding ends with an inspector", async () => {
  let s = keeper({ animals: 14 });
  expect(menu(s).text).toContain("too crowded");
  s = year(s);
  expect(s.rescue!.health).toBe(1);
  s = year(s);
  expect(s.rescue!.ended).toEqual({ age: 42, why: "inspector" });
  expect(actions(s).rescue).toBeUndefined();
  expect(storySnapshot(s).text).toContain("An inspector had to close it.");
  expect(await restore(s)).toEqual(s);
});

it("Mr Abbott comes round once", () => {
  const s = den(keeper({ abbott: 7 }), "fete");
  expect(s.rescue).toMatchObject({ adopted: true, animals: 3, homed: 11 });
  expect(s.cash).toBe(20000 + 1450 + 2000);
  const again = den({ ...s, age: 41, energy: 85 }, "fete");
  expect(text(again).match(/three-legged dog/g)).toHaveLength(1);
});

it.each([
  ["paid", "came back as a vet", true],
  ["kept", "never mentions the college", true],
  ["refused", "no address", false],
] as const)("Wren’s answer matters later: %s", (answer, later, heir) => {
  expect(menu(keeper({ since: 33 })).options["den:wren:kept"]).toBeUndefined();
  let s = den(keeper({ since: 32 }), "wren:" + answer);
  expect(s.cash).toBe(answer === "paid" ? 16000 : 20000);
  expect(menu(s).options["den:wren:kept"]).toBeUndefined();
  for (let i = 0; i < 5; i++) {
    s = year(s);
    s.rescue!.health = 6;
  }
  expect(text(s)).toContain(later);
  expect(menu(s).text).toContain(
    answer === "paid" ? "$600 a year" : "$1,000 a year",
  );
  expect(menu(s).options["den:hand"]).toBeUndefined();
  expect(!!menu({ ...s, age: 60 }).options["den:hand"]).toBe(heir);
  const last = year({ ...s, age: 75 });
  expect(last.rescue!.ended!.why).toBe(heir ? "handed" : "closed");
});

it("closes by choice or when you go to prison", async () => {
  const closed = den(keeper(), "close");
  expect(closed.rescue).toMatchObject({ animals: 0, ended: { why: "closed" } });
  expect(await restore(closed)).toEqual(closed);
  expect(storySnapshot(closed).text).toContain(
    "ran an animal rescue for 5 years and found homes for 10 animals.",
  );
  const jailed = keeper();
  jailed.crime = { inside: {} } as Life["crime"];
  rescueYear(jailed);
  expect(jailed.rescue!.ended!.why).toBe("closed");
  expect(text(jailed)).toContain("while you were in prison");
});

it("resumes a decision and rejects impossible rescues", async () => {
  const s = act(keeper({ waiting: 3 }), "rescue");
  expect(act(await restore(s), "den:take")).toEqual(act(s, "den:take"));
  for (const change of [
    { since: 17 },
    { acted: 41 },
    { room: 5 },
    { animals: -1 },
    { waiting: 6 },
    { health: 11 },
    { homed: 0.5 },
    { abbott: 12 },
    { adopted: 3 },
    { wren: { age: 40, answer: "paid" } },
    { since: 30, wren: { age: 40, answer: "maybe" } },
    { ended: { age: 40, why: "closed" } },
    { animals: 0, ended: { age: 41, why: "closed" } },
    { animals: 0, ended: { age: 40, why: "bored" } },
  ])
    await expect(
      restore(keeper(change as unknown as Partial<Rescue>)),
      JSON.stringify(change),
    ).rejects.toThrow();
});

it("a rescue does not wait for someone on the run", () => {
  const alone = keeper();
  alone.crime = { run: {} } as Life["crime"];
  rescueYear(alone);
  expect(alone.rescue!.ended!.why).toBe("closed");
  expect(text(alone)).toContain("while you were on the run");
  const helped = keeper({ since: 30, wren: { age: 39, answer: "kept" } });
  helped.crime = { run: {} } as Life["crime"];
  rescueYear(helped);
  expect(helped.rescue!.ended!.why).toBe("handed");
  expect(text(helped)).toContain("while you were on the run");
});

it("whoever is closest to you has a say, and can say no", async () => {
  const home = (trust: number, seed = 42): Life => {
    const s = keeper();
    s.dating = true;
    s.people.peer = { ...s.people.peer, trust, closeness: 50 };
    return { ...s, seed };
  };
  const next = (s: Life, years = 1) => {
    const after = structuredClone({ ...s, choice: null, age: s.age + years });
    pass(after);
    return after;
  };
  const partner = home(50).people.peer.name;
  expect(menu(home(50)).text).toContain(partner);
  const came = den(home(100), "tie:along");
  expect(came.rescue!.tie).toMatchObject({ who: "peer", answer: "along" });
  expect(den(home(0), "tie:along").rescue!.tie!.answer).toBe("refused");
  expect(menu(came).options["den:tie:along"]).toBeUndefined();
  expect(
    menu({ ...came, age: came.age + 6 }).options["den:tie:along"],
  ).toBeDefined();
  const time = next(den(home(50), "tie:time"));
  const alone = next(den(home(50), "tie:alone"));
  expect(time.people.peer.closeness).toBe(53);
  expect(alone.people.peer).toMatchObject({ trust: 45, closeness: 46 });
  expect(alone.energy - time.energy).toBe(10);
  await expect(restore(came)).resolves.toBeTruthy();
  const bad = structuredClone(came);
  bad.rescue!.tie!.age = 99;
  await expect(restore(bad)).rejects.toThrow();
  const single: Life = { ...home(50), dating: false };
  expect(menu(single).options["den:tie:time"]).toContain(
    single.people.friend.name,
  );
});
