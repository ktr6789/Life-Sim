import { expect, it } from "vitest";
import { act, actions, netWorth, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { storyDetails } from "../src/story";
import { marketBirthday, marketEstate } from "../src/market";
import { ids, items } from "../src/market/items";
import {
  board,
  clues,
  crashed,
  crashes,
  homesReady,
  lean,
  nature,
  outcome,
} from "../src/market/prices";
import { marketNotice, marketStories } from "../src/market/story";
import { profit, validMarket, wipeMarket } from "../src/market/state";

const life = (seed = 7, change: Partial<Life> = {}): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  energy: 95,
  end: 88,
  cash: 50000,
  choice: null,
  used: [],
  ...change,
});
const pick = (s: Life, ...keys: string[]) =>
  keys.reduce((state, key) => {
    const next = act(state, "market:" + key);
    expect(next, "refused market:" + key).not.toBe(state);
    return next;
  }, s);
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));
const opened = (seed = 7, change: Partial<Life> = {}) =>
  pick(life(seed, change), "home", "start:room", "put:20000", "close");
// Somebody with clients, without waiting ten years for them.
const withClients = (seed = 7) => {
  const s = opened(seed);
  Object.assign(s.market!, { rank: 1, clients: 200000, trust: 60, name: 40 });
  s.market!.deeds.push({ key: "clients", age: 18 });
  return s;
};
const face = (s: Life) => {
  s.choice = marketBirthday(s);
  return s;
};

it("opens at 18 in its own place and leaves the ordinary fund alone", () => {
  expect(actions(life(7, { age: 17 }))["market:home"]).toBeUndefined();
  expect(actions(life())["market:home"]).toBe("Playing the markets");
  const s = act(act(life(), "invest"), "trade:fund");
  expect(s.portfolio?.fund).toBe(10);
  expect(s.market).toBeUndefined();
  expect(actions(life(7, { age: 88 }))["market:home"]).toBeUndefined();
});

it("counts the account once in net worth, and moving money never changes it", () => {
  const before = life();
  const s = pick(before, "home", "start:room", "put:20000");
  expect(netWorth(s)).toBe(netWorth(before));
  const id = board(s, s.market!)[0];
  const bet = pick(s, "see:" + id, `side:${id}:up`, `bet:${id}:up:third:1`);
  expect(netWorth(bet)).toBe(netWorth(before));
  expect(bet.market!.bets[0].stake).toBe(6930);
  // Money at stake can’t be taken out from under the bet.
  const out = pick(bet, "take");
  expect(out.market!.pot).toBe(6930);
  expect(netWorth(out)).toBe(netWorth(before));
  marketEstate(out);
  expect(out.market!.pot).toBe(0);
  expect(netWorth(out)).toBe(netWorth(before));
});

it("settles a bet the same way after a reload, and in whole dollars", async () => {
  for (let seed = 1; seed < 9; seed++) {
    const s = opened(seed);
    const id = board(s, s.market!)[0];
    const bet = pick(
      s,
      "home",
      "see:" + id,
      `side:${id}:down`,
      `bet:${id}:down:all:3`,
      "close",
    );
    const [once, twice] = [act(bet, "age"), act(await restore(bet), "age")];
    expect(twice).toEqual(once);
    expect(Number.isSafeInteger(once.market!.pot)).toBe(true);
    expect(Number.isSafeInteger(once.cash)).toBe(true);
    expect(once.market!.calls).toHaveLength(1);
    expect(once.habits?.gambling?.urge).toBeGreaterThan(0);
  }
});

it("shows only true facts, and they beat a coin without being certain", () => {
  let right = 0,
    total = 0,
    crowd = 0,
    all = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const s = life(seed);
    for (let age = 20; age < 60; age += 3)
      for (const id of ids.filter((_, i) => i % 5 === age % 5)) {
        const n = nature(s, id, age);
        const list = clues(s, id, age, true);
        for (const c of list)
          expect(items[id][c.way > 0 ? "up" : "down"]).toContain(c.text);
        expect(new Set(list.map((c) => c.text)).size).toBe(list.length);
        const way = lean(s, id, age, true);
        expect(way > 0).toBe(n.facts);
        all++;
        if (n.up) crowd++;
        if (crashed(s, age + 1)) continue;
        total++;
        if (n.up === way > 0) right++;
      }
  }
  expect(right / total).toBeGreaterThan(0.62);
  expect(right / total).toBeLessThan(0.75);
  // Following the crowd up is worse than a coin.
  expect(crowd / all).toBeLessThan(0.5);
});

