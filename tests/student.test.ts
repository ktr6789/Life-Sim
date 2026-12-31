import { describe, expect, it } from "vitest";
import { act, actions, careerPath, start, type Life } from "../src/life";
import { begin as beginCrime } from "../src/crime/state";
import { obituary } from "../src/lateLife/funeral";
import { begin as beginLate } from "../src/lateLife/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { storySnapshot } from "../src/story";
import {
  answer,
  context,
  fits,
  present,
  stories,
  studentBirthday,
} from "../src/student/events";
import { kinds, type Kind } from "../src/student/people";
import {
  begin,
  chance,
  deed,
  did,
  enter,
  firstOdds,
  later,
  studying,
  who,
  type Deed,
} from "../src/student/state";
import { studentFacts, studentStories } from "../src/student/story";

const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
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
const year = (s: Life) => act({ ...s, choice: null }, "age");
const fresh = (seed: number) => mixStories(start(seed, "Jo", 18));
const engineer = (seed = 7) => act(fresh(seed), "tech");
// A nurse in the making, part-time, at any age.
function nurse(seed = 7, age = 30, rest: Partial<Life> = {}) {
  const s = act(fresh(seed), "food");
  Object.assign(s, { age, cash: 20000, home: "Studio", end: 90 }, rest);
  return pick(s, "university", "uni:nursing", "uni:pay");
}
const noAppoint = () => undefined;

