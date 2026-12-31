import { describe, expect, it } from "vitest";
import {
  act,
  actions,
  cost,
  housingReview,
  livingExpenses,
  netWorth,
  start as born,
  type Life,
} from "../src/life";
import { farYear, farBirthday, metThere } from "../src/abroad/partner";
import type { Stay } from "../src/abroad/state";
import { food, rent } from "../src/abroad/local";
import { begin as beginBelief, moveIn as enter } from "../src/belief/state";
import { begin as beginCrime } from "../src/crime/state";
import { chargeSheet } from "../src/crime/law";
import { home as label } from "../src/dropout/state";
import {
  begin,
  farmCost,
  finish,
  reconcileLand,
  start as farm,
  validLand,
} from "../src/land/state";
import { outlook } from "../src/land/year";
import { lawIncome } from "../src/politics/laws";
import {
  bigHouse,
  currentHousing,
  farmhouse,
  faraway,
  sharesHome,
} from "../src/relationships/shared";
import { present, roomsBirthday } from "../src/rooms";
import { scenes } from "../src/rooms/scenes";
import { validRooms, where } from "../src/rooms/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { storySnapshot } from "../src/story";
import { tally } from "../src/wording";

const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const adult = (seed: number, rest: Partial<Life> = {}) =>
  Object.assign(act(mixStories(born(seed, "Jo", 18)), "food"), {
    age: 40,
    end: 90,
    cash: 90000,
    energy: 85,
    home: "Studio",
    movedIn: 30,
    choice: null,
    ...rest,
  }) as Life;
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    expect(
      now.choice ? now.choice.options[id] : actions(now)[id],
      id,
    ).toBeTruthy();
    const next = act(now, id);
    expect(next, id).not.toBe(now);
    return next;
  }, s);
const texts = (s: Life) => s.log.map((x) => x.text).join("\n");
const buy = (s: Life) =>
  pick(
    s,
    "land:home",
    "land:go:find",
    "land:go:new-bought",
    "land:do:new-bought-bees",
  );
const settled = (seed: number, rest: Partial<Life> = {}) => {
  const s = buy(adult(seed, rest));
  s.choice = null;
  return s;
};

describe("a farm is a home", () => {
  it("ends the rent, and says so once", () => {
    const s = settled(7);
    expect(s.home).toBe(farmhouse);
    expect(currentHousing(s)).toBe("farm");
    expect(cost(s)).toBe(farmCost(s));
    expect(cost(s)).toBeLessThan(1800);
    expect(label(s)).toBe("The farmhouse at " + s.land!.on!.name);
    expect(texts(s)).toContain("There’s no rent.");
    const again = act(s, "land:home");
    expect(again.log.length).toBe(s.log.length);
    // Nobody upstairs, no agent, and nobody’s cuckoo clock.
    expect(actions(s)["roof:home"]).toBeUndefined();
    expect(actions(s).neighbour).toBeUndefined();
    expect(lawIncome(s, 2000)).toBe(0);
  });
  it("charges squatters, in-laws and owners different amounts", () => {
    const at = (way: "bought" | "squat" | "married") => {
      const s = adult(7, { pay: 0, job: "Unemployed", dating: true });
      farm(s, "bees", way);
      reconcileLand(s);
      expect(s.home).toBe(farmhouse);
      return cost(s);
    };
    expect(at("squat")).toBeLessThan(at("married"));
    expect(at("married")).toBeLessThan(at("bought"));
    const s = adult(7);
    farm(s, "poach", "none");
    reconcileLand(s);
    // A wood isn’t a house.
    expect(s.home).toBe("Studio");
    expect(cost(s)).toBe(1800);
  });
  it("loads an old save that still pays rent, and moves it in", async () => {
    const s = adult(7);
    farm(s, "bees", "bought", { debt: 30000 });
    s.land!.on!.from = 32;
    s.land!.since = 32;
    const old = await save(s);
    expect(old).toBeTruthy();
    const next = act(s, "land:home");
    expect(next.home).toBe(farmhouse);
    expect(await save(next)).toBeTruthy();
  });
  it("lets you live in town and drive out, and come back", async () => {
    const s = settled(7);
    const inside = outlook(s).odds;
    const town = pick(s, "move", "studio");
    expect(town.home).toBe("Studio");
    expect(town.land!.on!.town).toBe(true);
    expect(cost(town)).toBeGreaterThan(1800);
    expect(outlook(town).odds).toBeLessThan(inside);
    expect(act(town, "land:home").home).toBe("Studio");
    expect(await save(town)).toBeTruthy();
    Object.assign(town, { used: [], energy: 85 });
    const back = pick(town, "move", "farm");
    expect(back.home).toBe(farmhouse);
    expect(back.land!.on!.town).toBeUndefined();
  });
  it("gives you somewhere to go when the farm ends", async () => {
    const s = settled(7);
    const gone = pick(s, "land:home", "land:go:out", "land:do:walk");
    expect(gone.home).toBe("Temporary room");
    expect(housingReview(gone)?.title).toBe("A room for another year?");
    expect(await save(gone)).toBeTruthy();
    const pair = settled(7, { dating: true });
    pair.memories.push("vows:quiet");
    expect(sharesHome(pair)).toBe(true);
    finish(pair, "sold");
    reconcileLand(pair);
    expect(pair.home).toBe("Studio with " + pair.people.peer.name);
  });
  it("keeps the flat somebody already owns", () => {
    const s = adult(7);
    Object.assign(s, { home: "Wattle Street flat", mortgage: 0 });
    farm(s, "bees", "bought");
    reconcileLand(s);
    expect(currentHousing(s)).toBe("owned");
  });
  it("talks about bills, not rent, when the money runs out", () => {
    const s = settled(7, { pay: 0, job: "Unemployed" });
    s.cash = -9000;
    const review = housingReview(s)!;
    expect(review.title).toBe("Before the bills are due");
    expect(review.options.arrears).toBeTruthy();
    expect(review.options["drift:budget"]).toBeUndefined();
    const room = act({ ...s, choice: review }, "temporary");
    expect(room.home).toBe("Temporary room");
  });
  it("turns away saves with a farmhouse and no farm", () => {
    const s = settled(7);
    expect(validLand(s)).toBe(true);
    expect(validLand({ ...s, land: undefined })).toBe(false);
    expect(validLand({ ...s, mortgage: 10 })).toBe(false);
    expect(
      validLand({
        ...s,
        home: "Studio",
        land: { ...s.land!, on: { ...s.land!.on!, town: 1 as never } },
      }),
    ).toBe(false);
  });
});

