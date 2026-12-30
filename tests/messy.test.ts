import { describe, expect, it } from "vitest";
import { act, actions, display, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

function life(seed = 42, rest: Partial<Life> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  return Object.assign(s, { age: 33, cash: 40000, home: "Studio" }, rest);
}
function couple(seed = 42, rest: Partial<Life> = {}) {
  const s = life(seed, { dating: true, ...rest });
  s.memories.push("peer:since:25");
  Object.assign(s.people.peer, { closeness: 70, trust: 60 });
  return s;
}
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    const next = act(now, id);
    expect(next, id).not.toBe(now);
    return next;
  }, s);
function find(make: (seed: number) => Life, ok: (s: Life) => boolean) {
  for (let seed = 1; seed < 500; seed++) {
    const s = make(seed);
    if (ok(s)) return s;
  }
  throw Error("No seed matched");
}
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const titled = (title: RegExp) => (s: Life) =>
  title.test(s.choice?.title ?? "");

describe("affairs", () => {
  it("starts, gets discovered and can end the relationship", async () => {
    const start = (seed: number) =>
      pick(couple(seed), "night", "love:start", "night", "love:meet");
    const secret = start(42);
    expect(secret.lovers).toMatchObject({ risk: 29, affair: { bond: 50 } });
    expect(secret.dating).toBe(true);
    expect(await save(secret)).toEqual(secret);
    const known = (seed: number) => act(start(seed), "age");
    const asked = find(known, titled(/ knows$/));
    const outcomes = new Set<boolean>();
    for (let seed = 1; seed < 400; seed++) {
      const s = known(seed);
      if (!titled(/ knows$/)(s)) continue;
      const told = pick(s, "love:ev:confess");
      expect(told.lovers!.affair).toBeUndefined();
      outcomes.add(told.dating);
    }
    expect(outcomes.size).toBe(2);
    expect(pick(asked, "love:ev:deny").people.peer.trust).toBeLessThan(60);
  });
  it("lets you leave for the other person, who becomes your partner", async () => {
    const s = pick(couple(), "night", "love:start");
    const name = s.lovers!.affair!.name;
    const old = s.people.peer.name;
    const next = pick(s, "night", "love:leave");
    expect(next.people.peer.name).toBe(name);
    expect(next.dating).toBe(true);
    expect(next.connections!.others[0].person.name).toBe(old);
    expect(next.connections!.others[0].memories).toContain("peer:end");
    expect(await save(next)).toEqual(next);
    expect(storySnapshot(next).text).toContain("You left one relationship");
  });
  it("has partners who agree to an open relationship and partners who never will", () => {
    const ask = (seed: number) => pick(couple(seed), "night", "love:ask");
    const open = find(ask, (s) => !!s.lovers?.open);
    find(ask, (s) => !s.lovers?.open);
    const dated = pick(open, "night", "love:start");
    expect(dated.lovers!.risk).toBe(0);
  });
  it("gives partners reasons of their own, in a minority of lives", () => {
    let leaving = 0;
    let suspicious = 0;
    for (let seed = 1; seed <= 150; seed++) {
      const s = couple(seed);
      for (let age = 28; age < 45; age++) {
        const now = act({ ...s, age, choice: null }, "age");
        if (titled(/isn’t anything you did/)(now)) {
          leaving++;
          expect(pick(now, "love:ev:letgo").dating).toBe(false);
          break;
        }
        if (titled(/Face down/)(now)) {
          suspicious++;
          break;
        }
      }
    }
    expect(leaving).toBeGreaterThan(3);
    expect(suspicious).toBeGreaterThan(8);
    expect(leaving + suspicious).toBeLessThan(75);
  });
});

describe("sex and addiction", () => {
  it("needs the NSFW switch and an adult", () => {
    expect(act(life(), "night").choice!.options).not.toHaveProperty(
      "love:fling",
    );
    expect(
      act(life(42, { nsfw: true }), "night").choice!.options,
    ).toHaveProperty("love:fling");
    const teen = { ...start(42, "Jo"), age: 17, nsfw: true };
    expect(actions(teen)).not.toHaveProperty("night");
    expect(act(teen, "night")).toBe(teen);
  });
  it("hides private nights when the switch is off", () => {
    const s = pick(life(42, { nsfw: true }), "night", "love:fling");
    const entry = s.log.at(-1)!;
    expect(display(entry, true)).toBe(entry.text);
    expect(display(entry, false)).toBe(
      "You kept part of this year to yourself.",
    );
  });
  it("turns into addiction with repetition, and help works over years", async () => {
    let s = life(42, { nsfw: true });
    s.habits = {
      seen: ["clinic"],
      sex: { urge: 50, hooked: false, owed: 0, lost: 0 },
    };
    s = pick(s, "night", "love:fling");
    expect(s.habits!.sex!.hooked).toBe(true);
    s = pick(s, "habit", "habit:help:sex:group");
    for (let i = 0; i < 8 && s.habits!.sex!.hooked; i++) {
      s = act({ ...s, choice: null }, "age");
      expect(await save(s)).toEqual(s);
    }
    expect(s.habits!.sex).toMatchObject({ hooked: false, clean: s.age });
    expect(storySnapshot(s).text).toContain("recovered from sex addiction");
    expect(storySnapshot({ ...s, nsfw: false }).text).not.toMatch(/\bsex/);
  });
});

describe("gambling", () => {
  it("wins about as often as it says", () => {
    let won = 0;
    for (let seed = 1; seed <= 400; seed++)
      if (pick(life(seed), "gamble", "habit:bet:table").cash > 40000) won++;
    expect(won).toBeGreaterThan(400 * 0.38);
    expect(won).toBeLessThan(400 * 0.54);
  });
  it("can lose everything on one spin", () => {
    const s = find(
      (seed) => pick(life(seed), "gamble", "habit:bet:all"),
      (x) => x.cash === 0,
    );
    expect(s.habits!.gambling!.lost).toBe(40000);
    expect(s.mood).toBeLessThan(60);
  });
  it("runs up a debt that the crime boss collects", async () => {
    const owing = (seed: number) => {
      const s = life(seed, { cash: 0, pay: 0 });
      s.home = "Family home";
      s.habits = {
        seen: [],
        gambling: { urge: 80, hooked: true, owed: 16000, lost: 30000 },
      };
      s.pay = 1000;
      return act(s, "age");
    };
    const visit = find(owing, titled(/would like a word/));
    const worked = pick(visit, "habit:ev:work");
    expect(worked.habits!.gambling!.owed).toBe(0);
    expect(worked.crime!.open).toHaveLength(1);
    expect(await save(worked)).toEqual(worked);
    const asked = pick(visit, "habit:ev:family");
    expect(asked.people.mum.trust).toBe(visit.people.mum.trust - 35);
  });
});
it("rejects damaged private histories", async () => {
  const s = life();
  for (const bad of [
    { lovers: { risk: 101, flings: 0, seen: [] } },
    { lovers: { risk: 0, flings: 0, seen: [], affair: { id: "kai" } } },
    {
      habits: {
        seen: [],
        gambling: { urge: 5, hooked: 1, owed: 0, lost: 0 },
      },
    },
  ])
    await expect(save({ ...s, ...bad } as unknown as Life)).rejects.toThrow();
});
