import { describe, expect, it } from "vitest";
import { careers } from "../src/careers";
import { act, actions, start, type Life } from "../src/life";
import { promotion } from "../src/lifestyle";
import { exportBackup, readBackup } from "../src/save";
import { isBranch } from "../src/service/state";
import { mixStories } from "../src/storyMix";
import { storyDetails } from "../src/story";
import { aims, begin, onJob, ways, who } from "../src/working/state";
import { goals, works } from "../src/working/aims";
import { fits, present, stories } from "../src/working/events";
import { newsKeys } from "../src/working/year";

const tracks = Object.keys(careers).filter((t) => !isBranch(t));
function life(seed = 7, age = 34, track = "food", rest: Partial<Life> = {}) {
  const s = act(mixStories(start(seed, "Jo", 18)), "food");
  const rank = track === "tech" || track === "trade" ? 1 : 0;
  const [job, pay] = careers[track][rank];
  Object.assign(
    s,
    { age, track, rank, job, pay, home: "Studio", cash: 90000, end: 88 },
    { energy: 100, choice: null, used: [] },
    rest,
  );
  begin(s);
  return s as Life;
}
const pick = (s: Life, ...ids: string[]) => ids.reduce(act, s);
const text = (s: Life) => s.log.map((x) => x.text).join("\n");
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const show = (s: Life, key: string) =>
  Object.assign(s, { choice: present(s, key) }) as Life;
// A life standing where a story can happen.
function placed(key: string, track: string, seed = 7) {
  const story = stories()[key];
  const s = life(seed, 40, track);
  const w = s.working!;
  w.served = 12;
  // Someone from an earlier job, who may turn up again.
  w.people.push({
    ...who(s, "boss")!,
    name: "Dora Finch",
    from: 25,
    now: "behind",
  });
  w.people.push({
    ...w.people.at(-1)!,
    role: "kid",
    name: "Ivo Lark",
    now: seed === 8 ? "here" : "behind",
  });
  if (story.at === "idle") Object.assign(s, { job: "Unemployed", pay: 0 });
  if (story.at === "after")
    Object.assign(s, { age: 74, job: "Retired", pay: 2000 });
  if (story.rank) {
    s.rank = story.rank;
    [s.job, s.pay] = careers[track][s.rank];
  }
  return s;
}

describe("choosing how to work", () => {
  it("offers every way of working and moves the odds of a promotion", () => {
    const s = life();
    expect(actions(s).working).toBe("Your working life");
    const menu = act(s, "working");
    expect(menu.choice!.text).toContain("is your boss");
    const list = act(menu, "work:ways").choice!.options;
    for (const way of Object.keys(ways))
      expect(list["work:way:" + way]).toBeTruthy();
    const odds = (way: string) =>
      promotion(
        Object.assign(pick(s, "working", "work:ways", "work:way:" + way), {
          living: { ...s.living!, role: { track: "food", rank: 0, since: 20 } },
        }),
      )!.odds;
    expect(odds("snake")).toBeGreaterThan(odds("craft"));
    expect(odds("coaster")).toBeLessThan(odds("craft"));
  });
  it("lets each way change a year at work", () => {
    const year = (way: string) => {
      const s = life(42);
      s.working!.way = way as never;
      s.working!.since = s.age;
      return act(s, "age");
    };
    expect(year("craft").skill).toBeGreaterThan(year("climber").skill);
    expect(year("workaholic").energy).toBeLessThan(year("coaster").energy);
    expect(year("snake").working!.standing).toBeGreaterThan(
      year("union").working!.standing,
    );
  });
  it("gives students and apprentices time to find the kettle", () => {
    const s = life();
    Object.assign(s, {
      track: "trade",
      rank: 0,
      job: "Apprentice electrician",
    });
    expect(actions(s).working).toBeUndefined();
  });
});

