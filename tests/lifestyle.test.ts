import { describe, expect, it } from "vitest";
import { act, actions, monthlyBalance, start, type Life } from "../src/life";
import { promotion, taxOn } from "../src/lifestyle";
import { present, scenes } from "../src/lifestyle/scenes";
import { rung, ladder, styles, validLiving } from "../src/lifestyle/state";
import { statePension } from "../src/lifestyle/wages";
import { exportBackup, readBackup } from "../src/save";
import { movePlace } from "../src/lateLife/state";
import { mixStories, roll } from "../src/storyMix";

function life(seed = 7, age = 30, rest: Partial<Life> = {}) {
  const s = act(mixStories(start(seed, "Jo", 18)), "food");
  return Object.assign(
    s,
    { age, home: "Studio", cash: 9000, end: 88, choice: null },
    rest,
  ) as Life;
}
const pick = (s: Life, ...ids: string[]) => ids.reduce(act, s);
const copy = (s: Life) => JSON.parse(JSON.stringify(s)) as Life;
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));

describe("how you live", () => {
  it("costs more at each level and shows what is left", () => {
    const s = life();
    const left = (id: string) => monthlyBalance(pick(s, "life:style", id));
    expect(left("life:set:scrape") - left("life:set:careful")).toBe(
      styles.careful.cost - styles.scrape.cost,
    );
    expect(actions(s)["life:style"]).toMatch(/How you live · .* · \$/);
  });
  it("follows income until the player chooses, and goes back", () => {
    const poor = life(7, 30, { cash: 0 });
    const rich = life(7, 30, { cash: 0, pay: 14000 });
    const name = (s: Life) => actions(s)["life:style"];
    expect(name(poor)).toContain("Careful");
    expect(name(rich)).toMatch(/Generous|Lavish/);
    const chosen = pick(rich, "life:style", "life:set:scrape");
    expect(chosen.living!.style).toBe("scrape");
    expect(name(chosen)).toContain("Scraping by");
    const back = pick(chosen, "life:style", "life:auto");
    expect(back.living!.style).toBeUndefined();
    expect(name(back)).toBe(name(rich));
  });
  it("won’t let anyone choose staff on a café wage", () => {
    const s = act(life(), "life:style");
    expect(s.choice!.options["life:set:extravagant"]).toBeUndefined();
    expect(act(s, "life:set:extravagant")).toBe(s);
  });
  it("wears people down at the bottom and lifts them higher up", () => {
    const year = (style: "scrape" | "generous") => {
      const s = life(42, 30, { cash: 200000, mood: 60, fitness: 50 });
      s.living!.style = style;
      return act(s, "age");
    };
    const [low, high] = [year("scrape"), year("generous")];
    expect(low.mood).toBeLessThan(high.mood);
    expect(low.cash).toBeGreaterThan(high.cash);
    expect(low.living!.years[0]).toBe(1);
    expect(high.living!.years[3]).toBe(1);
  });
});

describe("borrowing", () => {
  it("lends to someone who would cut back, unless they chose to spend it", () => {
    const s = life(42, 24, { cash: 46000, home: "Family home" });
    s.memories.push("car:licence");
    const van = (x: Life) =>
      act(x, "transport").choice!.options["car:financeVan"];
    expect(van(s)).toBeTruthy();
    s.living!.style = "generous";
    expect(van(s)).toBeUndefined();
  });
});

describe("pay", () => {
  it("takes a bigger share of bigger wages, never of the smallest", () => {
    expect(taxOn(1500)).toBe(0);
    let last = 0;
    for (const gross of [2000, 4000, 8000, 16000, 60000]) {
      const share = taxOn(gross) / gross;
      expect(share).toBeGreaterThan(last);
      expect(share).toBeLessThan(0.5);
      last = share;
    }
  });
  it("keeps a pension between its floor and its cap", () => {
    expect(statePension(0, 40)).toBe(1700);
    expect(statePension(40000, 0)).toBe(3400);
  });
});

describe("promotions", () => {
  const worker = (rank: number, since: number, age: number, skill = 65) => {
    const s = life(7, age, { track: "food", rank, skill });
    s.living!.role = { track: "food", rank, since };
    return s;
  };
  it("asks for years in the role first", () => {
    expect(promotion(worker(0, 20, 21))!.canAsk).toBe(false);
    expect(actions(worker(0, 20, 21)).raise).toBeUndefined();
    expect(promotion(worker(0, 20, 28))!.wait).toBe(0);
    expect(actions(worker(0, 20, 28)).raise).toBeTruthy();
  });
  it("makes early requests and higher ranks harder", () => {
    const odds = (r: number, since: number, age: number) =>
      promotion(worker(r, since, age))!.odds;
    expect(odds(0, 25, 29)).toBeLessThan(odds(0, 20, 29));
    expect(odds(1, 20, 40)).toBeLessThan(odds(0, 20, 40));
  });
  it("keeps the clock running through a reload", () => {
    const s = worker(0, 20, 26);
    expect(promotion(copy(s))).toEqual(promotion(s));
  });
});