describe("being a student", () => {
  it("starts by itself at 18, and not at all for anybody else", () => {
    const s = year(engineer());
    expect(s.student?.on).toEqual({ track: "tech", from: 18 });
    expect(s.student!.people.map((p) => p.role)).toEqual([
      "mate",
      "other",
      "tutor",
      "rival",
    ]);
    let other = act(fresh(7), "food");
    for (let i = 0; i < 12; i++) other = year(other);
    expect(other.student).toBeUndefined();
    // The shared starter life and old saves are left in peace.
    expect(
      year(act(mixStories(start(42, "Jo", 18)), "tech")).choice,
    ).toBeNull();
    let old = act(start(7, "Jo", 18), "tech");
    for (let i = 0; i < 6; i++) old = year(old);
    expect(old.student).toBeUndefined();
  });

  it("reuses the course, its fees and its job", () => {
    let s = act(fresh(9), "food");
    expect(actions(s).student).toBe("Go to university");
    s = pick(s, "student", "quadCourse", "uni:nursing", "uni:borrow");
    expect(s.degree?.credits).toBe(1);
    expect(s.tuitionDebt).toBe(2400);
    s = pick(s, "student", "quad:go:kind", "quad:do:kind-swot");
    expect(actions(s).student).toContain("The swot");
    s = year(s);
    expect(s.student!.kinds.swot).toBe(1);
    expect(s.student!.years).toBe(1);
    for (let i = 0; i < 2; i++) {
      s = pick(
        { ...s, choice: null, energy: 85, cash: 9000 },
        "university",
        "uni:pay",
      );
      s = year(s);
    }
    expect(s.student!.past).toHaveLength(1);
    expect(["first", "second", "third"]).toContain(s.student!.past[0].how);
    expect(
      act({ ...s, choice: null }, "university").choice?.options["uni:take"],
    ).toBeTruthy();
  });

  it("ends an engineering course once, with the class its odds gave", () => {
    let firsts = 0;
    let hoped = 0;
    for (let seed = 1; seed <= 300; seed++) {
      let s = engineer(seed);
      while (s.age < 21) s = year(s);
      s = act({ ...s, choice: null }, "student");
      s.student!.mark = 40 + (seed % 5) * 10;
      delete s.student!.kind;
      const settled = structuredClone(s.student!);
      settled.mark = Math.round(settled.mark + (54 - settled.mark) / 4);
      hoped += firstOdds(settled) / 100;
      s = year(s);
      expect(s.job).toBe("Junior developer");
      if (s.student!.past[0].how === "first") firsts++;
    }
    expect(Math.abs(firsts - hoped)).toBeLessThan(30);
  });

  it("changes each year with the kind of student", () => {
    const after = (kind: Kind | "none") => {
      let s = engineer(11);
      s = pick(s, "student");
      s =
        kind === "none"
          ? act(s, "quad:back")
          : pick(s, "quad:go:kind", "quad:do:kind-" + kind);
      for (let i = 0; i < 3; i++) s = year(s);
      return s;
    };
    const mark = (k: Kind) => after(k).student!.mark;
    expect(mark("swot")).toBeGreaterThan(mark("party") + 25);
    expect(after("party").student!.name).toBeGreaterThan(
      after("ghost").student!.name + 30,
    );
    expect(after("cheat").student!.trouble).toBeGreaterThan(30);
    expect(after("hustler").cash).toBeGreaterThan(after("none").cash + 3000);
    // Nobody’s a mature student at nineteen.
    expect(
      pick(engineer(), "student", "quad:go:kind").choice!.options[
        "quad:do:kind-mature"
      ],
    ).toBeUndefined();
  });

  it("charges for a room, and puts what’s missing on the loan", () => {
    const s = pick(engineer(), "student", "quad:go:digs", "quad:do:digs-halls");
    const home = year(
      structuredClone({
        ...s,
        student: { ...s.student!, digs: "home" as const },
      }),
    );
    const halls = year({ ...s });
    expect(home.cash - halls.cash).toBe(2400);
    const poor = year({ ...structuredClone(s), cash: -200 });
    expect(poor.tuitionDebt! % 600).toBe(0);
    expect(poor.tuitionDebt).toBeGreaterThan(0);
  });

  it("lends, pays for shifts and stops at a limit", () => {
    let s = pick(engineer(), "student", "quad:go:money", "quad:do:loan");
    expect([s.cash, s.tuitionDebt]).toEqual([3600, 1200]);
    s = pick(s, "student", "quad:go:money", "quad:do:bar");
    expect([s.cash, s.energy]).toEqual([4500, 65]);
    expect(
      pick(s, "student", "quad:go:money").choice!.options["quad:do:loan"],
    ).toBeUndefined();
    s = { ...s, used: [], tuitionDebt: 12000 };
    expect(
      pick(s, "student", "quad:go:money").choice!.options["quad:do:loan"],
    ).toBeUndefined();
  });

  it("lets you walk out, and come back at fifty", () => {
    let s = pick(engineer(), "student", "quad:go:quit", "quad:do:quit");
    expect(s.job).toBe("Barista");
    expect(careerPath(s)).toEqual(["Engineering student", "Barista"]);
    expect(s.student!.past[0].how).toBe("dropped");
    expect(studying(s)).toBe(false);
    const rival = who(s, "rival")!.name;
    s = { ...s, age: 50, used: [], energy: 85, cash: 9000, home: "Studio" };
    s = pick(s, "student", "quadCourse", "uni:nursing", "uni:pay", "student");
    expect(s.student!.round).toBe(2);
    s = pick(s, "quad:go:kind", "quad:do:kind-mature");
    expect(s.student!.kind).toBe("mature");
    // In some lives the rival is the one teaching.
    const back = Array.from({ length: 20 }, (_, i) => {
      const x = pick(
        engineer(i + 1),
        "student",
        "quad:do:quit".replace("do", "go"),
        "quad:do:quit",
      );
      return pick(
        { ...x, age: 50, used: [], energy: 85, cash: 9000 },
        "university",
        "uni:nursing",
        "uni:pay",
        "student",
      );
    });
    const met = back.filter((x) => who(x, "tutor")!.was);
    expect(met.length).toBeGreaterThan(4);
    expect(met.length).toBeLessThan(19);
    expect(who(met[0], "tutor")!.was).toBe(
      met[0].student!.people.find((p) => p.role === "rival")!.name,
    );
    expect(rival).toBeTruthy();
  });

  it("notices when a course is left in the usual place", () => {
    let s = pick(nurse(), "student", "quad:back");
    s = pick(s, "university", "uni:withdraw");
    s = year(s);
    expect(s.student!.on).toBeUndefined();
    expect(s.student!.past[0]).toMatchObject({
      track: "nursing",
      how: "dropped",
    });
  });
});