describe("something to go after", () => {
  it("ends every aim both ways, in every career", () => {
    for (const track of tracks)
      for (const kind of aims.filter((k) => k !== "nothing")) {
        const seen = new Set<string>();
        for (let seed = 1; seed < 60 && seen.size < 2; seed++) {
          let s = life(seed, 34, track);
          s.working!.aim = { kind, since: 30, steps: 2, slips: 2 };
          s = pick(s, "working", "work:push");
          expect(s.working!.aim).toBeUndefined();
          const won = !!s.choice;
          seen.add(won ? "won" : "lost");
          if (won)
            expect(Object.keys(s.choice!.options).length).toBe(
              kind === "mutiny" ? 2 : 3,
            );
          else expect(s.working!.deeds.at(-1)!.key).toBe(kind + ":lost");
        }
        expect([track, kind, seen.size]).toEqual([track, kind, 2]);
      }
  });
  it("needs a year between deciding and doing, and one push a year", () => {
    let s = pick(life(), "working", "work:aims", "work:aim:great");
    expect(s.working!.aim).toMatchObject({ kind: "great", steps: 0 });
    expect(act(s, "working").choice!.options["work:push"]).toBeUndefined();
    s.age++;
    s = pick(s, "working", "work:push");
    expect(s.energy).toBe(80);
    expect(act(s, "working").choice!.options["work:push"]).toBeUndefined();
  });
  it("gives the corner office a promotion and a walkout a price", () => {
    const s = life(7, 34, "finance");
    const up = act(show(s, "aim-corner"), "work:ev:aim-corner:shut");
    expect([up.rank, up.job]).toEqual([1, "Budget analyst"]);
    const out = act(show(s, "aim-walkout"), "work:ev:aim-walkout:full");
    expect(out.job).toBe("Unemployed");
    expect(out.working!.black).toBe(37);
    expect(act(out, "apply").job).toBe("Unemployed");
  });
  it("can do nothing for ten years, unless somebody looks", () => {
    const ends = new Set<string>();
    for (let seed = 1; seed < 40 && ends.size < 2; seed++) {
      let s = pick(life(seed), "working", "work:aims", "work:aim:nothing");
      for (let i = 0; i < 12 && s.working?.aim; i++) {
        s = act(s, "age");
        const title = s.choice?.title;
        if (title === "What do you do here?") ends.add("caught");
        if (title === "Ten years of nothing") ends.add("won");
        if (ends.has("won") || title === "What do you do here?") break;
        s.choice = null;
      }
    }
    expect(ends).toEqual(new Set(["caught", "won"]));
  });
});

describe("without a job", () => {
  const out = (rest: Partial<Life> = {}) => {
    const s = life(7, 34, "finance", { rank: 2, ...rest });
    [s.job, s.pay] = careers.finance[s.rank];
    return pick(s, "working", "work:quit", "work:quit:yes");
  };
  it("asks before it takes your notice, and then stops the pay", () => {
    const s = out();
    expect([s.job, s.pay]).toEqual(["Unemployed", 0]);
    expect(s.working!.out).toEqual({ since: 34, how: "quit" });
    expect(actions(s).working).toBe("Out of work");
  });
  it("has several ways back", () => {
    const s = out({ skill: 20 });
    const bottom = pick(s, "working", "work:bottom");
    expect([bottom.job, bottom.rank]).toEqual(["Finance assistant", 0]);
    expect(who(bottom, "boss")).toBeTruthy();
    const odd = pick(s, "working", "work:odd");
    expect(odd.cash - s.cash).toBe(1800);
    for (const p of s.working!.people) p.bond = 100;
    const rung = [1, 2, 3, 4, 5, 6].map((seed) =>
      pick({ ...structuredClone(s), seed }, "working", "work:ring"),
    );
    const vouched = rung.find((x) => x.working!.word === 34)!;
    expect(act(vouched, "apply").job).toBe("Finance manager");
  });
  it("shuts the trade’s doors, and leaves a window open", () => {
    const s = out();
    s.working!.black = 37;
    expect(act(s, "apply").job).toBe("Unemployed");
    const alias = pick(s, "working", "work:alias");
    expect(alias.working!.due.some((d) => d.key === "found-out")).toBe(true);
    const back = act(alias, "apply");
    expect(back.job).toBe("Finance manager");
    expect(show(back, "found-out").choice!.title).toBe("Your middle name");
  });
});