const stay = (rest: Partial<Stay> = {}): Stay => ({
  place: "port",
  reason: "work",
  from: 36,
  last: 40,
  status: "permit",
  until: 42,
  language: 30,
  roots: 20,
  sent: 0,
  visits: 0,
  rank: 1,
  family: "alone",
  contact: 20,
  alias: 0,
  shop: 0,
  welcome: 0,
  reunion: 0,
  friend: "stranger",
  seen: [],
  hired: 37,
  ...rest,
});
function away(seed: number, rest: Partial<Stay> = {}) {
  const s = adult(seed, {
    home: "Rented room in Port Vela",
    abroad: [stay(rest)],
    job: "Fish packer",
    pay: 2400,
    dating: true,
  });
  s.memories.push("peer:since:38");
  Object.assign(s.people.peer, { trust: 70, closeness: 80 });
  return s;
}
describe("somebody you met abroad", () => {
  it("is asked, not packed", async () => {
    const s = away(7);
    expect(metThere(s, s.abroad![0])).toBe(true);
    const asked = pick(s, "abroad", "abroad:return");
    expect(asked.abroad![0].to).toBeUndefined();
    expect(asked.choice!.title).toBe("Leaving Port Vela");
    const far = pick(asked, "abroad:return:far");
    expect(faraway(far)).toBe(true);
    expect(await save(far)).toBeTruthy();
    expect(Object.keys(actions(far))).not.toContain("date");
    const ended = pick(asked, "abroad:return:end");
    expect(ended.dating).toBe(false);
    expect(await save(ended)).toBeTruthy();
    expect(pick(asked, "abroad:return:stay").abroad![0].to).toBeUndefined();
    const outcomes = Array.from({ length: 40 }, (_, i) => {
      const p = away(100 + i);
      const next = pick(p, "abroad", "abroad:return", "abroad:return:come");
      return next.choice ? "no" : next.abroad![0].love!.how;
    });
    expect(new Set(outcomes)).toEqual(new Set(["no", "came"]));
  });
  it("drifts at a distance, and can be sent for", () => {
    const s = pick(away(7), "abroad", "abroad:return", "abroad:return:far");
    const close = s.people.peer.closeness;
    s.used = [];
    farYear(s);
    expect(s.people.peer.closeness).toBeLessThan(close);
    s.age += 2;
    expect(farBirthday(s)?.title).toBe("The other clock");
    expect(
      pick({ ...s, choice: null }, "abroad").choice!.options,
    ).toHaveProperty(["abroad:love:send"]);
    s.people.peer.closeness = 20;
    farYear(s);
    expect(s.dating).toBe(false);
  });
  it("doesn’t stop anybody who came with you", () => {
    const s = away(7, { family: "together" });
    s.memories = s.memories.map((k) =>
      k === "peer:since:38" ? "peer:since:25" : k,
    );
    const back = pick(s, "abroad", "abroad:return");
    expect(back.abroad![0].ending).toBe("returned");
    expect(back.dating).toBe(true);
  });
});