describe("going after something", () => {
  // The number on the button is the chance of it working.
  const measure = (
    make: (seed: number) => Life,
    id: string,
    won: (s: Life) => boolean,
  ) => {
    let wins = 0;
    let hoped = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const s = make(seed);
      const label = s.choice!.options[id];
      hoped += Number(label.match(/(\d+)%/)![1]) / 100;
      if (won(act(s, id))) wins++;
    }
    expect([id, Math.abs(wins - hoped) < 40]).toEqual([id, true]);
  };
  // The same first week, under different stars. Building each life from birth would take minutes.
  const template = pick(engineer(1), "student", "quad:back");
  const aiming =
    (kind: "first" | "union" | "sit" | "racket", steps = 0) =>
    (seed: number) => {
      const s = structuredClone(template);
      s.seed = seed;
      s.student!.aim = { kind, since: 18, steps, slips: 0 };
      return pick(s, "student", "quad:go:aims");
    };
  it("shows honest odds for every push", () => {
    const steps = (s: Life) => s.student!.aim?.steps ?? 0;
    measure(aiming("first"), "quad:do:push", (s) => steps(s) === 1);
    measure(aiming("union"), "quad:do:push", (s) => steps(s) === 1);
    measure(aiming("sit"), "quad:do:push", (s) => steps(s) === 1);
    measure(aiming("union", 3), "quad:do:stand", (s) => !!did(s, "president"));
    measure(aiming("sit", 3), "quad:do:storm", (s) => !!did(s, "occupied"));
    measure(
      aiming("racket", 4),
      "quad:do:push",
      (s) => !s.student!.due.some((d) => d.key === "hearing"),
    );
  });
  it("brings the office the year after a doubled essay, and can throw you out", () => {
    const ends = new Set<string>();
    for (let seed = 1; seed < 80; seed++) {
      let s = act(aiming("racket", 5)(seed), "quad:do:push");
      if (!s.student!.due.length) continue;
      s = year(s);
      expect(s.choice?.title).toBe("Room 101B");
      const next = act(s, "quad:ev:hearing:deny");
      ends.add(studying(next) ? "stayed" : "out");
      if (!studying(next)) {
        expect(next.job).toBe("Barista");
        expect(next.student!.past.at(-1)!.how).toBe("expelled");
        expect(storySnapshot(next).text).toContain("thrown out of engineering");
      }
    }
    expect(ends).toEqual(new Set(["stayed", "out"]));
  });
  it("keeps an expelled nurse out of nursing for a while", () => {
    const s = pick(nurse(), "student", "quad:back");
    begin(s).trouble = 100;
    const out = Array.from({ length: 30 }, (_, i) => {
      const x = structuredClone(s);
      x.seed = i + 1;
      x.choice = present(x, "hearing");
      return act(x, "quad:ev:hearing:deny");
    }).find((x) => !x.degree)!;
    expect(out.student!.shut).toEqual({ track: "nursing", until: 35 });
    const offers = (age: number) =>
      act({ ...out, age, used: [], choice: null }, "university").choice!
        .options;
    expect(offers(32)["uni:nursing"]).toBeUndefined();
    expect(offers(35)["uni:nursing"]).toBeTruthy();
  });
  it("keeps the essay business going after you leave, until a newspaper orders one", () => {
    let s: Life = { ...aiming("racket", 8)(5), choice: null };
    s = pick(s, "student", "quad:go:quit", "quad:do:quit");
    expect(s.student!.aim?.kind).toBe("racket");
    const seen = new Set<boolean>();
    for (let age = 22; age < 60; age++) {
      const x = { ...structuredClone(s), age, used: [], energy: 85 };
      seen.add(
        !!did(
          pick(x, "student", "quad:go:aims", "quad:do:push"),
          "racket exposed",
        ),
      );
    }
    expect(seen.size).toBe(2);
  });
  it("runs from a degree to a doctorate, a lectureship and a chair", () => {
    let done = 0;
    const took: number[] = [];
    for (let seed = 1; seed <= 40; seed++) {
      let s = engineer(seed);
      while (s.age < 24) s = year(s);
      Object.assign(s, { choice: null, cash: 20000, energy: 85 });
      s = pick(s, "student", "quad:do:doctor");
      const from = s.age;
      while (s.student!.doc && s.age < 45) {
        s = year(s);
        Object.assign(s, { choice: null, energy: 85, cash: 20000 });
        if (!s.student!.doc) break;
        s = act(s, "student");
        s = act(
          s,
          s.choice!.options["quad:do:viva"] ? "quad:do:viva" : "quad:do:write",
        );
        s.choice = null;
      }
      if (!s.student!.doctor) continue;
      done++;
      took.push(s.age - from);
      while (s.track !== "academic" && s.age < 60) {
        s = act({ ...s, choice: null, energy: 85, used: [] }, "student");
        s = act(s, "quad:do:teach");
        if (s.track !== "academic") s = year(s);
      }
      expect(s.job).toBe("Associate lecturer");
      expect(studentStories(s).join(" ")).toContain("doctorate");
    }
    expect(done).toBeGreaterThan(15);
    const mean = took.reduce((a, b) => a + b, 0) / took.length;
    expect(mean).toBeGreaterThan(5);
    expect(mean).toBeLessThan(11);
  });
});