describe("every scene", () => {
  it("has five or more that belong to each career", () => {
    for (const track of tracks) {
      const own = Object.values(stories()).filter((x) => x.track === track);
      expect([track, own.length >= 5]).toEqual([track, true]);
      expect(works[track]).toBeTruthy();
    }
    const shared = Object.values(stories()).filter(
      (x) => !x.track && !x.at && !x.forced,
    );
    expect(shared.length).toBeGreaterThan(25);
  });
  it("gives an answer to every question, in every career", async () => {
    const bad: string[] = [];
    const saves: Life[] = [];
    let answers = 0;
    for (const [key, story] of Object.entries(stories()))
      for (const track of story.track ? [story.track] : tracks)
        for (const seed of [3, 8, 21])
          for (const tired of [false, true]) {
            // These two are about the person at home.
            if (["dinner", "pretending"].includes(key) && seed !== 8) continue;
            const s = placed(key, track, seed);
            // Half of them live with somebody, and half have nobody to train.
            if (seed === 8) s.dating = true;
            if (seed === 21) {
              s.rank = 2;
              [s.job, s.pay] =
                story.at === "idle" || story.at === "after"
                  ? [s.job, s.pay]
                  : careers[track][2];
            }
            if (tired) s.energy = 0;
            s.choice = present(s, key);
            const { title, text: body, options } = s.choice!;
            const words = title + body + Object.values(options).join();
            if (/undefined|NaN|MATE|RIVAL|BOSS|KID|\bnull\b/.test(words))
              bad.push(`${key}: ${words}`);
            if (!Object.keys(options).length) bad.push(`${key}: no way out`);
            for (const id of Object.keys(options)) {
              const next = act(s, id);
              answers++;
              const said = next.log.slice(s.log.length);
              if (next === s || !said.length) bad.push(id);
              if (
                /undefined|NaN|MATE|RIVAL|BOSS|KID/.test(
                  said.map((x) => x.text).join(),
                )
              )
                bad.push(`${id}: ${said[0].text}`);
              if (next.choice) bad.push(`${id}: asked again`);
              if (seed === 8 && track === (story.track ?? "law"))
                saves.push(next);
            }
          }
    expect(bad).toEqual([]);
    expect(answers).toBeGreaterThan(5000);
    const failed: string[] = [];
    for (const s of saves)
      await restore(s).then(
        (r) => expect(r).toEqual(s),
        () => failed.push(s.log.at(-1)!.text),
      );
    expect(failed).toEqual([]);
  }, 60_000);
  it("only promises scenes and news that exist", () => {
    const missing = new Set<string>();
    for (const [key, story] of Object.entries(stories())) {
      const s = placed(key, story.track ?? "law", 8);
      s.dating = true;
      for (const id of Object.keys(present(s, key)!.options))
        for (let seed = 0; seed < 8; seed++) {
          const next = act(show({ ...structuredClone(s), seed }, key), id);
          for (const d of next.working!.due)
            if (!newsKeys.includes(d.key) && !stories()[d.key]?.forced)
              missing.add(d.key);
        }
    }
    expect([...missing]).toEqual([]);
  });
  it("remembers earlier answers", () => {
    const s = life(7, 40, "education");
    s.working!.deeds.push({ key: "ed:kept", age: 30, name: "Kasper Dunn" });
    s.working!.due.push({ key: "n:kasper", age: 41 });
    expect(text(act(s, "age"))).toContain("The sleeve was slightly burnt.");
  });
});

