import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { canPen, penBirthday } from "../src/pen";
import { answerScene, present, ready } from "../src/pen/events";
import { penYear } from "../src/pen/index";
import { scenes } from "../src/pen/scenes";
import {
  begin,
  subjects,
  validPen,
  yesOdds,
  type About,
  type Book,
} from "../src/pen/state";
import { penObituary, penStories } from "../src/pen/story";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

const clear = (s: Life): Life => ({
  ...s,
  choice: null,
  energy: 95,
  used: [],
});
const life = (seed = 7, age = 30): Life => {
  const s = clear(act(mixStories(start(seed, "Jo", 18)), "food"));
  return { ...s, age, end: 92, cash: 60000 };
};
const writer = (age = 30, seed = 7): Life => {
  const s = life(seed, age);
  s.books = {
    catalogue: [{ genre: "mystery", year: 18, deal: "print", copies: 400 }],
    due: 0,
    earned: 900 + (age > 18 ? 800 : 0),
  };
  s.pen = { ...begin(s), from: 18, name: 30 };
  return s;
};
const published = (
  s: Life,
  about: About,
  truth = true,
  out = s.age - 1,
): Book => ({
  about,
  ...(about === "peer" ? { who: s.people.peer.name } : {}),
  truth,
  began: Math.max(18, out - 3),
  out,
  quality: 75,
  sold: 4000,
});
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));

it("opens after a first short book and leaves old saves alone", async () => {
  expect(actions(life())["pen:home"]).toBeUndefined();
  const s = writer();
  delete s.pen;
  expect(validPen(s)).toBe(true);
  const open = act(s, "pen:home");
  expect(open.pen!.from).toBe(30);
  expect((await restore(open)).pen).toEqual(open.pen);
  expect(canPen({ ...s, age: 17 })).toBe(false);
});

it("writes a true book about a friend over years, and sells it", async () => {
  let s = act(writer(), "pen:home");
  s = act(s, "pen:about:friend");
  expect(s.choice!.options["pen:start:friend:true"]).toBeDefined();
  // A reload on the question keeps it answerable.
  s = act(await restore(s), "pen:start:friend:true");
  expect(s.pen!.work!.truth).toBe(true);
  expect(s.choice!.options["pen:send"]).toBeUndefined();
  s = act(s, "pen:write");
  expect(s.choice!.options["pen:write"]).toBeUndefined();
  while (s.pen!.work && s.age < 60) {
    s = { ...clear(s), age: s.age + 1 };
    s = act(s, "pen:home");
    if (s.pen!.work!.pages < 90) s = act(s, "pen:write");
    else if (s.pen!.work!.depth < 50) s = act(s, "pen:look");
    if (s.choice!.options["pen:send"] && s.pen!.work!.depth >= 50)
      s = act(s, "pen:send");
    expect(validPen(s)).toBe(true);
  }
  expect(s.pen!.books).toHaveLength(1);
  expect(s.pen!.books[0].sold).toBeGreaterThan(500);
  // Nobody can be written about twice.
  s = act(clear(s), "pen:home");
  expect(s.choice!.options["pen:about:friend"]).toBeUndefined();
  expect((await restore(s)).pen).toEqual(s.pen);
});

it("drops an idea quietly, so a year can’t fill with burnt books", () => {
  let s = act(writer(), "pen:home");
  for (const about of ["fog", "murder", "fog"]) {
    s = act(s, "pen:about:" + about);
    expect(s.choice!.options["pen:burn"]).toBeUndefined();
    expect(s.choice!.options["pen:drawer"]).toBeUndefined();
    s = act(s, "pen:drop");
  }
  expect(s.pen!.work).toBeUndefined();
  expect(s.log.some((l) => l.text.startsWith("You started"))).toBe(false);
  expect(s.pen!.burnt).toBe(0);
  expect(validPen(s)).toBe(true);
});

it("only offers people you have, and rewards finding things out", () => {
  const s = writer();
  s.dating = false;
  expect(act(s, "pen:home").choice!.options["pen:about:peer"]).toBeUndefined();
  expect(act(s, "pen:start:friend:true")).toBe(s);
  const base = {
    about: "friend" as const,
    began: 28,
    truth: false,
    pages: 100,
    depth: 0,
    no: 0,
  };
  expect(yesOdds(s, { ...base, depth: 50 })).toBeGreaterThan(
    yesOdds(s, base) + 20,
  );
  expect(yesOdds(s, { ...base, truth: true })).toBeGreaterThan(
    yesOdds(s, base),
  );
});

