import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { mixStories, yearRoll, roll } from "../src/storyMix";
import { exportBackup, readBackup } from "../src/save";
import { pressBirthday, pressYear, canPress } from "../src/press";
import { candidates } from "../src/press/features";
import { begin as family } from "../src/raising/state";
import { begin as late } from "../src/lateLife/state";
import {
  events,
  features,
  run,
  type Ending,
  validPress,
  wrong,
  type Desk,
} from "../src/press/state";
import { leads, substantiated } from "../src/press/leads";
import { briefs } from "../src/press/briefs";
import { pressNotice, pressStories } from "../src/press/story";
const life = (seed = 7): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  energy: 95,
  end: 88,
  cash: 6000,
  choice: null,
  used: [],
});
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));
function pick(s: Life, ...ids: string[]) {
  for (const key of ids) {
    const next = act(s, "newsroom:" + key);
    expect(next !== s, key + " " + s.choice?.title).toBe(true);
    expect(validPress(next), key).toBe(true);
    s = next;
  }
  return s;
}
const join = (seed = 7) => pick(life(seed), "home", "join:local");
const later = (s: Life, age = s.age + 1): Life => ({
  ...s,
  age,
  energy: 95,
  choice: null,
});
it("says how a career ended in plain words", () => {
  const s = act(start(77, "Jo", 18), "food");
  s.choice = null;
  s.energy = 85;
  const over = act(
    act(act(s, "newsroom:home"), "newsroom:join:blog"),
    "newsroom:home",
  );
  expect(act(over, "newsroom:retired").log.at(-1)!.text).toBe(
    "You turned in your last piece of copy.",
  );
});
it("starts at 18, spends before building options and restores a pending print decision", async () => {
  const s = life();
  expect(actions({ ...s, age: 17 })["newsroom:home"]).toBeUndefined();
  expect(actions(s)["newsroom:home"]).toBe("Reporter");
  expect(validPress(await restore(s))).toBe(true);
  let a = pick(
    { ...join(), energy: 15, cash: 600 },
    "home",
    "take:0",
    "tape",
    "yes",
  );
  expect(a.energy).toBe(11);
  expect(a.cash).toBe(0);
  expect(a.choice?.options["newsroom:print:crusade"]).toBeUndefined();
  expect(await restore(a)).toEqual(a);
  a = pick(await restore(a), "back", "close");
  expect(pick(a, "home").choice?.options["newsroom:checked"]).toBeUndefined();
  const b = pick(later(a), "home", "checked");
  expect(b.choice?.text).toContain(
    substantiated(b, 0) ? leads[0].yes : leads[0].no,
  );
  expect(await restore(b)).toEqual(b);
});
it("offers the different routes in and charges only once for a weekly", async () => {
  const s = life();
  for (const [desk, history] of Object.entries({
    blog: {},
    tip: {},
    student: { track: "tech", rank: 0, job: "Engineering student" },
    police: { service: { branch: "police", left: 19, past: [] } },
    spy: { spy: { end: "retired" } },
    prison: { crime: { record: [{ kind: "theft", age: 18, years: 0 }] } },
  })) {
    const started = pick(
      { ...s, age: 25, ...history } as Life,
      "home",
      "join:" + desk,
    );
    expect(started.press?.desk).toBe(desk);
  }
  const weekly = pick(later(join()), "home", "move:independent");
  expect(weekly.cash).toBe(3000);
  expect(
    pick(weekly, "home").choice?.options["newsroom:move:independent"],
  ).toBeUndefined();
  const file = pick(weekly, "home", "take:0", "heard", "drop");
  expect(file.press?.file).toBeNull();
  expect(await restore(file)).toEqual(file);
});
it("follows every witness and denial, prints both verdicts and tries every method", () => {
  let s = join();
  for (const [i, c] of leads.entries()) {
    const tip = pick(s, "home", "take:" + i);
    const a = pick(tip, "heard");
    expect(a.choice!.text).toContain(c.claim);
    const b = pick(later(a), "home", "reply");
    expect(b.choice!.text).toContain(c.denial);
    const checked = pick(later(b), "home", "checked");
    expect(checked.choice!.text).toContain(substantiated(s, i) ? c.yes : c.no);
    for (const option of ["friend", "ad"]) pick(checked, "print:" + option);
    for (const answer of ["yes", "no"]) {
      const ready = pick(checked, answer);
      for (const method of ["plain", "crusade", "burn", "sell", "quote"]) {
        const result = pick(ready, "print:" + method);
        expect(wrong(result, result.press!.clips.at(-1)!)).toBe(
          method === "quote" || (answer === "yes") !== substantiated(s, i),
        );
      }
    }
    s = later(pick(checked, substantiated(s, i) ? "yes" : "no", "print:plain"));
  }
  expect(s.press!.clips.length).toBe(leads.length);
  expect(pick(s, "home", "move:editor").press!.desk).toBe("editor");
  expect(pick(s, "home", "move:pr").press!.end).toBe("sold");
  expect(pick(s, "home", "move:independent", "home", "handed").press!.end).toBe(
    "handed",
  );
  expect(pick(later(s, 72), "home", "archive").press!.end).toBe("archive");
});
it("rejects malformed records and pauses every hook away", () => {
  const s = pick(join(), "home", "take:0", "heard", "yes", "print:quote");
  for (const patch of [
    { readers: 101 },
    { desk: "toString" },
    { seen: ["award"] },
    { briefs: [0, 0] },
    { clips: [null] },
    { clips: [...s.press!.clips, ...s.press!.clips] },
    { file: {} },
    { extra: 0 },
    { source: 17 },
  ])
    expect(validPress({ ...s, press: { ...s.press!, ...patch } } as Life)).toBe(
      false,
    );
  for (const away of [
    { sea: { away: 19 } },
    { orbit: { aboard: {} } },
    { crime: { inside: {} } },
  ]) {
    const a = { ...later(s), ...away } as Life;
    const before = structuredClone(a);
    expect(canPress(a)).toBe(false);
    expect(pressBirthday(a)).toBeNull();
    pressYear(a);
    expect(a).toEqual(before);
  }
  expect(pressBirthday({ ...later(s), seed: 42 })).toBeNull();
  expect(pressBirthday({ ...later(s), missing: undefined })).toBeNull();
  expect(pressBirthday(later(s, 33))?.title).toBe("The same size type");
  const second = pick(later(s), "home", "take:1", "heard", "no", "print:quote");
  expect(second.press!.end).toBeNull();
});
it("plays both answers of every birthday, including a delayed court order, prize and archive", async () => {
  const seen = new Set<string>();
  async function answer(s: Life) {
    s.choice = pressBirthday(s);
    if (!s.choice) return s;
    const [a, b] = Object.keys(s.choice.options);
    const k = a.split(":")[2];
    seen.add(k);
    const first = pick(act(s, "pace:quiet"), a.slice(9)),
      second = pick(s, b.slice(9));
    if (k === "court") {
      expect(second.crime?.inside?.kind).toBe("contempt");
      expect(pressStories(second).join(" ")).toContain("protecting Merritt");
      expect(await restore(second)).toEqual(second);
    }
    return first;
  }
  for (const desk of [
    "local",
    "editor",
    "tv",
    "war",
    "blog",
    "independent",
  ] as Desk[]) {
    for (let seed = 1; seed <= 7; seed++) {
      let s = join(seed);
      s.press!.desk = desk;
      if (desk === "war") Object.assign(run(s.press!), { trips: 1, shift: 18 });
      for (let age = 19; age < 88; age++) {
        s = later(s, age);
        s.press!.years = age - 18;
        s = await answer(s);
      }
    }
  }
  for (
    let seed = 1;
    seed <= 180 && !briefs.every((_, i) => seen.has(String(i)));
    seed++
  ) {
    let s = join(seed);
    s.press!.desk = "blog";
    for (let age = 19; age < 60; age++) s = await answer(later(s, age));
  }
  let seed = 1;
  while (roll(seed, "newsroom:prize:0") >= 0.4) seed++;
  let bad = pick(
    join(seed),
    "home",
    "take:0",
    "heard",
    "yes",
    "print:quote",
    "home",
    "retired",
  );
  for (const age of [19, 20, 21, 30, 42]) bad = await answer(later(bad, age));
  expect(bad.press!.returned).toBe(true);
  while (!substantiated(life(seed), 0) || seed === 42) seed++;
  let good = pick(join(seed), "home", "take:0", "heard", "yes", "print:plain");
  good = later(good, 25);
  good.choice = pressBirthday(good);
  const protectedSource = pick(good, "event:court:b");
  delete protectedSource.crime!.inside;
  await answer(later(protectedSource, 34));
  await answer(good);
  const buried = pick(join(), "home", "take:0", "heard", "print:friend");
  await answer(later(buried, 36));
  const campaign = pick(
    join(),
    "home",
    "take:0",
    "heard",
    substantiated(join(), 0) ? "yes" : "no",
    "print:crusade",
  );
  await answer(later(campaign, 20));
  expect(
    [...events, ...briefs.map((_, i) => String(i))].filter((k) => !seen.has(k)),
  ).toEqual([]);
});
it("plays seeded whole lives through birthdays and resume", async () => {
  const years = [0, 0],
    calls = [0, 0];
  const routes = ["tv", "war", "independent", "liar", "careful"];
  for (let seed = 1; seed <= 25; seed++) {
    const route = routes[(seed - 1) % routes.length];

    let s = join(seed);

    while (s.age < s.end) {
      if (canPress(s) && actions(s)["newsroom:home"] && !s.choice) {
        if (
          s.age < 65 &&
          s.press!.clips.length >= 2 &&
          !s.press!.file &&
          ["tv", "war", "independent"].includes(route)
        ) {
          if (s.press!.desk !== route && s.age <= 40) {
            const menu = pick(s, "home");
            if (menu.choice?.options["newsroom:move:" + route]) {
              s = pick(menu, "move:" + route);
            }
          }
          const job =
            route === "tv"
              ? s.age % 3
                ? "verify"
                : "hype"
              : route === "war"
                ? s.age < 35
                  ? "cross"
                  : "wire"
                : s.age % 4
                  ? "free"
                  : "ads";
          const menu = pick(s, "home");
          if (
            menu.choice?.options["newsroom:shift:" + job] &&
            (s.age % 2 === 0 || (route === "war" && s.age < 35))
          ) {
            s = pick(menu, "shift:" + job);
          }
          if (s.age >= s.end) break;
        }
        const q = s.press!;
        if (s.age >= 65 && !q.file) s = pick(s, "home", "archive");
        else if (q.file && s.energy >= 20) {
          const i = q.file.id;
          s = pick(
            s,
            "home",
            "checked",
            substantiated(s, i) ? "yes" : "no",
            "print:plain",
          );
        } else if (!q.file && q.clips.length < leads.length && s.energy >= 6) {
          s = pick(s, "home", "take:" + q.clips.length, "heard");
          s =
            route === "liar" && q.clips.length < 4
              ? pick(s, "yes", "print:quote")
              : pick(s, "close");
        }
      }
      const age = s.age,
        after = Number(!!s.press!.end);
      for (let n = 0; s.age === age && n < 25; n++)
        s = act(s, Object.keys(s.choice?.options ?? {})[0] ?? "age");
      expect(s.age, "seed " + seed + " " + s.choice?.title).toBeGreaterThan(
        age,
      );
      years[after]++;
      if (Object.keys(s.choice?.options ?? {})[0]?.startsWith("newsroom:")) {
        calls[after]++;
        s = await restore(s);
      }
      for (let j = 0; s.choice && j < 30 && s.age < s.end; j++) {
        const ids = Object.keys(s.choice.options);
        const report = ids[0].startsWith("newsroom:");
        s = act(s, report && seed % 2 === 0 ? ids[1] : ids[0]);
      }
      expect(validPress(s)).toBe(true);
    }
    expect(pressNotice(s)).toContain("Reporter");
  }
  console.log("Reporter birthdays", calls, years);
  // Chosen paths rest on Normal too, after a few full years (D143).
  expect(calls[0] / years[0]).toBeGreaterThan(0.15);
  expect(calls[0] / years[0]).toBeLessThan(0.31);
  expect(calls[1] / years[1]).toBeLessThan(0.1);
}, 60000);