describe("saving", () => {
  it("restores a working life and rejects a broken one", async () => {
    let s = pick(life(), "working", "work:ways", "work:way:saint");
    s = pick(s, "working", "work:aims", "work:aim:feud");
    expect(await restore(s)).toEqual(s);
    const old = life();
    delete old.working;
    expect(await restore(old)).toEqual(old);
    const breaks: ((w: any) => void)[] = [
      (w) => (w.way = "wizard"),
      (w) => delete w.since,
      (w) => (w.years.saint = -1),
      (w) => (w.standing = 101),
      (w) => (w.spark = 1.5),
      (w) => (w.track = "police"),
      (w) => (w.people[0].now = "asleep"),
      (w) => (w.people[1].role = w.people[0].role),
      (w) => (w.people[0].bond = 140),
      (w) => (w.aim.kind = "revenge"),
      (w) => (w.aim.slips = 9),
      (w) => (w.black = 99),
      (w) => (w.out = { since: 30, how: "eaten" }),
      (w) => (w.due = [{ key: "", age: 40 }]),
      (w) => (w.deeds = [{ key: "x", age: 90 }]),
      (w) => (w.seen = ["party", "party"]),
      (w) => (w.extra = true),
    ];
    for (const [i, wreck] of breaks.entries()) {
      const bad = structuredClone(s);
      wreck(bad.working);
      const result = await restore(bad).then(
        () => "accepted",
        () => "refused",
      );
      expect([i, result]).toEqual([i, "refused"]);
    }
  });
  it("leaves the shared starter life and lives without a story mix alone", () => {
    for (const first of [mixStories(start(42, "Jo", 18)), start(9, "Jo", 18)]) {
      let s = act(first, "food");
      for (let i = 0; i < 30; i++) {
        s = act(s, "age");
        s = s.choice ? act(s, Object.keys(s.choice.options)[0]) : s;
      }
      expect(s.working).toBeUndefined();
    }
  });
});