it("lets you print it yourself after two refusals, shelve it or burn it", () => {
  const s = writer();
  s.pen!.work = {
    about: "fog",
    truth: false,
    began: 27,
    pages: 70,
    depth: 5,
    no: 1,
  };
  expect(act(s, "pen:home").choice!.options["pen:self"]).toBeUndefined();
  s.pen!.work.no = 2;
  const open = act(s, "pen:home");
  expect(act(open, "pen:self").pen!.books[0].self).toBe(true);
  expect(act(open, "pen:burn").pen!.burnt).toBe(1);
  const shut = act(open, "pen:drawer");
  expect(shut.pen!.drawer!.shut).toBe(30);
  expect(shut.choice!.options["pen:about:fog"]).toBeUndefined();
  expect(penObituary(shut)).toContain("takeaway menus");
  expect([open, shut].every(validPen)).toBe(true);
});

// Puts a life where a scene can happen, including whatever led to it.
function reach(key: string, seed: number): Life | null {
  const abouts = Object.keys(subjects) as About[];
  for (const age of [40, 45, 58, 74])
    for (const truth of [true, false])
      for (const nerve of [60, 10]) {
        const s = writer(age, seed);
        const q = s.pen!;
        q.nerve = nerve;
        q.ghosts = 1;
        s.dating = seed % 2 === 0;
        const chain: string[] = [];
        for (let k = scenes[key].after; k; k = scenes[k.key].after)
          chain.unshift(k.key);
        const ages: number[] = [];
        let at = age;
        for (const k of [key, ...[...chain].reverse()]) {
          ages.unshift(at);
          at -= scenes[k].after?.years ?? 0;
        }
        if (ages[0] < 22) continue;
        chain.forEach((k, i) => {
          const link = scenes[chain[i + 1] ?? key].after!;
          q.deeds.push({
            key: k,
            age: ages[i],
            answer: link.answers?.[0] ?? seed % 2,
            ...(link.won === undefined ? {} : { won: link.won }),
          });
        });
        q.drawer = {
          about: "murder",
          truth: false,
          began: age - 15,
          pages: 50,
          depth: 10,
          no: 0,
          shut: age - 12,
        };
        q.work = {
          about: "fog",
          truth: false,
          began: age - 2,
          pages: 50,
          depth: 10,
          no: 0,
        };
        if (["fog", "caretaker", "rail"].includes(key)) {
          delete q.work;
          delete q.drawer;
        }
        for (const about of abouts)
          if (about !== q.work?.about && about !== q.drawer?.about)
            q.books.push(
              published(s, about, truth && !["fog", "murder"].includes(about)),
            );
        if (ready(s, key)) return s;
        if (key === "ex") {
          const b = q.books.find((e) => e.about === "peer")!;
          b.who = "Ngaio";
          if (ready(s, key)) return s;
        }
        if (key === "cold") {
          s.memories.push("peer:lost:" + (age - 1));
          s.dating = false;
          if (ready(s, key)) return s;
        }
      }
  return null;
}
const linked = ["lyric", "nose", "paws", "self"];