function published(seed = 7) {
  let s = join(seed);
  for (const i of [0, 1])
    s = later(
      pick(
        s,
        "home",
        "take:" + i,
        "heard",
        substantiated(s, i) ? "yes" : "no",
        "print:plain",
      ),
    );
  return s;
}
it("lets a broadcaster choose one lead per year and keeps the ratings on reload", async () => {
  const tv = pick(published(), "home", "move:tv", "home", "shift:hype", "home");
  expect(tv.choice?.text).toContain("ratings 58");
  expect(tv.choice?.options["newsroom:shift:verify"]).toBeUndefined();
  expect(await restore(tv)).toEqual(tv);
  expect(pick(later(tv), "home", "shift:verify").press!.run?.ratings).toBe(53);
});

it("resolves both answers of every feature, including family and old age", () => {
  const seen = new Set<string>(),
    finished = new Set<Ending>();
  for (const desk of ["tv", "war", "editor", "independent", "tip"] as Desk[]) {
    let s = published();
    for (const i of [2, 3, 4]) {
      s = later(
        pick(
          s,
          "home",
          "take:" + i,
          "heard",
          ...(i === 4 ? ["print:friend"] : ["yes", "print:quote"]),
        ),
      );
    }
    s.dating = true;
    s.memories.push("child:arrival:28");
    s.cash = 50000;
    const q = s.press!;
    q.desk = desk;
    q.seen.push("wrong");
    const t = run(q);
    for (const age of [24, 36, 49, 62, 78, 82]) {
      s.age = age;
      if (age === 36) {
        q.seen.push("return");
        family(s);
      }
      if (age === 78) late(s).fog = 22;
      if (age === 82) {
        q.end = "archive";
        q.to = age;
      }
      if (desk === "war")
        Object.assign(t, { trips: 4, shift: 24, captured: 1 });
      if (desk === "tip") Object.assign(t, { trips: 1, shift: 24 });
      t.ratings = age < 30 ? 70 : 25;
      if (age === 36) delete t.answers.slot;
      for (const [k, title, text, l, r] of candidates(s)) {
        if (seen.has(k)) continue;
        seen.add(k);
        expect(text, k).not.toMatch(/undefined|null|NaN/);
        expect(r[2]).toBeGreaterThanOrEqual(0);
        const id = "newsroom:event:" + k + ":";
        s.choice = {
          title,
          text,
          options: { [id + "a"]: l[0], [id + "b"]: r[0] },
        };
        for (const letter of ["a", "b"]) {
          const after = pick(s, "event:" + k + ":" + letter);
          expect(after.cash).toBe(s.cash + (letter === "a" ? l : r)[2]);
          expect(after.press!.run?.answers[k]).toEqual({
            age,
            first: letter === "a",
          });
          if (after.press!.end) finished.add(after.press!.end);
        }
        s.choice = null;
        t.answers[k] = { age, first: k !== "debate" && k !== "strike" };
      }
    }
  }
  expect(features.filter((k) => !seen.has(k))).toEqual([]);
  expect([...finished]).toEqual(
    expect.arrayContaining([
      "exposed",
      "signoff",
      "union",
      "liquidated",
      "last",
      "handed",
    ]),
  );
});
it("keeps the pre-expansion record and pending correction playable", async () => {
  const s = later(
    pick(join(), "home", "take:0", "heard", "yes", "print:quote"),
  );
  expect(s.press).not.toHaveProperty("run");
  s.choice = {
    title: "The same size type",
    text: "A correction",
    options: {
      "newsroom:event:wrong:a": "Run a full correction",
      "newsroom:event:wrong:b": "Stand by it",
    },
  };
  const resumed = await restore(s);
  expect(pick(resumed, "event:wrong:a").press!.corrected).toBe(true);
  const old = pick(later(s), "home", "take:1", "heard", "no", "print:quote");
  old.press!.end = "fired";
  old.press!.to = old.age;
  expect(pressNotice(await restore(old))).toContain("second false");
  const t = run(old.press!);
  for (const patch of [
    { trips: 1 },
    { ratings: 101 },
    { shift: 999 },
    { answers: { cub: { age: 7, first: true } } },
    { answers: { nope: { age: 20, first: true } } },
    { captured: -1 },
    { injured: 1 },
    { bogus: 1 },
  ]) {
    expect(
      validPress({ ...old, press: { ...old.press!, run: { ...t, ...patch } } }),
    ).toBe(false);
  }
});
it("shows every crossing risk, settles death once and never rolls a risk for staying home", async () => {
  const found = new Set<string>();
  for (let seed = 1; seed < 3000 && found.size < 4; seed++) {
    const roll = yearRoll({ seed, age: 20 } as Life, "newsroom:cross");
    const result =
      roll < 0.01
        ? "lost"
        : roll < 0.16
          ? "injured"
          : roll < 0.26
            ? "captured"
            : "safe";
    if (found.has(result)) continue;
    found.add(result);
    const menu = pick(published(seed), "home", "move:war", "home");
    const button = menu.choice!.options["newsroom:shift:cross"];
    expect(button).toMatch(/1% death.*15% injury.*15 fitness.*10% capture/);
    const safe = pick(menu, "shift:wire");
    expect(safe.cash).toBe(menu.cash + 1800);
    expect(safe.fitness).toBe(menu.fitness);
    const after = pick(menu, "shift:cross");
    if (result === "lost") {
      expect(after.age).toBe(after.end);
      expect(after.choice).toBeNull();
      expect(after.log.at(-1)?.text).toContain("Hotel Minnow");
      expect(after.press?.end).toBe("lost");
    } else if (result !== "safe") {
      expect(after.press?.run?.[result]).toBe(1);
      expect(after.press?.desk).toBe("tip");
    } else expect(after.cash).toBe(menu.cash + 10500);
    expect(await restore(after)).toEqual(after);
  }
  expect(found.size).toBe(4);
  const many = later(pick(published(), "home", "move:war"), 30);
  Object.assign(run(many.press!), { trips: 4, shift: 29 });
  expect(pick(many, "home").choice!.options["newsroom:shift:cross"]).toContain(
    "3% death",
  );
});
it("cycles through the broadcast file even with gaps between shifts", async () => {
  let s = pick(published(), "home", "move:tv");
  const leads = new Set<string>();
  for (let i = 0; i < 13; i++) {
    const menu = pick(s, "home");
    const lead = menu.choice!.text.split("Tonight’s lead is ")[1];
    expect(lead).toBeTruthy();
    leads.add(lead);
    s = pick(menu, "shift:verify");
    if (i === 5) s = await restore(s);
    s = later(s, s.age + (i === 4 ? 13 : 2));
  }
  expect(leads.size).toBe(13);
});
it("keeps trips beside a pending investigation until the shift is spent", async () => {
  const open = pick(published(), "home", "move:war", "home", "take:2", "heard");
  expect(open.choice!.options).toHaveProperty("newsroom:shift:cross");
  const verdict = pick(open, "yes");
  expect(verdict.choice!.options).toHaveProperty("newsroom:shift:cross");
  const after = pick(await restore(verdict), "shift:wire", "home");
  expect(after.press!.file).toEqual(verdict.press!.file);
  expect(after.choice!.options).not.toHaveProperty("newsroom:shift:cross");
  expect(after.choice!.options).toHaveProperty("newsroom:print:plain");
});
