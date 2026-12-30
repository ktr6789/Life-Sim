import { expect, test } from "vitest";
import { episode, scenes } from "../src/birthright/scenes";
import { birthBirthday } from "../src/birthright";
import { birthStories } from "../src/birthright/state";
import { actions, start, act, type Life } from "../src/life";
import { mixStories, roll } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const kinds = ["old", "royal", "hard", "famous"] as const;
test.each(kinds)("keeps %s through school and restore", async (kind) => {
  const s = mixStories(start(42, "Jo"), undefined, kind);
  expect(s.birthright?.kind).toBe(kind);
  const grown = act(s, "skipSchool");
  expect((await restore(grown)).birthright).toEqual(s.birthright);
});
type Kind = (typeof kinds)[number];
function adult(kind: Kind, age = 21) {
  const s = act(
    act(mixStories(start(42, "Jo"), undefined, kind), "skipSchool"),
    "food",
  );
  return Object.assign(s, { age, cash: 10000 });
}
function choose(s: Life, key: string) {
  const menu = act(s, "birth:family");
  expect(Object.keys(menu.choice!.options)).toContain("birth:" + key);
  return act(menu, "birth:" + key);
}
test("rare starts need a mix and leave ordinary births alone", () => {
  expect(mixStories(start(42, "Jo")).birthright).toBeUndefined();
  let count = 0;
  for (let seed = 0; seed < 1500; seed++) {
    const s = start(seed, "Jo");
    expect(s.birthright).toBeUndefined();
    if (mixStories(s).birthright) count++;
  }
  expect(count).toBeGreaterThan(15);
  expect(count).toBeLessThan(85);
});
test("cut off, contest, spend or conceal", async () => {
  const s = adult("old");
  s.people.mum.trust = 20;
  const cut = act(choose(s, "tell"), "age");
  expect(cut.birthright?.status).toBe("cut");
  cut.age = cut.people.mum.lostAt;
  cut.choice = null;
  const result = choose(cut, "contest");
  expect(result.cash).toBe(cut.cash - 3500);
  expect((await restore(result)).birthright?.settled).toBe(true);
  expect(choose(adult("old", 18), "spend").birthright?.balance).toBe(0);
  expect(choose(adult("old"), "bury").crime?.heat).toBeGreaterThan(0);
});
test("royal match, succession, abdication and child continuation", async () => {
  const s = adult("royal");
  s.birthright!.standing = 80;
  expect(choose(s, "refuse").dating).toBe(false);
  const partner = await restore(choose(s, "match"));
  expect(partner.dating).toBe(true);
  const heir = adult("royal", 60);
  heir.birthright!.standing = 80;
  heir.age = heir.people.mum.lostAt;
  const crown = choose(heir, "crown");
  expect(
    choose({ ...crown, used: [], age: crown.age + 1 }, "abdicate").birthright
      ?.status,
  ).toBe("left");
  crown.age = crown.end;
  crown.memories.push("child:arrival:" + (crown.end - 30), "will:child");
  const next = await restore(act(crown, "continueChild"));
  expect(next.birthright?.status).toBe("crown");
  expect(next.cash).toBe(2400 + next.lineage!.inheritance);
});
test("loyalty costs cash and leaving costs trust", () => {
  const s = adult("hard");
  const loyal = act(choose(s, "pledge"), "age"),
    independent = act(choose(s, "separate"), "age");
  expect(loyal.cash).toBe(independent.cash - 600);
  expect(choose(adult("hard", 18), "leave").people.mum.trust).toBeLessThan(60);
});
test("selling an exclusive costs trust and cannot be repeated", () => {
  const s = adult("famous"),
    sold = choose(s, "exclusive");
  expect(sold.cash).toBe(s.cash + 6000);
  expect(sold.people.mum.trust).toBeLessThan(
    choose(s, "protect").people.mum.trust,
  );
  expect(actions(sold)["birth:family"]).toBeUndefined();
  const forged = {
    ...sold,
    used: [],
    choice: { title: "", text: "", options: { "birth:exclusive": "Again" } },
  };
  expect(act(forged, "birth:exclusive")).toBe(forged);
});
test("rejects damaged family data", async () => {
  for (const bad of [
    { status: "crown" },
    { balance: 999999 },
    { balance: -1 },
    { settled: true },
    { visits: 2.5 },
    { kind: "constructor" },
    { standing: 101 },
    { child: 1 },
    { extra: 1 },
    { decision: "always" },
  ]) {
    const s = adult("hard");
    Object.assign(s.birthright!, bad);
    await expect(restore(s)).rejects.toThrow();
  }
});
test.each(kinds)(
  "random %s life can reload after every action",
  async (kind) => {
    let s = mixStories(start(513, "Jo"), undefined, kind);
    for (let i = 0; i < 350 && s.age < s.end; i++) {
      const options = Object.keys(s.choice?.options ?? {});
      const random = roll(s.seed, "action" + i);
      const id = options.length
        ? options[Math.floor(random * options.length)]
        : actions(s)["birth:family"] && random < 0.55
          ? "birth:family"
          : "age";
      s = await restore(act(s, id));
    }
    expect(s.age).toBe(s.end);
    expect(s.birthright).toMatchObject({
      child: true,
      teen: true,
      settled: true,
    });
    expect(birthStories(s).length).toBe(1);
  },
);
test("a sibling named in the will takes over the house, and parent savings pay once", async () => {
  const s = adult("old", 60);
  s.sibling = {
    name: "Pat",
    kind: "older",
    bond: 80,
    rift: false,
    creative: false,
  };
  s.age = s.people.mum.lostAt;
  s.birthright!.standing = 95;
  const house = choose(s, "keep");
  expect(house.cash).toBe(s.cash);
  const paid = act(act(house, "mum:arrange"), "family:mum:keep");
  expect(paid.cash).toBe(house.cash + 3000);
  expect(act(paid, "mum:arrange")).toBe(paid);
  paid.age = paid.end;
  paid.memories.push("child:arrival:" + (paid.end - 30), "will:sibling");
  const next = await restore(act(paid, "continueChild"));
  expect(next.birthright).toBeUndefined();
  expect(next.log.at(-1)?.text).toContain("Pat took over");
  expect(next.lineage?.inheritance).toBe(0);
});
test.each([
  ["old", "bury", "fight"],
  ["royal", "refuse", "speak"],
  ["hard", "pledge", "repair"],
  ["famous", "exclusive", "correct"],
] as const)("%s faces a second decision", async (kind, first, later) => {
  const s = choose(adult(kind), first);
  s.age = 32;
  s.used = [];
  const next = await restore(choose(s, later));
  expect(next.birthright?.reckoning).toBe(true);
  expect(actions(next)["birth:family"]).toBeUndefined();
});

