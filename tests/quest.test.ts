import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { readBackup, exportBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { questBirthday, questYear } from "../src/quest";
import { questStories, questNotice } from "../src/quest/story";
import { validQuest } from "../src/quest/state";
import { kinds, type Kind } from "../src/quest/projects";
import { scenes } from "../src/quest/scenes";
const life = (seed = 7) =>
  Object.assign(act(mixStories(start(seed, "Jo", 18)), "food"), {
    cash: 50000,
    end: 88,
    energy: 95,
    choice: null,
    used: [],
  }) as Life;
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((state, id) => act(state, "quest:" + id), s);
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));
it("starts from 16 and saves the first year's work", async () => {
  const s = life();
  expect(actions({ ...s, age: 15 })["quest:home"]).toBeUndefined();
  expect(actions({ ...s, age: 16 })["quest:home"]).toBe("A life’s work");
  const next = pick(s, "home", "start:beast", "home", "work");
  expect(next.quest?.on?.last).toBe(18);
  expect(await restore(next)).toEqual(next);
  expect(pick(next, "home").choice?.options["quest:work"]).toBeUndefined();
});

function complete(kind: Kind, method = "savings", seed = 7) {
  let s = pick(life(seed), "home", "start:" + kind);
  for (let age = 18; age < 32 && s.quest!.on!.step < 5; age++) {
    s = pick({ ...s, age, energy: 95 }, "home", method);
  }
  expect(s.quest!.on!.step).toBe(5);
  return s;
}
it.each(kinds)("can prove, sell or bury the result for %s", async (kind) => {
  const s = complete(kind);
  for (const [option, end] of [
    ["publish", "won"],
    ["sell", "sold"],
    ["hide", "hidden"],
  ]) {
    const next = pick(s, "home", option);
    expect(next.quest?.past[0].end).toBe(end);
    expect(questNotice(next)).toBeTruthy();
    expect(questStories(next)).toHaveLength(1);
    expect(await restore(next)).toEqual(next);
  }
});
it("saves the workshop appointment and an old project returning during a new one", async () => {
  const done = pick(complete("gold"), "home", "sell", "home", "job");
  expect(done.track).toBe("trade");
  expect(await restore(done)).toEqual(done);
  const later = pick({ ...done, age: done.age + 20 }, "home", "start:sky");
  later.choice = questBirthday(later);
  expect(later.choice?.options["quest:ev:payday:0"]).toBeTruthy();
  const next = pick(await restore(later), "ev:payday:0");
  expect(next.quest?.seen[0].kind).toBe("gold");
  expect(await restore(next)).toEqual(next);
});
it("takes fraud through to the real charge sheet", async () => {
  const bluff = pick(complete("sky", "fake", 7), "home", "publish");
  expect(bluff.quest?.past[0].end).toBe("bluff");
  const s = pick(complete("sky", "fake", 1), "home", "publish");
  expect(s.quest?.past[0].end).toBe("caught");
  expect(s.crime?.case?.kind).toBe("fraud");
  expect(await restore(s)).toEqual(s);
});
it("lets a rival finish and respects old saves, quiet seeds and missing data", async () => {
  const old = life();
  expect(await restore(old)).toEqual(old);
  const s = pick(old, "home", "start:engine");
  while (s.quest!.on && s.age < 40) {
    s.age++;
    expect(questBirthday({ ...s, seed: 42 })).toBeNull();
    expect(questBirthday({ ...s, missing: undefined })).toBeNull();
    questYear(s);
  }
  expect(s.quest?.past[0].end).toBe("lost");
  expect(await restore(s)).toEqual(s);
  s.quest!.past[0].step = 7;
  expect(validQuest(s)).toBe(false);
  await expect(restore(s)).rejects.toThrow();
});
it("collects a patron’s share, risks health, strains trust and can fold in debt", () => {
  const s = pick(life(), "home", "start:lab", "home", "patron");
  expect(s.cash).toBe(54000);
  expect(s.quest?.on?.strings).toBe(50);
  const paid = pick({ ...s, dating: true }, "home", "savings");
  expect(paid.people.peer.trust).toBe(Math.max(0, s.people.peer.trust - 18));
  const failed = pick({ ...s, cash: -9900 }, "home", "push");
  expect(failed.fitness).toBe(s.fitness - 7);
  expect(failed.quest?.past[0].end).toBe("broke");
});
it("offers both answers to every scene and saves their consequences", async () => {
  const seen = new Set<string>();
  for (const kind of kinds) {
    const base = pick(
      life(),
      "home",
      "start:" + kind,
      "home",
      "patron",
      "home",
      "viral",
      "home",
      "fake",
    );
    const later = pick(base, "home", "quit");
    later.age += 20;
    base.age++;
    base.dating = true;
    for (const s of [later, base]) {
      for (let seed = 1; seed <= 200; seed++) {
        s.seed = seed;
        s.choice = questBirthday(s);
        if (!s.choice) continue;
        const ids = Object.keys(s.choice.options);
        const key = ids[0].split(":")[2];
        if (seen.has(key)) continue;
        seen.add(key);
        expect(s.choice.text).not.toMatch(/undefined|@[arp]/);
        for (const id of ids) {
          const next = act(s, id);
          expect(next.quest?.seen.at(-1)?.key).toBe(key);
          expect(validQuest(next)).toBe(true);
          if (s === later) expect(await restore(next)).toEqual(next);
        }
        if (s === later) break;
      }
    }
  }
  expect([...seen].sort()).toEqual(Object.keys(scenes).sort());
});

it("pays less for doubtful work, and sometimes sends the buyer to the police", async () => {
  const honest = complete("sky");
  expect(pick(honest, "home", "sell").cash).toBe(honest.cash + 16000);
  const ends = new Set();
  for (let seed = 1; seed < 40 && ends.size < 2; seed++) {
    const s = complete("sky", "fake", seed);
    expect(pick(s, "home").choice!.options["quest:sell"]).toMatch(
      /\$8,000 · \d+% chance of fraud charges/,
    );
    const next = pick(s, "home", "sell");
    ends.add(next.quest?.past[0].end);
    expect(!!next.crime?.case).toBe(next.quest?.past[0].end === "caught");
    expect(await restore(next)).toEqual(next);
  }
  expect(ends).toEqual(new Set(["sold", "caught"]));
});
it("pays the patron back when you give up", () => {
  const s = pick(life(), "home", "start:lab", "home", "patron");
  expect(pick(s, "home").choice!.options["quest:quit"]).toContain("$4,000");
  expect(pick(s, "home", "quit").cash).toBe(s.cash - 4000);
});