describe("debt", () => {
  const owing = (cash: number, seed = 7) => life(seed, 35, { cash, mood: 60 });
  it("charges interest until there is a plan", () => {
    const s = owing(-9000, 42);
    const planned = pick(s, "life:style", "life:debt", "life:owe:plan");
    expect(planned.living!.plan).toBe(40);
    s.living!.style = planned.living!.style = "scrape";
    expect(act(planned, "age").cash - act(s, "age").cash).toBeGreaterThan(400);
  });
  it("is recoverable on a café wage", () => {
    let s = pick(owing(-9000, 42), "life:style", "life:debt", "life:owe:plan");
    for (let i = 0; i < 400 && s.age < 50 && s.cash < 0; i++)
      s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
    expect(s.cash).toBeGreaterThanOrEqual(0);
  });
  it("offers bankruptcy only for a large debt and nothing left to sell", async () => {
    const options = (s: Life) =>
      pick(s, "life:style", "life:debt").choice!.options;
    expect(options(owing(-9000))["life:owe:broke"]).toBeUndefined();
    const deep = owing(-30000);
    expect(options(deep)["life:owe:broke"]).toBeTruthy();
    expect(
      options(Object.assign(owing(-30000), { mortgage: 1000 }))[
        "life:owe:broke"
      ],
    ).toBeUndefined();
    const after = pick(deep, "life:style", "life:debt", "life:owe:broke");
    expect(after.cash).toBe(0);
    expect(after.living!.broke).toBe(35);
    expect((await restore(after)).living).toEqual(after.living);
  });
});

describe("scenes", () => {
  it("gives every answer a result and a valid save", async () => {
    for (const [key, scene] of Object.entries(scenes)) {
      const s = life(9, 40, { cash: 90000 });
      s.dating = true;
      s.people.friend.trust = 50;
      // Scenes with a child need one.
      if (["trip", "pony"].includes(key)) continue;
      s.living!.seen.push(key);
      scene.open?.(s);
      if (key === "payslip") s.living!.cut = { until: 42, hidden: true };
      s.choice = present(s, key);
      for (const id of Object.keys(s.choice.options)) {
        const next = act(s, id);
        expect(next.log.length, id).toBeGreaterThan(s.log.length);
        expect((await restore(next)).cash, id).toBe(next.cash);
      }
    }
  });
  it("never finds seed 42, or a life without a story mix", () => {
    for (const quiet of [life(42), life(11)]) {
      if (quiet.seed !== 42) delete quiet.missing;
      let s = quiet;
      for (let i = 0; i < 600 && s.age < 64; i++) {
        s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
        expect(
          Object.keys(s.choice?.options ?? {}).some((k) =>
            /^life:(ev|owe)/.test(k),
          ),
        ).toBe(false);
      }
      expect(s.living!.seen).toEqual([]);
    }
  });
  it("finds different lives with different trouble", () => {
    const met = new Set<string>();
    for (let seed = 100; seed < 112; seed++) {
      let s = life(seed, 25);
      for (let i = 0; i < 500 && s.age < 60; i++)
        s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
      met.add(s.living!.seen.join());
    }
    expect(met.size).toBeGreaterThan(6);
  });
});

describe("saves", () => {
  it("rejects anything the game couldn’t have written", async () => {
    const bad: ((l: any) => void)[] = [
      (l) => (l.style = "royal"),
      (l) => (l.style = "toString"),
      (l) => l.years.pop(),
      (l) => (l.years[0] = -1),
      (l) => (l.plan = 99),
      (l) => (l.broke = 60),
      (l) => (l.cut = { until: 80 }),
      (l) => (l.seen = ["tab", "tab"]),
      (l) => (l.due = [{ key: "", age: 30 }]),
      (l) => (l.extra = 1),
      (l) => (l.role = { track: "food", rank: 0, since: 50 }),
    ];
    for (const spoil of bad) {
      const s = copy(life());
      expect(validLiving(s)).toBe(true);
      spoil(s.living);
      await expect(restore(s), spoil.toString()).rejects.toThrow();
    }
  });
  it("carries an old life on for 20 years with its old pay and costs", async () => {
    let s = life(42, 30);
    delete s.living;
    const [pay, balance] = [s.pay, monthlyBalance(s)];
    expect(actions(s)["life:style"]).toBeUndefined();
    for (let i = 0; i < 400 && s.age < 50; i++) {
      s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
      expect((await restore(s)).cash).toBe(s.cash);
    }
    expect(s.age).toBe(50);
    expect(s.living).toBeUndefined();
    if (s.home === "Studio" && s.pay === pay)
      expect(monthlyBalance(s)).toBe(balance);
  });
  it("restores every save from random play", async () => {
    for (let seed = 200; seed < 208; seed++) {
      let s = mixStories(start(seed, "Jo", 18));
      for (let i = 0; i < 250 && s.age < s.end; i++) {
        const keys = Object.keys(s.choice?.options ?? actions(s));
        const id =
          // Seed 204 can use both prison activities before the year ends.
          !s.choice && (!keys.length || roll(seed, "a" + i) < 0.4)
            ? "age"
            : keys[Math.floor(roll(seed, "p" + i) * keys.length)];
        const next = act(s, id);
        const back = await restore(next);
        expect(act(back, "age")).toEqual(act(next, "age"));
        s = next;
      }
      expect(rung(s.living!.last ?? "careful")).toBeLessThan(ladder.length);
    }
  }, 60000);
});

it("lets a pension cover a council care home", () => {
  const s = life(7, 80, { end: 95, job: "Retired", pay: 1700, cash: 0 });
  expect(s.living).toBeDefined();
  movePlace(s, "council");
  expect(actions(s)).not.toHaveProperty("life:style");
  expect(monthlyBalance(s)).toBeGreaterThan(0);
});