const styles = ["quiet", "climber", "coaster", "craft", "snake", "union"];
function play(seed: number, style: string) {
  let s = act(
    mixStories(start(seed, "Jo", 18)),
    ["food", "tech", "trade"][seed % 3],
  );
  const work: number[] = [];
  const keys = new Set<string>();
  let years = 0;
  for (let guard = 0; s.age < 70 && s.age < s.end && guard < 900; guard++) {
    if (s.choice) {
      const ids = Object.keys(s.choice.options);
      if (ids[0].startsWith("work:ev:")) {
        work.push(s.age);
        keys.add(ids[0].split(":")[2]);
      }
      const next = act(s, ids[(seed + s.age) % ids.length]);
      s = next === s ? { ...s, choice: null } : next;
      continue;
    }
    const o = actions(s);
    if (o.apply && !s.used.includes("apply")) {
      s = act(s, "apply");
      if (s.job !== "Unemployed") continue;
    }
    if (o.working && style !== "quiet" && !s.used.includes("tried")) {
      s.used.push("tried");
      const w = s.working;
      if (onJob(s) && w?.way !== style) {
        s = pick(s, "working", "work:ways", "work:way:" + style);
      } else if (onJob(s)) {
        s = act(s, "working");
        const next = ["work:push", "work:aims", "work:close"].find(
          (id) => s.choice!.options[id],
        )!;
        s = act(s, next);
        if (next === "work:aims")
          s = act(s, Object.keys(s.choice!.options)[seed % 2]);
      }
      continue;
    }
    if (o.raise && !s.used.includes("raise")) {
      s = act(s, "raise");
      continue;
    }
    if (onJob(s) && s.age >= 21) years++;
    const next = act(s, "age");
    if (next === s) break;
    s = next;
  }
  return { s, work, years, keys };
}
describe("two hundred working lives", () => {
  it("keeps the pace, varies the scenes and lets things go wrong", async () => {
    const all = styles.flatMap((style) =>
      Array.from({ length: 36 }, (_, i) => ({
        style,
        ...play(100 + i, style),
      })),
    );
    expect(all.length).toBeGreaterThanOrEqual(200);
    const deeds = (r: (typeof all)[number]) =>
      r.s.working?.deeds.map((d) => d.key) ?? [];
    for (const r of all) expect(new Set(r.work).size).toBe(r.work.length);
    const active = all.filter((r) => r.years >= 25);
    const pace =
      active.reduce((n, r) => n + r.years, 0) /
      active.reduce((n, r) => n + r.work.length, 0);
    const seen = new Set(all.flatMap((r) => [...r.keys]));
    const table = styles.map((style) => {
      const mine = all.filter((r) => r.style === style);
      const share = (test: (r: (typeof all)[number]) => boolean) =>
        Math.round((mine.filter(test).length / mine.length) * 100);
      return {
        style,
        scenes: +(
          mine.reduce((n, r) => n + r.work.length, 0) / mine.length
        ).toFixed(1),
        top: share((r) => r.s.rank >= 3),
        rank: +(mine.reduce((n, r) => n + r.s.rank, 0) / mine.length).toFixed(
          2,
        ),
        jobless: share((r) => (r.s.working?.idle ?? 0) > 0),
        won: share((r) =>
          deeds(r).some((k) =>
            /^(?!.*:lost)(feud|great|corner|mutiny|exit|walkout|nothing):/.test(
              k,
            ),
          ),
        ),
        lost: share((r) => deeds(r).some((k) => k.endsWith(":lost"))),
      };
    });
    console.table(table);
    console.log({
      pace: +pace.toFixed(2),
      active: active.length,
      scenes: seen.size,
    });
    expect(pace).toBeGreaterThan(1.5);
    expect(pace).toBeLessThan(3);
    expect(seen.size).toBeGreaterThan(70);
    const by = (style: string) => table.find((x) => x.style === style)!;
    expect(by("climber").rank).toBeGreaterThan(by("coaster").rank);
    expect(table.some((x) => x.won > 20)).toBe(true);
    expect(table.some((x) => x.lost > 5)).toBe(true);
    expect(table.every((x) => x.jobless > 0)).toBe(true);
    const orders = all
      .filter((r) => r.style === "quiet")
      .map((r) => [...r.keys].slice(0, 4).join());
    expect(new Set(orders).size).toBeGreaterThan(30);
    for (const r of all.filter((_, i) => i % 6 === 0))
      expect(await restore(r.s)).toEqual(r.s);
    const told = all.filter((r) => r.style === "craft");
    expect(
      told.some((r) =>
        JSON.stringify(storyDetails(r.s)).includes("the backs of things"),
      ),
    ).toBe(true);
  }, 90_000);
  it("restores every save through random careers", async () => {
    let rng = 17;
    const roll = (n: number) => (rng = (rng * 48271) % 2147483647) % n;
    for (let seed = 500; seed < 506; seed++) {
      let s = act(
        mixStories(start(seed, "Jo", 18)),
        ["food", "tech"][seed % 2],
      );
      for (let i = 0; i < 110 && s.age < s.end; i++) {
        const ids = Object.keys(s.choice?.options ?? actions(s));
        const mine = ids.filter((id) => id.startsWith("work"));
        const id =
          mine.length && roll(2)
            ? mine[roll(mine.length)]
            : s.choice
              ? ids[roll(ids.length)]
              : roll(3)
                ? "age"
                : ids[roll(ids.length)];
        s = act(s, id);
        expect(await restore(s)).toEqual(s);
      }
    }
  }, 60_000);
});

it("names a goal, its steps and its price for every aim", () => {
  for (const kind of aims) expect(goals[kind].help).toBeDefined();
  expect(fits(life(), stories().party)).toBeTypeOf("boolean");
});