it("pays for betting against everybody’s home loans only in the year they fall", () => {
  const s = life(7);
  const fall = crashes(s)[0];
  const bet = {
    id: "homes" as const,
    side: -1 as const,
    share: 10,
    stake: 1000,
    lev: 1 as const,
  };
  expect(homesReady(s, fall - 1)).toBe(true);
  expect(outcome(s, { ...bet, age: fall - 1 })).toMatchObject({
    won: true,
    ratio: 30000,
  });
  expect(outcome(s, { ...bet, age: fall - 2 })).toMatchObject({
    won: false,
    ratio: -10000,
  });
  // Borrowing can cost more than the stake, and never without limit.
  for (const id of ids)
    expect(
      outcome(s, { ...bet, id, age: 30, lev: 3 }).ratio,
    ).toBeGreaterThanOrEqual(-25000);
});

it("rings about a debt, and lets you pay, borrow from the wrong person or walk", async () => {
  const s = opened();
  Object.assign(s.market!, { pot: 0, short: 9000 });
  const worth = netWorth(s);
  const called = face(s);
  expect(called.choice?.title).toBe("The margin call");
  const paid = pick(await restore(called), "ev:call:pay");
  expect(netWorth(paid)).toBe(worth);
  expect(paid.market!.short).toBe(0);
  const lent = pick(called, "ev:call:boss");
  expect(lent.habits?.gambling?.owed).toBe(10800);
  const walked = pick(called, "ev:call:walk", "home");
  expect(walked.choice?.text).toContain("nobody will take your bets");
  expect(walked.choice?.options["market:out"]).toBeDefined();
  expect(pick(walked, "out", "end:blown").market!.end).toBe("blown");
  // The menu shows it too, if the birthday was busy.
  expect(pick({ ...called, choice: null }, "home").choice?.title).toBe(
    "The margin call",
  );
});

it("lets invented statements be put right, owned up to or found out", async () => {
  const s = withClients();
  s.market!.deeds.push({ key: "bad", age: s.age });
  const asked = face(s);
  expect(asked.choice?.title).toBe("The statements go out on Friday");
  const fake = pick(asked, "ev:friday:invent");
  expect(fake.market!.hole).toBe(40000);
  expect(
    pick(fake, "home", "out").choice?.options["market:end:quit"],
  ).toBeUndefined();
  const own = pick(fake, "home", "out", "own");
  expect(own.market!.end).toBe("banned");
  expect(own.crime?.case?.kind).toBe("fraud");
  const jailed = act(await restore(own), "crime:law:plead");
  expect(jailed.market!.end).toBe("prison");
  expect(await restore(jailed)).toEqual(jailed);
  // Somebody dies with it still open. The estate pays it back once.
  const dead = structuredClone(fake);
  const worth = netWorth(dead);
  marketEstate(dead);
  expect(netWorth(dead)).toBe(worth - 40000);
  expect(validMarket(dead)).toBe(true);
  // Going somewhere nobody can ring brings it to light.
  const gone = structuredClone(fake);
  gone.dropout = undefined;
  gone.crime = own.crime && {
    ...own.crime,
    case: undefined,
    inside: { from: 18, until: 22, kind: "fraud", conduct: 40 },
  };
  delete gone.crime!.case;
  const found = act(gone, "age");
  expect(found.market!.end).toBe("banned");
  expect(found.market!.clients).toBe(0);
});