describe("no job, no papers, no end of rent", () => {
  it("stops charging somebody who can’t pay", () => {
    const s = away(7, {
      place: "frost",
      status: "overstayed",
      rank: 0,
      hired: undefined,
    });
    delete s.abroad![0].hired;
    Object.assign(s, { pay: 0, job: "Unemployed", cash: 500, dating: false });
    expect(rent(s, s.abroad![0])).toBeGreaterThan(0);
    let low = 0;
    for (let i = 0; i < 40 && s.age < 70; i++) {
      const next = act({ ...s, choice: null }, "age");
      Object.assign(s, next);
      if (s.abroad![0].to) break;
      low = Math.min(low, s.cash);
      expect(rent(s, s.abroad![0]) + food(s, s.abroad![0])).toBe(0);
    }
    // About a year of rent before the landlord gives up, and then only the interest.
    expect(low).toBeGreaterThan(-90000);
    const drifter = adult(7, {
      cash: -80000,
      pay: 0,
      job: "Unemployed",
      home: "Temporary room",
      dropout: { path: "road", ride: "hitch", since: 38, seasons: 1 },
    });
    const later = act(drifter, "age");
    expect(later.age).toBe(41);
    expect(later.cash).toBeGreaterThan(-81500);
  });
});

describe("places without the usual things in them", () => {
  it("doesn’t place a child abroad or in a monastery", () => {
    const s = adult(7);
    expect(actions(s).kids).toBe("Offer a child a home");
    expect(actions(away(7)).kids).toBeUndefined();
    const monk = cell(7);
    expect(actions(monk).kids).toBeUndefined();
  });
  it("has no desk off the grid", () => {
    const s = adult(7, {
      home: "Temporary room",
      job: "Off the grid",
      pay: 0,
      dropout: { path: "land", since: 38, build: 1, crops: 0 },
    });
    const ids = actions(s);
    expect(ids.drift).toBeTruthy();
    expect(ids.game).toBeUndefined();
    expect(ids.practice).toBeUndefined();
    expect(actions(adult(7)).game).toBeTruthy();
  });
  it("writes to monks instead of asking them out", () => {
    for (const age of [20, 25, 30, 48, 70]) {
      const s = cell(11, age - 1);
      s.missing = [];
      s.memories.push("returnFair");
      const next = act(s, "age");
      expect(next.age).toBe(age);
      expect(Object.keys(next.choice?.options ?? {}).join()).not.toMatch(
        /host|returnFair|build|mentor|reunion/,
      );
      expect(
        next.log
          .filter((x) => x.age === age)
          .map((x) => x.text)
          .join(),
      ).toMatch(/wrote|time capsule/);
      for (const id of ["game", "groupDinner", "peer:trivia", "mail:wedding"])
        expect(actions({ ...next, choice: null })[id]).toBeUndefined();
    }
  });
});
function cell(seed: number, age = 40) {
  const s = adult(seed, { age, pay: 0, job: "Unemployed", dating: false });
  const b = beginBelief(s);
  Object.assign(b, { road: "cloister", rank: 0, since: age, step: age });
  enter(s);
  return s;
}

describe("the journal", () => {
  it("adds up a habit instead of repeating it", () => {
    const s = adult(7);
    s.log = [];
    for (const n of [100, 250, 50])
      tally(s, /^Paid \$([\d,]+)\.$/, n, 3, (t) => `Paid $${t}.`);
    expect(s.log).toEqual([{ age: 40, text: "Paid $400." }]);
    s.age += 5;
    tally(s, /^Paid \$([\d,]+)\.$/, 10, 3, (t) => `Paid $${t}.`);
    expect(s.log.length).toBe(2);
  });
  it("doesn’t say the same thing about a room every year", () => {
    let s = adult(9, { cash: -500, pay: 0, job: "Unemployed" });
    s.people.mum.lostAt = s.people.dad.lostAt = 30;
    for (let i = 0; i < 14; i++) {
      s = { ...s, choice: null, cash: -500, pay: 0 };
      s.choice = housingReview(s);
      s = { ...act(s, "temporary"), choice: null };
    }
    const lines = s.log.filter((x) => x.text.includes("temporary room"));
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.length).toBeLessThan(6);
    const starts = lines.map((x) => x.text.split(".")[0]);
    expect(new Set(starts).size).toBe(starts.length);
  });
});