// Every scene, put in front of somebody it could happen to.
const past: Record<string, string[]> = {
  blamed: ["blamed"],
  door: ["sat outside"],
  novel: ["horse novel"],
  ashes: ["copied"],
  reunion: ["swore"],
  loomis: ["loomis"],
  service: ["saved service"],
  thirty: ["won sit-in"],
  minister: ["minister"],
  software: ["got off"],
};
// Building a life takes far longer than reading a scene, so each is built once and copied.
const built = new Map<string, Life>();
function setting(key: string, seed: number): Life {
  const id = key + seed;
  if (!built.has(id)) built.set(id, build(key, seed));
  return structuredClone(built.get(id)!);
}
function build(key: string, seed: number): Life {
  const x = stories()[key];
  const at =
    x.forced && !["hearing", "president", "occupation"].includes(key)
      ? "after"
      : (x.at ?? "term");
  let s: Life;
  if (at === "term") {
    s =
      x.kind === "mature" || key === "revenge"
        ? nurse(seed, 50)
        : pick(engineer(seed), "student", "quad:back");
    enter(s);
  } else {
    s = pick(engineer(seed), "student", "quad:back");
    while (s.age < 22) s = year(s);
    deed(s, "lived:house");
  }
  const st = begin(s);
  if (key === "home") s.home = "Family home";
  if (key === "revenge")
    Object.assign(who(s, "tutor")!, {
      name: "Professor Cribb",
      was: "Evadne Cribb",
    });
  if (x.kind) st.kind = x.kind;
  if (x.digs) st.digs = x.digs.at(-1)!;
  if (key === "customer")
    st.aim = { kind: "racket", since: s.age, steps: 2, slips: 0 };
  if (at === "doctor") {
    s.age = 34;
    st.doc = { from: 27, done: 2, doubt: 30, topic: seed % 8 };
    s.dating = true;
  }
  if (at === "after") {
    s.age = 52;
    s.dating = seed % 2 === 0;
    if (key === "honorary") st.past[0].how = seed % 2 ? "expelled" : "dropped";
    for (const k of past[key] ?? []) deed(s, k, "Oonagh");
  }
  for (const p of st.people) p.bond = 50;
  st.mark = 60;
  s.nsfw = true;
  Object.assign(s, { choice: null, energy: 85, mood: 60, end: 90 });
  s.cash = key === "honorary" ? 200000 : key === "skint" ? 500 : 9000;
  return s;
}