it("keeps promises, lies and the person you ruined for later", async () => {
  const s = opened(7, { dating: true });
  Object.assign(s.market!, { pot: 1000, name: 20 });
  s.age = 30;
  let asked = s;
  while (asked.age < 60 && !asked.choice) {
    asked = face({ ...asked, age: asked.age + 1 });
    if (asked.choice?.title !== "The statements") asked.choice = null;
  }
  expect(asked.choice?.title).toBe("The statements");
  const vow = pick(asked, "ev:found:stop");
  vow.market!.calls.push({
    id: "coffee",
    age: vow.age + 1,
    side: 1,
    won: false,
    gain: -100,
  });
  vow.age += 2;
  const again = face(vow);
  expect(again.choice?.title).toBe("The same drawer");
  expect(pick(again, "ev:again:go").dating).toBe(false);
  const closed = pick(again, "ev:again:stop");
  expect(closed.market!.end).toBe("quit");
  closed.market!.deeds.push({ key: "ruined", age: closed.age });
  closed.end = 120;
  closed.age += 21;
  const met = face(closed);
  expect(met.choice?.title).toBe("Somebody you ought to know");
  const sorry = pick(await restore(met), "ev:faced:sorry");
  expect(marketStories(sorry).join(" ")).toContain("said sorry");
  expect(face(sorry).choice?.title).toBe("An old password");
  expect(marketBirthday({ ...met, seed: 42 })).toBeNull();
  expect(marketBirthday({ ...met, missing: undefined })).toBeNull();
});

it("runs a dull fund for eight years and is loved for it", () => {
  let s = withClients(11);
  s = pick(s, "home", "dull");
  expect(
    Object.keys(s.choice!.options).some((k) => k.startsWith("market:see:")),
  ).toBe(false);
  for (let i = 0; i < 8; i++) {
    s = { ...s, choice: null, cash: Math.max(s.cash, 5000) };
    const age = s.age;
    for (let n = 0; s.age === age && n < 20; n++)
      s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
  }
  s.choice = null;
  expect(s.market!.trust).toBeGreaterThan(70);
  s = pick(s, "home", "out", "end:loved");
  expect(marketNotice(s)).toContain("dullest fund");
  expect(storyDetails(s).work.join(" ")).toContain("were loved for it");
  expect(actions(s)["market:home"]).toBeUndefined();
});

it("closes with bets open, survives bankruptcy and rejects damaged files", async () => {
  const s = opened();
  const id = board(s, s.market!)[0];
  const bet = pick(
    s,
    "home",
    "see:" + id,
    `side:${id}:up`,
    `bet:${id}:up:little:3`,
  );
  const worth = netWorth(bet);
  const quit = pick(bet, "out", "end:quit");
  expect(netWorth(quit)).toBe(worth);
  expect(quit.market!.bets).toEqual([]);
  expect(profit(quit.market!)).toBe(0);
  expect(await restore(quit)).toEqual(quit);
  const broke = structuredClone(bet);
  wipeMarket(broke);
  expect(await restore(broke)).toEqual(broke);
  for (const harm of [
    { pot: -1 },
    { pot: 1.5 },
    { rank: 3 },
    { trust: 101 },
    { bets: [{ ...bet.market!.bets[0], stake: 1e9 }] },
    { bets: [{ ...bet.market!.bets[0], id: "gold" }] },
    { end: "loved" },
    { from: 40 },
    { extra: 1 },
  ]) {
    const bad = structuredClone(bet);
    Object.assign(bad.market!, harm);
    expect(validMarket(bad), JSON.stringify(harm)).toBe(false);
  }
});

it("leaves an heir the money once and none of the bets", async () => {
  const s = opened(7, {
    memories: ["child:arrival:30", "child:name:Robin"],
    age: 87,
  });
  Object.assign(s.market!, { pot: 90000, from: 30 });
  let dead: Life = { ...s, cash: 1000 };
  for (let n = 0; dead.age < 88 && n < 30; n++)
    dead = act(dead, dead.choice ? Object.keys(dead.choice.options)[0] : "age");
  expect(dead.age).toBe(88);
  expect(dead.market!.pot).toBe(0);
  expect(dead.log.some((l) => l.text.includes("$90,000 and paid into"))).toBe(
    true,
  );
  expect(await restore(dead)).toEqual(dead);
  const heir = act(dead, "continueChild");
  expect(heir).not.toBe(dead);
  expect(heir.market).toBeUndefined();
  expect(await restore(heir)).toEqual(heir);
});

it("can’t bet from sea or on something that isn’t on offer", () => {
  const s = pick(opened(), "home");
  const missing = ids.find((id) => !board(s, s.market!).includes(id))!;
  expect(act(s, "market:see:" + missing)).toBe(s);
  expect(act(s, "market:end:legend")).toBe(s);
  const away = opened();
  away.sea = { away: away.age } as Life["sea"];
  expect(pick(away, "home").choice?.text).toContain("at sea");
});