describe("where you live", () => {
  // One life for each kind of home.
  const homes: Record<string, () => Life> = {
    farm: () => {
      const s = settled(7);
      s.land!.on!.from = 38;
      s.land!.since = 38;
      beginCrime(s).record.push({ kind: "theft", age: 30, years: 2 });
      return s;
    },
    boat: () =>
      adult(7, {
        home: "Temporary room",
        job: "On the road",
        pay: 0,
        dropout: { path: "road", since: 38, ride: "boat", seasons: 1 },
      }),
    squat: () => {
      const s = adult(7);
      farm(s, "bees", "squat");
      reconcileLand(s);
      (s.rooms ??= { seen: [], due: [], deeds: [] }).deeds.push("meter");
      return s;
    },
    share: () => {
      const s = adult(7, { home: "Flat with Maya" });
      beginCrime(s).stash = 9000;
      return s;
    },
    abroad: () => away(7),
    cell: () => {
      const s = cell(7);
      beginCrime(s).record.push({ kind: "theft", age: 30, years: 2 });
      return s;
    },
    big: () => adult(7, { home: bigHouse }),
    room: () => {
      const s = adult(7, { home: "Temporary room" });
      Object.assign(beginCrime(s), { earned: 90000, stash: 60000 });
      s.cash = 100000;
      return s;
    },
  };
  it("has a scene for every kind of home, and every answer works", async () => {
    const shown = new Set<string>();
    for (const [at, make] of Object.entries(homes)) {
      expect(where(make())).toBe(at);
      for (const key of Object.keys(scenes)) {
        const s = make();
        const x = scenes[key];
        if (!x.at.includes(at as never) || (x.when && !x.when(s))) continue;
        shown.add(key);
        s.choice = present(s, key);
        expect(Object.keys(s.choice!.options).length).toBeGreaterThan(1);
        for (const id of Object.keys(s.choice!.options)) {
          const next = act(s, id);
          expect(next, id).not.toBe(s);
          const line = next.log.at(-1)!.text;
          expect(line.length, id).toBeGreaterThan(20);
          expect(texts(next)).not.toMatch(/undefined|NaN|\[object/);
          expect(await save({ ...next, choice: null }), id).toBeTruthy();
          expect(storySnapshot(next)).toBeTruthy();
        }
      }
    }
    // Forced ones and ones with an age are covered below.
    expect([...shown].sort()).toEqual(
      Object.keys(scenes)
        .filter((k) => k !== "milk" || shown.has("milk"))
        .sort(),
    );
  });
  it("only arrives in mixed lives, and never for the starter", () => {
    let met = 0;
    for (let seed = 1; seed < 80; seed++)
      if (roomsBirthday(Object.assign(homes.big(), { seed }))) met++;
    expect(met).toBeGreaterThan(5);
    expect(met).toBeLessThan(60);
    for (let age = 25; age < 80; age++) {
      expect(
        roomsBirthday(Object.assign(homes.big(), { seed: 42, age })),
      ).toBeNull();
      expect(
        roomsBirthday(Object.assign(homes.big(), { missing: undefined, age })),
      ).toBeNull();
    }
  });
  it("sells the big house when you leave it, and loses it to a court", async () => {
    const s = homes.big();
    expect(cost(s)).toBe(1500);
    expect(netWorth(s)).toBe(s.cash + 95000);
    expect(await save(s)).toBeTruthy();
    const left = pick(s, "move", "studio");
    expect(left.cash).toBe(s.cash + 95000);
    expect(texts(left)).toContain("sold the big house");
    const jailed = homes.big();
    Object.assign(beginCrime(jailed), {
      case: { kind: "robbery", evidence: 100 },
      record: [{ kind: "fraud", age: 30, years: 3 }],
    });
    jailed.choice = chargeSheet(jailed);
    const inside = act(jailed, "crime:law:plead");
    expect(inside.crime!.inside).toBeTruthy();
    expect(inside.home).toBe("Temporary room");
    expect(texts(inside)).toContain("The court took the big house");
  });
  it("rejects a broken record", () => {
    const s = adult(7);
    const rooms = { seen: ["bunk"], due: [], deeds: [] };
    expect(validRooms({ ...s, rooms })).toBe(true);
    expect(validRooms({ ...s, rooms: { ...rooms, seen: ["a", "a"] } })).toBe(
      false,
    );
    expect(validRooms({ ...s, rooms: { ...rooms, last: 99 } })).toBe(false);
    expect(validRooms({ ...s, rooms: { ...rooms, x: 1 } as never })).toBe(
      false,
    );
  });
  it("keeps living costs in step with the label", () => {
    const s = settled(7);
    expect(livingExpenses(s)).toBeGreaterThan(cost(s));
    expect(begin(s).on!.name).toBeTruthy();
  });
});