test("the trust pays a conditional allowance and the court pays a living wage", () => {
  const s = adult("old", 18);
  expect(s.birthright!.balance).toBeGreaterThan(10000000);
  const worked = choose(s, "trust");
  expect(worked.cash - s.cash).toBeGreaterThan(100000);
  const royal = adult("royal", 18);
  expect(choose(royal, "duty").cash - royal.cash).toBeGreaterThan(50000);
});

test("first-edition trust saves reopen at the old balance and gain scenes on the next birthday", async () => {
  const s = adult("old", 18);
  delete s.birthright!.history;
  s.birthright!.balance = 36000;
  const menu = await restore(act(s, "birth:family"));
  const paid = act(menu, "birth:trust");
  expect(paid.cash).toBe(s.cash + 3000);
  const next = await restore(act(paid, "age"));
  expect(next.birthright!.history).toEqual({});
  expect(next.birthright!.balance).toBe(0);
});
test("rejects unknown scenes, duplicate years, future choices and wrong answers", async () => {
  for (const history of [
    null,
    [],
    { knock: [11, 1] },
    { bell: [5, 2] },
    { bell: [5, 0, 1] },
    { bell: [7, 0], lake: [7, 1] },
    { raid: [34, 1] },
    { bell: [12, 1] },
    { bell: ["6", 0] },
  ]) {
    const s = adult("old");
    Object.assign(s.birthright!, { history });
    await expect(restore(s)).rejects.toThrow();
  }
});
function findScene(kind: Kind, id: string) {
  const [from, to] = scenes[kind][id];
  for (let seed = 1; seed < 200; seed++) {
    const birth = mixStories(start(seed, "Jo"), undefined, kind);
    const s = from >= 18 ? act(act(birth, "skipSchool"), "food") : birth;
    for (s.age = from; s.age <= to && s.age < s.end; s.age++) {
      const b = s.birthright!;
      b.child = s.age >= 8;
      b.teen = s.age >= 14;
      if (s.age >= 21) b.decision = "yes";
      if (s.age >= 32) b.reckoning = true;
      if (s.age >= s.people.mum.lostAt) {
        b.status = (
          {
            old: "house",
            royal: "crown",
            hard: "clear",
            famous: "archive",
          } as const
        )[kind];
        b.settled = true;
        b.balance = 0;
      }
      if (episode(s, b)?.id !== id) continue;
      s.choice = birthBirthday(s);
      if (s.choice?.options["birth:" + id + ":0"]) return s;
    }
  }
  throw Error("Unreachable " + kind + " " + id);
}
test.each(kinds)(
  "every %s scene offers two playable, resumable answers",
  async (kind) => {
    for (const id of Object.keys(scenes[kind])) {
      const s = await restore(findScene(kind, id));
      for (const i of [0, 1]) {
        const answer = "birth:" + id + ":" + i;
        const next = await restore(act(s, answer));
        expect(next.birthright?.history?.[id], id).toEqual([s.age, i]);
        expect(actions(next)["birth:family"]).toBeUndefined();
        expect(act(next, answer)).toBe(next);
      }
    }
  },
);
test("the boss takes the debt once, and the hidden rent enters the crime file", async () => {
  const loan = findScene("hard", "transfer");
  const next = await restore(act(loan, "birth:transfer:1"));
  expect(next.habits?.gambling?.owed).toBe(loan.birthright!.balance);
  expect(next.birthright!.balance).toBe(0);
  const rent = await restore(act(findScene("old", "rent"), "birth:rent:1"));
  expect(rent.crime?.open).toContainEqual({ kind: "fraud", age: rent.age });
  expect(rent.crime?.stash).toBe(380000);
});
test("liquidating Grebe Hall locks out a second sale after restore", async () => {
  const s = adult("old");
  s.age = s.people.mum.lostAt;
  s.birthright!.standing = 100;
  const sold = await restore(choose(s, "liquidate"));
  expect(sold.cash).toBe(s.cash + 26000000);
  const replay = {
    ...sold,
    used: [],
    choice: {
      title: "",
      text: "",
      options: { "birth:liquidate": "sell again" },
    },
  };
  expect(act(replay, "birth:liquidate")).toBe(replay);
});