it("plays every answer of every scene, keeps it valid and never leaves a dead end", () => {
  const missed: string[] = [];
  for (const key of Object.keys(scenes)) {
    let seen = 0;
    for (let seed = 1; seed < 40 && seen < 4; seed++) {
      const s = reach(key, seed);
      if (!s) continue;
      seen++;
      expect(validPen(s), key).toBe(true);
      const { answers } = scenes[key].scene(s, s.pen!);
      for (let n = 0; n < answers.length; n++) {
        const t = structuredClone(s);
        const id = `pen:ev:${key}:${n}`;
        expect(answerScene(t, id), key + n).toBe(true);
        expect(validPen(t), key + n).toBe(true);
        expect(answerScene(t, id)).toBe(false);
        expect(t.log.at(-1)!.text).not.toMatch(/undefined|NaN|\$\{/);
      }
      // Nobody is ever stuck, however poor or tired.
      const poor = present({ ...s, cash: -500, energy: 0 }, key)!;
      expect(Object.keys(poor.options).length, key).toBeGreaterThan(0);
      expect(poor.text, key).not.toMatch(/undefined|NaN|\$\{/);
      expect(poor.text.split(" ").length, key).toBeLessThan(75);
    }
    if (!seen) missed.push(key);
  }
  expect(missed.sort()).toEqual(linked);
});

it("runs into a band, acting and a pet", () => {
  const s = reach("train", 8)!;
  s.band = {} as Life["band"];
  s.acting = {} as Life["acting"];
  s.pets = [
    { kind: "cat", arrival: 35, lastYear: 48, visits: 0, familyDay: false },
  ];
  for (const key of ["lyric", "self", "paws"])
    expect(
      answerScene(structuredClone(s), `pen:ev:${key}:0`) ||
        present(s, key)?.options[`pen:ev:${key}:0`],
      key,
    ).toBeTruthy();
});

it("knows who has died, left or changed", () => {
  const s = writer(45, 8);
  s.dating = true;
  const lost = s.people.mum.lostAt;
  s.pen!.books = [published(s, "mum"), published(s, "peer")];
  expect(ready(s, "parent")).toBe(true);
  expect(ready(s, "margins")).toBe(false);
  expect(ready(s, "peer")).toBe(true);
  expect(ready(s, "ex")).toBe(false);
  const later = { ...structuredClone(s), age: lost + 1 };
  expect(ready(later, "parent")).toBe(false);
  expect(present(later, "margins")!.text).toContain("receipts");
  later.pen!.books[0].out = lost;
  later.pen!.books[0].began = lost;
  expect(present(later, "margins")!.text).toContain("before you’d finished");
  const other = structuredClone(s);
  other.people.peer.name = "Ngaio";
  expect(ready(other, "peer")).toBe(false);
  expect(present(other, "ex")!.text).toContain(s.people.peer.name);
  const widow = structuredClone(s);
  widow.memories.push("peer:lost:44");
  widow.dating = false;
  expect(ready(widow, "ex")).toBe(false);
  expect(ready(widow, "cold")).toBe(true);
});

it("takes a book back out of the drawer, and swaps it with the one on the desk", () => {
  const s = reach("drawer", 8)!;
  const { about } = s.pen!.drawer!;
  const desk = s.pen!.work!.about;
  answerScene(s, "pen:ev:drawer:0");
  expect(s.pen!.work!.about).toBe(about);
  expect(s.pen!.drawer!.about).toBe(desk);
  const bare = reach("drawer", 8)!;
  bare.pen!.work!.pages = 0;
  answerScene(bare, "pen:ev:drawer:0");
  expect(bare.pen!.drawer).toBeUndefined();
  expect(validPen(bare)).toBe(true);
  expect(validPen(s)).toBe(true);
});

it("answers a gamble the same way after a reload, and lists the books", async () => {
  const s = reach("prize", 8)!;
  s.choice = present(s, "prize");
  const back = await restore(s);
  const now = act(s, "pen:ev:prize:0");
  expect(act(back, "pen:ev:prize:0").pen).toEqual(now.pen);
  expect(penStories(now).join(" ")).toContain("sold");
});

it("rejects saves that could not have happened", () => {
  const ok = (change: (q: NonNullable<Life["pen"]>, s: Life) => void) => {
    const s = writer();
    change(s.pen!, s);
    return validPen(s);
  };
  expect(ok(() => {})).toBe(true);
  expect(ok((q) => (q.nerve = 101))).toBe(false);
  expect(ok((q, s) => q.books.push(published(s, "fog", true)))).toBe(false);
  expect(
    ok((q, s) => q.books.push(published(s, "mum"), published(s, "mum"))),
  ).toBe(false);
  expect(ok((q) => q.deeds.push({ key: "pell", age: 27, answer: 0 }))).toBe(
    false,
  );
});

it("begins by itself, and keeps quiet in the fixed first life and near the end", () => {
  const s = writer(19);
  delete s.pen;
  penYear(s);
  expect(s.pen!.from).toBe(19);
  const t = reach("string", 8)!;
  expect(penBirthday(t)).not.toBeNull();
  expect(penBirthday({ ...t, seed: 42 })).toBeNull();
  expect(penBirthday({ ...t, end: t.age + 1 })).toBeNull();
});