describe("every scene", () => {
  const all = Object.keys(stories());
  it("has enough of them, with something for each kind", () => {
    expect(all.length).toBeGreaterThanOrEqual(65);
    for (const kind of Object.keys(kinds))
      expect(
        Object.values(stories()).filter((x) => x.kind === kind).length,
      ).toBeGreaterThan(1);
  });
  it("can happen, always has a free answer, and saves whatever you say", async () => {
    const odd: string[] = [];
    const saves: Life[] = [];
    for (const key of all)
      for (const seed of [3, 8]) {
        const s = setting(key, seed);
        if (key === "freshers") {
          s.raising ??= undefined;
          s.memories.push("child:arrival:32", "child:name:Wren");
        }
        if (!fits(s, stories()[key])) odd.push("never fits: " + key);
        const shown = present(s, key)!;
        const text =
          shown.title + shown.text + Object.values(shown.options).join();
        if (/undefined|NaN|\[object|null/.test(text)) odd.push(key + " text");
        const broke = present(
          { ...structuredClone(s), cash: -500, energy: 0 },
          key,
        )!;
        if (!Object.keys(broke.options).length)
          odd.push("nothing free: " + key);
        if (Object.keys(shown.options).length < 2)
          odd.push("one answer: " + key);
        s.choice = shown;
        for (const id of Object.keys(shown.options)) {
          const next = act(s, id);
          if (next === s) odd.push("dead answer: " + id);
          const line = next.log
            .slice(s.log.length)
            .map((x) => x.text)
            .join(" ");
          if (!line || /undefined|NaN|\[object/.test(line))
            odd.push("line: " + id);
          saves.push(next);
        }
      }
    expect(odd).toEqual([]);
    for (const s of saves) expect((await save(s)).student).toEqual(s.student);
  });
  it("shows the odds it uses", () => {
    let wins = 0;
    let hoped = 0;
    let n = 0;
    for (const key of all) {
      for (let seed = 1; seed <= 24; seed++) {
        const s = setting(key, (seed % 3) + 1);
        if (key === "freshers") continue;
        s.seed = seed * 31;
        const { answers } = stories()[key].scene(context(s));
        for (const [id, x] of Object.entries(answers)) {
          if (x.odds === undefined || x.label === null) continue;
          const label = present(s, key)!.options[`quad:ev:${key}:${id}`];
          expect(label).toContain(x.odds + "%");
          const next = structuredClone(s);
          answer(next, key, id, noAppoint);
          const lines = next.log.map((l) => l.text);
          const good = lines.includes(x.good[1]);
          expect(good || lines.includes(x.bad![1])).toBe(true);
          expect(good).toBe(chance(s, `bet:${key}:${id}`) * 100 < x.odds);
          wins += Number(good);
          hoped += x.odds / 100;
          n++;
        }
      }
    }
    expect(n).toBeGreaterThan(400);
    expect(Math.abs(wins - hoped) / n).toBeLessThan(0.06);
  });
  it("comes back for you decades later", () => {
    let s = setting("dark", 5);
    s.choice = present(s, "dark");
    s = act(s, "quad:ev:dark:sit");
    const h = did(s, "sat outside")!.name!;
    expect(s.student!.due).toEqual([{ key: "door", age: s.age + 26 }]);
    s.age += 26;
    s.used = [];
    const choice = studentBirthday(s)!;
    expect(choice.title).toBe("Riboflavin");
    s = act({ ...s, choice }, "quad:ev:door:visit");
    beginLate(Object.assign(s, { age: 70 }));
    expect(obituary(s)).toContain(`${h}, a doctor`);
    expect(storySnapshot(s).text).toContain("cereal packet");
  });
});

describe("the rest of a life", () => {
  const callback = (s: Life) => {
    s.student!.due = [];
    later(s, "tree", 0);
    return studentBirthday(s);
  };
  it("stays away from prison, the road, a locked gate and other countries", () => {
    const s = pick(engineer(), "student", "quad:back");
    expect(callback(structuredClone(s))).toBeTruthy();
    const inside = structuredClone(s);
    beginCrime(inside).inside = {
      from: 18,
      until: 22,
      kind: "burglary",
      conduct: 50,
    };
    const road = {
      ...structuredClone(s),
      age: 30,
      dropout: { path: "road", since: 29, ride: "hitch" },
    } as unknown as Life;
    const gate = {
      ...structuredClone(s),
      belief: {
        live: true,
        road: "cloister",
        full: true,
        seen: [],
        due: [],
        deeds: [],
      },
    } as unknown as Life;
    for (const x of [inside, road, gate]) {
      expect(callback(x)).toBeNull();
      expect(studying(x)).toBe(false);
      expect(act({ ...x, choice: null }, "student")).toEqual({
        ...x,
        choice: null,
      });
    }
  });
  it("ends quietly when another life takes over", () => {
    let s = pick(engineer(), "student", "quad:back");
    s = { ...s, age: 19, cash: 5000 };
    s = pick(s, "service");
    expect(s.choice).toBeTruthy();
    // Any other job will do.
    s = { ...s, choice: null, track: "army", job: "Army recruit", pay: 3100 };
    const next = structuredClone(s);
    next.used = [];
    expect(studying(next)).toBe(false);
    const after = year({ ...next, track: "food", job: "Barista" });
    expect(after.student!.past[0].how).toBe("dropped");
  });
  it("won’t rent a room to somebody with small children", () => {
    const s = nurse(7, 34);
    s.memories.push("child:arrival:32", "child:name:Wren");
    const page = pick(s, "student", "quad:go:digs").choice!;
    expect(Object.keys(page.options)).toEqual(["quad:go:home"]);
  });
  it("keeps adult scenes behind the setting", () => {
    const s = setting("wall", 3);
    expect(fits(s, stories().wall)).toBe(true);
    s.nsfw = false;
    expect(fits(s, stories().wall)).toBe(false);
  });
  it("loads old saves and rejects broken ones", async () => {
    const old = act(start(7, "Jo", 18), "food");
    expect((await save(old)).student).toBeUndefined();
    const s = pick(engineer(), "student", "quad:back");
    expect((await save(s)).student).toEqual(s.student);
    const broken: ((s: Life) => void)[] = [
      (x) => (x.student!.mark = 101),
      (x) => (x.student!.kind = "rower" as Kind),
      (x) => (x.student!.people = []),
      (x) => (x.student!.digs = "tent" as "home"),
      (x) => (x.student!.deeds = [{ key: "egg", age: 90 } as Deed]),
      (x) => (x.student!.doc = { from: 18, done: 9, doubt: 0, topic: 0 }),
      (x) => (x.student!.on!.track = "alchemy" as "law"),
      (x) => Object.assign(x.student!, { extra: 1 }),
    ];
    for (const spoil of broken) {
      const bad = structuredClone(s);
      spoil(bad);
      await expect(save(bad)).rejects.toThrow();
    }
  });
  it("writes at most two sentences for the paper", () => {
    const s = setting("thirty", 4);
    for (const key of ["president", "won sit-in", "doctor", "stripped"])
      deed(s, key, "handrails");
    expect(studentFacts(s)).toHaveLength(2);
  });
});

it("only offers what you’ve the energy for after going out to look", () => {
  let found = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const s = pick(engineer(seed), "student");
    // Enough to go out and look, and then not enough for the biggest answers.
    const next = act({ ...s, energy: 25 }, "quad:do:out");
    const ids = Object.keys(next.choice?.options ?? {});
    if (!ids[0]?.startsWith("quad:ev:")) continue;
    found++;
    for (const id of ids) expect(act(next, id), id).not.toBe(next);
  }
  expect(found).toBeGreaterThan(20);
});