test("a promise to Ivo survives a reload and bars succession", async () => {
  const promise = await restore(
    act(findScene("royal", "spare"), "birth:spare:0"),
  );
  const s = adult("royal");
  s.age = s.people.mum.lostAt;
  s.birthright!.standing = 100;
  s.birthright!.history = promise.birthright!.history;
  expect(birthBirthday(s)?.options["birth:crown"]).toBeUndefined();
  expect(birthStories(s)[0]).toContain("Ivo");
  s.birthright!.history!.coup = [35, 1];
  expect(birthBirthday(s)?.options["birth:crown"]).toBeDefined();
});
test("a writer who sells approval gets a smaller share on the next birthday", async () => {
  const s = findScene("famous", "repeat");
  s.birthright!.history!.return = [19, 0];
  s.choice = birthBirthday(s);
  for (const [i, amount] of [
    [0, 85000],
    [1, 12000],
  ]) {
    const next = await restore(act(s, "birth:repeat:" + i));
    const later = act(next, "age");
    expect(
      later.log.some(
        (e) =>
          e.age === later.age &&
          e.text.includes(
            "writing share was $" + amount.toLocaleString("en-US"),
          ),
      ),
    ).toBe(true);
  }
});
test("low standing stops the allowance and an unpaid levy loses the house", async () => {
  const s = adult("old", 18);
  s.birthright!.standing = 39;
  expect(act(s, "age").birthright!.balance).toBe(18000000);
  s.birthright!.standing = 100;
  expect(act(s, "age").birthright!.balance).toBe(17910000);
  s.age = s.people.mum.lostAt;
  const owner = await restore(choose(s, "keep"));
  owner.age += (2 - (owner.age % 3) + 3) % 3;
  expect(act(owner, "age").birthright!.status).toBe("lost");
});
